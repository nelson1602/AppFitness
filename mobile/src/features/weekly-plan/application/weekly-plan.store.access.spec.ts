import {
  configureEntitlementEnforcement,
  setEntitlementAccess,
} from '@/shared/application/entitlement-access';

import { pendingPlanChanges, regenerateCurrentWeek } from './weekly-plan.service';
import { useWeeklyPlanStore } from './weekly-plan.store';

jest.mock('@/features/authentication', () => ({
  bindStoreToSession: jest.fn(),
  isSessionCurrent: () => true,
  requireSessionSnapshot: () => ({ userId: 'u1' }),
}));
jest.mock('./weekly-plan.service', () => ({
  ensureCurrentWeekPlan: jest.fn(),
  loadWeekLogs: jest.fn(),
  loadWeekOffPlanSlots: jest.fn(),
  loadPastWeeks: jest.fn(),
  pendingPlanChanges: jest.fn(async () => ['targets']),
  regenerateCurrentWeek: jest.fn(),
}));
jest.mock('./dev-history-seed', () => ({ seedDevHistory: jest.fn() }));
jest.mock('@/features/nutrition/infrastructure/food-log.repository', () => ({
  logPlannedMeal: jest.fn(),
}));
jest.mock('@/shared/infrastructure/logging', () => ({ logError: jest.fn() }));

const current = { id: 'p1', userId: 'u1', weekStart: '2027-01-04' } as never;

// ADR-P034 Amendment A (FEATURE-023 S-A): no regeneration is offered or run.
describe('weekly plan changes without access', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useWeeklyPlanStore.setState({ current, pendingChanges: [] });
  });
  afterEach(() => configureEntitlementEnforcement(false));

  it('offers the change prompt while access is active', async () => {
    await expect(useWeeklyPlanStore.getState().checkForChanges()).resolves.toEqual(['targets']);
  });

  it('offers nothing and runs nothing in read-only', async () => {
    configureEntitlementEnforcement(true);
    setEntitlementAccess('u1', false);

    await expect(useWeeklyPlanStore.getState().checkForChanges()).resolves.toEqual([]);
    expect(pendingPlanChanges).not.toHaveBeenCalled();
    expect(useWeeklyPlanStore.getState().pendingChanges).toEqual([]);

    useWeeklyPlanStore.setState({ pendingChanges: ['targets'] as never });
    await expect(useWeeklyPlanStore.getState().confirmRegenerate()).resolves.toBe(false);
    expect(regenerateCurrentWeek).not.toHaveBeenCalled();
  });
});
