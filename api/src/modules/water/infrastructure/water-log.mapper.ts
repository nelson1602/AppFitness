import type { WaterLog } from '@prisma/client';

import type { WaterLogRecord, WaterLogSource } from '../domain/water-log.types';

/**
 * Row → record and record → snake_case wire shape for `water_logs`
 * (ADR-P048 amendment 3). `sync_seq` is a BigInt in Postgres, a number here.
 * `date` goes out as the `YYYY-MM-DD` calendar string the client sent, never
 * a UTC instant. Nothing here is free text, so conflict snapshots need no
 * redaction.
 */
export function waterLogRowToRecord(r: WaterLog): WaterLogRecord {
  return {
    id: r.id,
    userId: r.userId,
    date: r.date,
    ml: r.ml,
    source: r.source as WaterLogSource,
    loggedAt: r.loggedAt,
    version: r.version,
    syncSeq: Number(r.syncSeq),
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    deletedAt: r.deletedAt,
  };
}

export function waterLogToWire(r: WaterLogRecord): Record<string, unknown> {
  return {
    id: r.id,
    user_id: r.userId,
    date: r.date.toISOString().slice(0, 10),
    ml: r.ml,
    source: r.source,
    logged_at: r.loggedAt.toISOString(),
    version: r.version,
    created_at: r.createdAt.toISOString(),
    updated_at: r.updatedAt.toISOString(),
    deleted_at: r.deletedAt ? r.deletedAt.toISOString() : null,
  };
}
