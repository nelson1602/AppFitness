import { getActiveGoal } from '@/features/profile/infrastructure/goal.repository';
import { loadWeekLogs } from '@/features/weekly-plan/application/weekly-plan.service';
import { weekDates } from '@/features/weekly-plan/domain/week';
import type { WeeklyPlan } from '@/features/weekly-plan/domain/weekly-plan';
import {
  listPastPlanRevisions,
  listWeekRevisions,
} from '@/features/weekly-plan/infrastructure/weekly-plan.repository';
import {
  configureEntitlementEnforcement,
  setEntitlementAccess,
} from '@/shared/application/entitlement-access';

import type { WeeklyReport } from '../domain/weekly-report';
import { freezeReport, listFrozenReports } from '../infrastructure/weekly-report.repository';
import { loadWeeklyReports, reportAccessFor } from './weekly-report.service';

jest.mock('@/features/profile/infrastructure/goal.repository', () => ({
  getActiveGoal: jest.fn(),
}));
jest.mock('@/features/weekly-plan/application/weekly-plan.service', () => ({
  loadWeekLogs: jest.fn(),
}));
jest.mock('@/features/weekly-plan/infrastructure/weekly-plan.repository', () => ({
  listPastPlanRevisions: jest.fn(),
  listWeekRevisions: jest.fn(),
}));
jest.mock('../infrastructure/weekly-report.repository', () => ({
  listFrozenReports: jest.fn(),
  freezeReport: jest.fn(async () => undefined),
}));

const past = jest.mocked(listPastPlanRevisions);
const week = jest.mocked(listWeekRevisions);
const frozen = jest.mocked(listFrozenReports);
const freeze = jest.mocked(freezeReport);
const logs = jest.mocked(loadWeekLogs);

// Local noon, so the device-local date is the one written in any time zone.
const SATURDAY = new Date(2026, 11, 5, 12);
const SUNDAY = new Date(2026, 11, 6, 12);
// The week of SATURDAY and SUNDAY.
const THIS_WEEK = '2026-11-30';
const LAST_WEEK = '2026-11-23';
const TWO_AGO = '2026-11-16';

function plan(weekStart: string, over: Partial<WeeklyPlan> = {}): WeeklyPlan {
  return {
    id: `p-${weekStart}`,
    userId: 'u1',
    weekStart,
    revision: 1,
    effectiveFrom: weekStart,
    trigger: 'WEEKLY',
    loadStep: 0,
    inputsFingerprint: 'x',
    ruleVersions: {},
    plan: {
      contractVersion: 'weekly-plan@1',
      targets: { calories: 2000, proteinG: 0, carbsG: 0, fatG: 0, floorCalories: 1500 },
      inputs: {
        goal: 'FAT_LOSS',
        trainingDays: 0,
        equipment: [],
        injuries: [],
        movementsToAvoid: [],
        excludedFoods: [],
        excludedTags: [],
      },
      days: weekDates(weekStart).map((date) => ({
        date,
        workout: { kind: 'RECOVERY', recovery: 'FULL_REST' },
        meals: [
          { slot: 'LUNCH', foods: [], totals: { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 } },
        ],
      })),
    },
    notes: [],
    version: 1,
    syncStatus: 'synced',
    createdAt: '',
    updatedAt: '',
    ...over,
  };
}

const stored = (weekStart: string): WeeklyReport =>
  ({ weekStart, status: 'final', ruleVersion: 'weekly-report@1.0.0', score: 99 }) as WeeklyReport;

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(getActiveGoal).mockResolvedValue(null);
  frozen.mockResolvedValue([]);
  week.mockResolvedValue([]);
  logs.mockResolvedValue({
    workouts: [],
    mealSlotsDone: new Set(),
    caloriesByDate: new Map(),
    weights: [],
  });
});

