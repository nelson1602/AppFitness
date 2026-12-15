import { assertPaidMutationAccess } from '../../application/entitlement-access';
import { decryptFromBase64, encryptToBase64 } from '../crypto/field-cipher';
import { queryAll, queryFirst, run, type SqlExecutor } from '../database';
import type { SyncQueueRow } from '../database/types';
import { computeNextRetryAt } from './backoff';
import { notifyEnqueued } from './sync-events';
import type { EnqueueInput } from './types';

/**
 * Local sync queue (device side of ADR-0006). Repositories enqueue every
 * local write; the Phase 5+ sync worker drains the queue in FIFO order
 * (rowid) so causality is preserved (parent CREATE before child CREATE). Within
 * one entity, a queued CREATE also holds back that entity's later UPDATE and
 * DELETE until it is applied (`peekReady`, BUG-029).
 *
 * Lifecycle: PENDING → IN_FLIGHT → (removed on APPLIED)
 *                                → FAILED (retry with backoff)
 *                                → CONFLICT (awaits user resolution)
 *                                → PENDING (abandoned; recovered when the
 *                                  next run starts, BUG-030)
 *
 * Every accessor is scoped by `userId` since migration 006 (ADR-P030
 * Decision 8). `signOut()` deliberately preserves the database, so without
 * scoping a second account on the same device would list, count and push the
 * first account's operations. Rows the migration could not attribute carry
 * `user_id = NULL` and are unreachable from any session, because
 * `NULL = :userId` is never true.
 */

export async function enqueue(
  input: EnqueueInput,
  nowIso: string,
  tx?: SqlExecutor,
): Promise<void> {
  // Every tracked repository write enqueues inside the same transaction. This
  // synchronous check therefore aborts and rolls back the row write too; an
  // inactive account can never accumulate edits that merely look saved.
  assertPaidMutationAccess(input.userId);

  // BUG-048: a repository bases an edit on the local row's version, which only
  // moves on pull. A second edit to an entity whose earlier op is still queued
  // would carry that same stale version and conflict with the first once it is
  // applied. So an UPDATE folds into an earlier queued UPDATE, and anything
  // else is based on the version the earlier op will produce.
  let baseVersion = input.baseVersion;
  if (input.operation === 'UPDATE' || input.operation === 'DELETE') {
    const prior = await latestQueuedOp(input, tx);
    if (prior) {
      if (
        input.operation === 'UPDATE' &&
        prior.operation === 'UPDATE' &&
        prior.status !== 'IN_FLIGHT'
      ) {
        if (await mergeIntoQueuedUpdate(prior, input, nowIso, tx)) {
          notifyEnqueued(input.userId);
          return;
        }
        // It went on the wire meanwhile: chain behind it instead.
      }
      baseVersion = versionProducedBy(prior);
    }
  }

  const payloadText = await encodeQueuePayload(input.payload, input.sensitive === true);

  await run(
    `INSERT INTO sync_queue
       (op_id, user_id, entity_type, entity_id, operation, payload, base_version,
        status, retry_count, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING', 0, ?, ?)`,
    [
      input.opId,
      input.userId,
      input.entityType,
      input.entityId,
      input.operation,
      payloadText,
      baseVersion,
      nowIso,
      nowIso,
    ],
    tx,
  );
  notifyEnqueued(input.userId);
}

/**
 * Sensitive payloads (medical free-text) are encrypted at rest even in the
 * queue: stored as {"__enc": "<base64>"} (ADR-P001).
 */
async function encodeQueuePayload(
  payload: Record<string, unknown>,
  sensitive: boolean,
): Promise<string> {
  return sensitive
    ? JSON.stringify({ __enc: await encryptToBase64(JSON.stringify(payload)) })
    : JSON.stringify(payload);
}

/**
 * The newest op for the same entity that will still reach the server: queued,
 * retrying or on the wire. Parked ops (CONFLICT, ACTION_REQUIRED) are excluded:
 * they wait for the person, and the server version behind them is unknown.
 */
function latestQueuedOp(input: EnqueueInput, tx?: SqlExecutor): Promise<SyncQueueRow | null> {
  return queryFirst<SyncQueueRow>(
    `SELECT * FROM sync_queue
     WHERE user_id = ? AND entity_type = ? AND entity_id = ?
       AND status IN ('PENDING', 'FAILED', 'IN_FLIGHT')
     ORDER BY rowid DESC
     LIMIT 1`,
    [input.userId, input.entityType, input.entityId],
    tx,
  );
}

