import { dayIndexInWeek, previousWeekStart, weekStartOf } from '@/features/weekly-plan/domain/week';

import { isReportDay, type WeeklyReport } from './weekly-report';

/**
 * The Inicio card (ADR-P052 slice 2). Pure: which report, if any, the card
 * offers today.
 * - Sunday: this week's provisional report.
 * - Monday and Tuesday: last week's report.
 * - Until the person opens that week's report (`seenWeek`); never otherwise.
 * - Read-only on Sunday: one "Activar Pro" instead; while access is unknown,
 *   nothing.
 */
export type ReportCard = { kind: 'ready'; weekStart: string } | { kind: 'locked' } | null;

/** Monday = 0, Tuesday = 1: the days after Sunday the card still shows. */
const AFTER_SUNDAY_DAYS = 2;

export interface ReportCardInput {
  /** Device-local `YYYY-MM-DD`. */
  today: string;
  access: 'allowed' | 'denied' | 'unknown';
  current: WeeklyReport | null;
  history: readonly WeeklyReport[];
  /** The last week whose report the person opened, or null. */
  seenWeek: string | null;
}

export function reportCardFor(input: ReportCardInput): ReportCard {
  if (input.access === 'denied') return isReportDay(input.today) ? { kind: 'locked' } : null;
  if (input.access !== 'allowed') return null;

  if (isReportDay(input.today)) {
    const week = input.current?.weekStart;
    return week && week !== input.seenWeek ? { kind: 'ready', weekStart: week } : null;
  }
  if (dayIndexInWeek(input.today) < AFTER_SUNDAY_DAYS) {
    const lastWeek = previousWeekStart(weekStartOf(input.today));
    const report = input.history.find((candidate) => candidate.weekStart === lastWeek);
    return report && report.weekStart !== input.seenWeek
      ? { kind: 'ready', weekStart: report.weekStart }
      : null;
  }
  return null;
}
