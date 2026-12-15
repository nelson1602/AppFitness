import type { WeeklyProgressSnapshot } from '@/features/icoach/domain/progress-analysis';
import {
  inTransaction,
  queryAll,
  queryFirst,
  run,
  type SqlExecutor,
} from '@/shared/infrastructure/database';
import type {
  BodyMeasurementRow,
  BodyWeightRow,
  ProgressSnapshotRow,
} from '@/shared/infrastructure/database/types';
import { generateUuid } from '@/shared/infrastructure/ids';
import { openNote, sealNote } from '@/shared/infrastructure/crypto/sealed-note';
import { enqueue, retargetQueuedWrite } from '@/shared/infrastructure/sync';

import {
  BODY_MEASUREMENT_ENTITY,
  BODY_WEIGHT_ENTITY,
  PROGRESS_SNAPSHOT_ENTITY,
  rowToBodyMeasurement,
  rowToBodyWeight,
  rowToProgressSnapshot,
  toSqlBool,
  type BodyMeasurement,
  type BodyMeasurementInput,
  type BodyWeight,
  type BodyWeightInput,
  type ProgressSnapshot,
} from '../domain/progress';

/**
 * Local-first Progress Monitoring persistence (ADR-P016 Slice 3b; ADR-0006).
 * Writes land in SQLite as `pending` and enqueue a sync op in the SAME
 * transaction for the Slice 3a backend handlers. Wellness data — no encryption,
 * except free-text `notes`, sealed at rest (ADR-P047 D3).
 * UUID ids are client-minted. Soft-delete tombstones. Wire payloads are
 * snake_case and match the Slice 3a parsers exactly. No direct SQL lives outside
 * this repository. `progress_snapshots` is NOT handled here (Slice 4 / D2).
 */

function str(value: unknown): string | null {
  return value === null || value === undefined ? null : String(value);
}

function num(value: unknown): number | null {
  return value === null || value === undefined ? null : Number(value);
}

// ADR-P047 D3: `notes` is sealed at rest; open it before the row reaches the domain.
async function toBodyWeight(row: BodyWeightRow): Promise<BodyWeight> {
  return rowToBodyWeight({ ...row, notes: await openNote(row.notes) });
}

async function toBodyMeasurement(row: BodyMeasurementRow): Promise<BodyMeasurement> {
  return rowToBodyMeasurement({ ...row, notes: await openNote(row.notes) });
}

// ── body_weights ──────────────────────────────────────────────────────────────
/**
 * Record a body weight, id-stable **upsert** keyed by (user_id, date)
 * (ADR-P016 D6; mirrors `upsertProgressSnapshot`). One weigh-in per user-local
 * date: re-entering a weight for a date that already has an active row UPDATEs
 * that row in place (same id, version+1, enqueue UPDATE) — last-write-wins by
 * `version` per ADR-0006 — rather than INSERTing a duplicate that would violate
 * `UNIQUE(user_id, date)` and surface a raw SQLite error (Phase 20 B6, BUG-005).
 * The check is owner-scoped, so it never touches another user's row. Local write
 * + sync enqueue happen in one transaction.
 */