/** The server version an op leaves behind: a CREATE makes 1, an edit adds 1. */
function versionProducedBy(op: SyncQueueRow): number {
  return op.operation === 'CREATE' ? 1 : op.base_version + 1;
}

/**
 * Folds a new UPDATE into a queued one (BUG-048): the later value of each
 * field wins, fields only the earlier edit set are kept, and the earlier op
 * keeps its base version, op id and place in the queue. Returns false when the
 * row left PENDING/FAILED in the meantime (the worker claimed it), so nothing
 * is lost: the caller then queues the change as its own op.
 */
async function mergeIntoQueuedUpdate(
  prior: SyncQueueRow,
  input: EnqueueInput,
  nowIso: string,
  tx?: SqlExecutor,
): Promise<boolean> {
  const earlier = await readQueuePayload(prior);
  const merged = { ...earlier.payload, ...input.payload };
  const payloadText = await encodeQueuePayload(
    merged,
    earlier.sensitive || input.sensitive === true,
  );
  const { changes } = await run(
    `UPDATE sync_queue SET payload = ?, updated_at = ?
     WHERE op_id = ? AND user_id = ? AND status IN ('PENDING', 'FAILED')`,
    [payloadText, nowIso, prior.op_id, input.userId],
    tx,
  );
  return changes === 1;
}

/** Decodes a queue row's payload, decrypting the sensitive envelope if present. */
export async function readQueuePayload(
  row: SyncQueueRow,
): Promise<{ payload: Record<string, unknown>; sensitive: boolean }> {
  const parsed = JSON.parse(row.payload) as Record<string, unknown>;
  if (typeof parsed['__enc'] === 'string') {
    return {
      payload: JSON.parse(await decryptFromBase64(parsed['__enc'])) as Record<string, unknown>,
      sensitive: true,
    };
  }
  return { payload: parsed, sensitive: false };
}

/**
 * Next batch ready to push for this user: PENDING, or FAILED whose backoff has
 * elapsed. FIFO.
 *
 * **A queued CREATE is a causal barrier (BUG-029).** An UPDATE or DELETE is not
 * selected while an earlier CREATE for the same user, entity type and entity id
 * is still in the queue, in any retained status: PENDING, IN_FLIGHT, FAILED (in
 * or out of backoff) or CONFLICT. Before this, a CREATE deferred as
 * `DEPENDENCY_NOT_READY` stayed queued while the UPDATE behind it was pushed and
 * rejected `NOT_FOUND`. `removeRejected` then dropped the UPDATE, and the next
 * pull overwrote the local edit.
 *
 * The CREATE itself keeps its ordinary readiness and backoff. Once it is
 * applied and removed, the later ops become eligible in FIFO order on the next
 * batch. Other entities are never held back. A held op is simply not selected,
 * so an entity waiting on its CREATE adds no work to the push loop.
 *
 * **An earlier edit is a barrier too (BUG-048).** An UPDATE or DELETE chained
 * to the version an earlier UPDATE/DELETE will produce waits while that op is
 * still PENDING, IN_FLIGHT or FAILED, so it can never reach the server first.
 * Parked ops (CONFLICT, ACTION_REQUIRED) do not hold it back.
 */
export async function peekReady(
  userId: string,
  nowIso: string,
  limit: number,
): Promise<SyncQueueRow[]> {
  return queryAll<SyncQueueRow>(
    `SELECT * FROM sync_queue
     WHERE user_id = ?
       AND (status = 'PENDING'
            OR (status = 'FAILED' AND (next_retry_at IS NULL OR next_retry_at <= ?)))
       AND NOT (operation IN ('UPDATE','DELETE') AND EXISTS (
             SELECT 1 FROM sync_queue AS barrier
             WHERE barrier.user_id = sync_queue.user_id
               AND barrier.entity_type = sync_queue.entity_type
               AND barrier.entity_id = sync_queue.entity_id
               AND barrier.operation = 'CREATE'
               AND barrier.rowid < sync_queue.rowid))
       AND NOT (operation IN ('UPDATE','DELETE') AND EXISTS (
             SELECT 1 FROM sync_queue AS ahead
             WHERE ahead.user_id = sync_queue.user_id
               AND ahead.entity_type = sync_queue.entity_type
               AND ahead.entity_id = sync_queue.entity_id
               AND ahead.operation IN ('UPDATE','DELETE')
               AND ahead.status IN ('PENDING','IN_FLIGHT','FAILED')
               AND ahead.rowid < sync_queue.rowid))
     ORDER BY rowid ASC
     LIMIT ?`,
    [userId, nowIso, limit],
  );
}

