import {
  insertPlanRevision,
  listPastPlanRevisions,
  listWeekRevisions,
} from '../infrastructure/weekly-plan.repository';
import type { WeeklyPlan } from '../domain/weekly-plan';
import { gatherPlanContext, type PlanContext } from './plan-context';
import { dayIndexInWeek, weekStartOf } from '../domain/week';
import {
  listOffPlanSlots,
  listPlannedSlotsDone,
} from '@/features/nutrition/infrastructure/food-log.repository';
import {
  configureEntitlementEnforcement,
  setEntitlementAccess,
} from '@/shared/application/entitlement-access';
import {
  ensureCurrentWeekPlan,
  loadWeekLogs,
  loadWeekOffPlanSlots,
  pendingPlanChanges,
  regenerateCurrentWeek,
} from './weekly-plan.service';

jest.mock('@/features/authentication', () => ({
  getSession: () => ({ user: { id: 'u1' } }),
  bindStoreToSession: jest.fn(),
}));
jest.mock('../infrastructure/weekly-plan.repository', () => ({
  insertPlanRevision: jest.fn(),
  listPastPlanRevisions: jest.fn(),
  listWeekRevisions: jest.fn(),
}));
jest.mock('./plan-context', () => ({
  gatherPlanContext: jest.fn(),
  PLAN_RULE_VERSIONS: { engine: 'icoach-rules@1.4.0' },
}));
jest.mock('@/features/workout/infrastructure/workout.repository', () => ({
  listRecentWorkoutLogs: jest.fn().mockResolvedValue([]),
}));
jest.mock('@/features/nutrition/infrastructure/food-log.repository', () => ({
  listPlannedSlotsDone: jest.fn().mockResolvedValue([]),
  listOffPlanSlots: jest.fn().mockResolvedValue([]),
  listDailyCalorieTotals: jest.fn().mockResolvedValue([]),
  listLoggedItems: jest.fn().mockResolvedValue([]),
}));
jest.mock('@/features/progress/infrastructure/progress.repository', () => ({
  listBodyWeights: jest.fn().mockResolvedValue([]),
}));

const NOW = new Date(2026, 9, 28, 10); // Wednesday 28 Oct 2026, local time

const inputs = {
  goal: 'FAT_LOSS',
  trainingDays: 3,
  equipment: ['dumbbell'],
  injuries: [],
  movementsToAvoid: [],
  excludedFoods: [],
  excludedTags: [],
};

const context = (over: Partial<PlanContext['inputs']> = {}): PlanContext =>
  ({
    userId: 'u1',
    assessment: {},
    routine: {
      contractVersion: 'workout-routine-contract@1.0.0',
      ruleVersion: 'r',
      exerciseCatalogVersion: 'c',
      schedule: [
        { weekday: 'MONDAY', kind: 'TRAINING', sessionKey: 'session.full_body_1' },
        { weekday: 'TUESDAY', kind: 'RECOVERY', recovery: 'FULL_REST' },
        { weekday: 'WEDNESDAY', kind: 'TRAINING', sessionKey: 'session.full_body_2' },
        { weekday: 'THURSDAY', kind: 'RECOVERY', recovery: 'FULL_REST' },
        { weekday: 'FRIDAY', kind: 'TRAINING', sessionKey: 'session.full_body_3' },
        { weekday: 'SATURDAY', kind: 'RECOVERY', recovery: 'ACTIVE_RECOVERY' },
        { weekday: 'SUNDAY', kind: 'RECOVERY', recovery: 'FULL_REST' },
      ],
      sessions: [1, 2, 3].map((n) => ({
        key: `session.full_body_${n}`,
        focusKey: 'f',
        exercises: [],
      })),
      progression: [],
      explanationKeys: [],
    },
    mealPlan: { days: Array.from({ length: 15 }, () => ({ meals: [] })) },
    unrestrictedMealPlan: null,
    isExcluded: () => false,
    targets: { calories: 2000, proteinG: 150, carbsG: 200, fatG: 60, floorCalories: 1500 },
    inputs: { ...inputs, ...over },
    chosenTrainingDays: 5,
  }) as unknown as PlanContext;

const saved = (over: Partial<WeeklyPlan> = {}): WeeklyPlan =>
  ({
    id: 'p1',
    userId: 'u1',
    weekStart: '2026-10-26',
    revision: 1,
    effectiveFrom: '2026-10-26',
    trigger: 'WEEKLY',
    loadStep: 2,
    inputsFingerprint: 'x',
    ruleVersions: {},
    plan: { contractVersion: 'weekly-plan@1', targets: {}, inputs, days: [] },
    notes: [],
    ...over,
  }) as unknown as WeeklyPlan;

