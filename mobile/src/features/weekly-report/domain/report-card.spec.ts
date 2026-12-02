import { reportCardFor, type ReportCardInput } from './report-card';
import type { WeeklyReport } from './weekly-report';

const report = (weekStart: string, status: WeeklyReport['status'] = 'final') =>
  ({ weekStart, status }) as WeeklyReport;

const SUNDAY = '2026-11-29';
const MONDAY = '2026-11-30';
const TUESDAY = '2026-12-01';
const WEDNESDAY = '2026-12-02';

const input = (over: Partial<ReportCardInput> = {}): ReportCardInput => ({
  today: SUNDAY,
  access: 'allowed',
  current: report('2026-11-23', 'provisional'),
  history: [report('2026-11-16')],
  seenWeek: null,
  ...over,
});

describe('Inicio weekly report card (ADR-P052 slice 2)', () => {
  it('offers this week’s report on Sunday', () => {
    expect(reportCardFor(input())).toEqual({ kind: 'ready', weekStart: '2026-11-23' });
  });

  it('offers last week’s report on Monday and Tuesday, then stops', () => {
    const history = [report('2026-11-23'), report('2026-11-16')];
    for (const today of [MONDAY, TUESDAY]) {
      expect(reportCardFor(input({ today, current: null, history }))).toEqual({
        kind: 'ready',
        weekStart: '2026-11-23',
      });
    }
    expect(reportCardFor(input({ today: WEDNESDAY, current: null, history }))).toBeNull();
  });

  it('hides once that week’s report was opened, Sunday’s included', () => {
    expect(reportCardFor(input({ seenWeek: '2026-11-23' }))).toBeNull();
    const history = [report('2026-11-23')];
    expect(
      reportCardFor(input({ today: MONDAY, current: null, history, seenWeek: '2026-11-23' })),
    ).toBeNull();
  });

  it('shows nothing without a report to open', () => {
    expect(reportCardFor(input({ current: null }))).toBeNull();
    expect(reportCardFor(input({ today: MONDAY, current: null, history: [] }))).toBeNull();
  });

  it('read-only: one "Activar Pro" on Sunday, nothing on other days', () => {
    expect(reportCardFor(input({ access: 'denied', current: null }))).toEqual({ kind: 'locked' });
    expect(reportCardFor(input({ access: 'denied', today: MONDAY }))).toBeNull();
  });

  it('while access is unknown, nothing', () => {
    expect(reportCardFor(input({ access: 'unknown' }))).toBeNull();
  });
});
