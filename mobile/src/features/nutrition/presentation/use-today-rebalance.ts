import { useEffect, useMemo } from 'react';

import { getSession } from '@/features/authentication';
import { useDashboardStore } from '@/features/dashboard/application/dashboard.store';
import { useCarryOver } from '@/features/dashboard/application/use-carry-over';
import { useTodayTargets } from '@/features/dashboard/application/use-today-targets';
import { useProfileStore } from '@/features/profile/application/profile.store';
import { useWeeklyPlanStore } from '@/features/weekly-plan/application/weekly-plan.store';
import { effectivePlanDay } from '@/features/weekly-plan/domain/adherence';
import type { CoachChange } from '@/features/weekly-plan/domain/realtime-recalc';
import { localDateOf } from '@/features/weekly-plan/domain/week';
import { useIsReadOnly } from '@/shared/application/view-clock';

import { useDietaryPreferenceStore } from '../application/dietary-preference.store';
import { useFoodLogStore } from '../application/food-log.store';
import {
  lighterDishesFor,
  plannedFoodFilter,
  rebalanceToday,
  type TodayRebalanceInput,
} from '../application/meal-rebalance.service';
import { swapsFor, useMealSwapsStore } from '../application/meal-swaps.store';
import { useSkippedMealsStore } from '../application/skipped-meals.store';
import { applyMealSwaps, type MealSwaps } from '../domain/meal-swap';
import type { LoggedMealItem } from '../domain/food-log';
import { closedMealSlots, offPlanSlotKeys } from '../domain/meal-slot-status';
import { MEAL_SLOTS, type MealMacros, type MealPlanFood, type MealSlot } from '../domain/meal-plan';
import type { ServingUnit } from '../domain/food-catalog';
import type { CarryOverMessage } from './carry-over-copy';
import type { DayRebalance } from '../domain/meal-rebalance';

export interface TodayRebalance {
  date: string;
  rebalance: DayRebalance;
  /** The latest food logged outside the plan today: what the iCoach adjusted for. */
  trigger: LoggedMealItem | null;
  skipped: readonly MealSlot[];
  /**
   * What "Lo comí" actually logged per meal today: an eaten meal shows these
   * portions (possibly rebalanced), not the plan's original ones.
   */
  eaten: Partial<Record<MealSlot, { foods: MealPlanFood[]; totals: MealMacros }>>;
  /** ADR-P040 Addendum v11-B: today's carry-over, for the day header. */
  carryOver: CarryOverMessage | null;
  /**
   * ADR-P053: what the rebalance was computed from, so "Pregúntale al Coach"
   * can preview a change (a skipped meal) with the same rule.
   */
  input?: TodayRebalanceInput;
  /** The engine's safe minimum for today (ADR-P040). */
  floorCalories?: number;
  /** ADR-P053 slice 2: today's dish swaps ("Cambia este plato"), already applied to `input.meals`. */
  swaps?: MealSwaps;
  /** Today's meals as the saved plan has them, before any swap (the swap's yardstick). */
  plannedMeals?: TodayRebalanceInput['meals'];
}

/**
 * Today's meal rebalance (ADR-P040 Addendum v10-B), recomputed from the local
 * stores on every log, edit or delete: offline and immediate, since the food
 * log writes locally first. Null until today's plan, log and targets are known.
 */
