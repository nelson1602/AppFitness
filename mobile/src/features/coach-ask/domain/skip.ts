import type { MealSlot } from '@/features/nutrition/domain/meal-plan';
import type { SessionMove } from '@/features/weekly-plan/domain/realtime-recalc';

/**
 * "Me salté una comida / un entreno, ¿qué hago?" (ADR-P053, rule
 * `coach-ask-skip@1.0.0`). Pure and deterministic; no language model.
 *
 * A meal: what "Omitir" would do, from today's rebalance with that meal
 * closed — the other open meals and their new kcal. When the day would end
 * below the engine's safe minimum (`floorCalories`), the answer says so and
 * does not recommend skipping.
 *
 * A workout: what the plan already did with it (R3, `realtime-recalc`): moved
 * to a free day, no room left this week, or still ahead.
 */
export const COACH_ASK_SKIP_RULE_VERSION = 'coach-ask-skip@1.0.0';

export interface MealAfterSkip {
  readonly slot: MealSlot;
  readonly calories: number;
}

export interface SkipMealInput {
  readonly slot: MealSlot;
  readonly consumedCalories: number;
  /** The other open meals as the rebalance plans them once `slot` is skipped. */
  readonly othersAfterSkip: readonly MealAfterSkip[];
  /** The engine's safe minimum for the day. */
  readonly floorCalories: number;
}

export interface SkipMealAnswer {
  readonly slot: MealSlot;
  readonly others: readonly MealAfterSkip[];
  /** What the day adds up to if the other open meals are eaten as planned. */
  readonly dayCalories: number;
  /** The day would end under the safe minimum: skipping is not recommended. */
  readonly belowFloor: boolean;
  /** No other meal is open: what is not eaten today is not made up today. */
  readonly lastMeal: boolean;
}

export function answerSkipMeal(input: SkipMealInput): SkipMealAnswer {
  const others = input.othersAfterSkip.filter((meal) => meal.slot !== input.slot);
  const dayCalories = Math.round(
    input.consumedCalories + others.reduce((sum, meal) => sum + meal.calories, 0),
  );
  return {
    slot: input.slot,
    others,
    dayCalories,
    belowFloor: dayCalories < input.floorCalories,
    lastMeal: others.length === 0,
  };
}

export interface SkipWorkoutInput {
  /** The planned date of the session the person asks about. */
  readonly date: string;
  readonly today: string;
  /** Whether a workout fulfilled it. */
  readonly done: boolean;
  /** The week's moves (R3), done or pending. */
  readonly moves: readonly SessionMove[];
}

export type SkipWorkoutAnswer =
  | { readonly kind: 'done' }
  | { readonly kind: 'ahead' }
  | { readonly kind: 'moved'; readonly to: string; readonly today: boolean }
  | { readonly kind: 'noRoom' };

export function answerSkipWorkout(input: SkipWorkoutInput): SkipWorkoutAnswer {
  if (input.done) return { kind: 'done' };
  const move = input.moves.find((candidate) => candidate.from === input.date);
  if (move) return { kind: 'moved', to: move.to, today: move.to === input.today };
  if (input.date >= input.today) return { kind: 'ahead' };
  return { kind: 'noRoom' };
}
