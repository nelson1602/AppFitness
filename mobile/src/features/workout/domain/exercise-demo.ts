/**
 * "Ver cómo se hace" (prototype `ExerciseDemo`): every catalog exercise maps
 * to one movement type, and each type has three short cues. The prototype's
 * animated figure is not built yet; the cues carry the demonstration.
 */
export type DemoMotion =
  | 'squat'
  | 'lunge'
  | 'hinge'
  | 'bridge'
  | 'abduct'
  | 'overhead'
  | 'bench'
  | 'pushup'
  | 'row'
  | 'pulldown'
  | 'plank'
  | 'rotation'
  | 'walk'
  | 'run'
  | 'bike'
  | 'jump'
  | 'carry'
  | 'dip'
  | 'mobility';

export const DEMO_MOTIONS: readonly DemoMotion[] = [
  'squat',
  'lunge',
  'hinge',
  'bridge',
  'abduct',
  'overhead',
  'bench',
  'pushup',
  'row',
  'pulldown',
  'plank',
  'rotation',
  'walk',
  'run',
  'bike',
  'jump',
  'carry',
  'dip',
  'mobility',
];

const MOTION_BY_EXERCISE: Readonly<Record<string, DemoMotion>> = {
  'exercise.back_squat': 'squat',
  'exercise.front_squat': 'squat',
  'exercise.goblet_squat': 'squat',
  'exercise.bodyweight_squat': 'squat',
  'exercise.leg_press': 'squat',
  'exercise.walking_lunge': 'lunge',
  'exercise.deadlift': 'hinge',
  'exercise.romanian_deadlift': 'hinge',
  'exercise.good_morning': 'hinge',
  'exercise.kettlebell_deadlift': 'hinge',
  'exercise.cable_pull_through': 'hinge',
  'exercise.glute_bridge': 'bridge',
  'exercise.band_hip_abduction': 'abduct',
  'exercise.overhead_press': 'overhead',
  'exercise.kettlebell_overhead_press': 'overhead',
  'exercise.bench_press': 'bench',
  'exercise.dumbbell_floor_press': 'bench',
  'exercise.machine_chest_press': 'bench',
  'exercise.skull_crusher': 'bench',
  'exercise.push_up': 'pushup',
  'exercise.seated_cable_row': 'row',
  'exercise.one_arm_dumbbell_row': 'row',
  'exercise.kettlebell_row': 'row',
  'exercise.bent_over_barbell_row': 'row',
  'exercise.prone_snow_angel': 'row',
  'exercise.lat_pulldown': 'pulldown',
  'exercise.band_lat_pulldown': 'pulldown',
  'exercise.plank': 'plank',
  'exercise.band_external_rotation': 'rotation',
  'exercise.brisk_walk': 'walk',
  'exercise.steady_run': 'run',
  'exercise.sprint_intervals': 'run',
  'exercise.stationary_bike': 'bike',
  'exercise.box_jump': 'jump',
  'exercise.farmers_carry': 'carry',
  'exercise.dips': 'dip',
  'exercise.cat_cow': 'mobility',
  // exercise-catalog@0.4.0
  'exercise.dead_bug': 'plank',
  'exercise.bird_dog': 'plank',
  'exercise.side_plank': 'plank',
  'exercise.mountain_climber': 'plank',
  'exercise.hollow_hold': 'plank',
  'exercise.bicycle_crunch': 'plank',
  'exercise.pallof_press': 'rotation',
  'exercise.superman': 'row',
  'exercise.inverted_table_row': 'row',
  'exercise.towel_row': 'row',
  'exercise.band_row': 'row',
  'exercise.dumbbell_reverse_fly': 'row',
  'exercise.hip_thrust': 'bridge',
  'exercise.single_leg_glute_bridge': 'bridge',
  'exercise.single_leg_rdl': 'hinge',
  'exercise.kettlebell_swing': 'hinge',
  'exercise.bulgarian_split_squat': 'lunge',
  'exercise.step_up': 'lunge',
  'exercise.reverse_lunge': 'lunge',
  'exercise.wall_sit': 'squat',
  'exercise.sumo_squat': 'squat',
  'exercise.pike_push_up': 'overhead',
  'exercise.incline_push_up': 'pushup',
  'exercise.decline_push_up': 'pushup',
  'exercise.dumbbell_shoulder_press': 'overhead',
  'exercise.dumbbell_bench_press': 'bench',
  'exercise.jumping_jacks': 'jump',
  'exercise.jump_rope': 'jump',
};

/** The movement type behind an exercise; unknown keys get gentle mobility cues. */
export function demoMotionFor(exerciseKey: string): DemoMotion {
  return MOTION_BY_EXERCISE[exerciseKey] ?? 'mobility';
}

/**
 * Whether the exercise has a movement type of its own, not the mobility
 * fallback. Every catalog exercise must (exercise-catalog@0.4.0 guard).
 */
export function hasDemoMotion(exerciseKey: string): boolean {
  return exerciseKey in MOTION_BY_EXERCISE;
}
