import type { MealMacros, MealPlanFood, MealSlot } from '@/features/nutrition/domain/meal-plan';

/**
 * "¿Qué como con las kcal que me quedan?" (ADR-P053, rule
 * `coach-ask-remaining@1.0.0`). Pure and deterministic; no language model.
 *
 * The next open meal's budget is what today's rebalance (`meal-rebalance`)
 * already gives it, never more than what is left of the day. Up to three
 * catalogue dishes for that meal, adapted to the person's exclusions, that fit
 * the budget (at most it, at least half of it) are offered, closest to the
 * budget first, then richest in protein. Nothing here can raise the day above
 * its target: a dish over the budget is never offered.
 */
export const COACH_ASK_REMAINING_RULE_VERSION = 'coach-ask-remaining@1.0.0';

/** At most this many dishes are offered. */
export const MAX_OPTIONS = 3;
/** A dish below this share of the budget leaves too much of the meal unplanned. */
export const MIN_BUDGET_SHARE = 0.5;

export interface DishOption {
  readonly dishId: string;
  readonly dishNameKey: string;
  readonly foods: readonly MealPlanFood[];
  readonly totals: MealMacros;
}

export interface RemainingInput {
  /** Today's target − consumed (may be negative). */
  readonly remainingCalories: number;
  /** The next open meal and the kcal the rebalance plans for it; null when none is open. */
  readonly next: { readonly slot: MealSlot; readonly budgetCalories: number } | null;
  /** The catalogue's dishes for that meal, already adapted to the person's exclusions. */
  readonly dishes: readonly DishOption[];
}

export type RemainingAnswer =
  | { readonly kind: 'covered'; readonly remainingCalories: number }
  | { readonly kind: 'noOpenMeal'; readonly remainingCalories: number }
  | {
      readonly kind: 'options';
      readonly slot: MealSlot;
      readonly budgetCalories: number;
      readonly remainingCalories: number;
      /** May be empty: the plan's own meal is then the answer. */
      readonly options: readonly DishOption[];
    };

export function answerRemaining(input: RemainingInput): RemainingAnswer {
  const remaining = Math.round(input.remainingCalories);
  if (remaining <= 0) return { kind: 'covered', remainingCalories: remaining };
  if (!input.next) return { kind: 'noOpenMeal', remainingCalories: remaining };

  const budget = Math.round(Math.min(input.next.budgetCalories, remaining));
  const options = input.dishes
    .filter(
      (dish) => dish.totals.calories <= budget && dish.totals.calories >= budget * MIN_BUDGET_SHARE,
    )
    .slice()
    .sort(
      (a, b) =>
        Math.abs(budget - a.totals.calories) - Math.abs(budget - b.totals.calories) ||
        b.totals.proteinG - a.totals.proteinG ||
        a.dishId.localeCompare(b.dishId),
    )
    .slice(0, MAX_OPTIONS);
  return {
    kind: 'options',
    slot: input.next.slot,
    budgetCalories: budget,
    remainingCalories: remaining,
    options,
  };
}
