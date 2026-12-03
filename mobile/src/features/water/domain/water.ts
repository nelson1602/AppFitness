import type { Sex } from '@/features/icoach/domain/types';
import type { WaterUnit } from '@/shared/infrastructure/database/types';

export type { WaterUnit };

/**
 * Water (ADR-P048 amendment 3). Pure rules. Everything is stored and summed
 * in whole millilitres; the person's unit (ml, glasses of 250 ml or US fluid
 * ounces) is only how amounts are shown and typed.
 *
 * The suggestion follows general hydration guidance (EFSA's adequate intake
 * of total water, about 2.5 L a day for men and 2.0 L for women, roughly 80 %
 * of it from drinks): 8 glasses of 250 ml for men, 7 for women, and 2 more on
 * a training day. Wellness guidance only: the person can change it, and it
 * never claims a medical need.
 */
export const WATER_RULE_VERSION = 'water@1.1.0';

export const WATER_UNITS: readonly WaterUnit[] = ['GLASS', 'ML', 'OZ'];

/** One glass, in ml. */
export const GLASS_ML = 250;
/** One US fluid ounce, in ml. */
export const OZ_ML = 29.5735;

/** One drink as stored (mirrors the server and SQLite CHECKs). */
export const WATER_LOG_MIN_ML = 1;
export const WATER_LOG_MAX_ML = 5000;

/** The person's own goal as stored (mirrors the CHECKs). */
export const WATER_GOAL_MIN_ML = 250;
export const WATER_GOAL_MAX_ML = 6000;

const TRAINING_EXTRA_GLASSES = 2;

/** ml in one of the unit. */
const UNIT_ML: Readonly<Record<WaterUnit, number>> = { GLASS: GLASS_ML, ML: 1, OZ: OZ_ML };

/** What the quick button adds: +1 glass, +250 ml, +8 oz. */
const QUICK_AMOUNT: Readonly<Record<WaterUnit, number>> = { GLASS: 1, ML: 250, OZ: 8 };

/** The Perfil goal stepper, in the unit (all within the stored range). */
export const GOAL_STEPPER: Readonly<Record<WaterUnit, { min: number; max: number; step: number }>> =
  {
    GLASS: { min: 4, max: 20, step: 1 },
    ML: { min: 1000, max: 5000, step: 250 },
    OZ: { min: 32, max: 168, step: 4 },
  };

/** Glasses a day before training: 8 for men, 7 for women, 8 when not given. */
export function suggestedGlasses(sex: Sex | null, isTrainingDay: boolean): number {
  const base = sex === 'FEMALE' ? 7 : 8;
  return base + (isTrainingDay ? TRAINING_EXTRA_GLASSES : 0);
}

export interface WaterGoal {
  /** The goal in effect, in ml. */
  ml: number;
  /** True when it is the suggestion, false when the person set their own. */
  suggested: boolean;
}

/** The person's own goal (stored in ml) wins; otherwise the suggestion. */
export function waterGoal(
  overrideMl: number | null,
  sex: Sex | null,
  isTrainingDay: boolean,
): WaterGoal {
  if (overrideMl !== null && overrideMl > 0) return { ml: overrideMl, suggested: false };
  return { ml: suggestedGlasses(sex, isTrainingDay) * GLASS_ML, suggested: true };
}

/** A stored amount in the unit: whole ml, glasses and ounces to the nearest half. */
export function mlToUnit(ml: number, unit: WaterUnit): number {
  const value = Math.max(0, ml) / UNIT_ML[unit];
  return unit === 'ML' ? Math.round(value) : Math.round(value * 2) / 2;
}

/** An amount in the unit as whole ml (what is stored). */
export function unitToMl(value: number, unit: WaterUnit): number {
  return Math.round(value * UNIT_ML[unit]);
}

/** The ml the quick button logs in this unit (250, 250, 237). */
export function quickAddMl(unit: WaterUnit): number {
  return unitToMl(QUICK_AMOUNT[unit], unit);
}

/** The quick button's amount in the unit (1 glass, 250 ml, 8 oz). */
export function quickAddAmount(unit: WaterUnit): number {
  return QUICK_AMOUNT[unit];
}

/**
 * What the person typed, in their unit, as ml; null when it is not a positive
 * number or the drink falls outside 1–5000 ml. Accepts "1,5" as well as "1.5".
 */
export function parseAmount(text: string, unit: WaterUnit): number | null {
  const normalized = text.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(normalized)) return null;
  const ml = unitToMl(Number(normalized), unit);
  return ml >= WATER_LOG_MIN_ML && ml <= WATER_LOG_MAX_ML ? ml : null;
}

/** A goal in ml as a stepper value in the unit, snapped and kept in range. */
export function goalInUnit(ml: number, unit: WaterUnit): number {
  const { min, max, step } = GOAL_STEPPER[unit];
  const snapped = Math.round(ml / UNIT_ML[unit] / step) * step;
  return Math.min(max, Math.max(min, snapped));
}

/** A stepper value in the unit as the goal to store, kept within 250–6000 ml. */
export function goalToMl(value: number, unit: WaterUnit): number {
  return Math.min(WATER_GOAL_MAX_ML, Math.max(WATER_GOAL_MIN_ML, unitToMl(value, unit)));
}

/** Progress toward the goal, 0–1. */
export function waterProgress(ml: number, goalMl: number): number {
  return goalMl > 0 ? Math.min(1, Math.max(0, ml) / goalMl) : 0;
}
