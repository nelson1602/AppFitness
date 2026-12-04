import {
  inTransaction,
  queryAll,
  queryFirst,
  run,
  type SqlExecutor,
} from '@/shared/infrastructure/database';
import type { MealItemRow, MealTypeName } from '@/shared/infrastructure/database/types';
import { generateUuid } from '@/shared/infrastructure/ids';
import { enqueue, listParkedEntityIds, SYNC_ERROR_CODES } from '@/shared/infrastructure/sync';

import { getCanonicalByCatalogKey } from '../application/catalog-lookup.service';
// BUG-044: the day's log and meal are synced parents, queued ahead of the food.
import { ensureMeal, ensureNutritionLog } from './food-log-parents';
import { cleanBrand, readSavedFood } from './saved-foods.repository';
import {
  deriveServingSnapshot,
  type CanonicalFood,
  type ServingSnapshot,
} from '../domain/catalog-identity';
import {
  itemConsumed,
  sumDailyTotals,
  type LoggedMealItem,
  type MealItemSyncState,
} from '../domain/food-log';

/**
 * Local-first food logging (ADR-0006 + ADR-P012 Slice 4C).
 *
 * Every write lands in SQLite and, for the ONLY server-synced nutrition
 * entity — `meal_items` — enqueues a sync op in the SAME transaction, marked
 * `sensitive` so the queue stores it encrypted (food + quantity is health
 * data). The parent `nutrition_logs`/`meals` rows are created locally only:
 * the backend registers NO handler for them (Slice 4B), so pushing them would
 * be permanently ENTITY_NOT_SUPPORTED. The server derives the meal_item
 * snapshot from `food_id`; we keep an immutable local snapshot for offline
 * display and never treat it as authoritative after reconciliation.
 *
 * Version discipline mirrors the profile/medical repos: `version` stays at the
 * last server-acknowledged value; local edits set sync_status='pending' and
 * the queued op carries baseVersion = that version for server conflict checks.
 */

const MEAL_ITEM_ENTITY_TYPE = 'meal_items';

/** Joined row: a meal_item plus its parent meal's type (for grouping). */
interface JoinedMealItemRow extends MealItemRow {
  meal_type: MealTypeName;
  /** v11-B: the food row's brand, for the name shown (display only). */
  food_brand?: string | null;
}

// ─── Writes ──────────────────────────────────────────────────────────────────

/**
 * Log one catalog food against a meal on a date. Get-or-creates the day's
 * nutrition_log and the meal, seeds the referenced catalog food locally (FK
 * target), inserts the meal_item with its per-serving snapshot, and enqueues
 * the CREATE. Atomic — a saved item can never miss its queue entry.
 */
/** "Lo comí" (ADR-P042 D6): the planned meal slot an item fulfils. */
export interface MealPlanLink {
  planId: string;
  /** YYYY-MM-DD */
  planDate: string;
  planSlot: MealTypeName;
}

export interface LogFoodInput {
  date: string;
  mealType: MealTypeName;
  catalogKey: string;
  servingCount: number;
  planLink?: MealPlanLink | null;
}

export async function logFood(
  userId: string,
  input: LogFoodInput,
  nowIso: string = new Date().toISOString(),
): Promise<LoggedMealItem> {
  return inTransaction((tx) => insertLoggedFood(userId, input, nowIso, tx));
}

/**
 * "Lo comí": log every ingredient line of one planned dish in ONE transaction,
 * each linked to the plan slot, so the slot is either fully marked or not at
 * all (ADR-P042 D6). Logging never touches the saved plan itself.
 */
export async function logPlannedMeal(
  userId: string,
  input: {
    date: string;
    mealType: MealTypeName;
    lines: readonly { catalogKey: string; servingCount: number }[];
    planLink: MealPlanLink;
  },
  nowIso: string = new Date().toISOString(),
): Promise<LoggedMealItem[]> {
  if (input.lines.length === 0) throw new Error('a planned meal has at least one line');
  return inTransaction(async (tx) => {
    const logged: LoggedMealItem[] = [];
    for (const line of input.lines) {
      logged.push(
        await insertLoggedFood(
          userId,
          { date: input.date, mealType: input.mealType, ...line, planLink: input.planLink },
          nowIso,
          tx,
        ),
      );
    }
    return logged;
  });
}