/**
 * The claimed rows as they are now (BUG-048). Read after `markInFlight`, so a
 * change merged into a row before it was claimed is always the one sent.
 */
export function readClaimed(userId: string, opIds: readonly string[]): Promise<SyncQueueRow[]> {
  if (opIds.length === 0) return Promise.resolve([]);
  return queryAll<SyncQueueRow>(
    `SELECT * FROM sync_queue
     WHERE user_id = ? AND status = 'IN_FLIGHT' AND op_id IN (${opIds.map(() => '?').join(', ')})
     ORDER BY rowid ASC`,
    [userId, ...opIds],
  );
}

export async function markInFlight(userId: string, opIds: string[], nowIso: string): Promise<void> {
  for (const opId of opIds) {
    await run(
      `UPDATE sync_queue SET status = 'IN_FLIGHT', updated_at = ? WHERE op_id = ? AND user_id = ?`,
      [nowIso, opId, userId],
    );
  }
}

/**
 * A server entitlement refusal is not a failed user operation. Put only this
 * run's claimed rows back exactly where they were, without incrementing retry
 * counters or inventing backoff; they resume after access is restored.
 */
export async function returnInFlightToPending(
  userId: string,
  opIds: string[],
  nowIso: string,
): Promise<void> {
  for (const opId of opIds) {
    await run(
      `UPDATE sync_queue
       SET status = 'PENDING', updated_at = ?
       WHERE op_id = ? AND user_id = ? AND status = 'IN_FLIGHT'`,
      [nowIso, opId, userId],
    );
  }
}

/**
 * Returns this user's abandoned `IN_FLIGHT` ops to `PENDING` so the next push
 * replays them (BUG-030).
 *
 * Only `runSync` marks ops `IN_FLIGHT`, and it runs at most once at a time per
 * user. So an `IN_FLIGHT` row seen when a run starts was left by an earlier run
 * that never recorded an outcome: the app died mid-push, or a response omitted
 * the op. Nothing else ever returned such a row to the queue, so the op was
 * never retried and its entity never synced.
 *
 * It is one owner-scoped statement. It keeps `op_id`, the payload (encrypted
 * envelope included), `base_version`, `retry_count`, `next_retry_at` and
 * `last_error`, because a stopped process is not a failed attempt. It creates
 * no replacement op. Replaying the same `op_id` is safe: the server's op-id
 * idempotency answers an already-applied op as a duplicate (ADR-P012). PENDING,
 * FAILED and CONFLICT rows, and other users' rows, are untouched. A recovered
 * CREATE is still a barrier for its entity's later ops (`peekReady`, BUG-029).
 *
 * @returns the number of ops recovered.
 */
export async function recoverAbandonedInFlight(userId: string, nowIso: string): Promise<number> {
  const result = await run(
    `UPDATE sync_queue SET status = 'PENDING', updated_at = ?
     WHERE user_id = ? AND status = 'IN_FLIGHT'`,
    [nowIso, userId],
  );
  return result.changes;
}

/**
 * BUG-054: makes this user's FAILED ops ready now, for a "Sincronizar ahora"
 * tap. Before this, a tap pushed nothing while every failed op waited out its
 * backoff (up to an hour), so the person saw a sync that did nothing.
 *
 * One owner-scoped statement that only moves `next_retry_at` to now. It keeps
 * `op_id`, the payload, `retry_count`, `last_error` and the FIFO position.
 * PENDING, IN_FLIGHT and parked (CONFLICT) rows and other users' rows are
 * untouched, and so are the causal barriers in `peekReady`.
 *
 * @returns the number of ops released.
 */
