import { queryFirst, run } from '@/shared/infrastructure/database';

import { HEALTH_READ_TYPES, type DayTotals, type HealthReadType } from './health-connect.client';

/**
 * The last Health Connect totals read while access was active (ADR-P034
 * Amendment A item 5), kept so read-only can show them with their date as
 * "Última sincronización" without reading Health Connect again. One snapshot
 * per account, on this phone only, in `app_metadata` like the water goal and
 * the picked source. Never synced (ADR-P048 stands).
 */
export interface HealthLastSync {
  /** Device-local `YYYY-MM-DD` the totals are for. */
  readonly day: string;
  /** When they were read (ISO instant). */
  readonly syncedAt: string;
  readonly totals: DayTotals;
  readonly granted: HealthReadType[];
}

const keyOf = (userId: string): string => `health-last-sync:${userId}`;

const READ_TYPES: readonly HealthReadType[] = HEALTH_READ_TYPES;

const isCount = (value: unknown): value is number | null =>
  value === null || (typeof value === 'number' && Number.isFinite(value) && value >= 0);

/** Parses a stored snapshot; anything malformed reads as none. */
function parse(raw: string): HealthLastSync | null {
  try {
    const value = JSON.parse(raw) as Partial<HealthLastSync> | null;
    if (!value || typeof value !== 'object') return null;
    const { day, syncedAt, totals, granted } = value;
    if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
    if (typeof syncedAt !== 'string' || !Number.isFinite(Date.parse(syncedAt))) return null;
    if (!totals || typeof totals !== 'object') return null;
    if (!isCount(totals.steps) || !isCount(totals.activeKcal) || !isCount(totals.hydrationMl)) {
      return null;
    }
    if (!Array.isArray(granted) || !granted.every((type) => READ_TYPES.includes(type))) {
      return null;
    }
    return {
      day,
      syncedAt,
      totals: {
        steps: totals.steps,
        activeKcal: totals.activeKcal,
        hydrationMl: totals.hydrationMl,
      },
      granted: [...granted],
    };
  } catch {
    return null;
  }
}

export async function readLastSync(userId: string): Promise<HealthLastSync | null> {
  const row = await queryFirst<{ value: string }>(`SELECT value FROM app_metadata WHERE key = ?`, [
    keyOf(userId),
  ]);
  return row ? parse(row.value) : null;
}

export async function writeLastSync(userId: string, snapshot: HealthLastSync): Promise<void> {
  await run(`INSERT OR REPLACE INTO app_metadata (key, value) VALUES (?, ?)`, [
    keyOf(userId),
    JSON.stringify(snapshot),
  ]);
}
