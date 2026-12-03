import { create } from 'zustand';

import { isSessionCurrent, requireSessionSnapshot } from '@/features/authentication';
import { getMyProfile, saveMyProfile } from '@/features/profile';
import { logError } from '@/shared/infrastructure/logging';

import { quickAddMl, type WaterUnit } from '../domain/water';
import { clearLegacyWaterGoal, readLegacyWaterGoal } from '../infrastructure/water-goal.repository';
import {
  addWaterLog,
  deleteWaterLog,
  listWaterLogs,
  updateWaterLog,
  type WaterLog,
} from '../infrastructure/water-log.repository';

/**
 * Today's water and the person's goal and unit (ADR-P048 amendment 3), for
 * the signed-in account. Every write goes to SQLite and the sync queue in one
 * transaction (the repository), then the day is re-read, so Inicio, the goal
 * and anything derived from them change at once; auto-sync pushes it and a
 * pull (another phone, a reinstall) reloads it through `reload`.
 *
 * Writes run one after another so fast taps keep their order. A refused write
 * (read-only) or a failure leaves the day as stored.
 */
interface WaterState {
  userId: string | null;
  date: string | null;
  logs: WaterLog[];
  /** The person's own goal in ml; null = the suggestion. */
  goalOverrideMl: number | null;
  unit: WaterUnit;
  ready: boolean;
  load: (date: string) => Promise<void>;
  /** Re-reads the loaded day, goal and unit (after a pull). */
  reload: () => Promise<void>;
  /** The unit's quick button: +1 glass, +250 ml or +8 oz. */
  quickAdd: (date: string) => Promise<void>;
  /** An amount the person typed, already in ml. */
  addMl: (date: string, ml: number) => Promise<void>;
  /** "−1": deletes the day's latest drink. */
  removeLatest: (date: string) => Promise<void>;
  editLog: (id: string, ml: number) => Promise<void>;
  deleteLog: (id: string) => Promise<void>;
  setGoal: (ml: number | null) => Promise<void>;
  setUnit: (unit: WaterUnit) => Promise<void>;
}

let queue: Promise<void> = Promise.resolve();
const serialized = (task: () => Promise<void>): Promise<void> => {
  queue = queue.then(task, task);
  return queue;
};

/** A goal kept on the device by an older build moves onto the synced profile once. */
async function adoptLegacyGoal(userId: string, profileGoal: number | null): Promise<number | null> {
  const legacy = await readLegacyWaterGoal(userId);
  if (legacy === null) return profileGoal;
  if (profileGoal !== null) {
    await clearLegacyWaterGoal(userId);
    return profileGoal;
  }
  try {
    await saveMyProfile({ waterGoalMl: legacy });
    await clearLegacyWaterGoal(userId);
  } catch (error) {
    // Read-only, or no session: keep the device copy and try again next time.
    logError('water.adoptLegacyGoal', error);
  }
  return legacy;
}

export const useWaterStore = create<WaterState>((set, get) => {
  const readDay = async (date: string) => {
    const owner = requireSessionSnapshot();
    const logs = await listWaterLogs(owner.userId, date);
    if (isSessionCurrent(owner)) set({ userId: owner.userId, date, logs });
  };

  const write = (scope: string, date: string | null, task: (userId: string) => Promise<unknown>) =>
    serialized(async () => {
      try {
        await task(requireSessionSnapshot().userId);
      } catch (error) {
        logError(`water.${scope}`, error);
      }
      const day = date ?? get().date;
      if (day) await readDay(day).catch((error: unknown) => logError('water.read', error));
    });

  return {
    userId: null,
    date: null,
    logs: [],
    goalOverrideMl: null,
    unit: 'GLASS',
    ready: false,

    load: async (date) => {
      try {
        const owner = requireSessionSnapshot();
        const [logs, profile] = await Promise.all([
          listWaterLogs(owner.userId, date),
          getMyProfile(),
        ]);
        const goalOverrideMl = await adoptLegacyGoal(owner.userId, profile?.waterGoalMl ?? null);
        if (isSessionCurrent(owner)) {
          set({
            userId: owner.userId,
            date,
            logs,
            goalOverrideMl,
            unit: profile?.waterUnit ?? 'GLASS',
            ready: true,
          });
        }
      } catch (error) {
        logError('water.load', error);
      }
    },

    reload: async () => {
      const date = get().date;
      if (date !== null && get().ready) await get().load(date);
    },

    quickAdd: (date) =>
      write('add', date, (userId) =>
        addWaterLog(userId, { date, ml: quickAddMl(get().unit), source: 'QUICK' }),
      ),

    addMl: (date, ml) =>
      write('add', date, (userId) => addWaterLog(userId, { date, ml, source: 'MANUAL' })),

    removeLatest: (date) =>
      write('remove', date, async (userId) => {
        const latest = (await listWaterLogs(userId, date)).at(-1);
        if (latest) await deleteWaterLog(userId, latest.id);
      }),

    editLog: (id, ml) => write('edit', null, (userId) => updateWaterLog(userId, id, ml)),

    deleteLog: (id) => write('delete', null, (userId) => deleteWaterLog(userId, id)),

    setGoal: (ml) =>
      serialized(async () => {
        try {
          const saved = await saveMyProfile({ waterGoalMl: ml });
          set({ goalOverrideMl: saved.waterGoalMl });
        } catch (error) {
          logError('water.goal', error);
        }
      }),

    setUnit: (unit) =>
      serialized(async () => {
        try {
          const saved = await saveMyProfile({ waterUnit: unit });
          set({ unit: saved.waterUnit });
        } catch (error) {
          logError('water.unit', error);
        }
      }),
  };
});
