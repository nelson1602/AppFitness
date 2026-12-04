import {
  DISH_ID_PATTERN,
  MEAL_DAY_CHOICE_SLOTS,
  type MealDayChoiceSlot,
} from './meal-day-choice.types';

/**
 * Meal day choice payload parsing (FEATURE-032). Only client-controlled fields
 * are read; `user_id`, `version`, `sync_seq` and the timestamps the server owns
 * are never trusted from the payload. Wire fields are snake_case and match the
 * mobile SQLite row. Checks mirror the DB CHECKs so a bad payload fails with a
 * clear message (the constraint stays the backstop).
 */

export interface MealDayChoiceState {
  skipped: boolean;
  swapDishId: string | null;
}

export interface MealDayChoiceCreateInput extends MealDayChoiceState {
  date: Date;
  slot: MealDayChoiceSlot;
}

/** An edit sends the meal's whole choice; the day and the meal never change. */
export type MealDayChoiceUpdateInput = MealDayChoiceState;

export function requireCalendarDate(value: unknown): Date {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error('date must be a YYYY-MM-DD calendar date');
  }
  const d = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) {
    throw new Error('date must be a valid calendar date');
  }
  return d;
}

export function requireSlot(value: unknown): MealDayChoiceSlot {
  if (
    typeof value !== 'string' ||
    !(MEAL_DAY_CHOICE_SLOTS as readonly string[]).includes(value)
  ) {
    throw new Error(`slot must be one of ${MEAL_DAY_CHOICE_SLOTS.join(', ')}`);
  }
  return value as MealDayChoiceSlot;
}

function requireSkipped(value: unknown): boolean {
  if (typeof value !== 'boolean') throw new Error('skipped must be a boolean');
  return value;
}

function requireDishId(value: unknown): string | null {
  if (value === null) return null;
  if (typeof value !== 'string' || !DISH_ID_PATTERN.test(value)) {
    throw new Error(
      'swap_dish_id must be null or a dish id (a-z, 0-9, _; up to 64)',
    );
  }
  return value;
}

function parseState(p: Record<string, unknown>): MealDayChoiceState {
  return {
    skipped: requireSkipped(p.skipped),
    swapDishId: requireDishId(p.swap_dish_id),
  };
}

export function parseMealDayChoiceCreate(
  p: Record<string, unknown>,
): MealDayChoiceCreateInput {
  return {
    date: requireCalendarDate(p.date),
    slot: requireSlot(p.slot),
    ...parseState(p),
  };
}

export function parseMealDayChoiceUpdate(
  p: Record<string, unknown>,
): MealDayChoiceUpdateInput {
  return parseState(p);
}