beforeEach(() => {
  jest.mocked(insertPlanRevision).mockReset();
  jest
    .mocked(insertPlanRevision)
    .mockImplementation(async (_user, input) =>
      saved({ ...input, id: 'new', revision: 1, plan: input.plan, trigger: input.trigger }),
    );
  jest.mocked(listWeekRevisions).mockReset().mockResolvedValue([]);
  jest.mocked(listPastPlanRevisions).mockReset().mockResolvedValue([]);
  jest
    .mocked(gatherPlanContext)
    .mockReset()
    .mockResolvedValue({ status: 'ready', context: context() });
});

describe('off-plan meal slots (ADR-P040 Addendum BUG-056)', () => {
  it("reads the week's off-plan slots, Monday to Sunday", async () => {
    jest.mocked(listOffPlanSlots).mockResolvedValueOnce(['2026-10-27|BREAKFAST']);
    await expect(loadWeekOffPlanSlots('u1', '2026-10-26')).resolves.toEqual([
      '2026-10-27|BREAKFAST',
    ]);
    expect(listOffPlanSlots).toHaveBeenCalledWith('u1', '2026-10-26', '2026-11-01');
  });

  it('S4: an off-plan slot never reaches meal adherence', async () => {
    jest.mocked(listOffPlanSlots).mockResolvedValue(['2026-10-27|BREAKFAST']);
    jest.mocked(listPlannedSlotsDone).mockResolvedValueOnce(['2026-10-27|LUNCH']);
    const logs = await loadWeekLogs('u1', ['plan-1']);
    expect([...logs.mealSlotsDone]).toEqual(['2026-10-27|LUNCH']);
    jest.mocked(listOffPlanSlots).mockResolvedValue([]);
  });
});

describe('ensureCurrentWeekPlan (ADR-P042 D2)', () => {
  it('never rebuilds a week that already has a plan', async () => {
    jest.mocked(listWeekRevisions).mockResolvedValue([saved()]);
    const result = await ensureCurrentWeekPlan(NOW);
    expect(result).toMatchObject({ status: 'ready', current: { id: 'p1' } });
    expect(gatherPlanContext).not.toHaveBeenCalled();
    expect(insertPlanRevision).not.toHaveBeenCalled();
  });

  // v10 Block A: the first week starts on the day the person starts.
  it('creates the first plan as FIRST_RUN, effective from the day it is created', async () => {
    await ensureCurrentWeekPlan(NOW);
    const input = jest.mocked(insertPlanRevision).mock.calls[0][1];
    expect(input).toMatchObject({
      weekStart: '2026-10-26',
      effectiveFrom: '2026-10-28',
      trigger: 'FIRST_RUN',
      loadStep: 0,
      notes: [],
    });
    expect(input.plan.days.map((day) => day.date)).toEqual([
      '2026-10-26',
      '2026-10-27',
      '2026-10-28',
      '2026-10-29',
      '2026-10-30',
      '2026-10-31',
      '2026-11-01',
    ]);
    expect(input.plan.days[0].workout).toMatchObject({
      kind: 'TRAINING',
      sessionKey: 'session.full_body_1',
    });
  });

  it("builds later weeks as WEEKLY, carrying last week's load step when sessions were missed", async () => {
    jest.mocked(listPastPlanRevisions).mockResolvedValue([
      saved({
        weekStart: '2026-10-19',
        effectiveFrom: '2026-10-19',
        loadStep: 2,
        plan: {
          contractVersion: 'weekly-plan@1',
          targets: { calories: 2000, proteinG: 0, carbsG: 0, fatG: 0, floorCalories: 1500 },
          inputs,
          days: ['19', '20', '21', '22', '23', '24', '25'].map((d, i) => ({
            date: `2026-10-${d}`,
            workout:
              i === 0
                ? {
                    kind: 'TRAINING',
                    sessionKey: 'session.full_body_1',
                    focusKey: 'f',
                    exercises: [],
                  }
                : { kind: 'RECOVERY', recovery: 'FULL_REST' },
            meals: [],
          })),
        },
      }),
    ]);
    await ensureCurrentWeekPlan(NOW);
    const input = jest.mocked(insertPlanRevision).mock.calls[0][1];
    expect(input.trigger).toBe('WEEKLY');
    expect(input.loadStep).toBe(2);
    expect(input.notes).toEqual(
      expect.arrayContaining([{ code: 'plan.progression.keep', params: { missed: 1 } }]),
    );
  });

  it('reports a gap without saving anything', async () => {
    jest.mocked(gatherPlanContext).mockResolvedValue({ status: 'gap' });
    expect(await ensureCurrentWeekPlan(NOW)).toEqual({ status: 'gap' });
    expect(insertPlanRevision).not.toHaveBeenCalled();
  });

  // ADR-P034 Amendment A (FEATURE-023 S-A): no plan is generated without access.
  describe('without access', () => {
    beforeEach(() => {
      configureEntitlementEnforcement(true);
      setEntitlementAccess('u1', false);
    });
    afterEach(() => configureEntitlementEnforcement(false));

    it('shows the latest saved week, as it was, and builds nothing', async () => {
      jest
        .mocked(listPastPlanRevisions)
        .mockResolvedValue([
          saved({ id: 'w2r1', weekStart: '2026-10-19', revision: 1 }),
          saved({ id: 'w2r2', weekStart: '2026-10-19', revision: 2 }),
          saved({ id: 'w1', weekStart: '2026-10-12' }),
        ]);

      const result = await ensureCurrentWeekPlan(NOW);

      expect(result).toMatchObject({ status: 'ready', current: { id: 'w2r2' } });
      expect(result.status === 'ready' && result.revisions.map((r) => r.id)).toEqual([
        'w2r1',
        'w2r2',
      ]);
      expect(gatherPlanContext).not.toHaveBeenCalled();
      expect(insertPlanRevision).not.toHaveBeenCalled();
    });

    it('reports a gap when nothing was ever saved', async () => {
      expect(await ensureCurrentWeekPlan(NOW)).toEqual({ status: 'gap' });
      expect(insertPlanRevision).not.toHaveBeenCalled();
    });

    it("still reads the frozen week's own plan when it exists", async () => {
      jest.mocked(listWeekRevisions).mockResolvedValue([saved()]);
      expect(await ensureCurrentWeekPlan(NOW)).toMatchObject({ current: { id: 'p1' } });
    });
  });
});

