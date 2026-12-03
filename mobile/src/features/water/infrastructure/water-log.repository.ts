import { assertPaidMutationAccess } from '@/shared/application/entitlement-access';
import { queryFirst, run } from '@/shared/infrastructure/database';
import { generateUuid } from '@/shared/infrastructure/ids';

import { GLASS_ML } from '../domain/water';

/**
 * Water logged by hand, in glasses (ADR-P048 amendment 3, migration 012). One
 * row per "+1 vaso"; "−1" deletes the day's latest row, so a day never goes
 * below zero. Local only in this version (not enqueued for sync; a backlog
 * follow-up adds the API), so access is checked here: in read-only nothing is
 * written (ADR-P034 Amendment A).
 */

/** Logs one glass for the person on that day. */
export async function addGlass(
  userId: string,
  localDate: string,
  nowIso: string,
  id: string = generateUuid(),
): Promise<void> {
  assertPaidMutationAccess(userId);
  await run(
    `INSERT INTO water_log (id, user_id, local_date, ml, created_at) VALUES (?, ?, ?, ?, ?)`,
    [id, userId, localDate, GLASS_ML, nowIso],
  );
}

/** Removes the day's latest glass; nothing to remove is not an error. */
export async function removeLatestGlass(userId: string, localDate: string): Promise<void> {
  assertPaidMutationAccess(userId);
  await run(
    `DELETE FROM water_log WHERE id = (
       SELECT id FROM water_log WHERE user_id = ? AND local_date = ?
       ORDER BY created_at DESC, rowid DESC LIMIT 1
     )`,
    [userId, localDate],
  );
}

/** The day's water logged by hand, in ml. */
export async function loggedWaterMl(userId: string, localDate: string): Promise<number> {
  const row = await queryFirst<{ ml: number | null }>(
    `SELECT SUM(ml) AS ml FROM water_log WHERE user_id = ? AND local_date = ?`,
    [userId, localDate],
  );
  return row?.ml ?? 0;
}
