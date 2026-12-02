import {
  configureEntitlementEnforcement,
  setEntitlementAccess,
} from '@/shared/application/entitlement-access';

import { useWeeklyReportStore } from './weekly-report.store';
import { loadWeeklyReports } from './weekly-report.service';

jest.mock('@/features/authentication', () => ({
  bindStoreToSession: jest.fn(),
  requireSessionSnapshot: () => ({ userId: 'u1', generation: 1 }),
  isSessionCurrent: () => true,
}));
jest.mock('./weekly-report.service', () => ({
  ...jest.requireActual('./weekly-report.service'),
  loadWeeklyReports: jest.fn(async () => ({ history: [], current: null })),
}));
jest.mock('../infrastructure/report-seen.repository', () => ({
  getSeenReportWeek: jest.fn(async () => null),
  markReportWeekSeen: jest.fn(async (_u: string, week: string) => week),
}));

const load = jest.mocked(loadWeeklyReports);
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(() => configureEntitlementEnforcement(false));

// Emulator 2026-12-01: a cold start loaded the reports before Pro access was
// known, so read-only's "Activar Pro" waited for the next screen focus.
describe('weekly report store follows Pro access', () => {
  it('reloads with the resolved access once it is known', async () => {
    configureEntitlementEnforcement(true);
    await useWeeklyReportStore.getState().load();
    expect(useWeeklyReportStore.getState().access).toBe('unknown');
    load.mockClear();

    setEntitlementAccess('u1', false);
    await flush();
    expect(load).toHaveBeenCalledWith('u1', 'denied', expect.any(Date));
    expect(useWeeklyReportStore.getState().access).toBe('denied');
  });

  it('does not load on its own before anything asked for the reports', async () => {
    useWeeklyReportStore.setState({ status: 'idle' });
    load.mockClear();
    configureEntitlementEnforcement(true);
    setEntitlementAccess('u1', true);
    await flush();
    expect(load).not.toHaveBeenCalled();
  });
});
