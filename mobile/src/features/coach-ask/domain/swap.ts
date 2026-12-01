import type { MealMacros, MealSlot } from '@/features/nutrition/domain/meal-plan';

import type { DishOption } from './remaining';

/**
 * "Cambia este plato" (ADR-P053, rule `coach-ask-swap@1.0.0`). Pure and
 * deterministic; no language model.
 *
 * An equivalent dish is a catalogue dish for the same meal, adapted to the
 * person's exclusions, within ±10 % of the meal's kcal as planned today and
 * with at least 80 % of its protein. Up to three, closest in kcal first, then
 * richest in protein. Once applied, today's rebalance re-portions the other
 * open meals around it, so the day still never plans more than its target.
 */
export const COACH_ASK_SWAP_RULE_VERSION = 'coach-ask-swap@1.0.0';

export const SWAP_KCAL_TOLERANCE = 0.1;
export const SWAP_MIN_PROTEIN_SHARE = 0.8;
export const MAX_SWAP_OPTIONS = 3;

export interface SwapInput {
  readonly slot: MealSlot;
  /** The meal as planned for today (fitted or rebalanced portions). */
  readonly current: { readonly dishId?: string; readonly totals: MealMacros };
  readonly dishes: readonly DishOption[];
}

export interface SwapAnswer {
  readonly slot: MealSlot;
  readonly currentCalories: number;
  readonly options: readonly DishOption[];
}

export function answerSwap(input: SwapInput): SwapAnswer {
  const kcal = input.current.totals.calories;
  const protein = input.current.totals.proteinG;
  const options = input.dishes
    .filter(
      (dish) =>
        dish.dishId !== input.current.dishId &&
        Math.abs(dish.totals.calories - kcal) <= kcal * SWAP_KCAL_TOLERANCE &&
        dish.totals.proteinG >= protein * SWAP_MIN_PROTEIN_SHARE,
    )
    .slice()
    .sort(
      (a, b) =>
        Math.abs(a.totals.calories - kcal) - Math.abs(b.totals.calories - kcal) ||
        b.totals.proteinG - a.totals.proteinG ||
        a.dishId.localeCompare(b.dishId),
    )
    .slice(0, MAX_SWAP_OPTIONS);
  return { slot: input.slot, currentCalories: Math.round(kcal), options };
}
