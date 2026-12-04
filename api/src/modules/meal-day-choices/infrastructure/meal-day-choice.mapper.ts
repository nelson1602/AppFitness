import type { MealDayChoice } from '@prisma/client';

import type {
  MealDayChoiceRecord,
  MealDayChoiceSlot,
} from '../domain/meal-day-choice.types';

/**
 * Row → record and record → snake_case wire shape for `meal_day_choices`
 * (FEATURE-032). `sync_seq` is a BigInt in Postgres, a number here. `date`
 * goes out as the `YYYY-MM-DD` calendar string the client sent. Nothing here
 * is free text, so conflict snapshots need no redaction.
 */
export function mealDayChoiceRowToRecord(
  r: MealDayChoice,
): MealDayChoiceRecord {
  return {
    id: r.id,
    userId: r.userId,
    date: r.date,
    slot: r.slot as MealDayChoiceSlot,
    skipped: r.skipped,
    swapDishId: r.swapDishId,
    version: r.version,
    syncSeq: Number(r.syncSeq),
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    deletedAt: r.deletedAt,
  };
}

export function mealDayChoiceToWire(
  r: MealDayChoiceRecord,
): Record<string, unknown> {
  return {
    id: r.id,
    user_id: r.userId,
    date: r.date.toISOString().slice(0, 10),
    slot: r.slot,
    skipped: r.skipped,
    swap_dish_id: r.swapDishId,
    version: r.version,
    created_at: r.createdAt.toISOString(),
    updated_at: r.updatedAt.toISOString(),
    deleted_at: r.deletedAt ? r.deletedAt.toISOString() : null,
  };
}