describe('regeneration after a confirmed change (ADR-P042 D3)', () => {
  it('names which deciding inputs changed', async () => {
    jest.mocked(gatherPlanContext).mockResolvedValue({
      status: 'ready',
      context: context({ trainingDays: 4, injuries: ['knee'] }),
    });
    expect(await pendingPlanChanges(saved(), NOW)).toEqual(['trainingDays', 'injuries']);
  });

  it('saves a CHANGE revision effective today and keeps the load step', async () => {
    await regenerateCurrentWeek(saved(), ['trainingDays'], NOW);
    expect(jest.mocked(insertPlanRevision).mock.calls[0][1]).toMatchObject({
      weekStart: '2026-10-26',
      effectiveFrom: '2026-10-28',
      trigger: 'CHANGE',
      loadStep: 2,
      notes: [{ code: 'plan.changed.trainingDays' }],
    });
  });

  it('resets the load step when injuries changed', async () => {
    await regenerateCurrentWeek(saved(), ['injuries'], NOW);
    expect(jest.mocked(insertPlanRevision).mock.calls[0][1].loadStep).toBe(0);
  });

  // ADR-P040 Addendum v10-A R6: a weigh-in or an evaluation change moved the targets.
  it('offers new targets when they moved enough and nothing else changed', async () => {
    jest.mocked(gatherPlanContext).mockResolvedValue({ status: 'ready', context: context() });
    const withTargets = (calories: number) =>
      saved({
        plan: {
          contractVersion: 'weekly-plan@1',
          targets: { calories, proteinG: 150, carbsG: 200, fatG: 60, floorCalories: 1500 },
          inputs,
          days: [],
        },
      });
    expect(await pendingPlanChanges(withTargets(2100), NOW)).toEqual(['targets']);
    expect(await pendingPlanChanges(withTargets(2030), NOW)).toEqual([]);

    jest.mocked(gatherPlanContext).mockResolvedValue({
      status: 'ready',
      context: context({ trainingDays: 4 }),
    });
    expect(await pendingPlanChanges(withTargets(2100), NOW)).toEqual(['trainingDays']);
  });

  it('saves new targets as a CHANGE revision from today', async () => {
    await regenerateCurrentWeek(saved(), ['targets'], NOW);
    expect(jest.mocked(insertPlanRevision).mock.calls[0][1]).toMatchObject({
      effectiveFrom: '2026-10-28',
      trigger: 'CHANGE',
      notes: [{ code: 'plan.changed.targets' }],
    });
  });
});

