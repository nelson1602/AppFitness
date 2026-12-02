import {
  type AccessSourcesState,
  createAccessCombiner,
  trialAccessEndsAt,
  trialDaysLeft,
} from './access-sources';
import type { EntitlementAccessPublisher } from './subscription.store';

const A = 'account-a';
const B = 'account-b';
const NOW = Date.parse('2027-01-20T12:00:00.000Z');
const iso = (days: number) => new Date(NOW + days * 86_400_000).toISOString();

function target(): jest.Mocked<EntitlementAccessPublisher> {
  return { configure: jest.fn(), begin: jest.fn(), set: jest.fn(), reset: jest.fn() };
}

/** A combiner with the paywall switch on and a store-key build (item 12). */
function enforcing(out: EntitlementAccessPublisher, now: () => number) {
  const combiner = createAccessCombiner(out, now);
  combiner.setEnforced(true);
  combiner.configure(true);
  return combiner;
}

// ADR-P034 Amendment A items 1 and 2 (FEATURE-023 S-F).
describe('access combiner: store entitlement or app trial', () => {
  it('passes an active store entitlement straight through', () => {
    const out = target();
    const combiner = enforcing(out, () => NOW);
    combiner.begin(A);
    combiner.set(A, true);
    expect(out.set).toHaveBeenLastCalledWith(A, true);
  });

  it('is active during the app trial even without a store entitlement', () => {
    const out = target();
    const combiner = enforcing(out, () => NOW);
    combiner.begin(A);
    combiner.setTrial(A, iso(5));
    combiner.set(A, false);
    expect(out.set).toHaveBeenLastCalledWith(A, true);
  });

  it('stays "checking" while the trial is unknown, instead of flashing read-only', () => {
    const out = target();
    const combiner = enforcing(out, () => NOW);
    combiner.begin(A);
    combiner.set(A, false);
    expect(out.set).not.toHaveBeenCalled();

    combiner.setTrial(A, null);
    expect(out.set).toHaveBeenLastCalledWith(A, false);
  });

  it('goes read-only after the trial, frozen at the later of its end and the store expiry', () => {
    const out = target();
    const combiner = enforcing(out, () => NOW);
    combiner.begin(A);
    combiner.setTrial(A, iso(-10));
    combiner.set(A, false, iso(-2));
    expect(out.set).toHaveBeenLastCalledWith(A, false, iso(-2));

    combiner.set(A, false, iso(-20));
    expect(out.set).toHaveBeenLastCalledWith(A, false, iso(-10));
  });

  it('keeps the known trial across a new provider read for the same account', () => {
    const out = target();
    const combiner = enforcing(out, () => NOW);
    combiner.setTrial(A, iso(3));
    combiner.begin(A);
    combiner.set(A, false);
    expect(out.set).toHaveBeenLastCalledWith(A, true);
  });

  it("never lends one account's trial to another", () => {
    const out = target();
    const combiner = enforcing(out, () => NOW);
    combiner.begin(A);
    combiner.setTrial(A, iso(3));
    combiner.begin(B);
    combiner.set(B, false);
    expect(out.set).not.toHaveBeenCalledWith(B, true);

    combiner.setTrial(A, iso(3));
    expect(out.set).not.toHaveBeenCalledWith(B, true);
  });

  it('forgets the account on reset, but keeps the server-wide switch', () => {
    const out = target();
    const combiner = enforcing(out, () => NOW);
    combiner.begin(A);
    combiner.setTrial(A, iso(3));
    combiner.reset();
    expect(out.reset).toHaveBeenCalled();
    expect(combiner.state.getState()).toEqual({
      userId: null,
      provider: null,
      trial: undefined,
      enforced: true,
    });
  });

  it('ends the trial on the next re-check once its end has passed', () => {
    const out = target();
    let now = NOW;
    const combiner = enforcing(out, () => now);
    combiner.begin(A);
    combiner.setTrial(A, iso(1));
    combiner.set(A, false);
    expect(out.set).toHaveBeenLastCalledWith(A, true);

    now = NOW + 2 * 86_400_000;
    combiner.republish();
    expect(out.set).toHaveBeenLastCalledWith(A, false, iso(1));
  });
});

// ADR-P034 Amendment A item 11: PRO_ALLOWLIST_EMAILS owner/staff accounts.
describe('access combiner: owner access', () => {
  it('is active for a listed account with no store entitlement and the trial long over', () => {
    const out = target();
    const combiner = enforcing(out, () => NOW);
    combiner.begin(A);
    combiner.setTrial(A, iso(-300), true);
    combiner.set(A, false, iso(-200));
    expect(out.set).toHaveBeenLastCalledWith(A, true);
  });

  it('stays active on every re-check, whatever the date', () => {
    const out = target();
    let now = NOW;
    const combiner = enforcing(out, () => now);
    combiner.begin(A);
    combiner.setTrial(A, null, true);
    combiner.set(A, false);
    now = NOW + 1000 * 86_400_000;
    combiner.republish();
    expect(out.set).toHaveBeenLastCalledWith(A, true);
    expect(out.set).not.toHaveBeenCalledWith(A, false, expect.anything());
  });

  it('goes back to the trial rules once the server no longer lists the account', () => {
    const out = target();
    const combiner = enforcing(out, () => NOW);
    combiner.begin(A);
    combiner.setTrial(A, iso(-10), true);
    combiner.set(A, false);
    combiner.setTrial(A, iso(-10), false);
    expect(out.set).toHaveBeenLastCalledWith(A, false, iso(-10));
  });

  it("never lends one account's owner access to another", () => {
    const out = target();
    const combiner = enforcing(out, () => NOW);
    combiner.begin(A);
    combiner.setTrial(B, null, true);
    combiner.setTrial(A, null);
    combiner.set(A, false);
    expect(out.set).toHaveBeenLastCalledWith(A, false);
  });

  it('defaults to not an owner', () => {
    const combiner = createAccessCombiner(target(), () => NOW);
    combiner.setTrial(A, iso(5));
    expect(combiner.state.getState().trial).toEqual({ endsAt: iso(5), owner: false });
  });
});

