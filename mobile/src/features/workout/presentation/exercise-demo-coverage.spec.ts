import { en } from '@/shared/localization/resources/en';
import { es } from '@/shared/localization/resources/es';

import { figureFor, figurePose, figurePropFor } from '../domain/exercise-figure';
import { BUILT_IN_EXERCISES } from '../infrastructure/exercise-catalog.data';
import { DEMO_CUE_KEYS, demoCueKeysFor, hasDemoCues } from './exercise-demo-copy';

/**
 * exercise-catalog@0.4.0: "Ver cómo se hace" for every library exercise. This
 * fails as soon as an exercise is added without its own figure or its own
 * tips (an explicit movement type or a specific set, never the silent
 * mobility fallback), or with a tip missing in either language.
 */
describe('every library exercise has a figure and how-to tips', () => {
  it.each(BUILT_IN_EXERCISES.map((exercise) => exercise.key))('%s', (key) => {
    expect(figureFor(key)).not.toBeNull();
    expect(hasDemoCues(key)).toBe(true);
    const cues = demoCueKeysFor(key);
    expect(cues).toHaveLength(3);
    for (const cue of cues) {
      expect(es[cue].trim().length).toBeGreaterThan(0);
      expect(en[cue].trim().length).toBeGreaterThan(0);
    }
  });

  it('knows nothing about an exercise outside the library', () => {
    expect(hasDemoCues('exercise.unknown')).toBe(false);
    expect(figureFor('exercise.unknown')).toBeNull();
  });

  it('every figure in the library moves between its two poses', () => {
    const motions = [...new Set(BUILT_IN_EXERCISES.map((exercise) => figureFor(exercise.key)!))];
    for (const motion of motions) {
      // A quarter cycle: halfway between the poses (the bike is a half turn).
      expect(figurePose(motion, 0.25)).not.toEqual(figurePose(motion, 0));
    }
  });

  it('gives specific tips where the movement type does not fit', () => {
    const tips = (key: string) => demoCueKeysFor(key).map((cue) => es[cue]);
    expect(demoCueKeysFor('exercise.dead_bug')).not.toEqual(DEMO_CUE_KEYS.plank);
    expect(tips('exercise.dead_bug')[0]).toBe('Boca arriba, brazos al techo y rodillas a 90°');
    expect(tips('exercise.side_plank')[0]).toBe('De lado, con el codo debajo del hombro');
    expect(tips('exercise.kettlebell_swing')[1]).toBe(
      'La cadera empuja la pesa hacia adelante, no los brazos',
    );
    expect(tips('exercise.wall_sit')[0]).toBe('Espalda pegada a la pared');
    // Variants the movement type does describe keep its cues.
    expect(demoCueKeysFor('exercise.incline_push_up')).toEqual(DEMO_CUE_KEYS.pushup);
    expect(demoCueKeysFor('exercise.dumbbell_bench_press')).toEqual(DEMO_CUE_KEYS.bench);
  });

  it('reuses the matching figures and draws the rest with their props', () => {
    expect(figureFor('exercise.dead_bug')).toBe('deadbug');
    expect(figureFor('exercise.bird_dog')).toBe('birddog');
    expect(figureFor('exercise.incline_push_up')).toBe('pushup');
    expect(figureFor('exercise.reverse_lunge')).toBe('lunge');
    expect(figureFor('exercise.hip_thrust')).toBe('bridge');
    expect(figureFor('exercise.band_row')).toBe('row');
    expect(figureFor('exercise.side_plank')).toBe('sidePlank');
    expect(figureFor('exercise.jump_rope')).toBe('jumpRope');
    expect(figurePropFor('wallSit')).toBe('wall');
    expect(figurePropFor('tableRow')).toBe('table');
    expect(figurePropFor('towelRow')).toBe('door');
    expect(figurePropFor('stepUp')).toBe('lowBox');
  });
});
