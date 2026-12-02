/**
 * The paywall switch (ADR-P034 Amendment A item 12, FEATURE-023):
 * `PAYWALL_ENFORCEMENT=off|on`, default `off`.
 *
 * Off: no paid-write is refused (no 402) and the status endpoint reports
 * `enforced: false`, so the app keeps everyone at full access with no trial
 * countdown, no read-only and no purchase screen. On: the paid-write guard
 * requires an active store entitlement, the app trial, or an owner listed in
 * `PRO_ALLOWLIST_EMAILS`, and the app follows the same answer.
 *
 * A requested `on` only takes effect while `REVENUECAT_PROVIDER=revenuecat`
 * (item 13): with store purchases untrusted, paid and promotional Pro would
 * grant nothing, so it resolves to off with a boot warning. Any value other
 * than `off` or `on` stops boot, so a typo can never flip payments silently
 * either way.
 *
 * Item 13: an explicit value staff set in the backoffice (`app_config`) takes
 * precedence over this variable; this is the environment's default.
 */

export const PAYWALL_CONFIG = Symbol('PAYWALL_CONFIG');

export interface PaywallConfig {
  readonly enforced: boolean;
  /** Whether the operator set the variable at all (unset falls to "off"). */
  readonly explicit: boolean;
}

export const PAYWALL_ENFORCEMENT_VALUES = ['off', 'on'] as const;

export function resolvePaywallConfig(
  env: NodeJS.ProcessEnv = process.env,
): PaywallConfig {
  const value = (env.PAYWALL_ENFORCEMENT ?? '').trim().toLowerCase();
  if (value === '') return { enforced: false, explicit: false };
  if (value === 'off') return { enforced: false, explicit: true };
  if (value === 'on') return { enforced: true, explicit: true };
  throw new Error(
    `Unsupported PAYWALL_ENFORCEMENT: "${value}". Supported values: ${PAYWALL_ENFORCEMENT_VALUES.join(', ')}.`,
  );
}

/** A boot line for the logs. */
export function describePaywall(config: PaywallConfig): string {
  return config.enforced
    ? 'on (trial, read-only and paywall enforced)'
    : 'off (everyone has full access)';
}