export async function releaseBackoff(userId: string, nowIso: string): Promise<number> {
  const result = await run(
    `UPDATE sync_queue SET next_retry_at = ?
     WHERE user_id = ? AND status = 'FAILED' AND next_retry_at > ?`,
    [nowIso, userId, nowIso],
  );
  return result.changes;
}

/** Server applied the op — the queue item has served its purpose. */
export async function markApplied(userId: string, opId: string): Promise<void> {
  await run(`DELETE FROM sync_queue WHERE op_id = ? AND user_id = ?`, [opId, userId]);
}

/** Transient failure (network/server error): schedule a retry with backoff. */
export async function markFailed(
  userId: string,
  opId: string,
  error: string,
  nowIso: string,
): Promise<void> {
  const row = await queryFirst<SyncQueueRow>(
    `SELECT * FROM sync_queue WHERE op_id = ? AND user_id = ?`,
    [opId, userId],
  );
  if (!row) return;
  const retryCount = row.retry_count + 1;
  await run(
    `UPDATE sync_queue
     SET status = 'FAILED', retry_count = ?, next_retry_at = ?, last_error = ?, updated_at = ?
     WHERE op_id = ? AND user_id = ?`,
    [retryCount, computeNextRetryAt(retryCount, nowIso), error, nowIso, opId, userId],
  );
}

/** Version conflict: the op stops retrying and awaits user resolution. */
export async function markConflict(userId: string, opId: string, nowIso: string): Promise<void> {
  await run(
    `UPDATE sync_queue SET status = 'CONFLICT', updated_at = ? WHERE op_id = ? AND user_id = ?`,
    [nowIso, opId, userId],
  );
}

/**
 * Terminal, non-retryable rejection that needs the user (e.g.
 * CATALOG_REVISION_UNSUPPORTED): parked in CONFLICT so it stops auto-retrying
 * (peekReady ignores CONFLICT) yet stays visible with its error code — surfaced
 * as actionable, never silently discarded (removeRejected). `code` is a stable
 * error code, never PHI.
 */
export async function markActionRequired(
  userId: string,
  opId: string,
  code: string,
  nowIso: string,
): Promise<void> {
  await run(
    `UPDATE sync_queue SET status = 'CONFLICT', last_error = ?, updated_at = ?
     WHERE op_id = ? AND user_id = ?`,
    [code, nowIso, opId, userId],
  );
}

/** Permanent rejection (e.g. NOT_FOUND, APPLY_FAILED): remove and surface the error. */
export async function removeRejected(userId: string, opId: string): Promise<void> {
  await run(`DELETE FROM sync_queue WHERE op_id = ? AND user_id = ?`, [opId, userId]);
}

/**
 * True when the entity still has unshipped local changes for this user. The
 * pull side uses this to avoid clobbering local pending edits with server
 * state — every local edit enqueues, so an empty queue for an entity means the
 * local row holds no unsynced changes.
 *
 * `'CONFLICT'` counts as protective work (BUG-014). A parked conflict is the
 * state in which the local row MOST needs protecting: its values diverge from
 * the server's and the user has not chosen between them yet. Omitting it let the
 * next pull run `applyServerChange` — an `INSERT OR REPLACE … sync_status =
 * 'synced'` — over the user's divergent values with no prompt, while the
 * `sync_conflicts` row stayed PENDING and kept being counted. That contradicted
 * the Conflict state's "refuses to silently overwrite" contract
 * (`.ai/08_UI_UX.md`), ADR-P012 §Sync and Conflict Semantics, and ADR-P016 D6.
 *
 * The row is not stranded: a parked op leaves the queue the ordinary way, and
 * once no op remains for the entity the next pull applies the server row and
 * clears the flag.
 */
export async function hasPendingOpFor(userId: string, entityId: string): Promise<boolean> {
  const row = await queryFirst<{ n: number }>(
    `SELECT COUNT(*) AS n FROM sync_queue
     WHERE user_id = ? AND entity_id = ?
       AND status IN ('PENDING','IN_FLIGHT','FAILED','CONFLICT')`,
    [userId, entityId],
  );
  return (row?.n ?? 0) > 0;
}

/**
 * Entity ids whose queued op is parked with a specific terminal error code
 * (see `markActionRequired`). Read-only, and scoped to this user.
 *
 * This is the POSITIVE evidence that separates a catalog-revision rejection
 * from a true version conflict (BUG-007): the push loop marks the *entity*
 * row identically for both — `markConflict` on the registered applier — but
 * only the rejection records its code on the *queue* row. Callers must not
 * infer the rejection from the entity row alone.
 */