export async function createBodyWeight(
  userId: string,
  input: BodyWeightInput,
  nowIso: string = new Date().toISOString(),
): Promise<BodyWeight> {
  const notes = input.notes ?? null;
  // ADR-P047 D3: SQL gets the sealed note; the sync payload keeps plaintext.
  const sealedNotes = await sealNote(notes);
  return inTransaction(async (tx) => {
    const existing = await queryFirst<BodyWeightRow>(
      `SELECT * FROM body_weights WHERE user_id = ? AND date = ? AND deleted_at IS NULL`,
      [userId, input.date],
      tx,
    );

    if (existing) {
      const nextVersion = existing.version + 1;
      await run(
        `UPDATE body_weights SET weight_kg = ?, date = ?, notes = ?, version = ?, updated_at = ?, sync_status = 'pending'
         WHERE id = ?`,
        [input.weightKg, input.date, sealedNotes, nextVersion, nowIso, existing.id],
        tx,
      );
      await enqueue(
        {
          opId: generateUuid(),
          userId,
          entityType: BODY_WEIGHT_ENTITY,
          entityId: existing.id,
          operation: 'UPDATE',
          payload: { date: input.date, weight_kg: input.weightKg, notes },
          baseVersion: existing.version,
        },
        nowIso,
        tx,
      );
      const updated = await queryFirst<BodyWeightRow>(
        `SELECT * FROM body_weights WHERE id = ?`,
        [existing.id],
        tx,
      );
      if (!updated) throw new Error('body_weight row disappeared mid-transaction');
      return toBodyWeight(updated);
    }

    const id = generateUuid();
    await run(
      `INSERT INTO body_weights (id, user_id, created_at, updated_at, version, sync_status, weight_kg, date, notes)
       VALUES (?, ?, ?, ?, 1, 'pending', ?, ?, ?)`,
      [id, userId, nowIso, nowIso, input.weightKg, input.date, sealedNotes],
      tx,
    );
    await enqueue(
      {
        opId: generateUuid(),
        userId,
        entityType: BODY_WEIGHT_ENTITY,
        entityId: id,
        operation: 'CREATE',
        payload: { id, date: input.date, weight_kg: input.weightKg, notes },
        baseVersion: 0,
      },
      nowIso,
      tx,
    );
    const row = await queryFirst<BodyWeightRow>(
      `SELECT * FROM body_weights WHERE id = ?`,
      [id],
      tx,
    );
    if (!row) throw new Error('body_weight row disappeared mid-transaction');
    return toBodyWeight(row);
  });
}

/** The latest active weigh-in's date, without reading (or unsealing) the row. */
export async function latestBodyWeightDate(userId: string): Promise<string | null> {
  const row = await queryFirst<{ date: string }>(
    `SELECT date FROM body_weights WHERE user_id = ? AND deleted_at IS NULL ORDER BY date DESC LIMIT 1`,
    [userId],
  );
  return row?.date ?? null;
}

export async function listBodyWeights(userId: string, limit = 365): Promise<BodyWeight[]> {
  const rows = await queryAll<BodyWeightRow>(
    `SELECT * FROM body_weights WHERE user_id = ? AND deleted_at IS NULL ORDER BY date DESC LIMIT ?`,
    [userId, limit],
  );
  return Promise.all(rows.map(toBodyWeight));
}

/** Same-date active entry (for the future UI's check-then-edit); null if none. */
export async function bodyWeightForDate(userId: string, date: string): Promise<BodyWeight | null> {
  const row = await queryFirst<BodyWeightRow>(
    `SELECT * FROM body_weights WHERE user_id = ? AND date = ? AND deleted_at IS NULL`,
    [userId, date],
  );
  return row ? toBodyWeight(row) : null;
}

export async function updateBodyWeight(
  userId: string,
  id: string,
  input: BodyWeightInput,
  nowIso: string = new Date().toISOString(),
): Promise<BodyWeight | null> {
  return inTransaction(async (tx) => {
    const row = await queryFirst<BodyWeightRow>(
      `SELECT * FROM body_weights WHERE id = ? AND user_id = ? AND deleted_at IS NULL`,
      [id, userId],
      tx,
    );
    if (!row) return null;
    const notes = input.notes ?? null;
    // ADR-P047 D3: SQL gets the sealed note; the sync payload keeps plaintext.
    const sealedNotes = await sealNote(notes);
    const nextVersion = row.version + 1;
    await run(
      `UPDATE body_weights SET weight_kg = ?, date = ?, notes = ?, version = ?, updated_at = ?, sync_status = 'pending'
       WHERE id = ?`,
      [input.weightKg, input.date, sealedNotes, nextVersion, nowIso, id],
      tx,
    );
    await enqueue(
      {
        opId: generateUuid(),
        userId,
        entityType: BODY_WEIGHT_ENTITY,
        entityId: id,
        operation: 'UPDATE',
        payload: { date: input.date, weight_kg: input.weightKg, notes },
        baseVersion: row.version,
      },
      nowIso,
      tx,
    );
    const updated = await queryFirst<BodyWeightRow>(
      `SELECT * FROM body_weights WHERE id = ?`,
      [id],
      tx,
    );
    return updated ? toBodyWeight(updated) : null;
  });
}

