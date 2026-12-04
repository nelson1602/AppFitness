import type { ExerciseType } from '../domain/exercise-type';

/**
 * The library type of every built-in exercise (FEATURE-033,
 * `exercise-types@1.0.0`, owner-approved 2026-12-05), keyed by catalog key.
 * `exercise-types.data.spec.ts` fails when a catalog exercise has no type, or
 * a type names an exercise the catalog does not have.
 */
export const BUILT_IN_EXERCISE_TYPES: Readonly<Record<string, ExerciseType>> = {
  // Fuerza (43)
  'exercise.back_squat': 'STRENGTH',
  'exercise.front_squat': 'STRENGTH',
  'exercise.goblet_squat': 'STRENGTH',
  'exercise.walking_lunge': 'STRENGTH',
  'exercise.deadlift': 'STRENGTH',
  'exercise.romanian_deadlift': 'STRENGTH',
  'exercise.good_morning': 'STRENGTH',
  'exercise.overhead_press': 'STRENGTH',
  'exercise.bench_press': 'STRENGTH',
  'exercise.dips': 'STRENGTH',
  'exercise.skull_crusher': 'STRENGTH',
  'exercise.seated_cable_row': 'STRENGTH',
  'exercise.bodyweight_squat': 'STRENGTH',
  'exercise.glute_bridge': 'STRENGTH',
  'exercise.push_up': 'STRENGTH',
  'exercise.dumbbell_floor_press': 'STRENGTH',
  'exercise.one_arm_dumbbell_row': 'STRENGTH',
  'exercise.kettlebell_deadlift': 'STRENGTH',
  'exercise.kettlebell_overhead_press': 'STRENGTH',
  'exercise.kettlebell_row': 'STRENGTH',
  'exercise.bent_over_barbell_row': 'STRENGTH',
  'exercise.machine_chest_press': 'STRENGTH',
  'exercise.lat_pulldown': 'STRENGTH',
  'exercise.leg_press': 'STRENGTH',
  'exercise.cable_pull_through': 'STRENGTH',
  'exercise.band_lat_pulldown': 'STRENGTH',
  'exercise.inverted_table_row': 'STRENGTH',
  'exercise.towel_row': 'STRENGTH',
  'exercise.band_row': 'STRENGTH',
  'exercise.dumbbell_reverse_fly': 'STRENGTH',
  'exercise.hip_thrust': 'STRENGTH',
  'exercise.single_leg_glute_bridge': 'STRENGTH',
  'exercise.single_leg_rdl': 'STRENGTH',
  'exercise.kettlebell_swing': 'STRENGTH',
  'exercise.bulgarian_split_squat': 'STRENGTH',
  'exercise.step_up': 'STRENGTH',
  'exercise.reverse_lunge': 'STRENGTH',
  'exercise.sumo_squat': 'STRENGTH',
  'exercise.pike_push_up': 'STRENGTH',
  'exercise.incline_push_up': 'STRENGTH',
  'exercise.decline_push_up': 'STRENGTH',
  'exercise.dumbbell_shoulder_press': 'STRENGTH',
  'exercise.dumbbell_bench_press': 'STRENGTH',
  // Cardio (5)
  'exercise.steady_run': 'CARDIO',
  'exercise.brisk_walk': 'CARDIO',
  'exercise.stationary_bike': 'CARDIO',
  'exercise.jump_rope': 'CARDIO',
  'exercise.jumping_jacks': 'CARDIO',
  // Resistencia (5)
  'exercise.sprint_intervals': 'ENDURANCE',
  'exercise.box_jump': 'ENDURANCE',
  'exercise.farmers_carry': 'ENDURANCE',
  'exercise.wall_sit': 'ENDURANCE',
  'exercise.mountain_climber': 'ENDURANCE',
  // Core (8)
  'exercise.plank': 'CORE',
  'exercise.dead_bug': 'CORE',
  'exercise.bird_dog': 'CORE',
  'exercise.side_plank': 'CORE',
  'exercise.hollow_hold': 'CORE',
  'exercise.bicycle_crunch': 'CORE',
  'exercise.pallof_press': 'CORE',
  'exercise.superman': 'CORE',
  // Movilidad/Flexibilidad (4)
  'exercise.cat_cow': 'MOBILITY',
  'exercise.band_external_rotation': 'MOBILITY',
  'exercise.band_hip_abduction': 'MOBILITY',
  'exercise.prone_snow_angel': 'MOBILITY',
};

/** The library type of a built-in exercise; undefined only for an untagged key. */
export function builtInExerciseType(key: string): ExerciseType | undefined {
  return Object.prototype.hasOwnProperty.call(BUILT_IN_EXERCISE_TYPES, key)
    ? BUILT_IN_EXERCISE_TYPES[key]
    : undefined;
}
