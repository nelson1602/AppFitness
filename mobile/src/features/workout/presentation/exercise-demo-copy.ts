import type { TranslationKey } from '@/shared/localization';

import { demoMotionFor, hasDemoMotion, type DemoMotion } from '../domain/exercise-demo';

/** The three cues of each movement type, in order ("Ver cómo se hace"). */
export const DEMO_CUE_KEYS: Readonly<Record<DemoMotion, readonly TranslationKey[]>> = {
  squat: ['workout.demo.squat.cue1', 'workout.demo.squat.cue2', 'workout.demo.squat.cue3'],
  lunge: ['workout.demo.lunge.cue1', 'workout.demo.lunge.cue2', 'workout.demo.lunge.cue3'],
  hinge: ['workout.demo.hinge.cue1', 'workout.demo.hinge.cue2', 'workout.demo.hinge.cue3'],
  bridge: ['workout.demo.bridge.cue1', 'workout.demo.bridge.cue2', 'workout.demo.bridge.cue3'],
  abduct: ['workout.demo.abduct.cue1', 'workout.demo.abduct.cue2', 'workout.demo.abduct.cue3'],
  overhead: [
    'workout.demo.overhead.cue1',
    'workout.demo.overhead.cue2',
    'workout.demo.overhead.cue3',
  ],
  bench: ['workout.demo.bench.cue1', 'workout.demo.bench.cue2', 'workout.demo.bench.cue3'],
  pushup: ['workout.demo.pushup.cue1', 'workout.demo.pushup.cue2', 'workout.demo.pushup.cue3'],
  row: ['workout.demo.row.cue1', 'workout.demo.row.cue2', 'workout.demo.row.cue3'],
  pulldown: [
    'workout.demo.pulldown.cue1',
    'workout.demo.pulldown.cue2',
    'workout.demo.pulldown.cue3',
  ],
  plank: ['workout.demo.plank.cue1', 'workout.demo.plank.cue2', 'workout.demo.plank.cue3'],
  rotation: [
    'workout.demo.rotation.cue1',
    'workout.demo.rotation.cue2',
    'workout.demo.rotation.cue3',
  ],
  walk: ['workout.demo.walk.cue1', 'workout.demo.walk.cue2', 'workout.demo.walk.cue3'],
  run: ['workout.demo.run.cue1', 'workout.demo.run.cue2', 'workout.demo.run.cue3'],
  bike: ['workout.demo.bike.cue1', 'workout.demo.bike.cue2', 'workout.demo.bike.cue3'],
  jump: ['workout.demo.jump.cue1', 'workout.demo.jump.cue2', 'workout.demo.jump.cue3'],
  carry: ['workout.demo.carry.cue1', 'workout.demo.carry.cue2', 'workout.demo.carry.cue3'],
  dip: ['workout.demo.dip.cue1', 'workout.demo.dip.cue2', 'workout.demo.dip.cue3'],
  mobility: [
    'workout.demo.mobility.cue1',
    'workout.demo.mobility.cue2',
    'workout.demo.mobility.cue3',
  ],
};

/**
 * exercise-catalog@0.4.0: exercises whose movement type's cues don't describe
 * them (a dead bug is not "forearms under the shoulders"). The rest use their
 * movement type's cues. Keys are written out so the catalogue's reachability
 * check finds them.
 */
