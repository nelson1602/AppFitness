/**
 * The paywall's effective state (ADR-P034 Amendment A items 12 and 13). Pure
 * rules; the server is the authority and the app follows its answer.
 */

/** What staff set in the backoffice: `null` means "not set here". */
export type PaywallDbValue = 'on' | 'off' | null;

/** Where the effective answer came from, for the backoffice and the boot log. */
export type PaywallSource = 'backoffice' | 'environment' | 'default';

export interface PaywallState {
  readonly enforced: boolean;
  readonly source: PaywallSource;
  /** The first time enforcement was effectively on; `null` until then. */
  readonly activatedAt: Date | null;
}

/** A stored column value, narrowed; anything unexpected counts as unset. */
export function parsePaywallDbValue(
  value: string | null | undefined,
): PaywallDbValue {
  return value === 'on' || value === 'off' ? value : null;
}

/**
 * Explicit backoffice value, else `PAYWALL_ENFORCEMENT` (when the operator
 * set it), else off.
 */
export function resolvePaywall(
  dbValue: PaywallDbValue,
  environment: { readonly enforced: boolean; readonly explicit: boolean },
): { enforced: boolean; source: PaywallSource } {
  if (dbValue !== null)
    return { enforced: dbValue === 'on', source: 'backoffice' };
  if (environment.explicit)
    return { enforced: environment.enforced, source: 'environment' };
  return { enforced: false, source: 'default' };
}

/**
 * When the account's trial counts from (item 13): its own start, or the first
 * activation if the account existed before it. So existing accounts start
 * their 30 days when the paywall is first turned on, new accounts keep their
 * own, and turning the paywall off and on again changes nothing, because the
 * activation is recorded once.
 */
export function effectiveTrialStart(
  trialStartedAt: Date,
  activatedAt: Date | null,
): Date {
  return activatedAt !== null &&
    activatedAt.getTime() > trialStartedAt.getTime()
    ? activatedAt
    : trialStartedAt;
}
