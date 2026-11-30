import { queryFirst, run } from '@/shared/infrastructure/database';

/**
 * The day the trial prompt was last dismissed, per account (ADR-P034
 * Amendment A item 2): "Ahora no" hides it for the rest of that local day.
 * Device-local, never synced.
 */
const keyOf = (userId: string): string => `trial-prompt-dismissed:${userId}`;

export async function readTrialPromptDismissedOn(userId: string): Promise<string | null> {
  const row = await queryFirst<{ value: string }>(`SELECT value FROM app_metadata WHERE key = ?`, [
    keyOf(userId),
  ]);
  return row?.value ?? null;
}

export async function writeTrialPromptDismissedOn(userId: string, day: string): Promise<void> {
  await run(`INSERT OR REPLACE INTO app_metadata (key, value) VALUES (?, ?)`, [keyOf(userId), day]);
}
