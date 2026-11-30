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

import { createAccessCombiner, trialDaysLeft } from './application/access-sources';
import { createSubscriptionStore, type SubscriptionState } from './application/subscription.store';
import { readCachedTrialEnd, writeCachedTrialEnd } from './infrastructure/app-trial-cache';
import {
  getSubscriptionAvailability,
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
 * Composition of the S-3 store: the runtime is the only gateway, and the store
 * is reset synchronously whenever the owning account changes (ADR-P030 C-1),
 * so account B never sees account A's offer, access or pending operation.
 */
export const subscriptionStore = createSubscriptionStore(
  {
    availability: getSubscriptionAvailability,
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
 * Reads the account's app trial from the server, caching it for offline use;
 * offline, the cached end stands in (none cached: no trial known).
 */
async function loadAppTrial(): Promise<void> {
  const owner = getSessionSnapshot();
  if (!owner) return;
  const stillOwner = () => getSessionSnapshot()?.userId === owner.userId;
  try {
    const { userId, endsAt } = await loadServerAppTrial();
    if (!stillOwner() || userId !== owner.userId) return;
    accessCombiner.setTrial(userId, endsAt);
    await writeCachedTrialEnd(userId, endsAt).catch((error: unknown) =>
      logError('subscriptions.trialCache', error),
    );
  } catch {
    const cached = await readCachedTrialEnd(owner.userId).catch(() => null);
    if (stillOwner()) accessCombiner.setTrial(owner.userId, cached);
  }
}

let accessEnforcementInitialized = false;

/**
 * Starts the session-wide entitlement read independently of visiting the
 * subscription screen. A configured build fails closed during this first read;
 * an unconfigured/Web build remains deliberately unregulated.
 *
 * The per-session reload is bound here, after the availability read has
 * started the purchase runtime, so it runs after the runtime's own session
 * listener has adopted the new owner. Bound at module scope it ran first and
 * every sign-in or restored session settled read-only (BUG-031).
 */
export function initializeSubscriptionAccessEnforcement(): void {
  if (accessEnforcementInitialized) return;
  accessEnforcementInitialized = true;
  const available = getSubscriptionAvailability() === 'available';
  configureEntitlementEnforcement(available);
  bindStoreToSession(() => {
    if (!getSessionSnapshot()) return;
    void subscriptionStore.getState().load();
    if (available) void loadAppTrial();
  });
  if (available && getSessionSnapshot()) {
    void subscriptionStore.getState().load();
    void loadAppTrial();
  }
  // The trial ends on a date: re-check it each new local day.
  if (available) onLocalDayChange(() => accessCombiner.republish());
}

export function useSubscriptionStore<T>(selector: (state: SubscriptionState) => T): T {
  return useStore(subscriptionStore, selector);
}

export interface AppTrialView {
  /** Whole days left (1 on the last day), or `null` without an active trial. */
  readonly daysLeft: number | null;
  /** Whether the provider reports a store subscription (then no trial message). */
  readonly subscribed: boolean;
}

/**
 * The app trial for the trial prompt and the Inicio banner (ADR-P034
 * Amendment A item 2). Re-renders on access changes and on a new local day.
 */
export function useAppTrial(): AppTrialView {
  const trialEndsAt = useStore(accessCombiner.state, (s) => s.trial?.endsAt ?? null);
  const subscribed = useStore(accessCombiner.state, (s) => s.provider?.active === true);
  // Day granularity: the local day re-renders this, and the count is read then.
  useLocalDay((s) => s.today);
  return { daysLeft: trialDaysLeft(trialEndsAt), subscribed };
}
