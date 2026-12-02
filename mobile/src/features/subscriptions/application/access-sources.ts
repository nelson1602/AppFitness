import { createStore, type StoreApi } from 'zustand/vanilla';

import type { EntitlementAccessPublisher } from './subscription.store';

/**
 * Combines the two sources of access (ADR-P034 Amendment A items 1 and 2):
 * the store entitlement the provider reports, and the account's app trial the
 * server reports. Access is active when either is; read-only only once the
 * trial is known to be over (or absent) and the provider says inactive.
 *
 * It sits between the subscription store and the shared access projection as
 * an `EntitlementAccessPublisher`, so the store and every consumer of the
 * projection stay unchanged.
 */

/** The app shows the trial prompt and banner from this many days left. */
export const TRIAL_PROMPT_DAYS_LEFT = 10;

const DAY_MS = 86_400_000;

export interface AccessSourcesState {
  readonly userId: string | null;
  /** The provider's last word for `userId`, or `null` before it spoke. */
  readonly provider: { readonly active: boolean; readonly endedAt: string | null } | null;
  /**
   * What the server reports for `userId`: `undefined` while unknown. `endsAt`
   * is the app trial's end (`null` for none); `owner` is a listed owner/staff
   * account with permanent access (ADR-P034 Amendment A item 11).
   */
  readonly trial: ServerAccess | undefined;
}

export interface ServerAccess {
  readonly endsAt: string | null;
  readonly owner: boolean;
}

const INITIAL: AccessSourcesState = { userId: null, provider: null, trial: undefined };

export interface AccessCombiner extends EntitlementAccessPublisher {
  readonly state: StoreApi<AccessSourcesState>;
  /**
   * The server's (or the cached) answer for `userId`: the trial end (`null`
   * for none) and whether the account is a listed owner.
   */
  setTrial(userId: string, endsAt: string | null, owner?: boolean): void;
  /** Re-evaluates the trial against the clock (a new day, a return to the app). */
  republish(): void;
}

function later(a: string | null, b: string | null): string | null {
  if (a === null) return b;
  if (b === null) return a;
  return Date.parse(a) >= Date.parse(b) ? a : b;
}

export function trialActive(endsAt: string | null | undefined, nowMs: number): boolean {
  return typeof endsAt === 'string' && Date.parse(endsAt) > nowMs;
}

/** Whole days of trial left (1 on the last day), or `null` without an active trial. */
export function trialDaysLeft(
  endsAt: string | null | undefined,
  nowMs: number = Date.now(),
): number | null {
  if (!trialActive(endsAt, nowMs)) return null;
  return Math.ceil((Date.parse(endsAt as string) - nowMs) / DAY_MS);
}

/**
 * When the account's access ends because the app trial ends: the trial's end
 * while the trial is what grants access (no store subscription, not an owner),
 * else `null`. Owners never end; a store subscription's own period end is the
 * provider's to report. Local reminders stop scheduling past it (ADR-P050).
 */
export function trialAccessEndsAt(state: AccessSourcesState, nowMs: number): string | null {
  const { provider, trial } = state;
  if (provider?.active === true || trial?.owner === true) return null;
  return trialActive(trial?.endsAt, nowMs) ? (trial?.endsAt ?? null) : null;
}

export function createAccessCombiner(
  target: EntitlementAccessPublisher,
  now: () => number = Date.now,
): AccessCombiner {
  const state = createStore<AccessSourcesState>(() => INITIAL);

  const publish = () => {
    const { userId, provider, trial } = state.getState();
    if (userId === null || provider === null) return;
    if (provider.active || trial?.owner === true || trialActive(trial?.endsAt, now())) {
      target.set(userId, true);
      return;
    }
    // The trial is still being read: stay "checking" rather than flash read-only.
    if (trial === undefined) return;
    const endedAt = later(provider.endedAt, trial.endsAt);
    if (endedAt === null) target.set(userId, false);
    else target.set(userId, false, endedAt);
  };

  return {
    state,
    configure: (enabled) => target.configure(enabled),
    begin: (userId) => {
      const current = state.getState();
      // A new provider read for the same account keeps the trial already known.
      state.setState({
        userId,
        provider: null,
        trial: current.userId === userId ? current.trial : undefined,
      });
      target.begin(userId);
    },
    set: (userId, active, endedAt = null) => {
      const current = state.getState();
      state.setState({
        userId,
        provider: { active, endedAt },
        trial: current.userId === userId ? current.trial : undefined,
      });
      publish();
    },
    reset: () => {
      state.setState(INITIAL);
      target.reset();
    },
    setTrial: (userId, endsAt, owner = false) => {
      const current = state.getState();
      if (current.userId !== null && current.userId !== userId) return;
      state.setState({ userId, provider: current.provider, trial: { endsAt, owner } });
      publish();
    },
    republish: publish,
  };
}
