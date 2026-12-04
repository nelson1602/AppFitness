import { create } from 'zustand';

import { isSessionCurrent, requireSessionSnapshot } from '@/features/authentication';
import { logError } from '@/shared/infrastructure/logging';

import type { MealSlot } from '../domain/meal-plan';
import type { MealSwaps } from '../domain/meal-swap';
import { listMealSwaps, setMealSwap } from '../infrastructure/meal-swaps.repository';
import { ensureLegacyChoicesMoved } from './legacy-meal-choices';

/**
 * Today's dish swaps ("Cambia este plato", ADR-P053), for the plan and the
 * rebalance. Synced since FEATURE-032.
 */
interface MealSwapsState {
  /** `${userId}|${date}` the swaps belong to. */
  key: string | null;
  swaps: MealSwaps;
  load: (date: string) => Promise<void>;
  /** Swaps a meal to a dish (or back to the plan with null). */
  swap: (date: string, slot: MealSlot, dishId: string | null) => Promise<void>;
}

export const useMealSwapsStore = create<MealSwapsState>((set, get) => ({
  key: null,
  swaps: {},
  load: async (date) => {
    try {
      const owner = requireSessionSnapshot();
      await ensureLegacyChoicesMoved(owner.userId);
      const swaps = await listMealSwaps(owner.userId, date);
      if (isSessionCurrent(owner)) set({ key: `${owner.userId}|${date}`, swaps });
    } catch (error) {
      logError('nutrition.mealSwaps.load', error);
    }
  },
  swap: async (date, slot, dishId) => {
    try {
      const owner = requireSessionSnapshot();
      const key = `${owner.userId}|${date}`;
      // Shown at once; the write follows (a failure is logged, the next load corrects it).
      const current = get().key === key ? { ...get().swaps } : {};
      if (dishId) current[slot] = dishId;
      else delete current[slot];
      set({ key, swaps: current });
      const swaps = await setMealSwap(owner.userId, date, slot, dishId);
      if (isSessionCurrent(owner)) set({ key, swaps });
    } catch (error) {
      logError('nutrition.mealSwaps.swap', error);
      await get().load(date);
    }
  },
}));

/** The swaps of `date` for the signed-in account, or none. */
export function swapsFor(
  state: { key: string | null; swaps: MealSwaps },
  userId: string | null,
  date: string,
): MealSwaps {
  return state.key === `${userId}|${date}` ? state.swaps : {};
}
