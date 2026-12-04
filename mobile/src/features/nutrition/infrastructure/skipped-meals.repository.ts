import type { MealSlot } from '../domain/meal-plan';
import { changeDayChoice, listDayChoices } from './meal-day-choices.repository';

/**
 * Meals the person chose to skip today ("Omitir", ADR-P040 v10-B). Synced to
 * the account since FEATURE-032: a skip is a field of the day's meal choice
 * (`meal-day-choices.repository.ts`), so a new phone or a reinstall restores
 * it, and the undo reopens the meal everywhere.
 */
const skippedOf = (choices: { slot: MealSlot; skipped: boolean }[]): MealSlot[] =>
  choices.filter((choice) => choice.skipped).map((choice) => choice.slot);

export async function listSkippedMeals(userId: string, date: string): Promise<MealSlot[]> {
  return skippedOf(await listDayChoices(userId, date));
}

export async function skipMeal(userId: string, date: string, slot: MealSlot): Promise<MealSlot[]> {
  return skippedOf(
    await changeDayChoice(userId, date, slot, (current) => ({ ...current, skipped: true })),
  );
}

/** FEATURE-032: "Deshacer" — the meal is open again and the rebalance includes it. */
export async function unskipMeal(
  userId: string,
  date: string,
  slot: MealSlot,
): Promise<MealSlot[]> {
  return skippedOf(
    await changeDayChoice(userId, date, slot, (current) => ({ ...current, skipped: false })),
  );
}
