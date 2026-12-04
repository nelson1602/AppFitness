import {
  inTransaction,
  queryAll,
  queryFirst,
  run,
  type SqlExecutor,
} from '@/shared/infrastructure/database';
import type { MealDayChoiceRow } from '@/shared/infrastructure/database/types';
import { generateUuid } from '@/shared/infrastructure/ids';
import { enqueue } from '@/shared/infrastructure/sync';

import { mealDayChoiceIdFor } from '../domain/meal-day-choice-ids';
import { MEAL_SLOTS, type MealSlot } from '../domain/meal-plan';

/**
 * What the person chose for each meal of a day — "Omitir" and "Cambia este
 * plato" — synced to the account (FEATURE-032, migration 013).
 *
 * Local-first like every synced entity (ADR-0006): each change lands in
 * SQLite as `pending` and enqueues the same operation for `/sync/push` in the
 * SAME transaction, so the table is the offline cache and the queue drains on
 * reconnect. One row per day and meal under a deterministic id: the first
 * change is a CREATE, later ones an UPDATE carrying the whole choice. A pull
 * writes server rows back (`applyServerMealDayChoice`), which is how a new
 * phone or a reinstall restores them. Writes go through the guarded queue, so
 * read-only refuses them and rolls the row back. Marked `sensitive`: what a
 * person eats is health-adjacent, so the queue stores it encrypted.
 */
export const MEAL_DAY_CHOICE_ENTITY = 'meal_day_choices';

const DISH_ID = /^[a-z0-9_]{1,64}$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export interface MealChoice {
  skipped: boolean;
  /** The dish the meal shows instead of the plan's; null = the plan's. */
  swapDishId: string | null;
}

export interface MealDayChoice extends MealChoice {
  slot: MealSlot;
}

const NONE: MealChoice = { skipped: false, swapDishId: null };

function toChoice(row: MealDayChoiceRow): MealDayChoice {
  return { slot: row.slot, skipped: row.skipped === 1, swapDishId: row.swap_dish_id };
}

/** The day's choices, in meal order; a meal with no row has no choice. */
export async function listDayChoices(
  userId: string,
  date: string,
  tx?: SqlExecutor,
): Promise<MealDayChoice[]> {
  const rows = await queryAll<MealDayChoiceRow>(
    `SELECT * FROM meal_day_choices WHERE user_id = ? AND date = ? AND deleted_at IS NULL`,
    [userId, date],
    tx,
  );
  const bySlot = new Map(rows.map((row) => [row.slot, toChoice(row)]));
  return MEAL_SLOTS.flatMap((slot) => bySlot.get(slot) ?? []);
}

/**
 * Changes one meal's choice for one day and queues it, in one transaction.
 * `change` receives the current choice and returns the next; nothing is
 * written or queued when it is the same.
 */
export async function changeDayChoice(
  userId: string,
  date: string,
  slot: MealSlot,
  change: (current: MealChoice) => MealChoice,
  nowIso: string = new Date().toISOString(),
): Promise<MealDayChoice[]> {
  return inTransaction(async (tx) => {
    await writeChoiceIn(userId, date, slot, change, nowIso, tx);
    return listDayChoices(userId, date, tx);
  });
}

async function writeChoiceIn(
  userId: string,
  date: string,
  slot: MealSlot,
  change: (current: MealChoice) => MealChoice,
  nowIso: string,
  tx: SqlExecutor,
): Promise<void> {
  if (!ISO_DATE.test(date)) throw new Error('date must be YYYY-MM-DD');
  const id = mealDayChoiceIdFor(userId, date, slot);
  const existing = await queryFirst<MealDayChoiceRow>(
    `SELECT * FROM meal_day_choices WHERE id = ? AND user_id = ?`,
    [id, userId],
    tx,
  );
  const current = existing && existing.deleted_at === null ? toChoice(existing) : NONE;
  const next = change({ skipped: current.skipped, swapDishId: current.swapDishId });
  if (next.swapDishId !== null && !DISH_ID.test(next.swapDishId)) {
    throw new Error('swap dish id must be a catalogue dish id');
  }
  if (existing && next.skipped === current.skipped && next.swapDishId === current.swapDishId) {
    return;
  }
  if (!existing && next.skipped === NONE.skipped && next.swapDishId === NONE.swapDishId) return;

  const payload = { skipped: next.skipped, swap_dish_id: next.swapDishId };
  if (!existing) {
    await run(
      `INSERT INTO meal_day_choices
         (id, user_id, created_at, updated_at, version, sync_status, date, slot, skipped, swap_dish_id)
       VALUES (?, ?, ?, ?, 1, 'pending', ?, ?, ?, ?)`,
      [id, userId, nowIso, nowIso, date, slot, next.skipped ? 1 : 0, next.swapDishId],
      tx,
    );
    await enqueue(
      {
        opId: generateUuid(),
        userId,
        entityType: MEAL_DAY_CHOICE_ENTITY,
        entityId: id,
        operation: 'CREATE',
        payload: { date, slot, ...payload },
        baseVersion: 0,
        sensitive: true,
      },
      nowIso,
      tx,
    );
    return;
  }
  await run(
    `UPDATE meal_day_choices
        SET skipped = ?, swap_dish_id = ?, updated_at = ?, sync_status = 'pending'
      WHERE id = ?`,
    [next.skipped ? 1 : 0, next.swapDishId, nowIso, id],
    tx,
  );
  await enqueue(
    {
      opId: generateUuid(),
      userId,
      entityType: MEAL_DAY_CHOICE_ENTITY,
      entityId: id,
      operation: 'UPDATE',
      payload,
      baseVersion: existing.version,
      sensitive: true,
    },
    nowIso,
    tx,
  );
}

