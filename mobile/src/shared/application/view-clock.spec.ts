type Access = typeof import('./entitlement-access');
type Clock = typeof import('./view-clock');
type LocalDay = typeof import('./local-day');

const A = '00000000-0000-4000-8000-00000000aaaa';
const B = '00000000-0000-4000-8000-00000000bbbb';
const NOW = new Date('2027-01-20T15:00:00.000Z');

/** Fresh access projection, clock and local day per test (module state). */
function fresh(): { access: Access; clock: Clock; localDay: LocalDay } {
  let loaded!: { access: Access; clock: Clock; localDay: LocalDay };
  jest.isolateModules(() => {
    /* eslint-disable @typescript-eslint/no-require-imports */
    loaded = {
      access: require('./entitlement-access'),
      clock: require('./view-clock'),
      localDay: require('./local-day'),
    };
    /* eslint-enable @typescript-eslint/no-require-imports */
  });
  return loaded;
}

// ADR-P034 Amendment A item 3 (FEATURE-023 S-A).
describe('read-only view clock', () => {
  it('is the device clock with access, unregulated, or while checking', () => {
    const { access, clock } = fresh();
    expect(clock.frozenInstant(NOW)).toBeNull();
    expect(clock.getViewNow(NOW)).toBe(NOW);

    access.configureEntitlementEnforcement(true);
    access.beginEntitlementCheck(A);
    expect(clock.frozenInstant(NOW)).toBeNull();

    access.setEntitlementAccess(A, true);
    expect(clock.getViewNow(NOW)).toBe(NOW);
  });

  it('freezes on the provider expiry in read-only', () => {
    const { access, clock } = fresh();
    access.configureEntitlementEnforcement(true);
    access.setEntitlementAccess(A, false, '2027-01-05T09:00:00.000Z');

    expect(clock.getViewNow(NOW).toISOString()).toBe('2027-01-05T09:00:00.000Z');
  });

  it('falls back to the stored "first seen read-only" for the same account only', () => {
    const { access, clock } = fresh();
    access.configureEntitlementEnforcement(true);
    access.setEntitlementAccess(A, false);
    expect(clock.frozenInstant(NOW)).toBeNull();

    clock.setReadOnlySince(B, '2027-01-02T00:00:00.000Z');
    expect(clock.frozenInstant(NOW)).toBeNull();

    clock.setReadOnlySince(A, '2027-01-03T00:00:00.000Z');
    expect(clock.getViewNow(NOW).toISOString()).toBe('2027-01-03T00:00:00.000Z');
  });

  it('prefers the provider expiry over the fallback', () => {
    const { access, clock } = fresh();
    access.configureEntitlementEnforcement(true);
    clock.setReadOnlySince(A, '2027-01-03T00:00:00.000Z');
    access.setEntitlementAccess(A, false, '2027-01-05T09:00:00.000Z');

    expect(clock.getViewNow(NOW).toISOString()).toBe('2027-01-05T09:00:00.000Z');
  });

  it('never runs ahead of the real clock', () => {
    const { access, clock } = fresh();
    access.configureEntitlementEnforcement(true);
    access.setEntitlementAccess(A, false, '2027-03-01T00:00:00.000Z');

    expect(clock.getViewNow(NOW)).toEqual(NOW);
  });
});
