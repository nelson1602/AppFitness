import type { Sex } from '@/features/icoach/domain/types';

/**
 * Water in glasses (owner request 2026-12-03, ADR-P048 amendment 3). Pure
 * rules. Everything is stored and summed in ml; glasses are how it is shown
 * and logged.
 *
 * The suggestion follows general hydration guidance (EFSA's adequate intake
 * of total water, about 2.5 L a day for men and 2.0 L for women, roughly 80 %
 * of it from drinks): 8 glasses of 250 ml for men, 7 for women, and 2 more on
 * a training day. Wellness guidance only: the person can change it, and it
 * never claims a medical need.
 */
export const WATER_RULE_VERSION = 'water@1.0.0';

/** One glass, in ml: what "+1 vaso" logs. */
export const GLASS_ML = 250;

/** The goal the person can set in Perfil, in glasses. */
export const WATER_GOAL_MIN_GLASSES = 4;
export const WATER_GOAL_MAX_GLASSES = 20;

/** Stored goals (ml) accepted when read back: the old typed range included. */
export const WATER_GOAL_MIN_ML = 250;
export const WATER_GOAL_MAX_ML = 6000;

const TRAINING_EXTRA_GLASSES = 2;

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

/** ml as glasses, to the nearest half glass. */
export function mlToGlasses(ml: number): number {
  return Math.round((Math.max(0, ml) / GLASS_ML) * 2) / 2;
}

/** A goal in glasses for the Perfil stepper, kept within its range. */
export function goalGlasses(ml: number): number {
  const glasses = Math.round(ml / GLASS_ML);
  return Math.min(WATER_GOAL_MAX_GLASSES, Math.max(WATER_GOAL_MIN_GLASSES, glasses));
}

/** Progress toward the goal, 0–1. */
export function waterProgress(ml: number, goalMl: number): number {
  return goalMl > 0 ? Math.min(1, Math.max(0, ml) / goalMl) : 0;
}
