import { getActiveGoal } from '@/features/profile/infrastructure/goal.repository';
import { loadWeekLogs } from '@/features/weekly-plan/application/weekly-plan.service';
import { addDays, localDateOf, weekStartOf } from '@/features/weekly-plan/domain/week';
import type { WeeklyPlan } from '@/features/weekly-plan/domain/weekly-plan';
import {
  listPastPlanRevisions,
  listWeekRevisions,
} from '@/features/weekly-plan/infrastructure/weekly-plan.repository';
import { getEntitlementAccess } from '@/shared/application/entitlement-access';

import {
  buildWeeklyReport,
  canFreeze,
  isReportDay,
  type WeeklyReport,
} from '../domain/weekly-report';
import { freezeReport, listFrozenReports } from '../infrastructure/weekly-report.repository';

/**
 * The Sunday Coach report's orchestration (ADR-P052). Reads go through
 * repositories; every rule is in the pure `buildWeeklyReport`.
 *
 * Pro (ADR-P034): with access, each ended week is frozen once and Sunday
 * shows this week's provisional report. Without it (read-only) nothing new is
 * frozen or previewed; frozen reports stay readable, and an ended week that
 * was never frozen is still shown from its saved plan and logs, as
 * "Semanas anteriores" always was, so nothing is hidden.
 */
export type ReportAccess = 'allowed' | 'denied' | 'unknown';

export interface WeeklyReports {
  /** Ended weeks, newest first. */
  history: WeeklyReport[];
  /** This week's provisional report on its Sunday, with access; otherwise null. */
  current: WeeklyReport | null;
}

/** Pro access for the account, from the entitlement boundary (ADR-P034 S-4). */
export function reportAccessFor(userId: string): ReportAccess {
  const access = getEntitlementAccess();
  if (access.mode === 'unregulated') return 'allowed';
  if (access.mode === 'checking' || access.userId !== userId) return 'unknown';
  return access.mode === 'active' ? 'allowed' : 'denied';
}

function byWeek(revisions: readonly WeeklyPlan[]): Map<string, WeeklyPlan[]> {
  const weeks = new Map<string, WeeklyPlan[]>();
  for (const revision of revisions) {
    weeks.set(revision.weekStart, [...(weeks.get(revision.weekStart) ?? []), revision]);
  }
  return weeks;
}

export async function loadWeeklyReports(
  userId: string,
  access: ReportAccess,
  now: Date = new Date(),
): Promise<WeeklyReports> {
  const today = localDateOf(now.toISOString());
  const currentWeekStart = weekStartOf(today);
  const [past, current, frozen, goal] = await Promise.all([
    listPastPlanRevisions(userId, currentWeekStart),
    listWeekRevisions(userId, currentWeekStart),
    listFrozenReports(userId),
    getActiveGoal(userId),
  ]);
  const allowed = access === 'allowed';
  const frozenByWeek = new Map(frozen.map((report) => [report.weekStart, report]));
  const weeks = byWeek([...past, ...current]);
  const toBuild = [...byWeek(past).keys()].filter((week) => !frozenByWeek.has(week));
  const wantsCurrent = allowed && current.length > 0 && isReportDay(today);

  const logs =
    toBuild.length > 0 || wantsCurrent
      ? await loadWeekLogs(
          userId,
          [...past, ...current].map((revision) => revision.id),
        )
      : null;
  const targetWeightKg = goal?.targetWeightKg ?? null;

  const built: WeeklyReport[] = [];
  for (const week of toBuild) {
    if (!logs) break;
    const next = [...(weeks.get(addDays(week, 7)) ?? [])].sort((a, b) => a.revision - b.revision);
    const nextEnded = addDays(week, 7) < currentWeekStart;
    const report = buildWeeklyReport({
      revisions: weeks.get(week) ?? [],
      logs,
      targetWeightKg,
      // The following week's real notes; none if it was skipped; a preview
      // (same rule) only while it may still be planned, and only with access.
      nextWeekNotes: next[0]?.notes ?? (nextEnded || !allowed ? null : undefined),
      status: 'final',
    });
    if (!report) continue;
    built.push(report);
    if (allowed && canFreeze(week, currentWeekStart, next.length > 0)) {
      await freezeReport(userId, report, now.toISOString());
    }
  }

  const history = [...frozen, ...built].sort((a, b) => b.weekStart.localeCompare(a.weekStart));
  const currentReport =
    wantsCurrent && logs
      ? buildWeeklyReport({
          revisions: current,
          logs,
          targetWeightKg,
          nextWeekNotes: undefined,
          status: 'provisional',
        })
      : null;
  return { history, current: currentReport };
}
