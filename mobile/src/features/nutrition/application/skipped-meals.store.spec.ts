import { ensureLegacyChoicesMoved } from './legacy-meal-choices';
import { useSkippedMealsStore } from './skipped-meals.store';

/** The synced table, faked in memory: `${user}|${date}` → skipped slots. */
const ORDER = ['BREAKFAST', 'LUNCH', 'SNACK', 'DINNER'];
const mockTable = new Map<string, Set<string>>();
let mockUser = 'user-a';
let mockCurrent = true;
let mockFailWrite = false;

jest.mock('../infrastructure/skipped-meals.repository', () => {
  const read = (key: string) => ORDER.filter((slot) => mockTable.get(key)?.has(slot));
  const write = (user: string, date: string, slot: string, skipped: boolean) => {
    if (mockFailWrite) return Promise.reject(new Error('Subscription required'));
    const key = `${user}|${date}`;
    const set = mockTable.get(key) ?? new Set<string>();
    if (skipped) set.add(slot);
    else set.delete(slot);
    mockTable.set(key, set);
    return Promise.resolve(read(key));
  };
  return {
    listSkippedMeals: jest.fn((user: string, date: string) =>
      Promise.resolve(read(`${user}|${date}`)),
    ),
    skipMeal: jest.fn((user: string, date: string, slot: string) => write(user, date, slot, true)),
    unskipMeal: jest.fn((user: string, date: string, slot: string) =>
      write(user, date, slot, false),
    ),
  };
});
jest.mock('./legacy-meal-choices', () => ({
  ensureLegacyChoicesMoved: jest.fn(() => Promise.resolve()),
}));
jest.mock('@/features/authentication', () => ({
  requireSessionSnapshot: () => ({ userId: mockUser }),
  isSessionCurrent: () => mockCurrent,
}));
jest.mock('@/shared/infrastructure/logging', () => ({ logError: jest.fn() }));

const DAY = '2026-11-11';

beforeEach(() => {
  jest.clearAllMocks();
  mockTable.clear();
  mockUser = 'user-a';
  mockCurrent = true;
  mockFailWrite = false;
  useSkippedMealsStore.setState({ key: null, slots: [] });
});

/** "Omitir" (ADR-P040 v10-B), per account and day, synced with an undo (FEATURE-032). */
describe('skipped meals', () => {
  it('shows a skip at once and keeps it after a reload', async () => {
    await useSkippedMealsStore.getState().skip(DAY, 'SNACK');
    expect(useSkippedMealsStore.getState()).toMatchObject({
      key: `user-a|${DAY}`,
      slots: ['SNACK'],
    });

    useSkippedMealsStore.setState({ key: null, slots: [] });
    await useSkippedMealsStore.getState().load(DAY);
    expect(useSkippedMealsStore.getState().slots).toEqual(['SNACK']);
  });

  it('"Deshacer" reopens the meal at once and after a reload', async () => {
    await useSkippedMealsStore.getState().skip(DAY, 'SNACK');
    await useSkippedMealsStore.getState().skip(DAY, 'LUNCH');
    await useSkippedMealsStore.getState().unskip(DAY, 'SNACK');
    expect(useSkippedMealsStore.getState().slots).toEqual(['LUNCH']);
    useSkippedMealsStore.setState({ key: null, slots: [] });
    await useSkippedMealsStore.getState().load(DAY);
    expect(useSkippedMealsStore.getState().slots).toEqual(['LUNCH']);
  });

  it('moves the phone-only skips of the account before the first read', async () => {
    await useSkippedMealsStore.getState().load(DAY);
    expect(ensureLegacyChoicesMoved).toHaveBeenCalledWith('user-a');
  });

  it('a refused write (read-only) is undone on screen by re-reading the day', async () => {
    mockFailWrite = true;
    await useSkippedMealsStore.getState().skip(DAY, 'DINNER');
    expect(useSkippedMealsStore.getState().slots).toEqual([]);
  });

  it('does not publish another account’s skips after a session change', async () => {
    await useSkippedMealsStore.getState().skip(DAY, 'LUNCH');
    useSkippedMealsStore.setState({ key: null, slots: [] });
    mockCurrent = false;
    await useSkippedMealsStore.getState().load(DAY);
    expect(useSkippedMealsStore.getState().slots).toEqual([]);
  });

  it('logs and carries on when there is no session', async () => {
    const { logError } = jest.requireMock('@/shared/infrastructure/logging');
    jest.requireMock('@/features/authentication').requireSessionSnapshot = () => {
      throw new Error('no session');
    };
    await useSkippedMealsStore.getState().load(DAY);
    await useSkippedMealsStore.getState().skip(DAY, 'SNACK');
    await useSkippedMealsStore.getState().unskip(DAY, 'SNACK');
    expect(logError).toHaveBeenCalledWith('nutrition.skippedMeals.load', expect.any(Error));
    expect(logError).toHaveBeenCalledWith('nutrition.skippedMeals.skip', expect.any(Error));
    expect(logError).toHaveBeenCalledWith('nutrition.skippedMeals.unskip', expect.any(Error));
  });
});
