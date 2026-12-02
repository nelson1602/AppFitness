import { renderHook } from '@testing-library/react-native';

import { useCoachToday } from './use-coach-today';

const mockLoadHomeData = jest.fn();
const mockRefresh = jest.fn(async () => undefined);
const mockLoadPreferences = jest.fn(async () => undefined);

jest.mock('@/features/dashboard/application/use-home-data', () => ({
  loadHomeData: () => mockLoadHomeData(),
}));
jest.mock('@/features/dashboard/application/dashboard.store', () => ({
  useDashboardStore: { getState: () => ({ refresh: mockRefresh }) },
}));
jest.mock('@/features/nutrition/application/dietary-preference.store', () => ({
  useDietaryPreferenceStore: { getState: () => ({ load: mockLoadPreferences }) },
}));
jest.mock('@/features/nutrition/presentation/use-today-rebalance', () => ({
  useTodayRebalance: () => null,
}));
jest.mock('@/features/weekly-plan/application/weekly-plan.store', () => ({
  useWeeklyPlanStore: (select: (s: { revisions: never[] }) => unknown) => select({ revisions: [] }),
}));
jest.mock('@/features/weekly-plan/application/use-realtime-week', () => ({
  useRealtimeWeek: () => ({
    progress: { fulfilledDates: [] },
    moves: [],
    weekDates: [],
    today: '2026-12-03',
  }),
}));

// Emulator 2026-12-01: opened cold by a deep link, the screen said "El Coach
// necesita tu plan de hoy" because nothing had loaded today's data.
describe('Coach today, opened cold', () => {
  it('loads what Inicio loads, plus the targets and exclusions', async () => {
    const { result } = await renderHook(() => useCoachToday());
    expect(mockLoadHomeData).toHaveBeenCalledTimes(1);
    expect(mockRefresh).toHaveBeenCalledTimes(1);
    expect(mockLoadPreferences).toHaveBeenCalledTimes(1);
    expect(result.current).toBeNull();
  });
});