export async function listParkedEntityIds(
  userId: string,
  entityType: string,
  code: string,
): Promise<string[]> {
  const rows = await queryAll<{ entity_id: string }>(
    `SELECT DISTINCT entity_id FROM sync_queue
     WHERE user_id = ? AND entity_type = ? AND status = 'CONFLICT' AND last_error = ?`,
    [userId, entityType, code],
  );
  return rows.map((row) => row.entity_id);
}

/**
 * Terminal park codes that are **not** version conflicts and therefore hold no
 * resolvable operation (ADR-P030 Decision 12 / BUG-007). A catalog-revision
 * rejection is parked in the same `'CONFLICT'` queue status, so the code on the
 * queue row is the only positive evidence separating the two.
 */
const NON_CONFLICT_PARK_CODES = ['CATALOG_REVISION_UNSUPPORTED'] as const;

const PARKED_OPERATION_PREDICATE = `user_id = ? AND entity_type = ? AND entity_id = ?
     AND status = 'CONFLICT'
     AND (last_error IS NULL OR last_error NOT IN (${NON_CONFLICT_PARK_CODES.map(() => '?').join(',')}))`;

/**
 * The retained local operation a conflict is asking the user about (ADR-P030
 * Decision 9), or null when this device does not hold one.
 *
 * Null is the **remote-origin** case: the conflict was raised by another
 * device, which still holds the unredacted payload. `CLIENT_WINS` cannot be
 * delivered from here — the only local copy is the server's redacted snapshot,
 * which must never be replayed — and `SERVER_WINS` cannot either, because the
 * pending edit lives in the other device's queue.
 */
export async function findParkedOperation(
  userId: string,
  entityType: string,
  entityId: string,
  tx?: SqlExecutor,
): Promise<SyncQueueRow | null> {
  return queryFirst<SyncQueueRow>(
    `SELECT * FROM sync_queue WHERE ${PARKED_OPERATION_PREDICATE} ORDER BY rowid ASC`,
    [userId, entityType, entityId, ...NON_CONFLICT_PARK_CODES],
    tx,
  );
}

/**
 * **T3's queue half** (ADR-P030 Decision 6): the server has settled the
 * conflict, so the parked operation has served its purpose and is dropped —
 * **never** replaced by a new one. Deliberately not wrapped in its own
 * transaction; the caller opens one so this commits with the applied row and
 * the conflict transition.
 *
 * @returns the number of parked rows removed.
 */
export async function removeParkedOperation(
  userId: string,
  entityType: string,
  entityId: string,
  tx?: SqlExecutor,
): Promise<number> {
  const result = await run(
    `DELETE FROM sync_queue WHERE ${PARKED_OPERATION_PREDICATE}`,
    [userId, entityType, entityId, ...NON_CONFLICT_PARK_CODES],
    tx,
  );
  return result.changes;
}

export interface UnsyncedRecord {
  entityType: string;
  operation: string;
  status: string;
  retryCount: number;
  lastError: string | null;
}

/**
 * The rows still waiting to reach the server, oldest first, without their
 * payloads (v8.1): what is stuck and why, for the sync details on Perfil.
 */
export async function listUnsynced(userId: string, limit = 10): Promise<UnsyncedRecord[]> {
  const rows = await queryAll<{
    entity_type: string;
    operation: string;
    status: string;
    retry_count: number;
    last_error: string | null;
  }>(
    `SELECT entity_type, operation, status, retry_count, last_error FROM sync_queue
     WHERE user_id = ? AND status IN ('PENDING', 'IN_FLIGHT', 'FAILED')
     ORDER BY rowid LIMIT ?`,
    [userId, limit],
  );
  return rows.map((row) => ({
    entityType: row.entity_type,
    operation: row.operation,
    status: row.status,
    retryCount: row.retry_count,
    lastError: row.last_error,
  }));
}

/**
 * BUG-049: when the earliest FAILED op becomes ready again (its backoff ends),
 * so automatic sync can come back exactly then instead of giving up.
 */