describe('training-days progression (ADR-P040 D11)', () => {
  const trainingWeek = (weekStart: string, days = 3) => {
    const dates = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(`${weekStart}T00:00:00.000Z`);
      d.setUTCDate(d.getUTCDate() + i);
      return d.toISOString().slice(0, 10);
    });
    return saved({
      id: `plan-${weekStart}`,
      weekStart,
      effectiveFrom: weekStart,
      plan: {
        contractVersion: 'weekly-plan@1',
        targets: { calories: 2000, proteinG: 0, carbsG: 0, fatG: 0, floorCalories: 1500 },
        inputs: { ...inputs, trainingDays: days },
        days: dates.map((date, i) => ({
          date,
          workout:
            i % 2 === 0 && i < days * 2
              ? {
                  kind: 'TRAINING',
                  sessionKey: `session.full_body_${i / 2 + 1}`,
                  focusKey: 'f',
                  exercises: [],
                }
              : { kind: 'RECOVERY', recovery: 'FULL_REST' },
          meals: [],
        })),
      },
    } as unknown as Partial<WeeklyPlan>);
  };
  // Workouts started from the plan (ADR-P042 D5 amended v10: only these fulfil it).
  const doneOn = (dates: string[]) =>
    dates.map((date) => {
      const weekStart = weekStartOf(date);
      const index = dayIndexInWeek(date);
      return {
        startedAt: new Date(`${date}T18:00:00`).toISOString(),
        finishedAt: new Date(`${date}T18:50:00`).toISOString(),
        planLink: {
          weeklyPlanId: `plan-${weekStart}`,
          planSessionKey: `session.full_body_${index / 2 + 1}`,
          planDate: date,
        },
      };
    });
  const proposal = { code: 'plan.days.proposal', params: { days: 4 } };

  it('proposes one more day after two strong weeks, keeping the earned days in force', async () => {
    jest
      .mocked(listPastPlanRevisions)
      .mockResolvedValue([trainingWeek('2026-10-12'), trainingWeek('2026-10-19')]);
    const { listRecentWorkoutLogs } = jest.requireMock(
      '@/features/workout/infrastructure/workout.repository',
    );
    jest
      .mocked(listRecentWorkoutLogs)
      .mockResolvedValueOnce(
        doneOn([
          '2026-10-12',
          '2026-10-14',
          '2026-10-16',
          '2026-10-19',
          '2026-10-21',
          '2026-10-23',
        ]),
      );

    await ensureCurrentWeekPlan(NOW);

    // The plan's own week rotates the routine (`icoach-workout-rules@1.4.0`)
    // and moves the meal rotation on (meal-rules@1.8.0).
    expect(gatherPlanContext).toHaveBeenCalledWith(NOW, {
      unlockedTrainingDays: 3,
      weekStart: '2026-10-26',
    });
    expect(jest.mocked(insertPlanRevision).mock.calls[0][1].notes).toContainEqual(proposal);
  });

  it('offers no day when one of the two weeks fell below 80 %', async () => {
    jest
      .mocked(listPastPlanRevisions)
      .mockResolvedValue([trainingWeek('2026-10-12'), trainingWeek('2026-10-19')]);
    const { listRecentWorkoutLogs } = jest.requireMock(
      '@/features/workout/infrastructure/workout.repository',
    );
    jest
      .mocked(listRecentWorkoutLogs)
      .mockResolvedValueOnce(doneOn(['2026-10-12', '2026-10-14', '2026-10-16', '2026-10-19']));

    await ensureCurrentWeekPlan(NOW);

    expect(jest.mocked(insertPlanRevision).mock.calls[0][1].notes).not.toContainEqual(proposal);
  });

  it('surfaces an open proposal through the change prompt', async () => {
    expect(await pendingPlanChanges(saved({ notes: [proposal] }), NOW)).toEqual(['moreDays']);
    expect(gatherPlanContext).toHaveBeenCalledWith(NOW, {
      unlockedTrainingDays: 3,
      weekStart: '2026-10-26',
    });
  });

  it('never offers more than the person chose', async () => {
    jest.mocked(gatherPlanContext).mockResolvedValue({
      status: 'ready',
      context: { ...context(), chosenTrainingDays: 3 },
    });
    expect(await pendingPlanChanges(saved({ notes: [proposal] }), NOW)).toEqual([]);
  });

  it('applies an accepted day from today', async () => {
    await regenerateCurrentWeek(saved({ notes: [proposal] }), ['moreDays'], NOW);
    expect(gatherPlanContext).toHaveBeenCalledWith(NOW, {
      unlockedTrainingDays: 4,
      weekStart: '2026-10-26',
    });
    expect(jest.mocked(insertPlanRevision).mock.calls[0][1]).toMatchObject({
      trigger: 'CHANGE',
      effectiveFrom: '2026-10-28',
      notes: [{ code: 'plan.changed.moreDays' }],
    });
  });

  it('carries an unanswered proposal into a revision made for another change', async () => {
    await regenerateCurrentWeek(saved({ notes: [proposal] }), ['equipment'], NOW);
    expect(gatherPlanContext).toHaveBeenCalledWith(NOW, {
      unlockedTrainingDays: 3,
      weekStart: '2026-10-26',
    });
    expect(jest.mocked(insertPlanRevision).mock.calls[0][1].notes).toEqual([
      { code: 'plan.changed.equipment' },
      proposal,
    ]);
  });
});