export async function deleteBodyWeight(
  userId: string,
  id: string,
  nowIso: string = new Date().toISOString(),
): Promise<void> {
  await inTransaction(async (tx) => {
    const row = await queryFirst<BodyWeightRow>(
      `SELECT * FROM body_weights WHERE id = ? AND user_id = ? AND deleted_at IS NULL`,
      [id, userId],
      tx,
    );
    if (!row) return;
    await run(
      `UPDATE body_weights SET deleted_at = ?, deleted_by = ?, updated_at = ?, sync_status = 'pending'
       WHERE id = ?`,
      [nowIso, userId, nowIso, id],
      tx,
    );
    await enqueue(
      {
        opId: generateUuid(),
        userId,
        entityType: BODY_WEIGHT_ENTITY,
        entityId: id,
        operation: 'DELETE',
        payload: {},
        baseVersion: row.version,
      },
      nowIso,
      tx,
    );
  });
}

/** True when `local` is a later instant than `server` (both ISO; unreadable → false). */
function isLater(local: string, server: string | null): boolean {
  const a = Date.parse(local);
  const b = server === null ? Number.NaN : Date.parse(server);
  return Number.isFinite(a) && Number.isFinite(b) && a > b;
}

/**
 * Pull side (ADR-0006). One weigh-in per user and date, on both ends, so a
 * pulled row can meet a local row with ANOTHER id on its date: one logged on
 * this phone while another device logged the same day. The server can never
 * accept the local row's CREATE, and a plain `INSERT OR REPLACE` used to delete
 * it silently, newer or not (BUG-063). The later write now wins, by its
 * `updated_at`, and nothing newer is lost:
 *   - local newer: it keeps its values under the server's id, still pending,
 *     and its queued write becomes one UPDATE of the server's row;
 *   - server newer: the server row replaces it, and its queued ops go.
 * A tombstone never erases a newer live local weigh-in.
 */
export async function applyServerBodyWeight(
  data: Record<string, unknown>,
  deleted: boolean,
  /** The connection this write must land on (BUG-015). */
  tx: SqlExecutor,
): Promise<void> {
  const row = data as Record<string, unknown> & { id: string; user_id: string };
  const serverUpdatedAt = str(row['updated_at']);
  const serverVersion = Number(row['version'] ?? 1);
  const sameDay = await queryFirst<BodyWeightRow>(
    `SELECT * FROM body_weights
      WHERE user_id = ? AND date = ? AND id != ? AND deleted_at IS NULL AND sync_status != 'synced'`,
    [row.user_id, str(row['date']), row.id],
    tx,
  );
  if (sameDay) {
    const nowIso = new Date().toISOString();
    const localWins = isLater(sameDay.updated_at, serverUpdatedAt);
    if (localWins && deleted) return;
    if (localWins) {
      await run(`DELETE FROM body_weights WHERE id = ?`, [sameDay.id], tx);
      await run(
        `INSERT OR REPLACE INTO body_weights
           (id, user_id, created_at, updated_at, version, sync_status, deleted_at, deleted_by, weight_kg, date, notes)
         VALUES (?, ?, ?, ?, ?, 'pending', NULL, NULL, ?, ?, ?)`,
        [
          row.id,
          row.user_id,
          str(row['created_at']) ?? sameDay.created_at,
          sameDay.updated_at,
          serverVersion,
          sameDay.weight_kg,
          sameDay.date,
          sameDay.notes,
        ],
        tx,
      );
    }
    await retargetQueuedWrite(
      {
        userId: row.user_id,
        entityType: BODY_WEIGHT_ENTITY,
        fromId: sameDay.id,
        carry: localWins
          ? {
              opId: generateUuid(),
              toId: row.id,
              baseVersion: serverVersion,
              payload: {
                date: sameDay.date,
                weight_kg: sameDay.weight_kg,
                notes: await openNote(sameDay.notes),
              },
            }
          : null,
      },
      nowIso,
      tx,
    );
    if (localWins) return;
  }
  await run(
    `INSERT OR REPLACE INTO body_weights
       (id, user_id, created_at, updated_at, version, sync_status, deleted_at, deleted_by, weight_kg, date, notes)
     VALUES (?, ?, ?, ?, ?, 'synced', ?, ?, ?, ?, ?)`,
    [
      row.id,
      row.user_id,
      str(row['created_at']),
      str(row['updated_at']),
      Number(row['version'] ?? 1),
      deleted ? (str(row['deleted_at']) ?? new Date().toISOString()) : null,
      str(row['deleted_by']),
      num(row['weight_kg']),
      str(row['date']),
      // ADR-P047 D3: server copies are sealed at rest too.
      await sealNote(str(row['notes'])),
    ],
    tx,
  );
}

