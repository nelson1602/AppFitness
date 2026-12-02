import { Platform } from 'react-native';
import { useStore } from 'zustand';

import {
  bindStoreToSession,
  getSessionSnapshot,
  isSessionCurrent,
} from '@/features/authentication';
import {
  beginEntitlementCheck,
  configureEntitlementEnforcement,
  resetEntitlementAccess,
  setEntitlementAccess,
} from '@/shared/application/entitlement-access';
import { onLocalDayChange, useLocalDay } from '@/shared/application/local-day';
import { logError } from '@/shared/infrastructure/logging';

import {
  createAccessCombiner,
  trialAccessEndsAt,
  trialDaysLeft,
} from './application/access-sources';
import { createSubscriptionStore, type SubscriptionState } from './application/subscription.store';
import {
  readCachedEnforced,
  readCachedOwner,
  readCachedTrialEnd,
  writeCachedEnforced,
  writeCachedOwner,
  writeCachedTrialEnd,
} from './infrastructure/app-trial-cache';
import {
  getSubscriptionAvailability,
  type SubscriptionAvailability,
  loadServerAppTrial,
  loadSubscriptionAccess,
  loadSubscriptionOffer,
  openSubscriptionManagement,
  purchaseSubscriptionOffer,
  reconcileServerSubscription,
  restoreSubscriptionPurchases,
} from './subscription-runtime';

/**
 * ADR-P034 Amendment A: access is the provider entitlement or the server's app
 * trial. The combiner publishes the merged answer to the shared projection.
 */
const accessCombiner = createAccessCombiner({
  configure: configureEntitlementEnforcement,
  begin: beginEntitlementCheck,
  set: setEntitlementAccess,
  reset: resetEntitlementAccess,
});

/**
 * The server's paywall switch as the purchase side follows it (ADR-P034
 * Amendment A item 12). While off, purchasing reports `unconfigured` and the
 * RevenueCat SDK is never started, even in a build that carries the key, so
 * the build stays inert until the switch is turned on in the environment.
 */
let serverEnforced = false;
/** Set once the server itself answered, so a late cache read never overrides it. */
let serverAnswered = false;

function purchaseAvailability(): SubscriptionAvailability {
  if (Platform.OS === 'web') return 'web';
  return serverEnforced ? getSubscriptionAvailability() : 'unconfigured';
}

/**
 * Composition of the S-3 store: the runtime is the only gateway, and the store
 * is reset synchronously whenever the owning account changes (ADR-P030 C-1),
 * so account B never sees account A's offer, access or pending operation.
 */
export const subscriptionStore = createSubscriptionStore(
  {
    availability: purchaseAvailability,
    storeKind: () => (Platform.OS === 'android' ? 'google' : 'apple'),
    loadAccess: loadSubscriptionAccess,
    loadOffer: loadSubscriptionOffer,
    purchase: purchaseSubscriptionOffer,
    restore: restoreSubscriptionPurchases,
    manage: openSubscriptionManagement,
    reconcileServer: reconcileServerSubscription,
  },
  { getSessionSnapshot, isSessionCurrent },
  logError,
  accessCombiner,
);

bindStoreToSession(() => {
  subscriptionStore.getState().reset();
  accessCombiner.reset();
});

/**
 * Follows the server's paywall switch. On a change the store re-reads first,
 * so it reports its real build (started runtime, or no key) before the
 * combiner starts or stops enforcing; a subscribed account never flashes
 * read-only on the way in.
 */
function applyEnforced(enforced: boolean): void {
  if (enforced !== serverEnforced) {
    serverEnforced = enforced;
    if (getSessionSnapshot()) void subscriptionStore.getState().load();
  }
  accessCombiner.setEnforced(enforced);
}

/**
 * Reads the account's app trial, owner access and the paywall switch from the
 * server, caching them for offline use; offline, the cached answers stand in
 * (none cached: no trial known, not an owner, switch off).
 */
