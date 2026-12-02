import { queryAll, run } from '@/shared/infrastructure/database';

import type { WeeklyReport } from '../domain/weekly-report';

/**
 * Frozen weekly reports (ADR-P052, migration 011). Written once per account
 * and week and never rewritten: a later rule version leaves past weeks as they
 * were. Local only; erased with the account.
 */
interface ReportRow {
  week_start: string;
  report: string;
}

function parse(row: ReportRow): WeeklyReport | null {
  try {
    const report = JSON.parse(row.report) as WeeklyReport;
    return report && report.weekStart === row.week_start ? report : null;
  } catch {
    return null;
  }
}

/** Every frozen report of the account, newest week first. */
export async function listFrozenReports(userId: string): Promise<WeeklyReport[]> {
  const rows = await queryAll<ReportRow>(
    `SELECT week_start, report FROM weekly_reports WHERE user_id = ? ORDER BY week_start DESC`,
    [userId],
  );
  return rows.map(parse).filter((report): report is WeeklyReport => report !== null);
}

/** Freezes a final report; an existing one for that week is kept as it is. */
export async function freezeReport(
  userId: string,
  report: WeeklyReport,
  nowIso: string,
): Promise<void> {
  if (report.status !== 'final') throw new Error('Only a final weekly report is frozen');
  await run(
    `INSERT OR IGNORE INTO weekly_reports (user_id, week_start, rule_version, report, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    [userId, report.weekStart, report.ruleVersion, JSON.stringify(report), nowIso],
  );
}
