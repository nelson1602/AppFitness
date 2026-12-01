import { queryFirst, run } from '@/shared/infrastructure/database';

import type { MealSlot } from '../domain/meal-plan';
import type { MealSwaps } from '../domain/meal-swap';

/**
 * Dishes the person swapped today with "Cambia este plato" (ADR-P053, owner
 * decision 2). A device preference, like "Omitir": kept locally per account
 * and day and never synced; the saved plan is never edited.
 */
const keyOf = (userId: string, date: string): string => `meal-swaps:${userId}:${date}`;

const SLOTS: readonly MealSlot[] = ['BREAKFAST', 'LUNCH', 'SNACK', 'DINNER'];

export async function listMealSwaps(userId: string, date: string): Promise<MealSwaps> {
  const row = await queryFirst<{ value: string }>(`SELECT value FROM app_metadata WHERE key = ?`, [
    keyOf(userId, date),
  ]);
  if (!row) return {};
  try {
    const parsed: unknown = JSON.parse(row.value);
    if (!parsed || typeof parsed !== 'object') return {};
    const swaps: Partial<Record<MealSlot, string>> = {};
    for (const slot of SLOTS) {
      const dishId = (parsed as Record<string, unknown>)[slot];
      if (typeof dishId === 'string' && dishId !== '') swaps[slot] = dishId;
    }
    return swaps;
  } catch {
    return {};
  }
}

/** Sets (a dish id) or clears (null) the swap of one meal. */
export async function setMealSwap(
  userId: string,
  date: string,
  slot: MealSlot,
  dishId: string | null,
): Promise<MealSwaps> {
  const next: Partial<Record<MealSlot, string>> = { ...(await listMealSwaps(userId, date)) };
  if (dishId) next[slot] = dishId;
  else delete next[slot];
  await run(`INSERT OR REPLACE INTO app_metadata (key, value) VALUES (?, ?)`, [
    keyOf(userId, date),
    JSON.stringify(next),
  ]);
  return next;
}