/** Planned slots ("Lo comí") already marked for a plan, as `date|slot` keys. */
export async function listPlannedSlotsDone(
  userId: string,
  planIds: readonly string[],
): Promise<string[]> {
  if (planIds.length === 0) return [];
  const rows = await queryAll<{ plan_date: string; plan_slot: string }>(
    `SELECT DISTINCT plan_date, plan_slot FROM meal_items
      WHERE user_id = ? AND deleted_at IS NULL AND plan_id IN (${planIds.map(() => '?').join(',')})`,
    [userId, ...planIds],
  );
  return rows.map((row) => `${row.plan_date}|${row.plan_slot}`);
}

/**
 * Meal slots with food logged outside the plan from `from` to `to` (inclusive,
 * user-local dates), as `date|slot` keys (ADR-P040 Addendum BUG-056, S1). They
 * close the slot for the rebalance but are not plan adherence (S4).
 */
export async function listOffPlanSlots(
  userId: string,
  from: string,
  to: string,
): Promise<string[]> {
  const rows = await queryAll<{ date: string; meal_type: string }>(
    `SELECT DISTINCT nl.date AS date, m.type AS meal_type
       FROM meal_items mi
       JOIN meals m ON m.id = mi.meal_id
       JOIN nutrition_logs nl ON nl.id = m.nutrition_log_id
      WHERE nl.user_id = ? AND nl.date >= ? AND nl.date <= ? AND mi.plan_slot IS NULL
        AND mi.deleted_at IS NULL AND m.deleted_at IS NULL AND nl.deleted_at IS NULL`,
    [userId, from, to],
  );
  return rows.map((row) => `${row.date}|${row.meal_type}`);
}

