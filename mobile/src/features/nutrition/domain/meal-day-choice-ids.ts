import type { MealTypeName } from '@/shared/infrastructure/database/types';
import { uuidv5 } from '@/shared/infrastructure/uuidv5';

/**
 * The id of a person's choice for one meal on one day (FEATURE-032): a UUIDv5
 * of the user, the day and the meal, so every phone — and a reinstall — names
 * the SAME row, and the server refuses any other id for it.
 *
 * The namespace is fixed forever and equals the API's
 * `MEAL_DAY_CHOICE_UUID_NAMESPACE`; changing it would rename every row.
 */
export const MEAL_DAY_CHOICE_UUID_NAMESPACE = 'a6fbb317-99f0-486b-9a1a-07b32abeb92b';

export function mealDayChoiceIdFor(userId: string, date: string, slot: MealTypeName): string {
  return uuidv5(`meal_day_choice:${userId}:${date}:${slot}`, MEAL_DAY_CHOICE_UUID_NAMESPACE);
}
