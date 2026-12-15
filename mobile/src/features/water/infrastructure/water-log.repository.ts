import {
  inTransaction,
  queryAll,
  queryFirst,
  run,
  type SqlExecutor,
} from '@/shared/infrastructure/database';
import type { WaterLogRow, WaterLogSource } from '@/shared/infrastructure/database/types';
import { generateUuid } from '@/shared/infrastructure/ids';
import { enqueue } from '@/shared/infrastructure/sync';

/**
 * Water logs, synced to the account (ADR-P048 amendment 3, migration 012).
 *
 * Local-first like every synced entity (ADR-0006): each write lands in SQLite
 * as `pending` and enqueues the same operation for `/sync/push` in the SAME
 * transaction, so the table is the offline cache and the queue drains on
 * reconnect. A pull writes server rows back (`applyServerWaterLog`), which is
 * how a new phone or a reinstall restores every drink. Writes go through the
 * guarded queue, so read-only refuses them and rolls the row back.
 *
 * Edits change the amount only; the local version moves on pull (the queue
 * bases chained ops on the version the earlier one produces, BUG-048).
 */
export const WATER_LOG_ENTITY = 'water_logs';

export interface WaterLog {
  id: string;
  date: string;
  ml: number;
  source: WaterLogSource;
  loggedAt: string;
  syncStatus: WaterLogRow['sync_status'];
}

function toWaterLog(row: WaterLogRow): WaterLog {
  return {
    id: row.id,
    date: row.date,
    ml: row.ml,
    source: row.source,
    loggedAt: row.logged_at,
    syncStatus: row.sync_status,
  };
}

/** Logs one drink (ml) on that day. */
export async function addWaterLog(
  userId: string,
  input: { date: string; ml: number; source: WaterLogSource },
  nowIso: string = new Date().toISOString(),
  id: string = generateUuid(),
): Promise<WaterLog> {
  return inTransaction(async (tx) => {
    await run(
      `INSERT INTO water_logs (id, user_id, created_at, updated_at, version, sync_status, date, ml, source, logged_at)
       VALUES (?, ?, ?, ?, 1, 'pending', ?, ?, ?, ?)`,
      [id, userId, nowIso, nowIso, input.date, input.ml, input.source, nowIso],
      tx,
    );
    await enqueue(
      {
        opId: generateUuid(),
        userId,
        entityType: WATER_LOG_ENTITY,
        entityId: id,
        operation: 'CREATE',
        payload: { id, date: input.date, ml: input.ml, source: input.source, logged_at: nowIso },
        baseVersion: 0,
      },
      nowIso,
      tx,
    );
    return toWaterLog(await mustRead(id, tx));
  });
}

/** Changes one of the person's drinks to `ml`. */
export async function updateWaterLog(
  userId: string,
  id: string,
  ml: number,
  nowIso: string = new Date().toISOString(),
): Promise<WaterLog> {
  return inTransaction(async (tx) => {
    const existing = await activeOwned(userId, id, tx);
    await run(
      `UPDATE water_logs SET ml = ?, updated_at = ?, sync_status = 'pending' WHERE id = ?`,
      [ml, nowIso, id],
      tx,
    );
    await enqueue(
      {
        opId: generateUuid(),
        userId,
        entityType: WATER_LOG_ENTITY,
        entityId: id,
        operation: 'UPDATE',
        payload: { ml },
        baseVersion: existing.version,
      },
      nowIso,
      tx,
    );
    return toWaterLog(await mustRead(id, tx));
  });
}

/** Deletes one of the person's drinks (a tombstone, synced). */
export async function deleteWaterLog(
  userId: string,
  id: string,
  nowIso: string = new Date().toISOString(),
): Promise<void> {
  await inTransaction(async (tx) => {
    const existing = await activeOwned(userId, id, tx);
    await run(
      `UPDATE water_logs SET deleted_at = ?, deleted_by = ?, updated_at = ?, sync_status = 'pending' WHERE id = ?`,
      [nowIso, userId, nowIso, id],
      tx,
    );
    await enqueue(
      {
        opId: generateUuid(),
        userId,
        entityType: WATER_LOG_ENTITY,
        entityId: id,
        operation: 'DELETE',
        payload: {},
        baseVersion: existing.version,
      },
      nowIso,
      tx,
    );
  });
}

/** When the latest active drink was logged, any day, or `null` (ADR-P050 Amendment 1). */
export async function latestWaterLoggedAt(userId: string): Promise<string | null> {
  const row = await queryFirst<{ logged_at: string }>(
    `SELECT logged_at FROM water_logs WHERE user_id = ? AND deleted_at IS NULL
     ORDER BY logged_at DESC LIMIT 1`,
    [userId],
  );
  return row?.logged_at ?? null;
}

/** The day's drinks, oldest first. */
export async function listWaterLogs(userId: string, date: string): Promise<WaterLog[]> {
  const rows = await queryAll<WaterLogRow>(
    `SELECT * FROM water_logs WHERE user_id = ? AND date = ? AND deleted_at IS NULL
     ORDER BY logged_at ASC, rowid ASC`,
    [userId, date],
  );
  return rows.map(toWaterLog);
}

/** Applies a pulled server change (pull never re-enqueues). */
export async function applyServerWaterLog(
  data: Record<string, unknown>,
  deleted: boolean,
  /** The connection this write must land on (BUG-015). */
  tx: SqlExecutor,
): Promise<void> {
  const str = (value: unknown): string | null =>
    value === null || value === undefined ? null : String(value);
  await run(
    `INSERT OR REPLACE INTO water_logs
       (id, user_id, created_at, updated_at, version, sync_status, deleted_at, deleted_by, date, ml, source, logged_at)
     VALUES (?, ?, ?, ?, ?, 'synced', ?, ?, ?, ?, ?, ?)`,
    [
      String(data['id']),
      String(data['user_id']),
      str(data['created_at']),
      str(data['updated_at']),
      Number(data['version'] ?? 1),
      deleted ? (str(data['deleted_at']) ?? new Date().toISOString()) : null,
      str(data['deleted_by']),
      str(data['date']),
      Number(data['ml']),
      str(data['source']),
      str(data['logged_at']) ?? str(data['created_at']),
    ],
    tx,
  );
}

export async function markWaterLogConflict(id: string, nowIso: string): Promise<void> {
  await run(`UPDATE water_logs SET sync_status = 'conflict', updated_at = ? WHERE id = ?`, [
    nowIso,
    id,
  ]);
}

async function activeOwned(userId: string, id: string, tx: SqlExecutor): Promise<WaterLogRow> {
  const row = await queryFirst<WaterLogRow>(
    `SELECT * FROM water_logs WHERE id = ? AND user_id = ? AND deleted_at IS NULL`,
    [id, userId],
    tx,
  );
  if (!row) throw new Error('water log not found');
  return row;
}

async function mustRead(id: string, tx: SqlExecutor): Promise<WaterLogRow> {
  // Read on the transaction: the root connection cannot see it until commit (BUG-018).
  const row = await queryFirst<WaterLogRow>(`SELECT * FROM water_logs WHERE id = ?`, [id], tx);
  if (!row) throw new Error('water log row disappeared mid-transaction');
  return row;
}