export async function markBodyWeightConflict(id: string, nowIso: string): Promise<void> {
  await run(`UPDATE body_weights SET sync_status = 'conflict', updated_at = ? WHERE id = ?`, [
    nowIso,
    id,
  ]);
}

// ── body_measurements ─────────────────────────────────────────────────────────
/**
 * Record body measurements, id-stable **upsert** keyed by (user_id, date)
 * (ADR-P016 D6; same pattern as `createBodyWeight`). Re-entering measurements
 * for a date that already has an active row UPDATEs it in place (same id,
 * version+1, enqueue UPDATE) instead of INSERTing a duplicate that would violate
 * `UNIQUE(user_id, date)`. Owner-scoped check; single-transaction write+enqueue.
 */
export async function createBodyMeasurement(
  userId: string,
  input: BodyMeasurementInput,
  nowIso: string = new Date().toISOString(),
): Promise<BodyMeasurement> {
  const p = {
    date: input.date,
    body_fat_pct: input.bodyFatPct ?? null,
    muscle_mass_kg: input.muscleMassKg ?? null,
    waist_cm: input.waistCm ?? null,
    hip_cm: input.hipCm ?? null,
    chest_cm: input.chestCm ?? null,
    left_arm_cm: input.leftArmCm ?? null,
    right_arm_cm: input.rightArmCm ?? null,
    neck_cm: input.neckCm ?? null,
    notes: input.notes ?? null,
  };
  // ADR-P047 D3: SQL gets the sealed note; the sync payload `p` keeps plaintext.
  const sealedNotes = await sealNote(p.notes);
  return inTransaction(async (tx) => {
    const existing = await queryFirst<BodyMeasurementRow>(
      `SELECT * FROM body_measurements WHERE user_id = ? AND date = ? AND deleted_at IS NULL`,
      [userId, input.date],
      tx,
    );

    if (existing) {
      const nextVersion = existing.version + 1;
      await run(
        `UPDATE body_measurements SET date = ?, body_fat_pct = ?, muscle_mass_kg = ?, waist_cm = ?, hip_cm = ?, chest_cm = ?,
           left_arm_cm = ?, right_arm_cm = ?, neck_cm = ?, notes = ?, version = ?, updated_at = ?, sync_status = 'pending'
         WHERE id = ?`,
        [
          p.date,
          p.body_fat_pct,
          p.muscle_mass_kg,
          p.waist_cm,
          p.hip_cm,
          p.chest_cm,
          p.left_arm_cm,
          p.right_arm_cm,
          p.neck_cm,
          sealedNotes,
          nextVersion,
          nowIso,
          existing.id,
        ],
        tx,
      );
      await enqueue(
        {
          opId: generateUuid(),
          userId,
          entityType: BODY_MEASUREMENT_ENTITY,
          entityId: existing.id,
          operation: 'UPDATE',
          payload: p,
          baseVersion: existing.version,
        },
        nowIso,
        tx,
      );
      const updated = await queryFirst<BodyMeasurementRow>(
        `SELECT * FROM body_measurements WHERE id = ?`,
        [existing.id],
        tx,
      );
      if (!updated) throw new Error('body_measurement row disappeared mid-transaction');
      return toBodyMeasurement(updated);
    }

    const id = generateUuid();
    await run(
      `INSERT INTO body_measurements
         (id, user_id, created_at, updated_at, version, sync_status,
          date, body_fat_pct, muscle_mass_kg, waist_cm, hip_cm, chest_cm, left_arm_cm, right_arm_cm, neck_cm, notes)
       VALUES (?, ?, ?, ?, 1, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        userId,
        nowIso,
        nowIso,
        p.date,
        p.body_fat_pct,
        p.muscle_mass_kg,
        p.waist_cm,
        p.hip_cm,
        p.chest_cm,
        p.left_arm_cm,
        p.right_arm_cm,
        p.neck_cm,
        sealedNotes,
      ],
      tx,
    );
    await enqueue(
      {
        opId: generateUuid(),
        userId,
        entityType: BODY_MEASUREMENT_ENTITY,
        entityId: id,
        operation: 'CREATE',
        payload: { id, ...p },
        baseVersion: 0,
      },
      nowIso,
      tx,
    );
    const row = await queryFirst<BodyMeasurementRow>(
      `SELECT * FROM body_measurements WHERE id = ?`,
      [id],
      tx,
    );
    if (!row) throw new Error('body_measurement row disappeared mid-transaction');
    return toBodyMeasurement(row);
  });
}

export async function listBodyMeasurements(
  userId: string,
  limit = 365,
): Promise<BodyMeasurement[]> {
  const rows = await queryAll<BodyMeasurementRow>(
    `SELECT * FROM body_measurements WHERE user_id = ? AND deleted_at IS NULL ORDER BY date DESC LIMIT ?`,
    [userId, limit],
  );
  return Promise.all(rows.map(toBodyMeasurement));
}

/** Same-date active entry (for the future UI's check-then-edit); null if none. */
export async function bodyMeasurementForDate(
  userId: string,
  date: string,
): Promise<BodyMeasurement | null> {
  const row = await queryFirst<BodyMeasurementRow>(
    `SELECT * FROM body_measurements WHERE user_id = ? AND date = ? AND deleted_at IS NULL`,
    [userId, date],
  );
  return row ? toBodyMeasurement(row) : null;
}

export async function updateBodyMeasurement(
  userId: string,
  id: string,
  input: BodyMeasurementInput,
  nowIso: string = new Date().toISOString(),
): Promise<BodyMeasurement | null> {
  return inTransaction(async (tx) => {
    const row = await queryFirst<BodyMeasurementRow>(
      `SELECT * FROM body_measurements WHERE id = ? AND user_id = ? AND deleted_at IS NULL`,
      [id, userId],
      tx,
    );
    if (!row) return null;
    const p = {
      date: input.date,
      body_fat_pct: input.bodyFatPct ?? null,
      muscle_mass_kg: input.muscleMassKg ?? null,
      waist_cm: input.waistCm ?? null,
      hip_cm: input.hipCm ?? null,
      chest_cm: input.chestCm ?? null,
      left_arm_cm: input.leftArmCm ?? null,
      right_arm_cm: input.rightArmCm ?? null,
      neck_cm: input.neckCm ?? null,
      notes: input.notes ?? null,
    };
    // ADR-P047 D3: SQL gets the sealed note; the sync payload `p` keeps plaintext.
    const sealedNotes = await sealNote(p.notes);
    const nextVersion = row.version + 1;
    await run(
      `UPDATE body_measurements SET date = ?, body_fat_pct = ?, muscle_mass_kg = ?, waist_cm = ?, hip_cm = ?, chest_cm = ?,
         left_arm_cm = ?, right_arm_cm = ?, neck_cm = ?, notes = ?, version = ?, updated_at = ?, sync_status = 'pending'
       WHERE id = ?`,
      [
        p.date,
        p.body_fat_pct,
        p.muscle_mass_kg,
        p.waist_cm,
        p.hip_cm,
        p.chest_cm,
        p.left_arm_cm,
        p.right_arm_cm,
        p.neck_cm,
        sealedNotes,
        nextVersion,
        nowIso,
        id,
      ],
      tx,
    );
    await enqueue(
      {
        opId: generateUuid(),
        userId,
        entityType: BODY_MEASUREMENT_ENTITY,
        entityId: id,
        operation: 'UPDATE',
        payload: p,
        baseVersion: row.version,
      },
      nowIso,
      tx,
    );
    const updated = await queryFirst<BodyMeasurementRow>(
      `SELECT * FROM body_measurements WHERE id = ?`,
      [id],
      tx,
    );
    return updated ? toBodyMeasurement(updated) : null;
  });
}

export async function deleteBodyMeasurement(
  userId: string,
  id: string,
  nowIso: string = new Date().toISOString(),
): Promise<void> {
  await inTransaction(async (tx) => {
    const row = await queryFirst<BodyMeasurementRow>(
      `SELECT * FROM body_measurements WHERE id = ? AND user_id = ? AND deleted_at IS NULL`,
      [id, userId],
      tx,
    );
    if (!row) return;
    await run(
      `UPDATE body_measurements SET deleted_at = ?, deleted_by = ?, updated_at = ?, sync_status = 'pending'
       WHERE id = ?`,
      [nowIso, userId, nowIso, id],
      tx,
    );
    await enqueue(
      {
        opId: generateUuid(),
        userId,
        entityType: BODY_MEASUREMENT_ENTITY,
        entityId: id,
        operation: 'DELETE',
        payload: {},
        baseVersion: row.version,
      },
      nowIso,
      tx,
    );
  });
}

export async function applyServerBodyMeasurement(
  data: Record<string, unknown>,
  deleted: boolean,
  /** The connection this write must land on (BUG-015). */
  tx: SqlExecutor,
): Promise<void> {
  const row = data as Record<string, unknown> & { id: string; user_id: string };
  await run(
    `INSERT OR REPLACE INTO body_measurements
       (id, user_id, created_at, updated_at, version, sync_status, deleted_at, deleted_by,
        date, body_fat_pct, muscle_mass_kg, waist_cm, hip_cm, chest_cm, left_arm_cm, right_arm_cm, neck_cm, notes)
     VALUES (?, ?, ?, ?, ?, 'synced', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      row.id,
      row.user_id,
      str(row['created_at']),
      str(row['updated_at']),
      Number(row['version'] ?? 1),
      deleted ? (str(row['deleted_at']) ?? new Date().toISOString()) : null,
      str(row['deleted_by']),
      str(row['date']),
      num(row['body_fat_pct']),
      num(row['muscle_mass_kg']),
      num(row['waist_cm']),
      num(row['hip_cm']),
      num(row['chest_cm']),
      num(row['left_arm_cm']),
      num(row['right_arm_cm']),
      num(row['neck_cm']),
      // ADR-P047 D3: server copies are sealed at rest too.
      await sealNote(str(row['notes'])),
    ],
    tx,
  );
}

export async function markBodyMeasurementConflict(id: string, nowIso: string): Promise<void> {
  await run(`UPDATE body_measurements SET sync_status = 'conflict', updated_at = ? WHERE id = ?`, [
    nowIso,
    id,
  ]);
}

// ── progress_snapshots (Slice 4c) ───────────────────────────────────────────────
// On-device deterministic rollups (Slice 4a) synced to the Slice 4b backend.
// Upsert keeps the row id STABLE across recomputes for the same
// (user_id, week_start, rule_version) so the backend sees UPDATEs (never a
// duplicate-tuple CREATE failure). Wire payload matches the Slice 4b parser:
// { id, week_start, avg_weight_kg, total_volume_kg, avg_calories, workout_count,
//   is_deload_week (boolean), rule_version }.

function snapshotWirePayload(id: string, snap: WeeklyProgressSnapshot): Record<string, unknown> {
  return {
    id,
    week_start: snap.weekStart,
    avg_weight_kg: snap.avgWeightKg,
    total_volume_kg: snap.totalVolumeKg,
    avg_calories: snap.avgCalories,
    workout_count: snap.workoutCount,
    is_deload_week: snap.isDeloadWeek,
    rule_version: snap.ruleVersion,
  };
}

export async function listProgressSnapshots(
  userId: string,
  limit = 520,
): Promise<ProgressSnapshot[]> {
  const rows = await queryAll<ProgressSnapshotRow>(
    `SELECT * FROM progress_snapshots WHERE user_id = ? AND deleted_at IS NULL ORDER BY week_start DESC LIMIT ?`,
    [userId, limit],
  );
  return rows.map(rowToProgressSnapshot);
}

/**
 * Insert-or-update a computed weekly snapshot, keyed by
 * (user_id, week_start, rule_version). An existing active row is UPDATED in
 * place (same id, version+1, enqueue UPDATE); otherwise a new client-UUID row is
 * created (enqueue CREATE). Local write + enqueue happen in one transaction.
 */
export async function upsertProgressSnapshot(
  userId: string,
  snap: WeeklyProgressSnapshot,
  nowIso: string = new Date().toISOString(),
): Promise<ProgressSnapshot> {
  return inTransaction(async (tx) => {
    const existing = await queryFirst<ProgressSnapshotRow>(
      `SELECT * FROM progress_snapshots
        WHERE user_id = ? AND week_start = ? AND rule_version = ? AND deleted_at IS NULL`,
      [userId, snap.weekStart, snap.ruleVersion],
      tx,
    );
    const deload = toSqlBool(snap.isDeloadWeek);

    if (existing) {
      const nextVersion = existing.version + 1;
      await run(
        `UPDATE progress_snapshots
            SET avg_weight_kg = ?, total_volume_kg = ?, avg_calories = ?,
                workout_count = ?, is_deload_week = ?, version = ?, updated_at = ?, sync_status = 'pending'
          WHERE id = ?`,
        [
          snap.avgWeightKg,
          snap.totalVolumeKg,
          snap.avgCalories,
          snap.workoutCount,
          deload,
          nextVersion,
          nowIso,
          existing.id,
        ],
        tx,
      );
      await enqueue(
        {
          opId: generateUuid(),
          userId,
          entityType: PROGRESS_SNAPSHOT_ENTITY,
          entityId: existing.id,
          operation: 'UPDATE',
          payload: snapshotWirePayload(existing.id, snap),
          baseVersion: existing.version,
        },
        nowIso,
        tx,
      );
      const updated = await queryFirst<ProgressSnapshotRow>(
        `SELECT * FROM progress_snapshots WHERE id = ?`,
        [existing.id],
        tx,
      );
      if (!updated) throw new Error('progress_snapshot row disappeared mid-transaction');
      return rowToProgressSnapshot(updated);
    }

    const id = generateUuid();
    await run(
      `INSERT INTO progress_snapshots
         (id, user_id, created_at, updated_at, version, sync_status,
          week_start, avg_weight_kg, total_volume_kg, avg_calories, workout_count, is_deload_week, rule_version)
       VALUES (?, ?, ?, ?, 1, 'pending', ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        userId,
        nowIso,
        nowIso,
        snap.weekStart,
        snap.avgWeightKg,
        snap.totalVolumeKg,
        snap.avgCalories,
        snap.workoutCount,
        deload,
        snap.ruleVersion,
      ],
      tx,
    );
    await enqueue(
      {
        opId: generateUuid(),
        userId,
        entityType: PROGRESS_SNAPSHOT_ENTITY,
        entityId: id,
        operation: 'CREATE',
        payload: snapshotWirePayload(id, snap),
        baseVersion: 0,
      },
      nowIso,
      tx,
    );
    const row = await queryFirst<ProgressSnapshotRow>(
      `SELECT * FROM progress_snapshots WHERE id = ?`,
      [id],
      tx,
    );
    if (!row) throw new Error('progress_snapshot row disappeared mid-transaction');
    return rowToProgressSnapshot(row);
  });
}

export async function applyServerProgressSnapshot(
  data: Record<string, unknown>,
  deleted: boolean,
  /** The connection this write must land on (BUG-015). */
  tx: SqlExecutor,
): Promise<void> {
  const row = data as Record<string, unknown> & { id: string; user_id: string };
  await run(
    `INSERT OR REPLACE INTO progress_snapshots
       (id, user_id, created_at, updated_at, version, sync_status, deleted_at, deleted_by,
        week_start, avg_weight_kg, total_volume_kg, avg_calories, workout_count, is_deload_week, rule_version)
     VALUES (?, ?, ?, ?, ?, 'synced', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      row.id,
      row.user_id,
      str(row['created_at']),
      str(row['updated_at']),
      Number(row['version'] ?? 1),
      deleted ? (str(row['deleted_at']) ?? new Date().toISOString()) : null,
      str(row['deleted_by']),
      str(row['week_start']),
      num(row['avg_weight_kg']),
      num(row['total_volume_kg']),
      num(row['avg_calories']),
      Number(row['workout_count'] ?? 0),
      row['is_deload_week'] === true || row['is_deload_week'] === 1 ? 1 : 0,
      str(row['rule_version']),
    ],
    tx,
  );
}

export async function markProgressSnapshotConflict(id: string, nowIso: string): Promise<void> {
  await run(`UPDATE progress_snapshots SET sync_status = 'conflict', updated_at = ? WHERE id = ?`, [
    nowIso,
    id,
  ]);
}
