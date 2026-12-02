/**
 * The paywall's effective state (ADR-P034 Amendment A items 12 and 13). Pure
 * rules; the server is the authority and the app follows its answer.
 */

/** What staff set in the backoffice: `null` means "not set here". */
export type PaywallDbValue = 'on' | 'off' | null;

/** Where the effective answer came from, for the backoffice and the boot log. */
export type PaywallSource = 'backoffice' | 'environment' | 'default';

/**
 * Why a requested "on" is not in effect. `stores-disabled`: the server does
 * not trust store purchases (`REVENUECAT_PROVIDER=disabled`, ADR-P046), so
 * paid and promotional Pro would grant nothing and everyone past the trial
 * would fall to read-only.
 */
export type PaywallBlockedReason = 'stores-disabled';

export interface PaywallResolution {
  readonly enforced: boolean;
  readonly source: PaywallSource;
  /** What the backoffice or the environment asked for, before the block. */
  readonly requested: boolean;
  readonly blockedReason: PaywallBlockedReason | null;
}

export interface PaywallState extends PaywallResolution {
  /** The first time enforcement was effectively on; `null` until then. */
  readonly activatedAt: Date | null;
}

/** A stored column value, narrowed; anything unexpected counts as unset. */
export function parsePaywallDbValue(
  value: string | null | undefined,
): PaywallDbValue {
  return value === 'on' || value === 'off' ? value : null;
}

/** What staff or the operator asked for: backoffice, else environment, else off. */
function requestedPaywall(
  dbValue: PaywallDbValue,
  environment: { readonly enforced: boolean; readonly explicit: boolean },
): { requested: boolean; source: PaywallSource } {
  if (dbValue !== null)
    return { requested: dbValue === 'on', source: 'backoffice' };
  if (environment.explicit)
    return { requested: environment.enforced, source: 'environment' };
  return { requested: false, source: 'default' };
}

/**
 * Explicit backoffice value, else `PAYWALL_ENFORCEMENT` (when the operator
 * set it), else off. A requested "on" only takes effect while store
 * purchases are trusted: with the store provider disabled it resolves to off
 * and says why, so paying users can never be locked out.
 */
export function resolvePaywall(
  dbValue: PaywallDbValue,
  environment: { readonly enforced: boolean; readonly explicit: boolean },
  storesEnabled: boolean,
): PaywallResolution {
  const { requested, source } = requestedPaywall(dbValue, environment);
  const blockedReason: PaywallBlockedReason | null =
    requested && !storesEnabled ? 'stores-disabled' : null;
  return {
    enforced: requested && blockedReason === null,
    source,
    requested,
    blockedReason,
  };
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
