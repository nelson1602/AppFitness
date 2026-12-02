import {
  effectiveTrialStart,
  parsePaywallDbValue,
  resolvePaywall,
} from './paywall-state';

// ADR-P034 Amendment A item 13.
describe('paywall resolution: backoffice > PAYWALL_ENFORCEMENT > off', () => {
  const unset = { enforced: false, explicit: false };
  const envOn = { enforced: true, explicit: true };
  const envOff = { enforced: false, explicit: true };

  it.each([
    ['on', unset, true, 'backoffice'],
    ['on', envOff, true, 'backoffice'],
    ['off', envOn, false, 'backoffice'],
    ['off', unset, false, 'backoffice'],
    [null, envOn, true, 'environment'],
    [null, envOff, false, 'environment'],
    [null, unset, false, 'default'],
  ] as const)(
    'backoffice %p, environment %o → %p from %p',
    (db, environment, enforced, source) => {
      expect(resolvePaywall(db, environment, true)).toEqual({
        enforced,
        source,
        requested: enforced,
        blockedReason: null,
      });
    },
  );

  // Codex review on #301: with store purchases untrusted, paid and promo Pro
  // grant nothing, so an "on" would lock paying users out after the trial.
  it.each([
    ['on', unset, 'backoffice'],
    ['on', envOff, 'backoffice'],
    [null, envOn, 'environment'],
  ] as const)(
    'stores disabled: a requested on (%p, environment %o) stays off and says why',
    (db, environment, source) => {
      expect(resolvePaywall(db, environment, false)).toEqual({
        enforced: false,
        source,
        requested: true,
        blockedReason: 'stores-disabled',
      });
    },
  );

  it.each([
    ['off', envOn, 'backoffice'],
    [null, envOff, 'environment'],
    [null, unset, 'default'],
  ] as const)(
    'stores disabled: an off (%p, environment %o) is not blocked',
    (db, environment, source) => {
      expect(resolvePaywall(db, environment, false)).toEqual({
        enforced: false,
        source,
        requested: false,
        blockedReason: null,
      });
    },
  );

  it.each([
    ['on', 'on'],
    ['off', 'off'],
    [null, null],
    [undefined, null],
    ['ON', null],
    ['yes', null],
  ] as const)('stored %p reads as %p', (stored, value) => {
    expect(parsePaywallDbValue(stored)).toBe(value);
  });
});

describe('effective trial start', () => {
  const at = (iso: string) => new Date(iso);

  it('an account from before the first activation starts there', () => {
    expect(
      effectiveTrialStart(
        at('2026-01-01T00:00:00Z'),
        at('2027-02-01T00:00:00Z'),
      ),
    ).toEqual(at('2027-02-01T00:00:00Z'));
  });

  it('an account created after it keeps its own start', () => {
    expect(
      effectiveTrialStart(
        at('2027-03-01T00:00:00Z'),
        at('2027-02-01T00:00:00Z'),
      ),
    ).toEqual(at('2027-03-01T00:00:00Z'));
  });

  it('never activated: its own start, exactly as before', () => {
    expect(effectiveTrialStart(at('2026-01-01T00:00:00Z'), null)).toEqual(
      at('2026-01-01T00:00:00Z'),
    );
  });

  it('is the same for the same inputs (deterministic)', () => {
    const a = effectiveTrialStart(
      at('2026-05-05T00:00:00Z'),
      at('2026-06-06T00:00:00Z'),
    );
    const b = effectiveTrialStart(
      at('2026-05-05T00:00:00Z'),
      at('2026-06-06T00:00:00Z'),
    );
    expect(a).toEqual(b);
  });
});
