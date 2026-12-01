import { useEffect, useMemo } from 'react';

import { useDashboardStore } from '@/features/dashboard/application/dashboard.store';
import { loadHomeData } from '@/features/dashboard/application/use-home-data';
import { useDietaryPreferenceStore } from '@/features/nutrition/application/dietary-preference.store';
import {
  lighterDishesFor,
  plannedFoodFilter,
  rebalanceToday,
} from '@/features/nutrition/application/meal-rebalance.service';
import { MEAL_SLOTS, type MealSlot } from '@/features/nutrition/domain/meal-plan';
import { useTodayRebalance } from '@/features/nutrition/presentation/use-today-rebalance';
import { useRealtimeWeek } from '@/features/weekly-plan/application/use-realtime-week';
import { useWeeklyPlanStore } from '@/features/weekly-plan/application/weekly-plan.store';
import { planStartDate } from '@/features/weekly-plan/domain/adherence';
import { planAsRoutine } from '@/features/weekly-plan/domain/plan-routine';
import { plannedSessionsOf } from '@/features/weekly-plan/domain/realtime-recalc';

import { answerRemaining, type RemainingAnswer } from '../domain/remaining';
import {
  answerSkipMeal,
  answerSkipWorkout,
  type SkipMealAnswer,
  type SkipWorkoutAnswer,
} from '../domain/skip';
import { answerSwap, type SwapAnswer } from '../domain/swap';

const ZERO = { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 };

export interface MissedWorkout {
  date: string;
  sessionKey: string;
  answer: SkipWorkoutAnswer;
}

export interface CoachToday {
  today: string;
  remaining: RemainingAnswer;
  /** Today's planned meals still open (not eaten, logged or skipped), in slot order. */
  openSlots: MealSlot[];
  /** What "Omitir" on an open meal would do (rebalance preview). */
  skipMeal: (slot: MealSlot) => SkipMealAnswer;
  /** This week's planned sessions up to today that no workout fulfilled. */
  missedWorkouts: MissedWorkout[];
  /** The engine's safe minimum for today. */
  floorCalories: number;
  /** Equivalent dishes for an open meal ("Cambia este plato"). */
  swapMeal: (slot: MealSlot) => SwapAnswer;
  /** The dish an open meal is swapped to today, if any. */
  swappedTo: (slot: MealSlot) => string | undefined;
}

/**
 * Today's data for "Pregúntale al Coach" (ADR-P053): the same stores and rules
 * Nutrición and Entrenamientos use (today's rebalance, R3 moves), read once.
 * The answers themselves are the pure rules in `../domain`. Null until today's
 * plan, log and targets are known.
 */
export function useCoachToday(): CoachToday | null {
  // Opened cold (a deep link, the app just launched) nothing else has loaded
  // today's plan, log, targets or exclusions: load what Inicio loads
  // (emulator, 2026-12-01).
  useEffect(() => {
    loadHomeData();
    void useDashboardStore.getState().refresh();
    void useDietaryPreferenceStore.getState().load();
  }, []);
  const rebalanced = useTodayRebalance();
  const revisions = useWeeklyPlanStore((s) => s.revisions);
  const routine = useMemo(
    () => (revisions.length > 0 ? planAsRoutine(revisions) : null),
    [revisions],
  );
  const week = useRealtimeWeek(routine);

  return useMemo(() => {
    const input = rebalanced?.input;
    if (!rebalanced || !input) return null;
    const { rebalance } = rebalanced;
    const planned = new Map(input.meals.map((meal) => [meal.slot, meal]));
    const openSlots = MEAL_SLOTS.filter(
      (slot) => planned.has(slot) && !input.closedSlots.has(slot),
    );
    const budgetOf = (slot: MealSlot) =>
      rebalance.meals.find((meal) => meal.slot === slot)?.totals.calories ??
      planned.get(slot)?.totals.calories ??
      0;
    const next = openSlots[0];
    const dishesFor = lighterDishesFor(input.country, plannedFoodFilter(input.preferences));
    const dishes = next ? dishesFor(next) : [];
    const remaining = answerRemaining({
      remainingCalories: rebalance.remainingCalories,
      next: next ? { slot: next, budgetCalories: budgetOf(next) } : null,
      dishes,
    });

    const skipMeal = (slot: MealSlot): SkipMealAnswer => {
      const preview = rebalanceToday({
        ...input,
        closedSlots: new Set([...input.closedSlots, slot]),
      });
      const others = openSlots
        .filter((other) => other !== slot)
        .map((other) => ({
          slot: other,
          calories: Math.round(
            preview.meals.find((meal) => meal.slot === other)?.totals.calories ??
              planned.get(other)?.totals.calories ??
              0,
          ),
        }));
      return answerSkipMeal({
        slot,
        consumedCalories: input.consumed.calories,
        othersAfterSkip: others,
        floorCalories: rebalanced.floorCalories ?? 0,
      });
    };

    const start = planStartDate(revisions);
    const fulfilled = new Set(week.progress.fulfilledDates);
    const missedWorkouts = plannedSessionsOf(routine, week.weekDates)
      .filter((session) => (start === null || session.date >= start) && session.date < week.today)
      .filter((session) => !fulfilled.has(session.date))
      .map((session) => ({
        date: session.date,
        sessionKey: session.sessionKey,
        answer: answerSkipWorkout({
          date: session.date,
          today: week.today,
          done: false,
          moves: week.moves,
        }),
      }));

    // "Cambia este plato": equivalence is measured against the saved plan's
    // meal, never a previous swap, so repeated swaps cannot drift.
    const original = new Map((rebalanced.plannedMeals ?? input.meals).map((m) => [m.slot, m]));
    const swappedTo = (slot: MealSlot) => rebalanced.swaps?.[slot];
    const swapMeal = (slot: MealSlot): SwapAnswer => {
      const meal = original.get(slot) ?? planned.get(slot);
      const current = swappedTo(slot);
      const answer = answerSwap({
        slot,
        current: { dishId: meal?.dishId, totals: meal?.totals ?? ZERO },
        dishes: dishesFor(slot),
      });
      return { ...answer, options: answer.options.filter((dish) => dish.dishId !== current) };
    };

    return {
      today: rebalanced.date,
      remaining,
      openSlots,
      skipMeal,
      missedWorkouts,
      floorCalories: rebalanced.floorCalories ?? 0,
      swapMeal,
      swappedTo,
    };
  }, [rebalanced, revisions, routine, week]);
}
