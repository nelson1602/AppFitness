import { EXERCISE_TYPES } from '../domain/exercise-type';
import { BUILT_IN_EXERCISE_TYPES, builtInExerciseType } from './exercise-types.data';
import { BUILT_IN_EXERCISES } from './exercise-catalog.data';

/** FEATURE-033: every catalog exercise has exactly one library type. */
describe('exercise library types', () => {
  it('tags every catalog exercise with a known type — a new exercise cannot ship untagged', () => {
    const untagged = BUILT_IN_EXERCISES.filter(
      (exercise) => !builtInExerciseType(exercise.key),
    ).map((exercise) => exercise.key);
    expect(untagged).toEqual([]);
    for (const exercise of BUILT_IN_EXERCISES) {
      expect(EXERCISE_TYPES).toContain(builtInExerciseType(exercise.key));
    }
  });

  it('names no exercise the catalog does not have', () => {
    const keys = new Set(BUILT_IN_EXERCISES.map((exercise) => exercise.key));
    expect(Object.keys(BUILT_IN_EXERCISE_TYPES).filter((key) => !keys.has(key))).toEqual([]);
  });

  it('keeps the owner-approved split (43 / 5 / 5 / 8 / 4)', () => {
    const count = (type: string) =>
      Object.values(BUILT_IN_EXERCISE_TYPES).filter((value) => value === type).length;
    expect(BUILT_IN_EXERCISES).toHaveLength(65);
    expect({
      STRENGTH: count('STRENGTH'),
      CARDIO: count('CARDIO'),
      ENDURANCE: count('ENDURANCE'),
      CORE: count('CORE'),
      MOBILITY: count('MOBILITY'),
    }).toEqual({ STRENGTH: 43, CARDIO: 5, ENDURANCE: 5, CORE: 8, MOBILITY: 4 });
  });
});
