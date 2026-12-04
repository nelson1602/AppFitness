import { create } from 'zustand';

import { isSessionCurrent, requireSessionSnapshot } from '@/features/authentication';
import { logError } from '@/shared/infrastructure/logging';

import type { MealSlot } from '../domain/meal-plan';
import { listSkippedMeals, skipMeal, unskipMeal } from '../infrastructure/skipped-meals.repository';
import { ensureLegacyChoicesMoved } from './legacy-meal-choices';

/**
 * Today's skipped meals ("Omitir", ADR-P040 v10-B), for the rebalance. Synced
 * since FEATURE-032; `unskip` reopens a meal ("Deshacer").
 */
interface SkippedMealsState {
  key: string | null;
  slots: MealSlot[];
  load: (date: string) => Promise<void>;
  skip: (date: string, slot: MealSlot) => Promise<void>;
  unskip: (date: string, slot: MealSlot) => Promise<void>;
}

export const useSkippedMealsStore = create<SkippedMealsState>((set, get) => {
  /** Shown at once; the write follows. A failed write is logged and the day re-read. */
  const change = async (date: string, slot: MealSlot, skipped: boolean): Promise<void> => {
    try {
      const owner = requireSessionSnapshot();
      const key = `${owner.userId}|${date}`;
      const current = get().key === key ? get().slots : [];
      set({
        key,
        slots: skipped
          ? [...new Set([...current, slot])]
          : current.filter((candidate) => candidate !== slot),
      });
      const slots = skipped
        ? await skipMeal(owner.userId, date, slot)
        : await unskipMeal(owner.userId, date, slot);
      if (isSessionCurrent(owner)) set({ key, slots });
    } catch (error) {
      logError(skipped ? 'nutrition.skippedMeals.skip' : 'nutrition.skippedMeals.unskip', error);
      await get().load(date);
    }
  };

  return {
    key: null,
    slots: [],
    load: async (date) => {
      try {
        const owner = requireSessionSnapshot();
        await ensureLegacyChoicesMoved(owner.userId);
        const key = `${owner.userId}|${date}`;
        const slots = await listSkippedMeals(owner.userId, date);
        if (isSessionCurrent(owner)) set({ key, slots });
      } catch (error) {
        logError('nutrition.skippedMeals.load', error);
      }
    },
    skip: (date, slot) => change(date, slot, true),
    unskip: (date, slot) => change(date, slot, false),
  };
});