async function loadAppTrial(): Promise<void> {
  const session = getSessionSnapshot();
  if (!session) return;
  const stillCurrent = () => getSessionSnapshot()?.userId === session.userId;
  try {
    const { userId, endsAt, owner, enforced } = await loadServerAppTrial();
    if (!stillCurrent() || userId !== session.userId) return;
    serverAnswered = true;
    accessCombiner.setTrial(userId, endsAt, owner);
    applyEnforced(enforced);
    await Promise.all([
      writeCachedTrialEnd(userId, endsAt),
      writeCachedOwner(userId, owner),
      writeCachedEnforced(enforced),
    ]).catch((error: unknown) => logError('subscriptions.trialCache', error));
  } catch {
    const [cached, owner, enforced] = await Promise.all([
      readCachedTrialEnd(session.userId).catch(() => null),
      readCachedOwner(session.userId).catch(() => false),
      readCachedEnforced().catch(() => false),
    ]);
    if (!stillCurrent()) return;
    accessCombiner.setTrial(session.userId, cached, owner);
    if (!serverAnswered) applyEnforced(enforced);
  }
}

let accessEnforcementInitialized = false;

/**
 * Starts the session-wide entitlement read independently of visiting the
 * subscription screen. Everything stays unregulated until the server's paywall
 * switch is on (ADR-P034 Amendment A item 12); then a build with a store key
 * fails closed during its first read, and a build without one runs the trial,
 * the owner list and read-only.
 *
 * The per-session reload is deferred by a microtask, so it always runs after
 * the purchase runtime's own session listener has adopted the new owner, even
 * when the runtime starts later than this binding (it only starts once the
 * switch is on). Run first, every sign-in or restored session settled
 * read-only (BUG-031).
 */
export function initializeSubscriptionAccessEnforcement(): void {
  if (accessEnforcementInitialized) return;
  accessEnforcementInitialized = true;
  const native = Platform.OS !== 'web';
  bindStoreToSession(() => {
    if (!getSessionSnapshot()) return;
    queueMicrotask(() => {
      void subscriptionStore.getState().load();
      if (native) void loadAppTrial();
    });
  });
  if (getSessionSnapshot()) {
    void subscriptionStore.getState().load();
    if (native) void loadAppTrial();
  }
  if (!native) return;
  // An enforced server stays enforced from the cold start, before (or without)
  // its answer; a server answer that arrives first always wins.
  void readCachedEnforced()
    .then((cached) => {
      if (cached && !serverAnswered) applyEnforced(true);
    })
    .catch((error: unknown) => logError('subscriptions.enforcedCache', error));
  // The trial ends on a date: re-check it each new local day, and re-read the
  // server's answer then (an owner listed or removed, or the switch, takes effect).
  onLocalDayChange(() => {
    accessCombiner.republish();
    if (getSessionSnapshot()) void loadAppTrial();
  });
}

export function useSubscriptionStore<T>(selector: (state: SubscriptionState) => T): T {
  return useStore(subscriptionStore, selector);
}

/**
 * The app trial's end for `userId` while the trial is what grants access, else
 * `null` (no trial, a store subscription, an owner, or another account).
 */
export function getTrialAccessEndsAt(userId: string, nowMs: number = Date.now()): string | null {
  const state = accessCombiner.state.getState();
  return state.userId === userId ? trialAccessEndsAt(state, nowMs) : null;
}

export interface AppTrialView {
  /** Whole days left (1 on the last day), or `null` without an active trial. */
  readonly daysLeft: number | null;
  /** Whether the provider reports a store subscription (then no trial message). */
  readonly subscribed: boolean;
  /**
   * A listed owner/staff account (ADR-P034 Amendment A item 11): permanent
   * access, so no trial message and no paywall.
   */
  readonly owner: boolean;
}

/**
 * The app trial for the trial prompt and the Inicio banner (ADR-P034
 * Amendment A item 2). Re-renders on access changes and on a new local day.
 * With the paywall switch off (item 12) there is nothing to show: no
 * countdown, no prompt and no owner card.
 */
export function useAppTrial(): AppTrialView {
  const enforced = useStore(accessCombiner.state, (s) => s.enforced);
  const trialEndsAt = useStore(accessCombiner.state, (s) => s.trial?.endsAt ?? null);
  const subscribed = useStore(accessCombiner.state, (s) => s.provider?.active === true);
  const owner = useStore(accessCombiner.state, (s) => s.trial?.owner === true);
  // Day granularity: the local day re-renders this, and the count is read then.
  useLocalDay((s) => s.today);
  if (!enforced) return { daysLeft: null, subscribed: false, owner: false };
  return { daysLeft: owner ? null : trialDaysLeft(trialEndsAt), subscribed, owner };
}