describe('weekly reports (ADR-P052)', () => {
  it('freezes an ended week with the notes its following week was built with', async () => {
    past.mockResolvedValue([
      plan(TWO_AGO),
      plan(LAST_WEEK, { notes: [{ code: 'plan.progression.up', params: { step: 1 } }] }),
    ]);
    week.mockResolvedValue([
      plan(THIS_WEEK, { notes: [{ code: 'plan.calories.closer', params: { days: 2 } }] }),
    ]);
    const { history, current } = await loadWeeklyReports('u1', 'allowed', SATURDAY);
    expect(history.map((r) => r.weekStart)).toEqual([LAST_WEEK, TWO_AGO]);
    expect(history[0].coach.map((line) => line.code)).toEqual(['next.calories.closer']);
    expect(history[1].coach.map((line) => line.code)).toEqual(['next.progression.up']);
    expect(freeze).toHaveBeenCalledTimes(2);
    expect(current).toBeNull();
  });

  it('waits to freeze last week until this week has its plan, and previews meanwhile', async () => {
    past.mockResolvedValue([plan(LAST_WEEK)]);
    const { history } = await loadWeeklyReports('u1', 'allowed', SATURDAY);
    expect(history).toHaveLength(1);
    expect(freeze).not.toHaveBeenCalled();
  });

  it('says nothing about a following week that was skipped, and freezes', async () => {
    past.mockResolvedValue([plan(TWO_AGO)]);
    const { history } = await loadWeeklyReports('u1', 'allowed', SATURDAY);
    expect(history[0].coach).toEqual([]);
    expect(freeze).toHaveBeenCalledTimes(1);
  });

  it('reads a frozen week as it was frozen, without rebuilding it', async () => {
    past.mockResolvedValue([plan(LAST_WEEK)]);
    frozen.mockResolvedValue([stored(LAST_WEEK)]);
    const { history } = await loadWeeklyReports('u1', 'allowed', SATURDAY);
    expect(history).toEqual([stored(LAST_WEEK)]);
    expect(logs).not.toHaveBeenCalled();
    expect(freeze).not.toHaveBeenCalled();
  });

  it('opens this week’s provisional report on Sunday', async () => {
    past.mockResolvedValue([]);
    week.mockResolvedValue([plan(THIS_WEEK)]);
    expect((await loadWeeklyReports('u1', 'allowed', SATURDAY)).current).toBeNull();
    const { current } = await loadWeeklyReports('u1', 'allowed', SUNDAY);
    expect(current).toMatchObject({ weekStart: THIS_WEEK, status: 'provisional' });
  });

  describe('read-only (ADR-P034 Amendment A)', () => {
    it('keeps every past week readable but freezes and previews nothing', async () => {
      past.mockResolvedValue([plan(TWO_AGO), plan(LAST_WEEK)]);
      frozen.mockResolvedValue([stored(TWO_AGO)]);
      week.mockResolvedValue([plan(THIS_WEEK)]);
      const { history, current } = await loadWeeklyReports('u1', 'denied', SUNDAY);
      expect(history.map((r) => r.weekStart)).toEqual([LAST_WEEK, TWO_AGO]);
      expect(history[1]).toEqual(stored(TWO_AGO));
      expect(freeze).not.toHaveBeenCalled();
      expect(current).toBeNull();
    });

    it('does not preview the next week for an unfrozen week', async () => {
      past.mockResolvedValue([plan(LAST_WEEK)]);
      const { history } = await loadWeeklyReports('u1', 'denied', SATURDAY);
      expect(history[0].coach).toEqual([]);
    });

    it('while access is unknown, freezes nothing either', async () => {
      past.mockResolvedValue([plan(TWO_AGO)]);
      week.mockResolvedValue([plan(THIS_WEEK)]);
      const { current } = await loadWeeklyReports('u1', 'unknown', SUNDAY);
      expect(freeze).not.toHaveBeenCalled();
      expect(current).toBeNull();
    });
  });
});

describe('report access', () => {
  afterEach(() => configureEntitlementEnforcement(false));

  it('maps the entitlement boundary', () => {
    configureEntitlementEnforcement(false);
    expect(reportAccessFor('u1')).toBe('allowed');
    configureEntitlementEnforcement(true);
    expect(reportAccessFor('u1')).toBe('unknown');
    setEntitlementAccess('u1', true);
    expect(reportAccessFor('u1')).toBe('allowed');
    expect(reportAccessFor('u2')).toBe('unknown');
    setEntitlementAccess('u1', false);
    expect(reportAccessFor('u1')).toBe('denied');
  });
});
