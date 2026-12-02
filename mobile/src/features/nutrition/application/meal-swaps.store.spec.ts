import { swapsFor, useMealSwapsStore } from './meal-swaps.store';

const mockMeta = new Map<string, string>();
let mockUser = 'user-a';
let mockCurrent = true;

jest.mock('@/shared/infrastructure/database', () => ({
  queryFirst: jest.fn((_sql: string, [key]: string[]) =>
    Promise.resolve(mockMeta.has(key) ? { value: mockMeta.get(key) } : null),
  ),
  run: jest.fn((_sql: string, [key, value]: string[]) => {
    mockMeta.set(key, value);
    return Promise.resolve({ changes: 1, lastInsertRowId: 0 });
  }),
}));
jest.mock('@/features/authentication', () => ({
  requireSessionSnapshot: () => ({ userId: mockUser }),
  isSessionCurrent: () => mockCurrent,
}));
jest.mock('@/shared/infrastructure/logging', () => ({ logError: jest.fn() }));

const DAY = '2026-12-02';

beforeEach(() => {
  mockMeta.clear();
  mockUser = 'user-a';
  mockCurrent = true;
  useMealSwapsStore.setState({ key: null, swaps: {} });
});

/** "Cambia este plato" (ADR-P053): today's swaps, per account and day. */
describe('meal swaps store', () => {
  it('shows a swap at once and keeps it after a reload', async () => {
    await useMealSwapsStore.getState().swap(DAY, 'LUNCH', 'dish-a');
    expect(useMealSwapsStore.getState()).toMatchObject({
      key: `user-a|${DAY}`,
      swaps: { LUNCH: 'dish-a' },
    });

    useMealSwapsStore.setState({ key: null, swaps: {} });
    await useMealSwapsStore.getState().load(DAY);
    expect(useMealSwapsStore.getState().swaps).toEqual({ LUNCH: 'dish-a' });
  });

  it('goes back to the planned dish with null', async () => {
    await useMealSwapsStore.getState().swap(DAY, 'LUNCH', 'dish-a');
    await useMealSwapsStore.getState().swap(DAY, 'DINNER', 'dish-b');
    await useMealSwapsStore.getState().swap(DAY, 'LUNCH', null);
    expect(useMealSwapsStore.getState().swaps).toEqual({ DINNER: 'dish-b' });
  });

  it('does not publish another account’s swaps after a session change', async () => {
    await useMealSwapsStore.getState().swap(DAY, 'LUNCH', 'dish-a');
    useMealSwapsStore.setState({ key: null, swaps: {} });
    mockCurrent = false;
    await useMealSwapsStore.getState().load(DAY);
    expect(useMealSwapsStore.getState().swaps).toEqual({});
  });

  it('reads swaps only for the same account and day', () => {
    const state = { key: `user-a|${DAY}`, swaps: { SNACK: 'dish-c' } };
    expect(swapsFor(state, 'user-a', DAY)).toEqual({ SNACK: 'dish-c' });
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
    await useMealSwapsStore.getState().swap(DAY, 'LUNCH', 'dish-a');
    expect(logError).toHaveBeenCalledWith('nutrition.mealSwaps.load', expect.any(Error));
    expect(logError).toHaveBeenCalledWith('nutrition.mealSwaps.swap', expect.any(Error));
  });
});