const EXERCISE_CUE_KEYS: Readonly<Record<string, readonly TranslationKey[]>> = {
  'exercise.dead_bug': [
    'workout.demo.deadBug.cue1',
    'workout.demo.deadBug.cue2',
    'workout.demo.deadBug.cue3',
  ],
  'exercise.bird_dog': [
    'workout.demo.birdDog.cue1',
    'workout.demo.birdDog.cue2',
    'workout.demo.birdDog.cue3',
  ],
  'exercise.side_plank': [
    'workout.demo.sidePlank.cue1',
    'workout.demo.sidePlank.cue2',
    'workout.demo.sidePlank.cue3',
  ],
  'exercise.mountain_climber': [
    'workout.demo.mountainClimber.cue1',
    'workout.demo.mountainClimber.cue2',
    'workout.demo.mountainClimber.cue3',
  ],
  'exercise.hollow_hold': [
    'workout.demo.hollowHold.cue1',
    'workout.demo.hollowHold.cue2',
    'workout.demo.hollowHold.cue3',
  ],
  'exercise.bicycle_crunch': [
    'workout.demo.bicycleCrunch.cue1',
    'workout.demo.bicycleCrunch.cue2',
    'workout.demo.bicycleCrunch.cue3',
  ],
  'exercise.pallof_press': [
    'workout.demo.pallof.cue1',
    'workout.demo.pallof.cue2',
    'workout.demo.pallof.cue3',
  ],
  'exercise.superman': [
    'workout.demo.superman.cue1',
    'workout.demo.superman.cue2',
    'workout.demo.superman.cue3',
  ],
  'exercise.inverted_table_row': [
    'workout.demo.tableRow.cue1',
    'workout.demo.tableRow.cue2',
    'workout.demo.tableRow.cue3',
  ],
  'exercise.towel_row': [
    'workout.demo.towelRow.cue1',
    'workout.demo.towelRow.cue2',
    'workout.demo.towelRow.cue3',
  ],
  'exercise.dumbbell_reverse_fly': [
    'workout.demo.reverseFly.cue1',
    'workout.demo.reverseFly.cue2',
    'workout.demo.reverseFly.cue3',
  ],
  'exercise.hip_thrust': [
    'workout.demo.hipThrust.cue1',
    'workout.demo.hipThrust.cue2',
    'workout.demo.hipThrust.cue3',
  ],
  'exercise.single_leg_glute_bridge': [
    'workout.demo.singleLegBridge.cue1',
    'workout.demo.singleLegBridge.cue2',
    'workout.demo.singleLegBridge.cue3',
  ],
  'exercise.single_leg_rdl': [
    'workout.demo.singleLegRdl.cue1',
    'workout.demo.singleLegRdl.cue2',
    'workout.demo.singleLegRdl.cue3',
  ],
  'exercise.kettlebell_swing': [
    'workout.demo.swing.cue1',
    'workout.demo.swing.cue2',
    'workout.demo.swing.cue3',
  ],
  'exercise.bulgarian_split_squat': [
    'workout.demo.splitSquat.cue1',
    'workout.demo.splitSquat.cue2',
    'workout.demo.splitSquat.cue3',
  ],
  'exercise.step_up': [
    'workout.demo.stepUp.cue1',
    'workout.demo.stepUp.cue2',
    'workout.demo.stepUp.cue3',
  ],
  'exercise.reverse_lunge': [
    'workout.demo.reverseLunge.cue1',
    'workout.demo.reverseLunge.cue2',
    'workout.demo.reverseLunge.cue3',
  ],
  'exercise.wall_sit': [
    'workout.demo.wallSit.cue1',
    'workout.demo.wallSit.cue2',
    'workout.demo.wallSit.cue3',
  ],
  'exercise.sumo_squat': [
    'workout.demo.sumoSquat.cue1',
    'workout.demo.sumoSquat.cue2',
    'workout.demo.sumoSquat.cue3',
  ],
  'exercise.pike_push_up': [
    'workout.demo.pike.cue1',
    'workout.demo.pike.cue2',
    'workout.demo.pike.cue3',
  ],
  'exercise.jumping_jacks': [
    'workout.demo.jumpingJack.cue1',
    'workout.demo.jumpingJack.cue2',
    'workout.demo.jumpingJack.cue3',
  ],
  'exercise.jump_rope': [
    'workout.demo.jumpRope.cue1',
    'workout.demo.jumpRope.cue2',
    'workout.demo.jumpRope.cue3',
  ],
};

/** The cues "Ver cómo se hace" shows: the exercise's own, else its movement type's. */
export function demoCueKeysFor(exerciseKey: string): readonly TranslationKey[] {
  return EXERCISE_CUE_KEYS[exerciseKey] ?? DEMO_CUE_KEYS[demoMotionFor(exerciseKey)];
}

/** Whether the exercise has cues of its own or an explicit movement type (never the fallback). */
export function hasDemoCues(exerciseKey: string): boolean {
  return exerciseKey in EXERCISE_CUE_KEYS || hasDemoMotion(exerciseKey);
}
