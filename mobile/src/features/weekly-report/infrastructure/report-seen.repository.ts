import { queryFirst, run } from '@/shared/infrastructure/database';

/**
 * The last week whose report the person opened (ADR-P052 slice 2), so the
 * Inicio card stops offering it. A device preference, not health data: kept
 * locally per account and never synced.
 */
const keyOf = (userId: string): string => `weekly-report-seen:${userId}`;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function getSeenReportWeek(userId: string): Promise<string | null> {
  const row = await queryFirst<{ value: string }>(`SELECT value FROM app_metadata WHERE key = ?`, [
    keyOf(userId),
  ]);
  return row && ISO_DATE.test(row.value) ? row.value : null;
}

/** Records the opened week; an earlier week never replaces a later one. */
export async function markReportWeekSeen(userId: string, weekStart: string): Promise<string> {
  const seen = await getSeenReportWeek(userId);
  if (seen !== null && seen >= weekStart) return seen;
  await run(`INSERT OR REPLACE INTO app_metadata (key, value) VALUES (?, ?)`, [
    keyOf(userId),
    weekStart,
  ]);
  return weekStart;
}
