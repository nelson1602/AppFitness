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

// ADR-P034 Amendment A items 1 and 2 (FEATURE-023 S-F).
describe('access combiner: store entitlement or app trial', () => {
  it('passes an active store entitlement straight through', () => {
    const out = target();
    const combiner = createAccessCombiner(out, () => NOW);
    combiner.begin(A);
    combiner.set(A, true);
    expect(out.set).toHaveBeenLastCalledWith(A, true);
  });

  it('is active during the app trial even without a store entitlement', () => {
    const out = target();
    const combiner = createAccessCombiner(out, () => NOW);
    combiner.begin(A);
    combiner.setTrial(A, iso(5));
    combiner.set(A, false);
    expect(out.set).toHaveBeenLastCalledWith(A, true);
  });

  it('stays "checking" while the trial is unknown, instead of flashing read-only', () => {
    const out = target();
    const combiner = createAccessCombiner(out, () => NOW);
    combiner.begin(A);
    combiner.set(A, false);
    expect(out.set).not.toHaveBeenCalled();

    combiner.setTrial(A, null);
    expect(out.set).toHaveBeenLastCalledWith(A, false);
  });

  it('goes read-only after the trial, frozen at the later of its end and the store expiry', () => {
    const out = target();
    const combiner = createAccessCombiner(out, () => NOW);
    combiner.begin(A);
    combiner.setTrial(A, iso(-10));
    combiner.set(A, false, iso(-2));
    expect(out.set).toHaveBeenLastCalledWith(A, false, iso(-2));

    combiner.set(A, false, iso(-20));
    expect(out.set).toHaveBeenLastCalledWith(A, false, iso(-10));
  });

  it('keeps the known trial across a new provider read for the same account', () => {
    const out = target();
    const combiner = createAccessCombiner(out, () => NOW);
    combiner.setTrial(A, iso(3));
    combiner.begin(A);
    combiner.set(A, false);
    expect(out.set).toHaveBeenLastCalledWith(A, true);
  });

  it("never lends one account's trial to another", () => {
    const out = target();
    const combiner = createAccessCombiner(out, () => NOW);
    combiner.begin(A);
    combiner.setTrial(A, iso(3));
    combiner.begin(B);
    combiner.set(B, false);
    expect(out.set).not.toHaveBeenCalledWith(B, true);

    combiner.setTrial(A, iso(3));
    expect(out.set).not.toHaveBeenCalledWith(B, true);
  });

  it('forgets everything on reset', () => {
    const out = target();
    const combiner = createAccessCombiner(out, () => NOW);
    combiner.begin(A);
    combiner.setTrial(A, iso(3));
    combiner.reset();
    expect(out.reset).toHaveBeenCalled();
    expect(combiner.state.getState()).toEqual({
      userId: null,
      provider: null,
      trial: undefined,
    });
  });

  it('ends the trial on the next re-check once its end has passed', () => {
    const out = target();
    let now = NOW;
    const combiner = createAccessCombiner(out, () => now);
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
    const combiner = createAccessCombiner(out, () => NOW);
    combiner.begin(A);
    combiner.setTrial(A, iso(-300), true);
    combiner.set(A, false, iso(-200));
    expect(out.set).toHaveBeenLastCalledWith(A, true);
  });

  it('stays active on every re-check, whatever the date', () => {
    const out = target();
    let now = NOW;
    const combiner = createAccessCombiner(out, () => now);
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
    const combiner = createAccessCombiner(out, () => NOW);
    combiner.begin(A);
    combiner.setTrial(A, iso(-10), true);
    combiner.set(A, false);
    combiner.setTrial(A, iso(-10), false);
    expect(out.set).toHaveBeenLastCalledWith(A, false, iso(-10));
  });

  it("never lends one account's owner access to another", () => {
    const out = target();
    const combiner = createAccessCombiner(out, () => NOW);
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
  ): AccessSourcesState => ({ userId: A, provider, trial });
  const inactive = { active: false, endedAt: null };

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
