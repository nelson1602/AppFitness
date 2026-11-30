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
