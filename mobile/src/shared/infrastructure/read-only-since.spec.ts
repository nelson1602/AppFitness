import { queryFirst, run } from '@/shared/infrastructure/database';

jest.mock('@/shared/infrastructure/database', () => ({
  queryFirst: jest.fn(() => Promise.resolve(null)),
  run: jest.fn(() => Promise.resolve()),
}));
jest.mock('@/shared/infrastructure/logging', () => ({ logError: jest.fn() }));

type Access = typeof import('../application/entitlement-access');
type Clock = typeof import('../application/view-clock');
type Tracking = typeof import('./read-only-since');

const A = '00000000-0000-4000-8000-00000000aaaa';
const NOW = new Date('2027-01-20T15:00:00.000Z');

/** One shared registry, so the tracker, the clock and access see each other. */
function fresh(): { access: Access; clock: Clock; tracking: Tracking } {
  let loaded!: { access: Access; clock: Clock; tracking: Tracking };
  jest.isolateModules(() => {
    /* eslint-disable @typescript-eslint/no-require-imports */
    loaded = {
      access: require('../application/entitlement-access'),
      clock: require('../application/view-clock'),
      tracking: require('./read-only-since'),
    };
    /* eslint-enable @typescript-eslint/no-require-imports */
  });
  return loaded;
}

const flush = () => new Promise<void>((resolve) => setImmediate(() => resolve()));

beforeEach(() => jest.clearAllMocks());

// ADR-P034 Amendment A item 3: the view clock's fallback when no expiry is known.
describe('"first seen read-only" (device-local, per account, never synced)', () => {
  it('records the first sighting once and keeps returning it', async () => {
    const { tracking } = fresh();
    await expect(tracking.readOnlySinceFor(A, NOW)).resolves.toBe(NOW.toISOString());
    expect(run).toHaveBeenCalledWith(expect.stringContaining('INSERT OR REPLACE'), [
      `readonly-since:${A}`,
      NOW.toISOString(),
    ]);

    jest.mocked(queryFirst).mockResolvedValueOnce({ value: '2027-01-02T00:00:00.000Z' });
    jest.mocked(run).mockClear();
    await expect(tracking.readOnlySinceFor(A, NOW)).resolves.toBe('2027-01-02T00:00:00.000Z');
    expect(run).not.toHaveBeenCalled();
  });

  it('freezes the clock on it when the provider reports no expiry', async () => {
    jest.mocked(queryFirst).mockResolvedValue({ value: '2027-01-02T00:00:00.000Z' });
    const { access, clock, tracking } = fresh();
    access.configureEntitlementEnforcement(true);
    const stop = tracking.startReadOnlySinceTracking();

    access.setEntitlementAccess(A, false);
    await flush();
    expect(clock.getViewNow(NOW).toISOString()).toBe('2027-01-02T00:00:00.000Z');
    stop();
    jest.mocked(queryFirst).mockResolvedValue(null);
  });

  it('reads nothing when the provider gave the expiry', async () => {
    const { access, tracking } = fresh();
    access.configureEntitlementEnforcement(true);
    const stop = tracking.startReadOnlySinceTracking();

    access.setEntitlementAccess(A, false, '2027-01-05T09:00:00.000Z');
    await flush();
    expect(queryFirst).not.toHaveBeenCalled();
    stop();
  });

  it('clears it as soon as access returns', async () => {
    const { access, clock, tracking } = fresh();
    access.configureEntitlementEnforcement(true);
    const stop = tracking.startReadOnlySinceTracking();
    clock.setReadOnlySince(A, '2027-01-02T00:00:00.000Z');

    access.setEntitlementAccess(A, true);
    await flush();
    expect(run).toHaveBeenCalledWith(expect.stringContaining('DELETE'), [`readonly-since:${A}`]);
    expect(clock.frozenInstant(NOW)).toBeNull();
    stop();
  });
});
