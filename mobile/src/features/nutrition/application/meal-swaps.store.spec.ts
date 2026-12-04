import { ensureLegacyChoicesMoved } from './legacy-meal-choices';
import { swapsFor, useMealSwapsStore } from './meal-swaps.store';

/** The synced table, faked in memory: `${user}|${date}` → swaps. */
const mockTable = new Map<string, Record<string, string>>();
let mockUser = 'user-a';
let mockCurrent = true;
let mockFailWrite = false;

jest.mock('../infrastructure/meal-swaps.repository', () => ({
  listMealSwaps: jest.fn((user: string, date: string) =>
    Promise.resolve({ ...(mockTable.get(`${user}|${date}`) ?? {}) }),
  ),
  setMealSwap: jest.fn((user: string, date: string, slot: string, dishId: string | null) => {
    if (mockFailWrite) return Promise.reject(new Error('Subscription required'));
    const next = { ...(mockTable.get(`${user}|${date}`) ?? {}) };
    if (dishId) next[slot] = dishId;
    else delete next[slot];
    mockTable.set(`${user}|${date}`, next);
    return Promise.resolve({ ...next });
  }),
}));
jest.mock('./legacy-meal-choices', () => ({
  ensureLegacyChoicesMoved: jest.fn(() => Promise.resolve()),
}));
jest.mock('@/features/authentication', () => ({
  requireSessionSnapshot: () => ({ userId: mockUser }),
  isSessionCurrent: () => mockCurrent,
}));
jest.mock('@/shared/infrastructure/logging', () => ({ logError: jest.fn() }));

const DAY = '2026-12-02';

beforeEach(() => {
  jest.clearAllMocks();
  mockTable.clear();
  mockUser = 'user-a';
  mockCurrent = true;
  mockFailWrite = false;
  useMealSwapsStore.setState({ key: null, swaps: {} });
});

/** "Cambia este plato" (ADR-P053): today's swaps, per account and day, synced (FEATURE-032). */
describe('meal swaps store', () => {
  it('shows a swap at once and keeps it after a reload', async () => {
    await useMealSwapsStore.getState().swap(DAY, 'LUNCH', 'dish_a');
    expect(useMealSwapsStore.getState()).toMatchObject({
      key: `user-a|${DAY}`,
      swaps: { LUNCH: 'dish_a' },
    });

    useMealSwapsStore.setState({ key: null, swaps: {} });
    await useMealSwapsStore.getState().load(DAY);
    expect(useMealSwapsStore.getState().swaps).toEqual({ LUNCH: 'dish_a' });
  });

  it('moves the phone-only swaps of the account before the first read', async () => {
    await useMealSwapsStore.getState().load(DAY);
    expect(ensureLegacyChoicesMoved).toHaveBeenCalledWith('user-a');
  });

  it('goes back to the planned dish with null', async () => {
    await useMealSwapsStore.getState().swap(DAY, 'LUNCH', 'dish_a');
    await useMealSwapsStore.getState().swap(DAY, 'DINNER', 'dish_b');
    await useMealSwapsStore.getState().swap(DAY, 'LUNCH', null);
    expect(useMealSwapsStore.getState().swaps).toEqual({ DINNER: 'dish_b' });
  });

  it('a refused write (read-only) is undone on screen by re-reading the day', async () => {
    await useMealSwapsStore.getState().swap(DAY, 'LUNCH', 'dish_a');
    mockFailWrite = true;
    await useMealSwapsStore.getState().swap(DAY, 'DINNER', 'dish_b');
    expect(useMealSwapsStore.getState().swaps).toEqual({ LUNCH: 'dish_a' });
  });

  it('does not publish another account’s swaps after a session change', async () => {
    await useMealSwapsStore.getState().swap(DAY, 'LUNCH', 'dish_a');
    useMealSwapsStore.setState({ key: null, swaps: {} });
    mockCurrent = false;
    await useMealSwapsStore.getState().load(DAY);
    expect(useMealSwapsStore.getState().swaps).toEqual({});
  });

  it('reads swaps only for the same account and day', () => {
    const state = { key: `user-a|${DAY}`, swaps: { SNACK: 'dish_c' } };
    expect(swapsFor(state, 'user-a', DAY)).toEqual({ SNACK: 'dish_c' });
    expect(swapsFor(state, 'user-b', DAY)).toEqual({});
    expect(swapsFor(state, 'user-a', '2026-12-03')).toEqual({});
    expect(swapsFor(state, null, DAY)).toEqual({});
  });

  it('logs and carries on when there is no session', async () => {
    const { logError } = jest.requireMock('@/shared/infrastructure/logging');
    jest.requireMock('@/features/authentication').requireSessionSnapshot = () => {
      throw new Error('no session');
    };
    await useMealSwapsStore.getState().load(DAY);
    await useMealSwapsStore.getState().swap(DAY, 'LUNCH', 'dish_a');
    expect(logError).toHaveBeenCalledWith('nutrition.mealSwaps.load', expect.any(Error));
    expect(logError).toHaveBeenCalledWith('nutrition.mealSwaps.swap', expect.any(Error));
  });
});
