import { queryFirst, run } from '@/shared/infrastructure/database';

import { WATER_GOAL_MAX_ML, WATER_GOAL_MIN_ML } from '../domain/water';

/**
 * The water goal as builds before ADR-P048 amendment 3 kept it: a device
 * preference in `app_metadata`, never synced. The goal now lives on the
 * synced profile (`user_profiles.water_goal_ml`); the water store moves a
 * goal found here onto the profile once and then clears this key.
 */
const keyOf = (userId: string): string => `water-goal-ml:${userId}`;

export async function readLegacyWaterGoal(userId: string): Promise<number | null> {
  const row = await queryFirst<{ value: string }>(`SELECT value FROM app_metadata WHERE key = ?`, [
    keyOf(userId),
  ]);
  const ml = Number(row?.value);
  return Number.isInteger(ml) && ml >= WATER_GOAL_MIN_ML && ml <= WATER_GOAL_MAX_ML ? ml : null;
}

/** Forgets the device copy once the profile holds the goal. */
export async function clearLegacyWaterGoal(userId: string): Promise<void> {
  await run(`DELETE FROM app_metadata WHERE key = ?`, [keyOf(userId)]);
}
