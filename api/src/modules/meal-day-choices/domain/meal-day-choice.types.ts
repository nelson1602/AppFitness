import { uuidv5 } from '../../nutrition/catalog/catalog-identity';

/**
 * Meal day choice sync entity (ADR-P040 Addendum v10-B B2 and ADR-P053 item 4,
 * as amended by FEATURE-032). One row per person, day and meal holding what
 * the person chose for that meal today: "Omitir" (`skipped`) and "Cambia este
 * plato" (`swap_dish_id`, the catalogue dish the meal shows instead of the
 * plan's). An overlay on the saved plan, which is never edited mid-week.
 *
 * The id is deterministic (UUIDv5 of user, day and meal), so every phone and a
 * reinstall name the same row: two devices never create two rows for one meal.
 *
 * WELLNESS data: synced normally, not field-encrypted, not audited. The
 * entity-type key matches the mobile sync_queue / SQLite table.
 */
export const MEAL_DAY_CHOICE_ENTITY_TYPE = 'meal_day_choices';

export const MEAL_DAY_CHOICE_SLOTS = [
  'BREAKFAST',
  'LUNCH',
  'SNACK',
  'DINNER',
] as const;
export type MealDayChoiceSlot = (typeof MEAL_DAY_CHOICE_SLOTS)[number];

/** A catalogue dish id (mirrors the DB CHECK); the catalogue lives on the phone. */
export const DISH_ID_PATTERN = /^[a-z0-9_]{1,64}$/;

/**
 * Fixed forever: changing it would rename every row. The mobile twin is
 * `MEAL_DAY_CHOICE_UUID_NAMESPACE` in `meal-day-choice-ids.ts`.
 */
export const MEAL_DAY_CHOICE_UUID_NAMESPACE =
  'a6fbb317-99f0-486b-9a1a-07b32abeb92b';

/** The one id a person's choice for that day and meal may have. */
export function mealDayChoiceIdFor(
  userId: string,
  date: string,
  slot: MealDayChoiceSlot,
): string {
  return uuidv5(
    `meal_day_choice:${userId}:${date}:${slot}`,
    MEAL_DAY_CHOICE_UUID_NAMESPACE,
  );
}

export interface MealDayChoiceRecord {
  id: string;
  userId: string;
  /** User-local calendar date (date-only). */
  date: Date;
  slot: MealDayChoiceSlot;
  skipped: boolean;
  /** The dish the meal was swapped to; null = the plan's dish. */
  swapDishId: string | null;
  version: number;
  syncSeq: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}
