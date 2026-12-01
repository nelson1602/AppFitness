import type { LoggedWorkout, WeekLogs } from '@/features/weekly-plan/domain/adherence';
import { dayIndexInWeek, weekDates } from '@/features/weekly-plan/domain/week';
import type { PlanDay, WeeklyPlan } from '@/features/weekly-plan/domain/weekly-plan';

import {
  buildWeeklyReport,
  canFreeze,
  isReportDay,
  WEEKLY_REPORT_RULE_VERSION,
  type WeeklyReportInput,
} from './weekly-report';

const WEEK = '2026-11-23'; // a Monday

/** Training Mon/Wed/Fri, 4 meal slots a day. */
function day(date: string): PlanDay {
  const index = dayIndexInWeek(date);
  const training = [0, 2, 4].includes(index);
  return {
    date,
    workout: training
      ? {
          kind: 'TRAINING',
          sessionKey: `session.full_body_${[0, 2, 4].indexOf(index) + 1}`,
          focusKey: 'f',
          exercises: [],
        }
      : { kind: 'RECOVERY', recovery: 'FULL_REST' },
    meals: (['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'] as const).map((slot) => ({
      slot,
      foods: [],
      totals: { calories: 500, proteinG: 0, carbsG: 0, fatG: 0 },
    })),
  };
}

function plan(over: Partial<WeeklyPlan> = {}): WeeklyPlan {
  return {
    id: 'p1',
    userId: 'u1',
    weekStart: WEEK,
    revision: 1,
    effectiveFrom: WEEK,
    trigger: 'WEEKLY',
    loadStep: 1,
    inputsFingerprint: 'x',
    ruleVersions: {},
    plan: {
      contractVersion: 'weekly-plan@1',
      targets: { calories: 2000, proteinG: 150, carbsG: 200, fatG: 60, floorCalories: 1500 },
      inputs: {
        goal: 'FAT_LOSS',
        trainingDays: 3,
        equipment: [],
        injuries: [],
        movementsToAvoid: [],
        excludedFoods: [],
        excludedTags: [],
      },
      days: weekDates(WEEK).map(day),
    },
    notes: [],
    version: 1,
    syncStatus: 'synced',
    createdAt: '2026-11-23T08:00:00.000Z',
    updatedAt: '2026-11-23T08:00:00.000Z',
    ...over,
  };
}

const linked = (date: string, planDate: string, sessionKey: string, id: string): LoggedWorkout => ({
  id,
  localDate: date,
  finished: true,
  startedAt: `${date}T18:00:00.000Z`,
  planLink: { weeklyPlanId: 'p1', planSessionKey: sessionKey, planDate },
});

function logs(over: Partial<WeekLogs> = {}): WeekLogs {
  return {
    workouts: [],
    mealSlotsDone: new Set(),
    caloriesByDate: new Map(),
    weights: [],
    ...over,
  };
}

const input = (over: Partial<WeeklyReportInput> = {}): WeeklyReportInput => ({
  revisions: [plan()],
  logs: logs(),
  targetWeightKg: null,
  nextWeekNotes: [],
  status: 'final',
  ...over,
});

