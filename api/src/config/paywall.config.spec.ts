import { describePaywall, resolvePaywallConfig } from './paywall.config';

describe('PAYWALL_ENFORCEMENT (ADR-P034 Amendment A item 12)', () => {
  it.each([undefined, '', '  '])('%p is off, and not set', (value) => {
    expect(resolvePaywallConfig({ PAYWALL_ENFORCEMENT: value })).toEqual({
      enforced: false,
      explicit: false,
    });
  });

  it.each(['off', 'OFF', ' Off '])('%p is off, set explicitly', (value) => {
    expect(resolvePaywallConfig({ PAYWALL_ENFORCEMENT: value })).toEqual({
      enforced: false,
      explicit: true,
    });
  });

  it.each(['on', 'ON', ' On '])('%p is on', (value) => {
    expect(resolvePaywallConfig({ PAYWALL_ENFORCEMENT: value })).toEqual({
      enforced: true,
      explicit: true,
    });
  });

  it.each(['true', '1', 'yes', 'enabled', 'onn'])(
    '%p stops boot instead of guessing',
    (value) => {
      expect(() =>
        resolvePaywallConfig({ PAYWALL_ENFORCEMENT: value }),
      ).toThrow(/Unsupported PAYWALL_ENFORCEMENT/);
    },
  );

  it('describes the mode for the boot log', () => {
    expect(describePaywall({ enforced: false, explicit: false })).toMatch(
      /^off/,
    );
    expect(describePaywall({ enforced: true, explicit: true })).toMatch(/^on/);
  });
});
