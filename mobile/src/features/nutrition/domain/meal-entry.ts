import { looksComplete } from './carry-over';
import type { MealMacros, MealSlot } from './meal-plan';
import type { DayRebalance } from './meal-rebalance';

/**
 * "Registrar lo que comí" (ADR-P053 Amendment 1, rule `meal-entry@1.0.0`).
 *
 * A meal the person ate instead of the suggested one is entered food by food,
 * each with a portion in grams, millilitres or the food's household unit. Pure
 * and deterministic: what is stored is always a serving count of the catalogue
 * food (the synced `meal_items.serving_count`), and every unit shown is derived
 * from it, so no new column or API change is needed.
 *
 * - P1 Units: a food served in ml is entered in ml. Otherwise grams when the
 *   catalogue knows the gram weight of one serving (`unit: 'g'`, or a sourced
 *   `grams`), and the household unit when the serving is a household unit
 *   (unidad, taza, cda., cdta., rebanada) or the food is counted at the table
 *   (`pieceGrams`, e.g. guineos). A gram weight is never guessed: a food
 *   without one offers its household unit only.
 * - P2 Limits: grams and ml 1–2000, household units 0.25–30.
 * - P3 Totals: per-serving macros × servings, kcal whole, macros to 0.1 g.
 * - O1 After saving (`mealEntryOutcome`): with meals still open today, the
 *   rebalance (`meal-rebalance`) says what changed. With none left, the day is
 *   closed and the carry-over (`carry-over`) decides: a day over always moves
 *   to the next days; a day under only when it looks complete (C3); a day
 *   within `CLOSE_TO_TARGET_PCT` % of its target is on target.
 */
export const MEAL_ENTRY_RULE_VERSION = 'meal-entry@1.0.0';

export type PortionMode = 'household' | 'grams' | 'ml';

/** One catalogue serving, as the food's snapshot or catalogue row carries it. */
export interface PortionServing {
  amount: number;
  unit: string;
  /** Gram weight of the whole serving, when sourced (non-gram units only). */
  grams?: number | null;
}

/** P2: the amounts a portion may take, per mode. */
export const PORTION_LIMITS: Readonly<Record<PortionMode, { min: number; max: number }>> = {
  household: { min: 0.25, max: 30 },
  grams: { min: 1, max: 2000 },
  ml: { min: 1, max: 2000 },
};

/** O1: a closed day within this share of its target is on target. */
export const CLOSE_TO_TARGET_PCT = 5;

/** Grams in one serving, or null when the catalogue does not know it (P1). */
export function gramsPerServing(serving: PortionServing): number | null {
  if (serving.unit === 'g') return serving.amount > 0 ? serving.amount : null;
  if (serving.unit === 'ml') return null;
  return serving.grams != null && serving.grams > 0 ? serving.grams : null;
}

/** P1: the units a food may be entered in, the usual one first. */
export function portionModes(serving: PortionServing, pieceGrams?: number | null): PortionMode[] {
  if (serving.unit === 'ml') return ['ml'];
  const modes: PortionMode[] = [];
  if (serving.unit !== 'g' || (pieceGrams != null && pieceGrams > 0)) modes.push('household');
  if (gramsPerServing(serving) !== null) modes.push('grams');
  return modes;
}

const round = (value: number, places: number): number => {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
};

/** Size of one household unit in servings (a piece of a food weighed in grams, or the unit). */
function householdServings(serving: PortionServing, pieceGrams?: number | null): number | null {
  if (serving.unit === 'g') {
    return pieceGrams != null && pieceGrams > 0 && serving.amount > 0
      ? pieceGrams / serving.amount
      : null;
  }
  return serving.amount > 0 ? 1 / serving.amount : null;
}

/** An amount in a unit as the serving count to store; null when the unit does not apply. */
export function servingsFromAmount(
  mode: PortionMode,
  amount: number,
  serving: PortionServing,
  pieceGrams?: number | null,
): number | null {
  if (!(amount > 0)) return null;
  let servings: number | null = null;
  if (mode === 'ml') {
    servings = serving.unit === 'ml' && serving.amount > 0 ? amount / serving.amount : null;
  } else if (mode === 'grams') {
    const grams = gramsPerServing(serving);
    servings = grams === null ? null : amount / grams;
  } else {
    const one = householdServings(serving, pieceGrams);
    servings = one === null ? null : amount * one;
  }
  return servings === null ? null : round(servings, 4);
}

