/**
 * Profile domain model — framework-independent (.ai/01_ARCHITECTURE.md).
 * Field semantics mirror the user_profiles table on both databases.
 */

export const PROFILE_ENTITY_TYPE = 'user_profiles';

export type Gender = 'MALE' | 'FEMALE' | 'OTHER' | 'UNDISCLOSED';
export type FitnessLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type ActivityLevel =
  'SEDENTARY' | 'LIGHT' | 'MODERATE' | 'ACTIVE' | 'VERY_ACTIVE';
/** ADR-P048 amendment 3: the unit water is read and typed in (stored in ml). */
export type WaterUnit = 'ML' | 'GLASS' | 'OZ';
export const WATER_UNITS: readonly WaterUnit[] = ['ML', 'GLASS', 'OZ'];
/** ADR-P048 amendment 3: the person's own daily water goal (mirrors the CHECK). */
export const WATER_GOAL_MIN_ML = 250;
export const WATER_GOAL_MAX_ML = 6000;

/** Mutable profile attributes (everything a client may set). */
export interface ProfileAttributes {
  birthDate: string | null; // YYYY-MM-DD
  gender: Gender | null;
  heightCm: number | null;
  fitnessLevel: FitnessLevel;
  yearsTraining: number;
  activityLevel: ActivityLevel;
  occupation: string | null;
  sleepHoursBaseline: number | null;
  stressLevelBaseline: number | null;
  equipment: string[];
  trainingDaysPerWeek: number;
  sessionDurationMins: number;
  targetCalories: number | null;
  targetProteinG: number | null;
  targetCarbsG: number | null;
  targetFatG: number | null;
  /**
   * v8.1: ISO 3166-1 alpha-2, two uppercase letters ('ZZ' = another country).
   * Picks the meal-plan style on the device; the server only stores it.
   */
  country: string;
  /** ADR-P048 amendment 3: daily water goal in ml; null = the suggested goal. */
  waterGoalMl: number | null;
  /** ADR-P048 amendment 3: the unit water is read and typed in. */
  waterUnit: WaterUnit;
}

/** A persisted profile row. */
export interface ProfileRecord extends ProfileAttributes {
  id: string;
  userId: string;
  version: number;
  syncSeq: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export const PROFILE_DEFAULTS: ProfileAttributes = {
  birthDate: null,
  gender: null,
  heightCm: null,
  fitnessLevel: 'INTERMEDIATE',
  yearsTraining: 0,
  activityLevel: 'MODERATE',
  occupation: null,
  sleepHoursBaseline: null,
  stressLevelBaseline: null,
  equipment: [],
  trainingDaysPerWeek: 3,
  sessionDurationMins: 60,
  targetCalories: null,
  targetProteinG: null,
  targetCarbsG: null,
  targetFatG: null,
  // v8.1: existing users and profiles created without a choice are Dominican.
  country: 'DO',
  // ADR-P048 amendment 3: the suggested goal, read in glasses.
  waterGoalMl: null,
  waterUnit: 'GLASS',
};
