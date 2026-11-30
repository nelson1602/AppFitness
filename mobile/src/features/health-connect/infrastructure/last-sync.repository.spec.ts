import { queryFirst, run } from '@/shared/infrastructure/database';

import { readLastSync, writeLastSync, type HealthLastSync } from './last-sync.repository';

jest.mock('@/shared/infrastructure/database', () => ({
  queryFirst: jest.fn(),
  run: jest.fn(() => Promise.resolve()),
}));
jest.mock('./health-connect.client', () => ({
  HEALTH_READ_TYPES: ['Steps', 'ActiveCaloriesBurned', 'ExerciseSession', 'Hydration'],
}));

const SNAPSHOT: HealthLastSync = {
  day: '2026-11-15',
  syncedAt: '2026-11-15T20:30:00.000Z',
  totals: { steps: 8000, activeKcal: null, hydrationMl: 1500 },
  granted: ['Steps', 'Hydration'],
};

beforeEach(() => jest.clearAllMocks());

// ADR-P034 Amendment A item 5: the last totals read while access was active.
describe('Health Connect last-sync snapshot (device-local, per account, never synced)', () => {
  it("stores and reads back the account's own snapshot", async () => {
    await writeLastSync('u1', SNAPSHOT);
    expect(run).toHaveBeenCalledWith(expect.stringContaining('INSERT OR REPLACE'), [
      'health-last-sync:u1',
      JSON.stringify(SNAPSHOT),
    ]);

    jest.mocked(queryFirst).mockResolvedValueOnce({ value: JSON.stringify(SNAPSHOT) });
    await expect(readLastSync('u1')).resolves.toEqual(SNAPSHOT);
    expect(queryFirst).toHaveBeenCalledWith(expect.stringContaining('app_metadata'), [
      'health-last-sync:u1',
    ]);
  });

  it('reads nothing when there is no snapshot', async () => {
    jest.mocked(queryFirst).mockResolvedValueOnce(null);
    await expect(readLastSync('u1')).resolves.toBeNull();
  });

  it.each([
    ['not JSON', '{oops'],
    ['a bad day', JSON.stringify({ ...SNAPSHOT, day: '15/11/2026' })],
    ['a bad instant', JSON.stringify({ ...SNAPSHOT, syncedAt: 'yesterday' })],
    [
      'a negative total',
      JSON.stringify({ ...SNAPSHOT, totals: { ...SNAPSHOT.totals, steps: -1 } }),
    ],
    ['an unknown type', JSON.stringify({ ...SNAPSHOT, granted: ['HeartRate'] })],
    ['no totals', JSON.stringify({ ...SNAPSHOT, totals: null })],
  ])('treats %s as no snapshot', async (_label, value) => {
    jest.mocked(queryFirst).mockResolvedValueOnce({ value });
    await expect(readLastSync('u1')).resolves.toBeNull();
  });
});
