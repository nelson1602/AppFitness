import { queryFirst, run } from '@/shared/infrastructure/database';

/**
 * The last app-trial end the server reported, per account (ADR-P034 Amendment
 * A item 2), so the trial works offline. Device-local, never synced, and not
 * an authority: a changed device clock cannot extend server access, because
 * the server checks its own clock on every paid write.
 */
const keyOf = (userId: string): string => `app-trial-ends:${userId}`;

export async function readCachedTrialEnd(userId: string): Promise<string | null> {
  const row = await queryFirst<{ value: string }>(`SELECT value FROM app_metadata WHERE key = ?`, [
    keyOf(userId),
  ]);
  return row && Number.isFinite(Date.parse(row.value)) ? row.value : null;
}

export async function writeCachedTrialEnd(userId: string, endsAt: string | null): Promise<void> {
  if (endsAt === null) {
    await run(`DELETE FROM app_metadata WHERE key = ?`, [keyOf(userId)]);
    return;
  }
  await run(`INSERT OR REPLACE INTO app_metadata (key, value) VALUES (?, ?)`, [
    keyOf(userId),
    endsAt,
  ]);
}

/**
 * Whether the server last reported the account as a listed owner/staff account
 * (ADR-P034 Amendment A item 11), so owner access also holds offline. Same
 * rules as the trial end: device-local and never an authority.
 */
const ownerKeyOf = (userId: string): string => `pro-owner:${userId}`;

export async function readCachedOwner(userId: string): Promise<boolean> {
  const row = await queryFirst<{ value: string }>(`SELECT value FROM app_metadata WHERE key = ?`, [
    ownerKeyOf(userId),
  ]);
  return row?.value === '1';
}

/**
 * The server's paywall switch as last reported (ADR-P034 Amendment A item 12),
 * so an enforced server stays enforced offline. Device-wide, not per account:
 * it is one server setting, and a second account on the phone must not run
 * open while its own status loads. Absent means off.
 */
const ENFORCED_KEY = 'paywall-enforced';

export async function readCachedEnforced(): Promise<boolean> {
  const row = await queryFirst<{ value: string }>(`SELECT value FROM app_metadata WHERE key = ?`, [
    ENFORCED_KEY,
  ]);
  return row?.value === '1';
}

export async function writeCachedEnforced(enforced: boolean): Promise<void> {
  if (!enforced) {
    await run(`DELETE FROM app_metadata WHERE key = ?`, [ENFORCED_KEY]);
    return;
  }
  await run(`INSERT OR REPLACE INTO app_metadata (key, value) VALUES (?, ?)`, [ENFORCED_KEY, '1']);
}

export async function writeCachedOwner(userId: string, owner: boolean): Promise<void> {
  if (!owner) {
    await run(`DELETE FROM app_metadata WHERE key = ?`, [ownerKeyOf(userId)]);
    return;
  }
  await run(`INSERT OR REPLACE INTO app_metadata (key, value) VALUES (?, ?)`, [
    ownerKeyOf(userId),
    '1',
  ]);
}