describe('weekly report (ADR-P052, weekly-report@1.0.0)', () => {
  it('is versioned and returns nothing for a week without a plan', () => {
    expect(buildWeeklyReport(input({ revisions: [] }))).toBeNull();
    expect(buildWeeklyReport(input())?.ruleVersion).toBe(WEEKLY_REPORT_RULE_VERSION);
    expect(WEEKLY_REPORT_RULE_VERSION).toBe('weekly-report@1.0.0');
  });

  it('breaks meal adherence down by slot, in screen order', () => {
    const done = new Set([
      ...weekDates(WEEK).map((date) => `${date}|BREAKFAST`),
      `${WEEK}|LUNCH`,
      '2026-11-24|LUNCH',
      '2026-11-25|DINNER',
    ]);
    const report = buildWeeklyReport(input({ logs: logs({ mealSlotsDone: done }) }));
    expect(report?.meals.slots).toEqual([
      { slot: 'BREAKFAST', planned: 7, done: 7, pct: 100 },
      { slot: 'LUNCH', planned: 7, done: 2, pct: 29 },
      { slot: 'SNACK', planned: 7, done: 0, pct: 0 },
      { slot: 'DINNER', planned: 7, done: 1, pct: 14 },
    ]);
    expect(report?.meals).toMatchObject({ planned: 28, done: 10, pct: 36 });
  });

  it('counts planned workouts done and extra workouts apart', () => {
    const report = buildWeeklyReport(
      input({
        logs: logs({
          workouts: [
            linked(WEEK, WEEK, 'session.full_body_1', 'w1'),
            { id: 'w2', localDate: '2026-11-24', finished: true, planLink: null },
            { id: 'w3', localDate: '2026-11-26', finished: false, planLink: null },
          ],
        }),
      }),
    );
    expect(report?.workouts).toMatchObject({ planned: 3, done: 1, extra: 1 });
  });

  it('averages the logged days against the target', () => {
    const report = buildWeeklyReport(
      input({
        logs: logs({
          caloriesByDate: new Map([
            [WEEK, 2000],
            ['2026-11-24', 2500],
            ['2026-11-25', 1900],
          ]),
        }),
      }),
    );
    expect(report?.calories).toEqual({
      average: 2133,
      target: 2000,
      daysInTarget: 2,
      loggedDays: 3,
    });
  });

  describe('weight against the goal', () => {
    const weights = [
      { date: '2026-11-20', weightKg: 82 },
      { date: '2026-11-28', weightKg: 81.4 },
    ];

    it('moving toward the goal', () => {
      const report = buildWeeklyReport(input({ logs: logs({ weights }), targetWeightKg: 75 }));
      expect(report?.weight).toEqual({
        changeKg: -0.6,
        latestKg: 81.4,
        targetKg: 75,
        remainingKg: 6.4,
        direction: 'toward',
      });
    });

    it('moving away from a gain goal', () => {
      const report = buildWeeklyReport(input({ logs: logs({ weights }), targetWeightKg: 85 }));
      expect(report?.weight.direction).toBe('away');
    });

    it('steady under 0.1 kg', () => {
      const report = buildWeeklyReport(
        input({
          logs: logs({
            weights: [
              { date: '2026-11-20', weightKg: 82 },
              { date: '2026-11-28', weightKg: 81.95 },
            ],
          }),
          targetWeightKg: 75,
        }),
      );
      expect(report?.weight.direction).toBe('steady');
    });

    it('without a weigh-in before the week, or without a goal, gives no direction', () => {
      const only = [{ date: '2026-11-28', weightKg: 81.4 }];
      expect(
        buildWeeklyReport(input({ logs: logs({ weights: only }), targetWeightKg: 75 }))?.weight,
      ).toEqual({
        changeKg: null,
        latestKg: 81.4,
        targetKg: 75,
        remainingKg: 6.4,
        direction: null,
      });
      expect(buildWeeklyReport(input({ logs: logs({ weights }) }))?.weight.direction).toBeNull();
    });

    it('no weigh-in at all', () => {
      expect(buildWeeklyReport(input({ targetWeightKg: 75 }))?.weight).toEqual({
        changeKg: null,
        latestKg: null,
        targetKg: 75,
        remainingKg: null,
        direction: null,
      });
    });
  });

  describe('what the Coach adjusted, each with its rule', () => {
    it('words the following week from its saved notes', () => {
      const report = buildWeeklyReport(
        input({
          nextWeekNotes: [
            { code: 'plan.progression.keep', params: { missed: 2 } },
            { code: 'plan.calories.closer', params: { days: 3 } },
            { code: 'plan.days.proposal', params: { days: 4 } },
            { code: 'plan.unknown' },
          ],
        }),
      );
      expect(report?.coach.filter((line) => line.code.startsWith('next.'))).toEqual([
        {
          code: 'next.progression.keep',
          params: { missed: 2 },
          ruleId: 'plan-progression@1.0.0',
        },
        { code: 'next.calories.closer', params: { days: 3 }, ruleId: 'plan-progression@1.0.0' },
        { code: 'next.days.proposal', params: { days: 4 }, ruleId: 'plan-days@1.0.0' },
      ]);
    });

    it('previews the following week with the same progression rule while it has no plan', () => {
      const done = logs({
        workouts: [
          linked(WEEK, WEEK, 'session.full_body_1', 'w1'),
          linked('2026-11-25', '2026-11-25', 'session.full_body_2', 'w2'),
          linked('2026-11-27', '2026-11-27', 'session.full_body_3', 'w3'),
        ],
        caloriesByDate: new Map(weekDates(WEEK).map((date) => [date, 2000])),
      });
      const report = buildWeeklyReport(
        input({ logs: done, nextWeekNotes: undefined, status: 'provisional' }),
      );
      expect(report?.status).toBe('provisional');
      expect(report?.coach).toEqual([
        { code: 'next.progression.up', params: { step: 2 }, ruleId: 'plan-progression@1.0.0' },
      ]);
    });

    it('says nothing about a following week that never had a plan', () => {
      const coach = buildWeeklyReport(input({ nextWeekNotes: null }))?.coach ?? [];
      expect(coach.filter((line) => line.code.startsWith('next.'))).toEqual([]);
    });

    it('lists confirmed plan updates and sessions done on another day, by date', () => {
      const change = plan({
        id: 'p2',
        revision: 2,
        trigger: 'CHANGE',
        effectiveFrom: '2026-11-26',
        notes: [{ code: 'plan.changed.goal' }, { code: 'plan.changed.targets' }],
      });
      const report = buildWeeklyReport(
        input({
          revisions: [plan(), change],
          logs: logs({
            workouts: [linked('2026-11-24', WEEK, 'session.full_body_1', 'w1')],
          }),
        }),
      );
      expect(report?.coach).toEqual([
        {
          code: 'week.moved',
          date: WEEK,
          params: { from: WEEK, to: '2026-11-24' },
          ruleId: 'realtime-recalc@1.0.0 R3',
        },
        // Wednesday's session was skipped too: moved, not done (Friday lost Sunday to it).
        {
          code: 'week.movedPending',
          date: '2026-11-25',
          params: { from: '2026-11-25', to: '2026-11-29' },
          ruleId: 'realtime-recalc@1.0.0 R3',
        },
        { code: 'week.updated.goal', date: '2026-11-26', ruleId: 'plan-update (ADR-P042 D3)' },
        { code: 'week.updated.targets', date: '2026-11-26', ruleId: 'realtime-recalc@1.0.0 R6' },
      ]);
    });

    it('lists a session as soon as the Coach moves it, before it is done', () => {
      // Monday skipped; Wednesday and Friday done: Monday ends up on Sunday.
      const report = buildWeeklyReport(
        input({
          logs: logs({
            workouts: [
              linked('2026-11-25', '2026-11-25', 'session.full_body_2', 'w2'),
              linked('2026-11-27', '2026-11-27', 'session.full_body_3', 'w3'),
            ],
          }),
        }),
      );
      expect(report?.coach.filter((line) => line.code.startsWith('week.'))).toEqual([
        {
          code: 'week.movedPending',
          date: WEEK,
          params: { from: WEEK, to: '2026-11-29' },
          ruleId: 'realtime-recalc@1.0.0 R3',
        },
      ]);
    });

    it('drops a move once another session takes that day', () => {
      // Nothing done all week: Sunday holds the earliest skipped session only.
      const report = buildWeeklyReport(input());
      expect(report?.coach.filter((line) => line.code.startsWith('week.'))).toEqual([
        {
          code: 'week.movedPending',
          date: WEEK,
          params: { from: WEEK, to: '2026-11-29' },
          ruleId: 'realtime-recalc@1.0.0 R3',
        },
      ]);
    });

    it('lists the move as done once the session is done on its new day', () => {
      const report = buildWeeklyReport(
        input({
          logs: logs({
            workouts: [
              linked('2026-11-29', WEEK, 'session.full_body_1', 'w1'),
              linked('2026-11-25', '2026-11-25', 'session.full_body_2', 'w2'),
              linked('2026-11-27', '2026-11-27', 'session.full_body_3', 'w3'),
            ],
          }),
        }),
      );
      expect(report?.coach.filter((line) => line.code.startsWith('week.'))).toEqual([
        {
          code: 'week.moved',
          date: WEEK,
          params: { from: WEEK, to: '2026-11-29' },
          ruleId: 'realtime-recalc@1.0.0 R3',
        },
      ]);
    });
  });

  it('is deterministic: the same inputs give the same report', () => {
    const a = buildWeeklyReport(input({ targetWeightKg: 75 }));
    const b = buildWeeklyReport(input({ targetWeightKg: 75 }));
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });
});

describe('report day and freezing', () => {
  it('opens on Sunday only', () => {
    expect(isReportDay('2026-11-29')).toBe(true);
    expect(isReportDay('2026-11-28')).toBe(false);
    expect(isReportDay('2026-11-30')).toBe(false);
  });

  it('freezes a past week once the next one has a plan, or has also ended', () => {
    expect(canFreeze('2026-11-23', '2026-11-30', true)).toBe(true);
    expect(canFreeze('2026-11-23', '2026-11-30', false)).toBe(false);
    expect(canFreeze('2026-11-16', '2026-11-30', false)).toBe(true);
    expect(canFreeze('2026-11-30', '2026-11-30', true)).toBe(false);
  });
});
