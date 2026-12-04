import {
  equipmentChipsOf,
  isFiltering,
  matchesBuiltIn,
  matchesCustom,
  NO_FILTER,
  normalizeSearch,
  type BuiltInEntry,
} from './exercise-library-filter';
import { customExerciseType } from './exercise-type';

const squat: BuiltInEntry = {
  names: ['Sentadilla con barra', 'Back squat'],
  type: 'STRENGTH',
  muscleGroup: 'quadriceps',
  equipment: ['barbell'],
};
const plank: BuiltInEntry = {
  names: ['Plancha frontal', 'Front plank'],
  type: 'CORE',
  muscleGroup: 'core',
  equipment: ['bodyweight', 'none'],
};

/** FEATURE-033: library search and filter chips. */
describe('exercise library filter', () => {
  it('finds by either name, ignoring case and accents', () => {
    expect(normalizeSearch('  Élévation  LATÉRAL ')).toBe('elevation lateral');
    expect(matchesBuiltIn(squat, { ...NO_FILTER, query: 'sentadilla' })).toBe(true);
    expect(matchesBuiltIn(squat, { ...NO_FILTER, query: 'SQUAT' })).toBe(true);
    expect(matchesBuiltIn(squat, { ...NO_FILTER, query: 'sentadílla barra' })).toBe(true);
    expect(matchesBuiltIn(squat, { ...NO_FILTER, query: 'sentadilla mancuerna' })).toBe(false);
    expect(matchesBuiltIn(squat, { ...NO_FILTER, query: '   ' })).toBe(true);
  });

  it('filters by type, muscle and equipment, combined', () => {
    expect(matchesBuiltIn(squat, { ...NO_FILTER, type: 'STRENGTH' })).toBe(true);
    expect(matchesBuiltIn(squat, { ...NO_FILTER, type: 'CORE' })).toBe(false);
    expect(matchesBuiltIn(squat, { ...NO_FILTER, muscle: 'quadriceps' })).toBe(true);
    expect(matchesBuiltIn(squat, { ...NO_FILTER, muscle: 'glutes' })).toBe(false);
    expect(matchesBuiltIn(squat, { ...NO_FILTER, equipment: 'barbell' })).toBe(true);
    expect(matchesBuiltIn(squat, { ...NO_FILTER, equipment: 'dumbbell' })).toBe(false);
    expect(
      matchesBuiltIn(plank, {
        query: 'plank',
        type: 'CORE',
        muscle: 'core',
        equipment: 'bodyweight',
      }),
    ).toBe(true);
    expect(matchesBuiltIn(plank, { ...NO_FILTER, type: 'CORE', equipment: 'barbell' })).toBe(false);
  });

  it('"Sin equipo" covers bodyweight and none, once', () => {
    expect(equipmentChipsOf(['none'])).toEqual(['bodyweight']);
    expect(equipmentChipsOf(['bodyweight', 'none', 'dumbbell'])).toEqual([
      'dumbbell',
      'bodyweight',
    ]);
    expect(equipmentChipsOf(['unknown'])).toEqual([]);
  });

  it('a person’s own exercise filters by its category, and hides under a muscle or equipment chip', () => {
    const own = { name: 'Remo en máquina del gym', type: customExerciseType('BODYWEIGHT') };
    expect(own.type).toBe('STRENGTH');
    expect(customExerciseType('FLEXIBILITY')).toBe('MOBILITY');
    expect(customExerciseType('CARDIO')).toBe('CARDIO');
    expect(matchesCustom(own, { ...NO_FILTER, query: 'maquina' })).toBe(true);
    expect(matchesCustom(own, { ...NO_FILTER, type: 'STRENGTH' })).toBe(true);
    expect(matchesCustom(own, { ...NO_FILTER, type: 'CARDIO' })).toBe(false);
    expect(matchesCustom(own, { ...NO_FILTER, muscle: 'back' })).toBe(false);
    expect(matchesCustom(own, { ...NO_FILTER, equipment: 'machine' })).toBe(false);
  });

  it('knows when anything is filtering', () => {
    expect(isFiltering(NO_FILTER)).toBe(false);
    expect(isFiltering({ ...NO_FILTER, query: '  ' })).toBe(false);
    expect(isFiltering({ ...NO_FILTER, query: 'a' })).toBe(true);
    expect(isFiltering({ ...NO_FILTER, equipment: 'band' })).toBe(true);
  });
});
