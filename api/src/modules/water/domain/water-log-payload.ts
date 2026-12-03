import {
  WATER_LOG_MAX_ML,
  WATER_LOG_MIN_ML,
  WATER_LOG_SOURCES,
  type WaterLogSource,
} from './water-log.types';

/**
 * Water log payload parsing (ADR-P048 amendment 3). Only client-controlled
 * fields are read; `user_id`, `version`, `sync_seq` and the timestamps the
 * server owns are never trusted from the payload. Wire fields are snake_case
 * and match the mobile SQLite row. Range checks mirror the DB CHECKs so a bad
 * payload fails with a clear message (the constraint stays the backstop).
 */

export interface WaterLogCreateInput {
  date: Date;
  ml: number;
  source: WaterLogSource;
  loggedAt: Date;
}

/** An edit changes the amount only; the day, source and time stay. */
export interface WaterLogUpdateInput {
  ml: number;
}

function requireCalendarDate(value: unknown): Date {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error('date must be a YYYY-MM-DD calendar date');
  }
  const d = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) {
    throw new Error('date must be a valid calendar date');
  }
  return d;
}

function requireMl(value: unknown): number {
  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value < WATER_LOG_MIN_ML ||
    value > WATER_LOG_MAX_ML
  ) {
    throw new Error(
      `ml must be a whole number from ${WATER_LOG_MIN_ML} to ${WATER_LOG_MAX_ML}`,
    );
  }
  return value;
}

function requireSource(value: unknown): WaterLogSource {
  if (
    typeof value !== 'string' ||
    !(WATER_LOG_SOURCES as readonly string[]).includes(value)
  ) {
    throw new Error(`source must be one of ${WATER_LOG_SOURCES.join(', ')}`);
  }
  return value as WaterLogSource;
}

function requireInstant(value: unknown): Date {
  if (typeof value !== 'string') {
    throw new Error('logged_at must be an ISO 8601 timestamp');
  }
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    throw new Error('logged_at must be an ISO 8601 timestamp');
  }
  return d;
}

export function parseWaterLogCreate(
  p: Record<string, unknown>,
): WaterLogCreateInput {
  return {
    date: requireCalendarDate(p.date),
    ml: requireMl(p.ml),
    source: requireSource(p.source),
    loggedAt: requireInstant(p.logged_at),
  };
}

export function parseWaterLogUpdate(
  p: Record<string, unknown>,
): WaterLogUpdateInput {
  return { ml: requireMl(p.ml) };
}
