/**
 * Water log sync entity (ADR-P048 amendment 3). One row per drink the person
 * logged: a quick button ("+1 vaso", "+250 ml", "+8 oz") or an amount they
 * typed. The amount is always stored in millilitres; the unit the person reads
 * and types in is a profile preference (`user_profiles.water_unit`).
 *
 * Water that Health Connect recorded is never stored here: the phone adds it
 * live, so a drink is never counted twice.
 *
 * WELLNESS data (like body weight): synced normally, not field-encrypted, not
 * audited. The entity-type key matches the mobile sync_queue / SQLite table.
 */
export const WATER_LOG_ENTITY_TYPE = 'water_logs';

/** How the drink was logged: a quick button or a typed amount. */
export const WATER_LOG_SOURCES = ['QUICK', 'MANUAL'] as const;
export type WaterLogSource = (typeof WATER_LOG_SOURCES)[number];

/** One drink, in ml (mirrors the DB CHECK). */
export const WATER_LOG_MIN_ML = 1;
export const WATER_LOG_MAX_ML = 5000;

export interface WaterLogRecord {
  id: string;
  userId: string;
  /** User-local calendar date (date-only). */
  date: Date;
  ml: number;
  source: WaterLogSource;
  /** When the person logged it, on their phone (kept through offline queues). */
  loggedAt: Date;
  version: number;
  syncSeq: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}
