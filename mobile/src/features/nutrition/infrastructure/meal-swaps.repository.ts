import type { MealSlot } from '../domain/meal-plan';
import type { MealSwaps } from '../domain/meal-swap';
import { changeDayChoice, listDayChoices, type MealDayChoice } from './meal-day-choices.repository';

/**
 * Dishes the person swapped today with "Cambia este plato" (ADR-P053 item 4).
 * Synced to the account since FEATURE-032: a swap is a field of the day's
 * meal choice (`meal-day-choices.repository.ts`). The saved plan is never
 * edited; the swap stays an overlay.
 */
function swapsOf(choices: readonly MealDayChoice[]): MealSwaps {
  const swaps: Partial<Record<MealSlot, string>> = {};
  for (const choice of choices) {
    if (choice.swapDishId) swaps[choice.slot] = choice.swapDishId;
  }
  return swaps;
}

export async function listMealSwaps(userId: string, date: string): Promise<MealSwaps> {
  return swapsOf(await listDayChoices(userId, date));
}

/** Sets (a dish id) or clears (null) the swap of one meal. */
export async function setMealSwap(
  userId: string,
  date: string,
  slot: MealSlot,
  dishId: string | null,
): Promise<MealSwaps> {
  return swapsOf(
    await changeDayChoice(userId, date, slot, (current) => ({ ...current, swapDishId: dishId })),
  );
}
