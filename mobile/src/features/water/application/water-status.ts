import { getMyProfile } from '@/features/profile';

import type { WaterUnit } from '../domain/water';
import { latestWaterLoggedAt, listWaterLogs } from '../infrastructure/water-log.repository';

export interface WaterReminderStatus {
  /** The goal the person set, in ml. */
  readonly goalMl: number;
  readonly unit: WaterUnit;
  /** Drinks logged on `date`, in ml. */
  readonly loggedMl: number;
  /** The latest drink logged, any day, or `null`. */
  readonly lastLoggedAt: Date | null;
}

/**
 * What the water reminder reads (ADR-P050 Amendment 1), from the synced local
 * rows: `null` unless the person set their own goal (the suggestion never
 * triggers a reminder).
 */
export async function readWaterReminderStatus(
  userId: string,
  date: string,
): Promise<WaterReminderStatus | null> {
  const profile = await getMyProfile();
  const goalMl = profile?.waterGoalMl ?? null;
  if (goalMl === null || goalMl <= 0) return null;
  const [logs, lastIso] = await Promise.all([
    listWaterLogs(userId, date),
    latestWaterLoggedAt(userId),
  ]);
  const last = lastIso ? new Date(lastIso) : null;
  return {
    goalMl,
    unit: profile?.waterUnit ?? 'GLASS',
    loggedMl: logs.reduce((sum, log) => sum + log.ml, 0),
    lastLoggedAt: last && Number.isFinite(last.getTime()) ? last : null,
  };
}
