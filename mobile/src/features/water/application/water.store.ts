import { create } from 'zustand';

import { isSessionCurrent, requireSessionSnapshot } from '@/features/authentication';
import { logError } from '@/shared/infrastructure/logging';

import { GLASS_ML } from '../domain/water';
import { readWaterGoal, writeWaterGoal } from '../infrastructure/water-goal.repository';
import { addGlass, loggedWaterMl, removeLatestGlass } from '../infrastructure/water-log.repository';

/**
 * Today's water logged by hand and the person's own goal (ADR-P048 amendment
 * 2), for the signed-in account. Writes run one after another, so fast taps
 * keep their order; the count moves at once and is re-read if a write fails.
 */
interface WaterState {
  userId: string | null;
  date: string | null;
  loggedMl: number;
  /** The person's own goal in ml; null = the suggestion. */
  goalOverrideMl: number | null;
  ready: boolean;
  load: (date: string) => Promise<void>;
  addGlass: (date: string) => Promise<void>;
  removeGlass: (date: string) => Promise<void>;
  setGoal: (ml: number | null) => Promise<void>;
}

let queue: Promise<void> = Promise.resolve();
const serialized = (task: () => Promise<void>): Promise<void> => {
  queue = queue.then(task, task);
  return queue;
};

export const useWaterStore = create<WaterState>((set, get) => ({
  userId: null,
  date: null,
  loggedMl: 0,
  goalOverrideMl: null,
  ready: false,

  load: async (date) => {
    try {
      const owner = requireSessionSnapshot();
      const [loggedMl, goalOverrideMl] = await Promise.all([
        loggedWaterMl(owner.userId, date),
        readWaterGoal(owner.userId),
      ]);
      if (isSessionCurrent(owner)) {
        set({ userId: owner.userId, date, loggedMl, goalOverrideMl, ready: true });
      }
    } catch (error) {
      logError('water.load', error);
    }
  },

  addGlass: (date) =>
    serialized(async () => {
      const owner = requireSessionSnapshot();
      if (get().userId === owner.userId && get().date === date) {
        set({ loggedMl: get().loggedMl + GLASS_ML });
      }
      try {
        await addGlass(owner.userId, date, new Date().toISOString());
      } catch (error) {
        logError('water.add', error);
        await get().load(date);
      }
    }),

  removeGlass: (date) =>
    serialized(async () => {
      const owner = requireSessionSnapshot();
      if (get().userId === owner.userId && get().date === date) {
        set({ loggedMl: Math.max(0, get().loggedMl - GLASS_ML) });
      }
      try {
        await removeLatestGlass(owner.userId, date);
      } catch (error) {
        logError('water.remove', error);
        await get().load(date);
      }
    }),

  setGoal: async (ml) => {
    try {
      const owner = requireSessionSnapshot();
      if (get().userId === owner.userId) set({ goalOverrideMl: ml });
      await writeWaterGoal(owner.userId, ml);
    } catch (error) {
      logError('water.goal', error);
    }
  },
}));
