import { create } from 'zustand';

import { getAccessEndedAt, getEntitlementAccess } from './entitlement-access';
import { localDayOf, useLocalDay } from './local-day';
import { useEntitlementAccess } from './use-entitlement-access';

/**
 * The read-only view clock (ADR-P034 Amendment A item 3, FEATURE-023 S-A).
 *
 * Without access nothing recalculates: views derived from "today" use a
 * frozen instant instead of the device clock. The instant is when access
 * ended, as the provider reported it, or, when it reported none, the moment
 * this device first saw read-only for the account (`read-only-since`, kept on
 * the device by the composition root). It never runs ahead of the real clock.
 *
 * With access (or in an unregulated build) the view clock is the device clock.
 */

interface ReadOnlySinceState {
  readonly userId: string | null;
  readonly since: string | null;
}

const useReadOnlySince = create<ReadOnlySinceState>(() => ({ userId: null, since: null }));

/** Set by the composition root once the stored "first seen read-only" is known. */
export function setReadOnlySince(userId: string | null, since: string | null): void {
  useReadOnlySince.setState({ userId, since });
}

/** The frozen instant, or `null` while access is not read-only (or still unknown). */
export function frozenInstant(now: Date = new Date()): Date | null {
  const access = getEntitlementAccess();
  if (access.mode !== 'read-only' || access.userId === null) return null;
  const fallback = useReadOnlySince.getState();
  const candidate =
    getAccessEndedAt() ?? (fallback.userId === access.userId ? fallback.since : null);
  if (candidate === null) return null;
  const at = Date.parse(candidate);
  if (!Number.isFinite(at)) return null;
  return new Date(Math.min(at, now.getTime()));
}

/** The instant derived views use: frozen in read-only, else `now`. */
export function getViewNow(now: Date = new Date()): Date {
  return frozenInstant(now) ?? now;
}

/** Reactive `getViewNow`: re-renders on access changes and on a new local day. */
export function useViewNow(): Date {
  useEntitlementAccess();
  useReadOnlySince((s) => s.since);
  useLocalDay((s) => s.today);
  return getViewNow();
}

/** Reactive local `YYYY-MM-DD` of the view clock. */
export function useViewDay(): string {
  useEntitlementAccess();
  useReadOnlySince((s) => s.since);
  const today = useLocalDay((s) => s.today);
  const frozen = frozenInstant();
  return frozen ? localDayOf(frozen) : today;
}

/** Whether derived views are frozen (read-only). Reactive. */
export function useIsReadOnly(): boolean {
  return useEntitlementAccess().mode === 'read-only';
}
