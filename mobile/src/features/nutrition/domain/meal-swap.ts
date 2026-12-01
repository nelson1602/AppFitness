import type { LighterDish } from './meal-rebalance';
import type { MealSlot } from './meal-plan';

/**
 * Today's dish swaps (ADR-P053 slice 2, "Cambia este plato"): an overlay on
 * the saved plan, never a write to it (ADR-P042 D2). A swapped meal shows,
 * rebalances and logs as the chosen catalogue dish at its household portion.
 * A swap whose dish is no longer offered (an exclusion added since) is
 * ignored and the planned meal stands.
 */
export type MealSwaps = Readonly<Partial<Record<MealSlot, string>>>;

export interface SwappableMeal {
  slot: MealSlot;
  dishId?: string;
  dishNameKey?: string;
}

export function applyMealSwaps<T extends SwappableMeal>(
  meals: readonly T[],
  swaps: MealSwaps,
  dishFor: (slot: MealSlot, dishId: string) => LighterDish | undefined,
): (T | (T & LighterDish & { swapped: true }))[] {
  return meals.map((meal) => {
    const dishId = swaps[meal.slot];
    const dish = dishId ? dishFor(meal.slot, dishId) : undefined;
    return dish ? { ...meal, ...dish, swapped: true as const } : meal;
  });
}