/** A stored serving count shown in a unit: grams and ml whole, household to 0.25. */
export function amountFromServings(
  mode: PortionMode,
  servings: number,
  serving: PortionServing,
  pieceGrams?: number | null,
): number | null {
  if (mode === 'ml') {
    return serving.unit === 'ml' ? Math.max(1, Math.round(servings * serving.amount)) : null;
  }
  if (mode === 'grams') {
    const grams = gramsPerServing(serving);
    return grams === null ? null : Math.max(1, Math.round(servings * grams));
  }
  const one = householdServings(serving, pieceGrams);
  if (one === null) return null;
  return Math.max(0.25, Math.round((servings / one) * 4) / 4);
}

/** P2: whether a typed amount may be saved in that unit. */
export function isValidAmount(mode: PortionMode, amount: number | null): amount is number {
  if (amount === null || !Number.isFinite(amount)) return false;
  const { min, max } = PORTION_LIMITS[mode];
  return amount >= min && amount <= max;
}

/** A typed amount: digits with a comma or a dot, or a trailing "½". Null otherwise. */
export function parsePortionAmount(text: string): number | null {
  const trimmed = text.trim();
  const half = trimmed.endsWith('½');
  const body = (half ? trimmed.slice(0, -1) : trimmed).trim().replace(',', '.');
  if (body === '') return half ? 0.5 : null;
  if (!/^\d+(\.\d+)?$/.test(body)) return null;
  return Number(body) + (half ? 0.5 : 0);
}

/** One food of the meal being entered: macros of ONE serving, and how many. */
export interface EntryLine {
  perServing: MealMacros;
  servings: number;
}

/** P3: the meal's running total. */
export function entryTotals(lines: readonly EntryLine[]): MealMacros {
  const sum = lines.reduce(
    (acc, line) => ({
      calories: acc.calories + line.perServing.calories * line.servings,
      proteinG: acc.proteinG + line.perServing.proteinG * line.servings,
      carbsG: acc.carbsG + line.perServing.carbsG * line.servings,
      fatG: acc.fatG + line.perServing.fatG * line.servings,
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
  );
  return {
    calories: Math.round(sum.calories),
    proteinG: round(sum.proteinG, 1),
    carbsG: round(sum.carbsG, 1),
    fatG: round(sum.fatG, 1),
  };
}

/** What the Coach did after the meal was saved (O1). */
export type MealEntryOutcome =
  | { kind: 'adjusted'; meals: MealSlot[]; unplacedCalories: number }
  | { kind: 'covered' }
  | { kind: 'unchanged' }
  | { kind: 'dayOver'; kcal: number }
  | { kind: 'dayUnder'; kcal: number }
  | { kind: 'dayOnTarget' }
  | { kind: 'dayLogged' };

export interface MealEntryOutcomeInput {
  rebalance: Pick<
    DayRebalance,
    'status' | 'meals' | 'targetCalories' | 'consumedCalories' | 'unplacedCalories'
  >;
  /** Meals still open today (not eaten, logged or skipped). */
  openSlots: number;
  /** Meal slots with food logged today. */
  mealsLogged: number;
}

export function mealEntryOutcome(input: MealEntryOutcomeInput): MealEntryOutcome {
  const { rebalance } = input;
  if (input.openSlots > 0) {
    if (rebalance.status === 'covered') return { kind: 'covered' };
    const meals = rebalance.meals
      .filter((meal) => meal.status !== 'fitted')
      .map((meal) => meal.slot);
    if (rebalance.status === 'adjusted' && meals.length > 0) {
      return { kind: 'adjusted', meals, unplacedCalories: rebalance.unplacedCalories };
    }
    return { kind: 'unchanged' };
  }
  const target = Math.round(rebalance.targetCalories);
  const consumed = Math.round(rebalance.consumedCalories);
  const difference = target - consumed;
  if (Math.abs(difference) * 100 <= target * CLOSE_TO_TARGET_PCT) return { kind: 'dayOnTarget' };
  if (difference < 0) return { kind: 'dayOver', kcal: -difference };
  return looksComplete(consumed, target, input.mealsLogged)
    ? { kind: 'dayUnder', kcal: difference }
    : { kind: 'dayLogged' };
}