async function insertLoggedFood(
  userId: string,
  input: LogFoodInput,
  nowIso: string,
  tx: SqlExecutor,
): Promise<LoggedMealItem> {
  // v10 Block B: a food chosen from USDA / Open Food Facts or created by the
  // person is not bundled; it was saved on the phone when chosen.
  const canonical =
    getCanonicalByCatalogKey(input.catalogKey) ?? (await readSavedFood(input.catalogKey, tx));
  if (!canonical) throw new Error('unknown catalog food'); // slug only, no PHI
  if (!(input.servingCount > 0)) throw new Error('serving count must be positive');
  const snapshot = deriveServingSnapshot(canonical);
  const link = input.planLink ?? null;

  {
    const logId = await ensureNutritionLog(userId, input.date, nowIso, tx);
    const mealId = await ensureMeal(userId, logId, input.date, input.mealType, nowIso, tx);
    await ensureFoodSeeded(canonical, nowIso, tx);

    const id = generateUuid();
    await run(
      `INSERT INTO meal_items (
         id, user_id, created_at, updated_at, version, sync_status,
         meal_id, food_id, serving_count,
         food_name_snapshot, catalog_key_snapshot, food_revision_snapshot,
         catalog_version_snapshot, serving_amount_snapshot, serving_unit_snapshot,
         grams_per_serving_snapshot, calories_per_serving_snapshot,
         protein_per_serving_snapshot, carbs_per_serving_snapshot,
         fat_per_serving_snapshot, fiber_per_serving_snapshot,
         plan_id, plan_date, plan_slot
       ) VALUES (?, ?, ?, ?, 1, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        userId,
        nowIso,
        nowIso,
        mealId,
        canonical.id,
        input.servingCount,
        snapshot.foodNameSnapshot,
        snapshot.catalogKeySnapshot,
        snapshot.foodRevisionSnapshot,
        snapshot.catalogVersionSnapshot,
        snapshot.servingAmountSnapshot,
        snapshot.servingUnitSnapshot,
        snapshot.gramsPerServingSnapshot,
        snapshot.caloriesPerServingSnapshot,
        snapshot.proteinPerServingSnapshot,
        snapshot.carbsPerServingSnapshot,
        snapshot.fatPerServingSnapshot,
        snapshot.fiberPerServingSnapshot,
        link?.planId ?? null,
        link?.planDate ?? null,
        link?.planSlot ?? null,
      ],
      tx,
    );

    // Server reads only meal_id/food_id/serving_count; snapshot is derived
    // server-side. Sensitive: encrypted at rest in the queue.
    await enqueue(
      {
        opId: generateUuid(),
        userId,
        entityType: MEAL_ITEM_ENTITY_TYPE,
        entityId: id,
        operation: 'CREATE',
        payload: {
          meal_id: mealId,
          food_id: canonical.id,
          serving_count: input.servingCount,
          // Only a "Lo comí" item carries a plan link (ADR-P042 D6).
          ...(link
            ? { plan_id: link.planId, plan_date: link.planDate, plan_slot: link.planSlot }
            : {}),
        },
        baseVersion: 0,
        sensitive: true,
      },
      nowIso,
      tx,
    );

    return rowToLoggedItem(await mustReadItem(id, tx), input.mealType);
  }
}

/** Edit the serving_count of a logged item (the only mutable field). */
export async function updateServingCount(
  userId: string,
  id: string,
  servingCount: number,
  nowIso: string = new Date().toISOString(),
): Promise<LoggedMealItem | null> {
  if (!(servingCount > 0)) throw new Error('serving count must be positive');
  return inTransaction((tx) => updateServingIn(userId, id, servingCount, nowIso, tx));
}

async function updateServingIn(
  userId: string,
  id: string,
  servingCount: number,
  nowIso: string,
  tx: SqlExecutor,
): Promise<LoggedMealItem | null> {
  const existing = await queryFirst<MealItemRow>(
    `SELECT * FROM meal_items WHERE id = ? AND user_id = ? AND deleted_at IS NULL`,
    [id, userId],
    tx,
  );
  if (!existing) return null;

  await run(
    `UPDATE meal_items SET serving_count = ?, updated_at = ?, sync_status = 'pending' WHERE id = ?`,
    [servingCount, nowIso, id],
    tx,
  );
  await enqueue(
    {
      opId: generateUuid(),
      userId,
      entityType: MEAL_ITEM_ENTITY_TYPE,
      entityId: id,
      operation: 'UPDATE',
      payload: { serving_count: servingCount },
      baseVersion: existing.version,
      sensitive: true,
    },
    nowIso,
    tx,
  );

  const type = await mealTypeOf(existing.meal_id, tx);
  return rowToLoggedItem(await mustReadItem(id, tx), type);
}

/** Soft-delete a logged item (history preserved; DELETE enqueued). */
export async function removeMealItem(
  userId: string,
  id: string,
  nowIso: string = new Date().toISOString(),
): Promise<void> {
  await inTransaction((tx) => removeItemIn(userId, id, nowIso, tx));
}

async function removeItemIn(
  userId: string,
  id: string,
  nowIso: string,
  tx: SqlExecutor,
): Promise<void> {
  const existing = await queryFirst<MealItemRow>(
    `SELECT * FROM meal_items WHERE id = ? AND user_id = ? AND deleted_at IS NULL`,
    [id, userId],
    tx,
  );
  if (!existing) return;

  await run(
    `UPDATE meal_items
       SET deleted_at = ?, deleted_by = ?, updated_at = ?, sync_status = 'pending'
     WHERE id = ?`,
    [nowIso, userId, nowIso, id],
    tx,
  );
  await enqueue(
    {
      opId: generateUuid(),
      userId,
      entityType: MEAL_ITEM_ENTITY_TYPE,
      entityId: id,
      operation: 'DELETE',
      payload: {},
      baseVersion: existing.version,
      sensitive: true,
    },
    nowIso,
    tx,
  );
}

/** "Registrar lo que comí": the changes to one meal, saved together. */
export interface MealEntryChanges {
  date: string;
  mealType: MealTypeName;
  /** New foods, logged outside the plan under this meal. */
  add: readonly { catalogKey: string; servingCount: number }[];
  /** Saved foods with a new portion. */
  update: readonly { id: string; servingCount: number }[];
  /** Saved foods taken out of the meal. */
  remove: readonly string[];
}

/**
 * ADR-P053 Amendment 1: saves a meal entered food by food in ONE transaction —
 * new foods, new portions and removals — each with its sync op, so the meal is
 * either saved as the person left it or not at all. New foods carry no plan
 * link: the meal becomes "Registrado" and the rebalance re-plans the rest.
 */
export async function saveMealEntry(
  userId: string,
  changes: MealEntryChanges,
  nowIso: string = new Date().toISOString(),
): Promise<void> {
  for (const line of [...changes.add, ...changes.update]) {
    if (!(line.servingCount > 0)) throw new Error('serving count must be positive');
  }
  await inTransaction(async (tx) => {
    for (const id of changes.remove) await removeItemIn(userId, id, nowIso, tx);
    for (const line of changes.update) {
      await updateServingIn(userId, line.id, line.servingCount, nowIso, tx);
    }
    for (const line of changes.add) {
      await insertLoggedFood(
        userId,
        { date: changes.date, mealType: changes.mealType, ...line },
        nowIso,
        tx,
      );
    }
  });
}

// ─── Reads ─────────────────────────────────────────────────────────────────

/** Non-deleted logged items for a user/date, grouped-ready (meal order). */
export async function listLoggedItems(userId: string, date: string): Promise<LoggedMealItem[]> {
  const rows = await queryAll<JoinedMealItemRow>(
    `SELECT mi.*, m.type AS meal_type, f.brand AS food_brand
       FROM meal_items mi
       JOIN meals m ON m.id = mi.meal_id
       LEFT JOIN foods f ON f.id = mi.food_id
       JOIN nutrition_logs nl ON nl.id = m.nutrition_log_id
      WHERE nl.user_id = ? AND nl.date = ?
        AND mi.deleted_at IS NULL AND m.deleted_at IS NULL AND nl.deleted_at IS NULL
      ORDER BY m.order_index ASC, mi.created_at ASC`,
    [userId, date],
  );
  // `sync_status = 'conflict'` is written for BOTH a version conflict and a
  // CATALOG_REVISION_UNSUPPORTED rejection, so the entity row alone cannot
  // tell them apart (BUG-007). Only the rejection records its code on the
  // queue row, so that is the discriminator — and it is queried only when at
  // least one row is actually marked.
  const marked = rows.some((row) => row.sync_status === 'conflict');
  const catalogBlocked = marked
    ? new Set(
        await listParkedEntityIds(
          userId,
          'meal_items',
          SYNC_ERROR_CODES.CATALOG_REVISION_UNSUPPORTED,
        ),
      )
    : new Set<string>();
  return rows.map((row) => ({
    ...rowToLoggedItem(row, row.meal_type, catalogBlocked.has(row.id)),
    ...(row.food_brand ? { brand: row.food_brand } : {}),
  }));
}

// ─── Pull-side applier (sync worker integration) ─────────────────────────────

/** Upsert a pulled server meal_item (server is authoritative after reconcile). */
export async function applyServerMealItem(
  data: Record<string, unknown>,
  deleted: boolean,
  /** The connection this write must land on (BUG-015). */
  tx: SqlExecutor,
): Promise<void> {
  const row = data as Record<string, unknown> & { id: string; user_id: string };
  // v10 Block B: a food from another device may not be on this phone (an
  // imported or custom food). Its row is rebuilt from the item's immutable
  // snapshot so the foreign key holds; a known food is left untouched.
  // v11-B: the server sends the food's brand (`food_brand`, when it has one);
  // it is kept on the row, and fills in a row kept earlier without one.
  const brand = cleanBrand(str(row['food_brand']));
  await run(
    `INSERT OR IGNORE INTO foods (
       id, created_at, updated_at, version, sync_status,
       catalog_key, food_revision, catalog_version, name, brand,
       serving_amount, serving_unit, grams_per_serving,
       calories_per_serving, protein_per_serving, carbs_per_serving,
       fat_per_serving, fiber_per_serving, created_by, is_verified
     ) VALUES (?, ?, ?, 1, 'synced', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 0)`,
    [
      str(row['food_id']),
      str(row['created_at']),
      str(row['updated_at']),
      str(row['catalog_key_snapshot']),
      numOrNull(row['food_revision_snapshot']) ?? 1,
      str(row['catalog_version_snapshot']),
      str(row['food_name_snapshot']) ?? '',
      brand,
      Number(row['serving_amount_snapshot'] ?? 0),
      str(row['serving_unit_snapshot']) ?? 'g',
      numOrNull(row['grams_per_serving_snapshot']),
      Number(row['calories_per_serving_snapshot'] ?? 0),
      Number(row['protein_per_serving_snapshot'] ?? 0),
      Number(row['carbs_per_serving_snapshot'] ?? 0),
      Number(row['fat_per_serving_snapshot'] ?? 0),
      numOrNull(row['fiber_per_serving_snapshot']),
    ],
    tx,
  );
  if (brand) {
    await run(
      `UPDATE foods SET brand = ? WHERE id = ? AND brand IS NULL`,
      [brand, str(row['food_id'])],
      tx,
    );
  }
  await run(
    `INSERT OR REPLACE INTO meal_items (
       id, user_id, created_at, updated_at, version, sync_status, deleted_at, deleted_by,
       meal_id, food_id, serving_count,
       food_name_snapshot, catalog_key_snapshot, food_revision_snapshot,
       catalog_version_snapshot, serving_amount_snapshot, serving_unit_snapshot,
       grams_per_serving_snapshot, calories_per_serving_snapshot,
       protein_per_serving_snapshot, carbs_per_serving_snapshot,
       fat_per_serving_snapshot, fiber_per_serving_snapshot,
       plan_id, plan_date, plan_slot
     ) VALUES (?, ?, ?, ?, ?, 'synced', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      row.id,
      row.user_id,
      str(row['created_at']),
      str(row['updated_at']),
      Number(row['version'] ?? 1),
      deleted ? (str(row['deleted_at']) ?? new Date().toISOString()) : null,
      str(row['deleted_by']),
      str(row['meal_id']),
      str(row['food_id']),
      Number(row['serving_count'] ?? 0),
      str(row['food_name_snapshot']),
      str(row['catalog_key_snapshot']),
      numOrNull(row['food_revision_snapshot']),
      str(row['catalog_version_snapshot']),
      Number(row['serving_amount_snapshot'] ?? 0),
      str(row['serving_unit_snapshot']),
      numOrNull(row['grams_per_serving_snapshot']),
      Number(row['calories_per_serving_snapshot'] ?? 0),
      Number(row['protein_per_serving_snapshot'] ?? 0),
      Number(row['carbs_per_serving_snapshot'] ?? 0),
      Number(row['fat_per_serving_snapshot'] ?? 0),
      numOrNull(row['fiber_per_serving_snapshot']),
      str(row['plan_id']),
      str(row['plan_date']),
      str(row['plan_slot']),
    ],
    tx,
  );
}

/** Flag the local row when the server rejects our version (action required). */
export async function markMealItemConflict(id: string, nowIso: string): Promise<void> {
  await run(`UPDATE meal_items SET sync_status = 'conflict', updated_at = ? WHERE id = ?`, [
    nowIso,
    id,
  ]);
}

/**
 * Seed the referenced catalog food into the local `foods` table so the
 * meal_item FK resolves. Catalog data (not user data): sync_status='synced',
 * never enqueued — the server already holds the byte-identical revision.
 * INSERT OR IGNORE keeps the immutable revision row stable across logs.
 */
async function ensureFoodSeeded(
  food: CanonicalFood,
  nowIso: string,
  tx: SqlExecutor,
): Promise<void> {
  await run(
    `INSERT OR IGNORE INTO foods (
       id, created_at, updated_at, version, sync_status,
       catalog_key, food_revision, catalog_version, name, brand,
       serving_amount, serving_unit, grams_per_serving,
       calories_per_serving, protein_per_serving, carbs_per_serving,
       fat_per_serving, fiber_per_serving, created_by, is_verified
     ) VALUES (?, ?, ?, 1, 'synced', ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 1)`,
    [
      food.id,
      nowIso,
      nowIso,
      food.catalogKey,
      food.foodRevision,
      food.catalogVersion,
      food.name,
      food.servingAmount,
      food.servingUnit,
      food.gramsPerServing,
      food.caloriesPerServing,
      food.proteinPerServing,
      food.carbsPerServing,
      food.fatPerServing,
      food.fiberPerServing,
    ],
    tx,
  );
}

// ─── helpers ─────────────────────────────────────────────────────────────────

async function mustReadItem(id: string, tx: SqlExecutor): Promise<MealItemRow> {
  const row = await queryFirst<MealItemRow>(`SELECT * FROM meal_items WHERE id = ?`, [id], tx);
  if (!row) throw new Error('meal_item row disappeared mid-transaction');
  return row;
}

async function mealTypeOf(mealId: string, tx: SqlExecutor): Promise<MealTypeName> {
  const row = await queryFirst<{ type: MealTypeName }>(
    `SELECT type FROM meals WHERE id = ?`,
    [mealId],
    tx,
  );
  return row?.type ?? 'SNACK';
}

function rowSnapshot(row: MealItemRow): ServingSnapshot {
  return {
    foodNameSnapshot: row.food_name_snapshot,
    catalogKeySnapshot: row.catalog_key_snapshot,
    foodRevisionSnapshot: row.food_revision_snapshot,
    catalogVersionSnapshot: row.catalog_version_snapshot,
    servingAmountSnapshot: row.serving_amount_snapshot,
    servingUnitSnapshot: row.serving_unit_snapshot,
    gramsPerServingSnapshot: row.grams_per_serving_snapshot,
    caloriesPerServingSnapshot: row.calories_per_serving_snapshot,
    proteinPerServingSnapshot: row.protein_per_serving_snapshot,
    carbsPerServingSnapshot: row.carbs_per_serving_snapshot,
    fatPerServingSnapshot: row.fat_per_serving_snapshot,
    fiberPerServingSnapshot: row.fiber_per_serving_snapshot,
  };
}

/**
 * `catalogBlocked` carries the queue-side evidence that this row was parked by
 * CATALOG_REVISION_UNSUPPORTED. Without it a marked row is a true version
 * conflict — the safer default, because Conflict copy is report-only while the
 * catalog copy tells the user to remove and re-add the food (BUG-007).
 */
function syncStateOf(
  status: MealItemRow['sync_status'],
  catalogBlocked: boolean,
): MealItemSyncState {
  if (status === 'conflict') return catalogBlocked ? 'action_required' : 'conflict';
  if (status === 'synced') return 'synced';
  return 'pending';
}

function rowToLoggedItem(
  row: MealItemRow,
  mealType: MealTypeName,
  // The single-item write paths read back a row they just set to 'pending'.
  catalogBlocked = false,
): LoggedMealItem {
  const snapshot = rowSnapshot(row);
  return {
    id: row.id,
    mealType,
    foodId: row.food_id,
    catalogKey: row.catalog_key_snapshot,
    name: row.food_name_snapshot,
    servingCount: row.serving_count,
    serving: { amount: row.serving_amount_snapshot, unit: row.serving_unit_snapshot },
    gramsPerServing: row.grams_per_serving_snapshot,
    perServing: {
      calories: row.calories_per_serving_snapshot,
      proteinG: row.protein_per_serving_snapshot,
      carbsG: row.carbs_per_serving_snapshot,
      fatG: row.fat_per_serving_snapshot,
      fiberG: row.fiber_per_serving_snapshot,
    },
    consumed: itemConsumed(snapshot, row.serving_count),
    syncState: syncStateOf(row.sync_status, catalogBlocked),
    planned: row.plan_slot != null,
    loggedAt: row.created_at,
  };
}

function str(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function numOrNull(value: unknown): number | null {
  return typeof value === 'number' ? value : null;
}

/** One logged day's consumed-calorie total (user-local `date`). */
export interface DailyCalorieTotal {
  date: string;
  calories: number;
}

/**
 * Consumed-calorie total per logged day (ADR-P016 Slice 4c read surface).
 * Read-only: enumerates the user's non-deleted `nutrition_logs` dates and sums
 * each day's items via the pure `sumDailyTotals`. Used by the Progress
 * gathering service to build the deterministic weekly rollup input.
 */
export async function listDailyCalorieTotals(userId: string): Promise<DailyCalorieTotal[]> {
  const dateRows = await queryAll<{ date: string }>(
    `SELECT date FROM nutrition_logs WHERE user_id = ? AND deleted_at IS NULL ORDER BY date ASC`,
    [userId],
  );
  const totals: DailyCalorieTotal[] = [];
  for (const { date } of dateRows) {
    const items = await listLoggedItems(userId, date);
    totals.push({ date, calories: sumDailyTotals(items).calories });
  }
  return totals;
}

/**
 * Logged kcal, item count and meal slots used per day from `from` to `to`
 * (inclusive, user-local dates), for the day-to-day carry-over (ADR-P040
 * Addendum v11-B). Read-only; days with nothing logged are absent or have
 * `items: 0`.
 */
export async function listDayIntakes(
  userId: string,
  from: string,
  to: string,
): Promise<{ date: string; calories: number; items: number; meals: number }[]> {
  const dateRows = await queryAll<{ date: string }>(
    `SELECT DISTINCT date FROM nutrition_logs
      WHERE user_id = ? AND deleted_at IS NULL AND date >= ? AND date <= ?
      ORDER BY date ASC`,
    [userId, from, to],
  );
  const days: { date: string; calories: number; items: number; meals: number }[] = [];
  for (const { date } of dateRows) {
    const items = await listLoggedItems(userId, date);
    days.push({
      date,
      calories: sumDailyTotals(items).calories,
      items: items.length,
      meals: new Set(items.map((item) => item.mealType)).size,
    });
  }
  return days;
}