/** Applies a pulled server change (pull never re-enqueues). */
export async function applyServerMealDayChoice(
  data: Record<string, unknown>,
  deleted: boolean,
  /** The connection this write must land on (BUG-015). */
  tx: SqlExecutor,
): Promise<void> {
  const str = (value: unknown): string | null =>
    value === null || value === undefined ? null : String(value);
  await run(
    `INSERT OR REPLACE INTO meal_day_choices
       (id, user_id, created_at, updated_at, version, sync_status, deleted_at, deleted_by,
        date, slot, skipped, swap_dish_id)
     VALUES (?, ?, ?, ?, ?, 'synced', ?, ?, ?, ?, ?, ?)`,
    [
      String(data['id']),
      String(data['user_id']),
      str(data['created_at']),
      str(data['updated_at']),
      Number(data['version'] ?? 1),
      deleted ? (str(data['deleted_at']) ?? new Date().toISOString()) : null,
      str(data['deleted_by']),
      str(data['date']),
      str(data['slot']),
      data['skipped'] === true ? 1 : 0,
      str(data['swap_dish_id']),
    ],
    tx,
  );
}

export async function markMealDayChoiceConflict(id: string, nowIso: string): Promise<void> {
  await run(`UPDATE meal_day_choices SET sync_status = 'conflict', updated_at = ? WHERE id = ?`, [
    nowIso,
    id,
  ]);
}

// ─── The choices kept on the phone only, before FEATURE-032 ─────────────────

const LEGACY_SKIPPED = 'meal-skipped:';
const LEGACY_SWAPS = 'meal-swaps:';

/** What one legacy key said about a day, by meal. */
function parseLegacy(prefix: string, value: string): Partial<Record<MealSlot, MealChoice>> {
  const out: Partial<Record<MealSlot, MealChoice>> = {};
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    return out;
  }
  if (prefix === LEGACY_SKIPPED) {
    if (!Array.isArray(parsed)) return out;
    for (const slot of MEAL_SLOTS) {
      if ((parsed as unknown[]).includes(slot)) out[slot] = { skipped: true, swapDishId: null };
    }
    return out;
  }
  if (!parsed || typeof parsed !== 'object') return out;
  for (const slot of MEAL_SLOTS) {
    const dishId = (parsed as Record<string, unknown>)[slot];
    if (typeof dishId === 'string' && DISH_ID.test(dishId)) {
      out[slot] = { skipped: false, swapDishId: dishId };
    }
  }
  return out;
}

/**
 * Moves this account's skips and swaps that were kept only on the phone
 * (`app_metadata` keys `meal-skipped:<user>:<date>` and
 * `meal-swaps:<user>:<date>`) into the synced table, in ONE transaction that
 * also deletes the keys — so a failure (read-only, a full disk) keeps every
 * key for the next attempt and nothing is ever half-moved. A meal that
 * already has a row (pulled from another phone) keeps its skip and its swap
 * and gains the legacy ones it lacks. Other accounts' keys are left alone.
 * Returns how many keys were moved.
 */
export async function moveLegacyChoices(
  userId: string,
  nowIso: string = new Date().toISOString(),
): Promise<number> {
  const prefixes = [LEGACY_SKIPPED, LEGACY_SWAPS].map((prefix) => `${prefix}${userId}:`);
  const rows = await queryAll<{ key: string; value: string }>(
    `SELECT key, value FROM app_metadata WHERE substr(key, 1, ?) = ? OR substr(key, 1, ?) = ?`,
    [prefixes[0].length, prefixes[0], prefixes[1].length, prefixes[1]],
  );
  if (rows.length === 0) return 0;

  const days = new Map<string, Partial<Record<MealSlot, MealChoice>>>();
  for (const row of rows) {
    const prefix = row.key.startsWith(prefixes[0]) ? LEGACY_SKIPPED : LEGACY_SWAPS;
    const date = row.key.slice((prefix === LEGACY_SKIPPED ? prefixes[0] : prefixes[1]).length);
    if (!ISO_DATE.test(date)) continue;
    const day = days.get(date) ?? {};
    for (const [slot, choice] of Object.entries(parseLegacy(prefix, row.value)) as [
      MealSlot,
      MealChoice,
    ][]) {
      const known = day[slot] ?? NONE;
      day[slot] = {
        skipped: known.skipped || choice.skipped,
        swapDishId: known.swapDishId ?? choice.swapDishId,
      };
    }
    days.set(date, day);
  }

  await inTransaction(async (tx) => {
    for (const [date, day] of [...days.entries()].sort(([a], [b]) => a.localeCompare(b))) {
      for (const slot of MEAL_SLOTS) {
        const legacy = day[slot];
        if (!legacy) continue;
        await writeChoiceIn(
          userId,
          date,
          slot,
          (current) => ({
            skipped: current.skipped || legacy.skipped,
            swapDishId: current.swapDishId ?? legacy.swapDishId,
          }),
          nowIso,
          tx,
        );
      }
    }
    for (const row of rows) {
      await run(`DELETE FROM app_metadata WHERE key = ?`, [row.key], tx);
    }
  });
  return rows.length;
}