// ADR-P034 Amendment A item 12: PAYWALL_ENFORCEMENT, read from the server.
describe('access combiner: the paywall switch', () => {
  it('off (the default): stays unregulated whatever the store and the trial say', () => {
    const out = target();
    const combiner = createAccessCombiner(out, () => NOW);
    combiner.configure(true);
    combiner.begin(A);
    combiner.setTrial(A, iso(-10));
    combiner.set(A, false, iso(-2));
    expect(out.configure).not.toHaveBeenCalledWith(true);
    expect(out.begin).not.toHaveBeenCalled();
    expect(out.set).not.toHaveBeenCalled();
  });

  it('on: starts enforcing for the known account and publishes its answer', () => {
    const out = target();
    const combiner = createAccessCombiner(out, () => NOW);
    combiner.configure(true);
    combiner.begin(A);
    combiner.setTrial(A, iso(-10));
    combiner.set(A, false, iso(-2));

    combiner.setEnforced(true);
    expect(out.configure).toHaveBeenLastCalledWith(true);
    expect(out.begin).toHaveBeenLastCalledWith(A);
    expect(out.set).toHaveBeenLastCalledWith(A, false, iso(-2));
  });

  it('waits for the store to say what build it is before enforcing', () => {
    const out = target();
    const combiner = createAccessCombiner(out, () => NOW);
    combiner.setEnforced(true);
    expect(out.configure).not.toHaveBeenCalled();
    combiner.configure(true);
    expect(out.configure).toHaveBeenLastCalledWith(true);
  });

  it('on in a build without a store key: the trial, then read-only, still apply', () => {
    const out = target();
    let now = NOW;
    const combiner = createAccessCombiner(out, () => now);
    combiner.setEnforced(true);
    combiner.configure(false);
    expect(out.configure).toHaveBeenLastCalledWith(true);
    combiner.setTrial(A, iso(1));
    expect(out.set).toHaveBeenLastCalledWith(A, true);

    now = NOW + 2 * 86_400_000;
    combiner.republish();
    expect(out.set).toHaveBeenLastCalledWith(A, false, iso(1));
  });

  it('on in a build without a store key: a listed owner keeps full access', () => {
    const out = target();
    const combiner = createAccessCombiner(out, () => NOW);
    combiner.setEnforced(true);
    combiner.configure(false);
    combiner.setTrial(A, iso(-300), true);
    expect(out.set).toHaveBeenLastCalledWith(A, true);
  });

  it('turned off again: back to unregulated, and nothing more is published', () => {
    const out = target();
    const combiner = enforcing(out, () => NOW);
    combiner.begin(A);
    combiner.setTrial(A, iso(-10));
    combiner.set(A, false);
    combiner.setEnforced(false);
    expect(out.configure).toHaveBeenLastCalledWith(false);

    out.set.mockClear();
    combiner.set(A, false);
    expect(out.set).not.toHaveBeenCalled();
  });
});

describe('trial days left', () => {
  it.each([
    [iso(30), 30],
    [iso(10), 10],
    [iso(9.5), 10],
    [iso(0.2), 1],
    [iso(0), null],
    [iso(-1), null],
    [null, null],
  ])('%s → %s', (endsAt, days) => {
    expect(trialDaysLeft(endsAt, NOW)).toBe(days);
  });
});

describe('the end of trial-granted access (local reminders stop there)', () => {
  const state = (
    provider: AccessSourcesState['provider'],
    trial: AccessSourcesState['trial'],
    enforced = true,
  ): AccessSourcesState => ({ userId: A, provider, trial, enforced });
  const inactive = { active: false, endedAt: null };

  it('is null while the paywall switch is off (item 12)', () => {
    expect(
      trialAccessEndsAt(state(inactive, { endsAt: iso(5), owner: false }, false), NOW),
    ).toBeNull();
  });

  it('is the trial end while the trial is what grants access', () => {
    expect(trialAccessEndsAt(state(inactive, { endsAt: iso(5), owner: false }), NOW)).toBe(iso(5));
    // Before the provider has spoken, the trial still decides.
    expect(trialAccessEndsAt(state(null, { endsAt: iso(5), owner: false }), NOW)).toBe(iso(5));
  });

  it('is null for a store subscription, an owner, an ended or unknown trial', () => {
    const active = { active: true, endedAt: null };
    expect(trialAccessEndsAt(state(active, { endsAt: iso(5), owner: false }), NOW)).toBeNull();
    expect(trialAccessEndsAt(state(inactive, { endsAt: iso(5), owner: true }), NOW)).toBeNull();
    expect(trialAccessEndsAt(state(inactive, { endsAt: iso(-1), owner: false }), NOW)).toBeNull();
    expect(trialAccessEndsAt(state(inactive, { endsAt: null, owner: false }), NOW)).toBeNull();
    expect(trialAccessEndsAt(state(inactive, undefined), NOW)).toBeNull();
  });
});
