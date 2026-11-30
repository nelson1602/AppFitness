import {
  getAccessEndedAt,
  getEntitlementAccess,
  subscribeEntitlementAccess,
} from '../application/entitlement-access';
import { setReadOnlySince } from '../application/view-clock';
import { queryFirst, run } from './database';
import { logError } from './logging';

/**
 * Keeps "when this device first saw read-only" per account (ADR-P034
 * Amendment A item 3), for the view clock when the provider reports no expiry.
 * A device bookkeeping value, not health data: it lives in `app_metadata`, is
 * never synced, and is cleared as soon as access returns.
 */
const keyOf = (userId: string): string => `readonly-since:${userId}`;

export async function readOnlySinceFor(userId: string, now: Date = new Date()): Promise<string> {
  const row = await queryFirst<{ value: string }>(`SELECT value FROM app_metadata WHERE key = ?`, [
    keyOf(userId),
  ]);
  if (row && Number.isFinite(Date.parse(row.value))) return row.value;
  const since = now.toISOString();
  await run(`INSERT OR REPLACE INTO app_metadata (key, value) VALUES (?, ?)`, [
    keyOf(userId),
    since,
  ]);
  return since;
}

export async function clearReadOnlySince(userId: string): Promise<void> {
  await run(`DELETE FROM app_metadata WHERE key = ?`, [keyOf(userId)]);
}

/** Follows access for the session; call once from the composition root. */
export function startReadOnlySinceTracking(): () => void {
  let handled: string | null = null;
  const sync = () => {
    const access = getEntitlementAccess();
    const key = `${access.mode}:${access.userId ?? ''}:${getAccessEndedAt() ?? ''}`;
    if (key === handled) return;
    handled = key;
    const userId = access.userId;
    if (userId === null) return;
    if (access.mode === 'active') {
      setReadOnlySince(null, null);
      void clearReadOnlySince(userId).catch((error: unknown) => logError('viewClock.clear', error));
      return;
    }
    if (access.mode !== 'read-only' || getAccessEndedAt() !== null) return;
    void readOnlySinceFor(userId)
      .then((since) => {
        const now = getEntitlementAccess();
        if (now.mode === 'read-only' && now.userId === userId) setReadOnlySince(userId, since);
      })
      .catch((error: unknown) => logError('viewClock.readOnlySince', error));
  };
  sync();
  return subscribeEntitlementAccess(sync);
}