export async function earliestRetryAt(userId: string): Promise<string | null> {
  const row = await queryFirst<{ at: string | null }>(
    `SELECT MIN(next_retry_at) AS at FROM sync_queue WHERE user_id = ? AND status = 'FAILED'`,
    [userId],
  );
  return row?.at ?? null;
}

export async function countByStatus(userId: string): Promise<Record<string, number>> {
  const rows = await queryAll<{ status: string; n: number }>(
    `SELECT status, COUNT(*) AS n FROM sync_queue WHERE user_id = ? GROUP BY status`,
    [userId],
  );
  return Object.fromEntries(rows.map((r) => [r.status, r.n]));
}

/**
 * Replace one queued op's payload, re-encrypting it when it was sensitive
 * (BUG-044: a re-keyed parent id inside a queued meal item). An in-flight op is
 * never rewritten.
 */
export async function rewriteQueuedPayload(
  userId: string,
  opId: string,
  payload: Record<string, unknown>,
  sensitive: boolean,
  nowIso: string,
  tx?: SqlExecutor,
): Promise<void> {
  const payloadText = sensitive
    ? JSON.stringify({ __enc: await encryptToBase64(JSON.stringify(payload)) })
    : JSON.stringify(payload);
  await run(
    `UPDATE sync_queue SET payload = ?, updated_at = ?
      WHERE user_id = ? AND op_id = ? AND status != 'IN_FLIGHT'`,
    [payloadText, nowIso, userId, opId],
    tx,
  );
}

/**
 * BUG-063: a pulled row took the place of a local row the server can never
 * accept (another id holding the same one-per-day slot). Every queued op for
 * `fromId` is dropped: the server refuses its CREATE. When the local write is
 * the newer one it is not lost: `carry` re-queues it as one UPDATE of the
 * server's row, based on the version the pull just brought.
 *
 * This moves a write the person already made; it is not a new mutation, so it
 * does not pass the paid-access gate (a pull must never fail on it).
 */
export async function retargetQueuedWrite(
  input: {
    userId: string;
    entityType: string;
    fromId: string;
    carry: {
      opId: string;
      toId: string;
      baseVersion: number;
      payload: Record<string, unknown>;
    } | null;
  },
  nowIso: string,
  tx?: SqlExecutor,
): Promise<void> {
  const { userId, entityType, fromId, carry } = input;
  await run(
    `DELETE FROM sync_queue WHERE user_id = ? AND entity_type = ? AND entity_id = ?`,
    [userId, entityType, fromId],
    tx,
  );
  if (!carry) return;
  await run(
    `INSERT INTO sync_queue
       (op_id, user_id, entity_type, entity_id, operation, payload, base_version,
        status, retry_count, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'UPDATE', ?, ?, 'PENDING', 0, ?, ?)`,
    [
      carry.opId,
      userId,
      entityType,
      carry.toId,
      JSON.stringify(carry.payload),
      carry.baseVersion,
      nowIso,
      nowIso,
    ],
    tx,
  );
  notifyEnqueued(userId);
}

/**
 * Move ops to the back of the FIFO as PENDING with no backoff, keeping their
 * op ids and payloads (BUG-044: food items queued before the parents they
 * need). The queue is ordered by rowid, so each op is re-inserted. In-flight
 * ops are left exactly where they are.
 */
export async function requeueAtEnd(
  userId: string,
  opIds: readonly string[],
  nowIso: string,
  tx?: SqlExecutor,
): Promise<number> {
  let moved = 0;
  for (const opId of opIds) {
    const row = await queryFirst<SyncQueueRow>(
      `SELECT * FROM sync_queue WHERE user_id = ? AND op_id = ? AND status != 'IN_FLIGHT'`,
      [userId, opId],
      tx,
    );
    if (!row) continue;
    await run(`DELETE FROM sync_queue WHERE user_id = ? AND op_id = ?`, [userId, opId], tx);
    await run(
      `INSERT INTO sync_queue
         (op_id, user_id, entity_type, entity_id, operation, payload, base_version,
          status, retry_count, next_retry_at, last_error, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING', 0, NULL, NULL, ?, ?)`,
      [
        row.op_id,
        row.user_id,
        row.entity_type,
        row.entity_id,
        row.operation,
        row.payload,
        row.base_version,
        row.created_at,
        nowIso,
      ],
      tx,
    );
    moved += 1;
  }
  return moved;
}
