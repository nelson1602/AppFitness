import type { ExerciseCategory } from '@/shared/infrastructure/database/types';

/**
 * Exercise library type (FEATURE-033, `exercise-types@1.0.0`): how the library
 * groups an exercise for browsing — Fuerza, Cardio, Resistencia,
 * Movilidad/Flexibilidad, Core. A presentation classification only: the synced
 * `category` column and the routine generator are unchanged.
 *
 * - CARDIO: continuous aerobic work.
 * - ENDURANCE: muscular endurance — holds, carries and intervals.
 * - CORE: trunk stability and abs.
 * - MOBILITY: range of motion and activation drills.
 * - STRENGTH: loaded or bodyweight strength.
 */
export const EXERCISE_TYPES_VERSION = 'exercise-types@1.0.0';

export const EXERCISE_TYPES = ['STRENGTH', 'CARDIO', 'ENDURANCE', 'MOBILITY', 'CORE'] as const;
export type ExerciseType = (typeof EXERCISE_TYPES)[number];

/** A person's own exercise has no authored type: its category stands in. */
const TYPE_OF_CATEGORY: Readonly<Record<ExerciseCategory, ExerciseType>> = {
  STRENGTH: 'STRENGTH',
  BODYWEIGHT: 'STRENGTH',
  CARDIO: 'CARDIO',
  FLEXIBILITY: 'MOBILITY',
};

export function customExerciseType(category: ExerciseCategory): ExerciseType {
  return TYPE_OF_CATEGORY[category];
}