export function useTodayRebalance(): TodayRebalance | null {
  const today = localDateOf(new Date().toISOString());
  const revisions = useWeeklyPlanStore((s) => s.revisions);
  const current = useWeeklyPlanStore((s) => s.current);
  const mealSlotsDone = useWeeklyPlanStore((s) => s.mealSlotsDone);
  const logStatus = useFoodLogStore((s) => s.status);
  const logDate = useFoodLogStore((s) => s.date);
  const items = useFoodLogStore((s) => s.items);
  const totals = useFoodLogStore((s) => s.totals);
  const targets = useTodayTargets();
  const carryOver = useCarryOver();
  const profileCountry = useProfileStore((s) => s.profile?.country);
  const prefStatus = useDietaryPreferenceStore((s) => s.status);
  const preferences = useDietaryPreferenceStore((s) => s.preferences);
  const skippedKey = useSkippedMealsStore((s) => s.key);
  const skippedSlots = useSkippedMealsStore((s) => s.slots);
  const swapsKey = useMealSwapsStore((s) => s.key);
  const swapsState = useMealSwapsStore((s) => s.swaps);
  const userId = getSession()?.user.id ?? null;
  // ADR-P034 Amendment A: without access the plan shows as saved, unadjusted.
  const readOnly = useIsReadOnly();
  // FEATURE-032: skips and swaps are synced; each finished sync re-reads them,
  // so a choice made on another phone shows here too.
  const lastSyncedAt = useDashboardStore((s) => s.data?.sync.lastSyncedAt ?? null);

  useEffect(() => {
    void useSkippedMealsStore.getState().load(today);
    void useMealSwapsStore.getState().load(today);
  }, [today, userId, lastSyncedAt]);

  return useMemo(() => {
    if (readOnly) return null;
    if (!targets || !current || logStatus !== 'ready' || logDate !== today) return null;
    const effective = effectivePlanDay(revisions, today);
    if (!effective || effective.day.meals.length === 0) return null;
    const skipped = skippedKey === `${userId}|${today}` ? skippedSlots : [];
    // ADR-P040 Addendum BUG-056 S2: "Lo comí", "Registrado" and "Omitir" close a slot.
    const closedSlots = closedMealSlots(
      {
        date: today,
        eaten: new Set(mealSlotsDone),
        logged: new Set(offPlanSlotKeys(today, items)),
        skipped,
      },
      MEAL_SLOTS,
    );
    const country = effective.plan.plan.inputs.country ?? profileCountry;
    const activePreferences = prefStatus === 'ready' ? preferences : [];
    // ADR-P053 slice 2: a meal swapped with "Cambia este plato" is that dish today.
    const swaps = swapsFor({ key: swapsKey, swaps: swapsState }, userId, today);
    const dishes = lighterDishesFor(country, plannedFoodFilter(activePreferences));
    const meals = applyMealSwaps(effective.day.meals, swaps, (slot, dishId) =>
      dishes(slot).find((dish) => dish.dishId === dishId),
    );
    const input: TodayRebalanceInput = {
      meals,
      closedSlots,
      targetCalories: targets.calories,
      carryOverUp: targets.carryOver > 0,
      proteinTargetG: targets.proteinG,
      consumed: {
        calories: totals.calories,
        proteinG: totals.proteinG,
        carbsG: totals.carbsG,
        fatG: totals.fatG,
      },
      country,
      preferences: activePreferences,
    };
    const rebalance = rebalanceToday(input);
    const trigger =
      items
        .filter((item) => !item.planned)
        .sort((a, b) => (b.loggedAt ?? '').localeCompare(a.loggedAt ?? ''))[0] ?? null;
    return {
      date: today,
      rebalance,
      trigger,
      skipped,
      eaten: eatenBySlot(items),
      carryOver,
      input,
      floorCalories: effective.plan.plan.targets.floorCalories,
      swaps,
      plannedMeals: effective.day.meals,
    };
  }, [
    readOnly,
    targets,
    carryOver,
    current,
    logStatus,
    logDate,
    today,
    revisions,
    skippedKey,
    skippedSlots,
    swapsKey,
    swapsState,
    userId,
    mealSlotsDone,
    totals,
    profileCountry,
    prefStatus,
    preferences,
    items,
  ]);
}

/**
 * The iCoach's sentence for today's rebalance on Inicio (ADR-P040 v10-B), dated
 * by the food that caused it. Null when nothing changed or no food outside the
 * plan was logged today.
 */
export function rebalanceCoachChange(today: TodayRebalance | null): CoachChange | null {
  if (!today || today.rebalance.status === 'unchanged' || !today.trigger) return null;
  const at = Date.parse(today.trigger.loggedAt ?? '');
  if (!Number.isFinite(at)) return null;
  return {
    kind: 'mealsRebalanced',
    at,
    meals: today.rebalance.meals.map((meal) => meal.slot),
    food: today.trigger.name,
    foodBrand: today.trigger.brand ?? null,
    covered: today.rebalance.status === 'covered',
  };
}

/** The planned meals logged today ("Lo comí"), as plan lines, by meal. */
function eatenBySlot(items: readonly LoggedMealItem[]): TodayRebalance['eaten'] {
  const eaten: TodayRebalance['eaten'] = {};
  for (const item of items) {
    if (!item.planned) continue;
    const slot = item.mealType as MealSlot;
    const entry = eaten[slot] ?? {
      foods: [],
      totals: { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
    };
    entry.foods.push({
      foodId: item.catalogKey ?? item.foodId,
      name: item.name,
      servings: item.servingCount,
      serving: {
        amount: Math.round(item.serving.amount * item.servingCount * 10) / 10,
        unit: item.serving.unit as ServingUnit,
      },
      macros: {
        calories: Math.round(item.consumed.calories),
        proteinG: item.consumed.proteinG,
        carbsG: item.consumed.carbsG,
        fatG: item.consumed.fatG,
      },
    });
    entry.totals = {
      calories: entry.totals.calories + Math.round(item.consumed.calories),
      proteinG: Math.round((entry.totals.proteinG + item.consumed.proteinG) * 10) / 10,
      carbsG: Math.round((entry.totals.carbsG + item.consumed.carbsG) * 10) / 10,
      fatG: Math.round((entry.totals.fatG + item.consumed.fatG) * 10) / 10,
    };
    eaten[slot] = entry;
  }
  return eaten;
}
