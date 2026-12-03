import {
  EXERCISE_CATALOG_VERSION,
  type BuiltInExercise,
} from '@/features/workout/domain/exercise-catalog';
import { BUILT_IN_EXERCISES } from '@/features/workout/infrastructure/exercise-catalog.data';

import type { GoalType } from './types';
import {
  generateWorkoutRoutine,
  WORKOUT_ROUTINE_RULE_VERSION,
  WorkoutRoutineGenerationError,
  weekIndexOf,
} from './workout-routine-generator';
import {
  WORKOUT_ROUTINE_CONTRACT_VERSION,
  type TrainingEquipment,
  type WorkoutRoutineCatalog,
  type WorkoutRoutineRequest,
  type WorkoutTrainingPattern,
} from './workout-routine';

const CATALOG: WorkoutRoutineCatalog = {
  version: EXERCISE_CATALOG_VERSION,
  exercises: BUILT_IN_EXERCISES,
};

const BASE_REQUEST: WorkoutRoutineRequest = {
  goal: 'GENERAL_HEALTH',
  fitnessLevel: 'INTERMEDIATE',
  intensity: 'MODERATE',
  rpeCap: 8,
  daysPerWeek: 3,
  sessionDurationMins: 45,
  availableEquipment: ['dumbbell'],
  excludedMovements: [],
  weekIndex: 0,
};

const byKey = new Map(BUILT_IN_EXERCISES.map((exercise) => [exercise.key, exercise]));

function generatedExerciseKeys(request: WorkoutRoutineRequest): string[] {
  return generateWorkoutRoutine(request, CATALOG).sessions.flatMap((session) =>
    session.exercises.flatMap((exercise) => [
      exercise.exerciseKey,
      ...exercise.substitutions.map((substitution) => substitution.exerciseKey),
    ]),
  );
}

function selectedExercises(request: WorkoutRoutineRequest): BuiltInExercise[] {
  return generateWorkoutRoutine(request, CATALOG).sessions.flatMap((session) =>
    session.exercises.map((prescription) => {
      const exercise = byKey.get(prescription.exerciseKey);
      if (!exercise) throw new Error(`Unknown test exercise: ${prescription.exerciseKey}`);
      return exercise;
    }),
  );
}

describe('generateWorkoutRoutine', () => {
  it('is deterministic, versioned, and language-neutral', () => {
    const first = generateWorkoutRoutine(BASE_REQUEST, CATALOG);
    const second = generateWorkoutRoutine({ ...BASE_REQUEST }, CATALOG);

    expect(second).toEqual(first);
    expect(first).toMatchObject({
      contractVersion: WORKOUT_ROUTINE_CONTRACT_VERSION,
      ruleVersion: WORKOUT_ROUTINE_RULE_VERSION,
      exerciseCatalogVersion: EXERCISE_CATALOG_VERSION,
    });
    expect(JSON.stringify(first)).not.toMatch(/breakfast|desayuno|rest day|descanso/i);
    expect(first.explanationKeys).toEqual(
      expect.arrayContaining([
        'workout.plan.goal.general_health',
        'workout.plan.progress_gradually',
      ]),
    );
  });

  it.each([1, 2, 3, 4, 5, 6])(
    'creates a stable seven-day schedule for %i training days',
    (daysPerWeek) => {
      const result = generateWorkoutRoutine({ ...BASE_REQUEST, daysPerWeek }, CATALOG);
      const trainingDays = result.schedule.filter((day) => day.kind === 'TRAINING');

      expect(result.schedule).toHaveLength(7);
      expect(trainingDays).toHaveLength(daysPerWeek);
      expect(result.sessions).toHaveLength(daysPerWeek);
      expect(trainingDays.map((day) => day.sessionKey)).toEqual(
        result.sessions.map((session) => session.key),
      );
    },
  );

  it('covers squat, hinge, push, back, and core in every standard session', () => {
    const result = generateWorkoutRoutine(BASE_REQUEST, CATALOG);
    const roleGroups: readonly (readonly WorkoutTrainingPattern[])[] = [
      ['SQUAT'],
      ['HINGE'],
      ['HORIZONTAL_PUSH', 'VERTICAL_PUSH'],
      ['HORIZONTAL_PULL', 'VERTICAL_PULL', 'UPPER_BACK'],
      ['CORE'],
    ];

    for (const session of result.sessions) {
      expect(session.exercises).toHaveLength(5);
      const candidates = session.exercises.map((exercise) => byKey.get(exercise.exerciseKey)!);
      for (const patterns of roleGroups) {
        expect(
          candidates.some((candidate) =>
            candidate.trainingPatterns.some((pattern) => patterns.includes(pattern)),
          ),
        ).toBe(true);
      }
    }
  });

  it('adds a conditioning slot to longer sessions: timed cardio, or reps for a jump', () => {
    const result = generateWorkoutRoutine({ ...BASE_REQUEST, sessionDurationMins: 60 }, CATALOG);

    for (const session of result.sessions) {
      expect(session.exercises).toHaveLength(6);
      const conditioning = session.exercises.find((exercise) =>
        byKey.get(exercise.exerciseKey)?.trainingPatterns.includes('CONDITIONING'),
      );
      // `@1.4.0`: only a jump with a strength role (box jump) is plyometric
      // reps; jumping jacks and jump rope are timed cardio.
      const candidate = byKey.get(conditioning!.exerciseKey)!;
      const plyometric =
        candidate.movementPatterns.includes('jumping') &&
        candidate.trainingPatterns.some((pattern) => pattern !== 'CONDITIONING');
      expect(conditioning).toMatchObject(
        plyometric
          ? { sets: 3, target: { kind: 'REPETITIONS', min: 6, max: 8 }, restSeconds: 90 }
          : { sets: 1, target: { kind: 'DURATION_SECONDS', seconds: 480 }, restSeconds: 60 },
      );
    }
  });

  describe('plyometric moves (v10, rules @1.3.0)', () => {
    const LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;
    const GOALS = ['FAT_LOSS', 'MUSCLE_GAIN', 'STRENGTH', 'ENDURANCE', 'GENERAL_HEALTH'] as const;

    /** Every prescription across goals, levels, 1–6 days and 45/60-minute sessions. */
    function everyPrescription(levels: readonly (typeof LEVELS)[number][] = LEVELS) {
      return GOALS.flatMap((goal) =>
        levels.flatMap((fitnessLevel) =>
          [1, 2, 3, 4, 5, 6].flatMap((daysPerWeek) =>
            [45, 60].flatMap((sessionDurationMins) =>
              generateWorkoutRoutine(
                { ...BASE_REQUEST, goal, fitnessLevel, daysPerWeek, sessionDurationMins },
                CATALOG,
              ).sessions.flatMap((session) => session.exercises),
            ),
          ),
        ),
      );
    }

    it.each(LEVELS)(
      'prescribes "Salto al cajón" in reps, never as a timed block (%s)',
      (fitnessLevel) => {
        const jumps = everyPrescription([fitnessLevel]).filter(
          (exercise) => exercise.exerciseKey === 'exercise.box_jump',
        );

        // The beginner plan that showed "1 × 300 s" must now show "2 × 6–8".
        expect(jumps.length).toBeGreaterThan(0);
        for (const jump of jumps) {
          expect(jump.target).toEqual({ kind: 'REPETITIONS', min: 6, max: 8 });
          expect(jump.sets).toBe(fitnessLevel === 'BEGINNER' ? 2 : 3);
          expect(jump.restSeconds).toBe(90);
        }
      },
    );

    it('keeps every jump with a strength role on reps, and still times running, walking and cycling', () => {
      const all = everyPrescription();
      const conditioningOnly = (key: string) =>
        byKey.get(key)?.trainingPatterns.every((pattern) => pattern === 'CONDITIONING') === true;
      const jumping = all.filter(
        (exercise) =>
          byKey.get(exercise.exerciseKey)?.movementPatterns.includes('jumping') &&
          !conditioningOnly(exercise.exerciseKey),
      );
      const timedCardio = all.filter(
        (exercise) =>
          exercise.target.kind === 'DURATION_SECONDS' &&
          byKey.get(exercise.exerciseKey)?.trainingPatterns.includes('CONDITIONING'),
      );

      expect(jumping.length).toBeGreaterThan(0);
      expect(jumping.every((exercise) => exercise.target.kind === 'REPETITIONS')).toBe(true);
      expect(timedCardio.length).toBeGreaterThan(0);
    });

    // `@1.4.0`: jumping jacks and jump rope are conditioning only, so they are
    // timed like the other cardio, not 6–8 reps.
    it('times a jumping move that is only conditioning (jumping jacks, jump rope)', () => {
      const cardioJumps = everyPrescription().filter((exercise) =>
        ['exercise.jumping_jacks', 'exercise.jump_rope'].includes(exercise.exerciseKey),
      );
      expect(cardioJumps.length).toBeGreaterThan(0);
      for (const exercise of cardioJumps) {
        expect(exercise.sets).toBe(1);
        expect(exercise.target.kind).toBe('DURATION_SECONDS');
      }
    });
  });

  it.each([
    { equipment: [] as readonly TrainingEquipment[] },
    { equipment: ['dumbbell'] as readonly TrainingEquipment[] },
    { equipment: ['kettlebell'] as readonly TrainingEquipment[] },
    { equipment: ['barbell'] as readonly TrainingEquipment[] },
    { equipment: ['machine', 'cable'] as readonly TrainingEquipment[] },
  ])('only selects exercises compatible with available equipment: $equipment', ({ equipment }) => {
    const accessible = new Set<TrainingEquipment>(['bodyweight', 'none', ...equipment]);

    for (const key of generatedExerciseKeys({ ...BASE_REQUEST, availableEquipment: equipment })) {
      expect(byKey.get(key)?.equipment.some((item) => accessible.has(item))).toBe(true);
    }
  });

  it('removes excluded movement patterns from selections and substitutions', () => {
    const excludedMovements = ['deep_squat', 'heavy_hinge', 'dips'];

    for (const key of generatedExerciseKeys({ ...BASE_REQUEST, excludedMovements })) {
      expect(byKey.get(key)?.movementPatterns).toEqual(
        expect.not.arrayContaining(excludedMovements),
      );
    }
  });

  it('fills a slot emptied by exclusions with a substitute, or leaves it out (ADR-P040 D5)', () => {
    // Bodyweight only: every squat candidate is excluded, and so is the glute
    // bridge (`bridging`), the first preferred substitute. Without a band the
    // band hip abduction is not available either, so the slot is left out.
    const bodyweight = generateWorkoutRoutine(
      {
        ...BASE_REQUEST,
        availableEquipment: [],
        excludedMovements: ['bridging', 'deep_squat', 'lunge', 'jumping'],
      },
      CATALOG,
    );
    for (const session of bodyweight.sessions) {
      expect(session.adjustments).toEqual([{ slotKey: 'squat', kind: 'OMITTED' }]);
    }

    // With a band, the band hip abduction takes the squat slot.
    const withBand = generateWorkoutRoutine(
      {
        ...BASE_REQUEST,
        availableEquipment: ['band'],
        excludedMovements: ['bridging', 'deep_squat', 'lunge', 'jumping'],
      },
      CATALOG,
    );
    const squat = withBand.sessions[0].adjustments?.find((a) => a.slotKey === 'squat');
    expect(squat).toMatchObject({
      kind: 'SUBSTITUTED',
      toExerciseKey: 'exercise.band_hip_abduction',
    });
    expect(withBand.sessions[0].exercises[0].exerciseKey).toBe('exercise.band_hip_abduction');
  });

  it('swaps the push for band external rotation when shoulder and elbow are injured', () => {
    const routine = generateWorkoutRoutine(
      {
        ...BASE_REQUEST,
        availableEquipment: ['band', 'dumbbell'],
        excludedMovements: [
          'overhead_press',
          'heavy_pressing',
          'dips',
          'front_rack_loading',
          'max_effort_lifts',
          'skull_crushers',
        ],
      },
      CATALOG,
    );
    const push = routine.sessions[0].adjustments?.find((a) => a.slotKey === 'push');
    expect(push).toMatchObject({
      kind: 'SUBSTITUTED',
      toExerciseKey: 'exercise.band_external_rotation',
    });
  });

  it('is deterministic with substitutions', () => {
    const request = {
      ...BASE_REQUEST,
      availableEquipment: ['band' as const],
      excludedMovements: ['deep_squat', 'lunge', 'jumping'],
    };
    expect(generateWorkoutRoutine(request, CATALOG)).toEqual(
      generateWorkoutRoutine(request, CATALOG),
    );
  });

  it.each([
    ['STRENGTH', 4, 6, 180],
    ['MUSCLE_GAIN', 8, 12, 90],
    ['ENDURANCE', 12, 20, 60],
  ] as const)('applies the %s repetition and rest profile', (goal, min, max, restSeconds) => {
    const result = generateWorkoutRoutine({ ...BASE_REQUEST, goal }, CATALOG);
    // Jumping moves keep their own 6–8 range (rules @1.3.0), whatever the goal.
    const repetitionTargets = result.sessions.flatMap((session) =>
      session.exercises.filter(
        (exercise) =>
          exercise.target.kind === 'REPETITIONS' &&
          !byKey.get(exercise.exerciseKey)?.movementPatterns.includes('jumping'),
      ),
    );

    expect(repetitionTargets.length).toBeGreaterThan(0);
    for (const exercise of repetitionTargets) {
      expect(exercise.target).toEqual({ kind: 'REPETITIONS', min, max });
      expect(exercise.restSeconds).toBe(restSeconds);
    }
  });

  it('keeps volume and effort conservative for beginners and honors the request cap', () => {
    const result = generateWorkoutRoutine(
      {
        ...BASE_REQUEST,
        fitnessLevel: 'BEGINNER',
        intensity: 'HIGH',
        rpeCap: 5,
      },
      CATALOG,
    );

    for (const exercise of result.sessions.flatMap((session) => session.exercises)) {
      expect(exercise.sets).toBeLessThanOrEqual(2);
      expect(exercise.targetRpe).toBe(5);
    }
  });

  it('creates deterministic load, repetition, and duration progression rules', () => {
    const result = generateWorkoutRoutine(BASE_REQUEST, CATALOG);

    expect(result.progression.map((rule) => rule.strategy)).toEqual([
      'DOUBLE_PROGRESSION',
      'REPETITION_PROGRESSION',
      'DURATION_PROGRESSION',
    ]);
    expect(result.progression).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          strategy: 'DOUBLE_PROGRESSION',
          requiredSuccessfulSessions: 2,
          loadIncreasePct: 2.5,
        }),
        expect.objectContaining({
          strategy: 'REPETITION_PROGRESSION',
          repetitionIncrease: 1,
        }),
        expect.objectContaining({
          strategy: 'DURATION_PROGRESSION',
          durationIncreaseSeconds: 30,
        }),
      ]),
    );
  });

  it('rejects rehabilitation because public v1 is wellness-only', () => {
    expect(() =>
      generateWorkoutRoutine({ ...BASE_REQUEST, goal: 'REHABILITATION' }, CATALOG),
    ).toThrow(
      expect.objectContaining({
        code: 'INVALID_REQUEST',
      }),
    );
  });

  it.each([
    { daysPerWeek: 0 },
    { daysPerWeek: 7 },
    { rpeCap: 0 },
    { rpeCap: 11 },
    { sessionDurationMins: 0 },
    { sessionDurationMins: 601 },
  ])('rejects an invalid request patch: %j', (patch) => {
    expect(() => generateWorkoutRoutine({ ...BASE_REQUEST, ...patch }, CATALOG)).toThrow(
      WorkoutRoutineGenerationError,
    );
  });

  it('rejects an empty or unversioned catalog', () => {
    for (const catalog of [
      { version: '', exercises: BUILT_IN_EXERCISES },
      { version: EXERCISE_CATALOG_VERSION, exercises: [] },
    ]) {
      expect(() => generateWorkoutRoutine(BASE_REQUEST, catalog)).toThrow(
        WorkoutRoutineGenerationError,
      );
    }
  });

  it('uses substitutions from the same role without violating equipment constraints', () => {
    const result = generateWorkoutRoutine(BASE_REQUEST, CATALOG);
    const accessible = new Set<TrainingEquipment>(['bodyweight', 'none', 'dumbbell']);
    const patternsByRole: Readonly<Record<string, readonly WorkoutTrainingPattern[]>> = {
      squat: ['SQUAT'],
      hinge: ['HINGE'],
      push: ['HORIZONTAL_PUSH', 'VERTICAL_PUSH'],
      back: ['HORIZONTAL_PULL', 'VERTICAL_PULL', 'UPPER_BACK'],
      core: ['CORE'],
      conditioning: ['CONDITIONING'],
    };

    for (const prescription of result.sessions.flatMap((session) => session.exercises)) {
      const role = prescription.explanationKeys[0].split('.').at(-1)!;
      const allowedPatterns = patternsByRole[role];
      expect(allowedPatterns).toBeDefined();
      for (const substitution of prescription.substitutions) {
        const candidate = byKey.get(substitution.exerciseKey)!;
        expect(
          candidate.trainingPatterns.some((pattern) => allowedPatterns.includes(pattern)),
        ).toBe(true);
        expect(substitution.compatibleEquipment.length).toBeGreaterThan(0);
        expect(substitution.compatibleEquipment.every((item) => accessible.has(item))).toBe(true);
      }
    }
  });

  it.each<GoalType>([
    'FAT_LOSS',
    'MUSCLE_GAIN',
    'RECOMPOSITION',
    'STRENGTH',
    'ENDURANCE',
    'GENERAL_HEALTH',
    'MAINTENANCE',
  ])('generates a complete routine for supported goal %s', (goal) => {
    expect(selectedExercises({ ...BASE_REQUEST, goal })).toHaveLength(15);
  });
});

// `icoach-workout-rules@1.4.0`: routines rotate week to week, no exercise in
// two sessions in a row when there is another option, and 4+ days alternate
// upper / lower sessions.
describe('weekly rotation and upper/lower split (rules @1.4.0)', () => {
  const BODYWEIGHT_3: WorkoutRoutineRequest = {
    ...BASE_REQUEST,
    availableEquipment: [],
    daysPerWeek: 3,
  };
  const WEEKS = [100, 101, 102, 103];

  function weeks(request: WorkoutRoutineRequest) {
    return WEEKS.map((weekIndex) => generateWorkoutRoutine({ ...request, weekIndex }, CATALOG));
  }

  it('is deterministic: the same week always gets the same routine', () => {
    const a = generateWorkoutRoutine({ ...BODYWEIGHT_3, weekIndex: 101 }, CATALOG);
    const b = generateWorkoutRoutine({ ...BODYWEIGHT_3, weekIndex: 101 }, CATALOG);
    expect(a).toEqual(b);
  });

  it('bodyweight 3 days over 4 weeks: no slot shows the same exercise every week', () => {
    const routines = weeks(BODYWEIGHT_3);
    const sessionCount = routines[0].sessions.length;
    for (let session = 0; session < sessionCount; session += 1) {
      const slots = routines[0].sessions[session].exercises.length;
      for (let slot = 0; slot < slots; slot += 1) {
        const shown = new Set(
          routines.map((routine) => routine.sessions[session].exercises[slot].exerciseKey),
        );
        expect(shown.size).toBeGreaterThan(1);
      }
    }
  });

  it('bodyweight 3 days over 4 weeks: plank, glute bridge and snow angel each in at most half the sessions', () => {
    const sessions = weeks(BODYWEIGHT_3).flatMap((routine) => routine.sessions);
    expect(sessions).toHaveLength(12);
    for (const key of ['exercise.plank', 'exercise.glute_bridge', 'exercise.prone_snow_angel']) {
      const appearances = sessions.filter((session) =>
        session.exercises.some((exercise) => exercise.exerciseKey === key),
      ).length;
      expect(appearances).toBeLessThanOrEqual(sessions.length / 2);
    }
  });

  it('never repeats an exercise in two sessions in a row within a week when the slot has another option', () => {
    for (const daysPerWeek of [2, 3, 4, 5, 6]) {
      for (const routine of weeks({ ...BODYWEIGHT_3, daysPerWeek })) {
        for (let index = 1; index < routine.sessions.length; index += 1) {
          const before = new Set(
            routine.sessions[index - 1].exercises.map((exercise) => exercise.exerciseKey),
          );
          const repeated = routine.sessions[index].exercises.filter((exercise) =>
            before.has(exercise.exerciseKey),
          );
          expect(repeated).toEqual([]);
        }
      }
    }
  });

  it('keeps 1–3 days full body', () => {
    for (const daysPerWeek of [1, 2, 3]) {
      const routine = generateWorkoutRoutine({ ...BODYWEIGHT_3, daysPerWeek }, CATALOG);
      expect(routine.sessions.map((session) => session.focusKey)).toEqual(
        Array.from({ length: daysPerWeek }, () => 'workout.focus.full_body'),
      );
    }
  });

  it.each([4, 5, 6])('alternates upper and lower sessions at %i days', (daysPerWeek) => {
    for (const equipment of [[], ['dumbbell'], ['barbell', 'machine', 'cable']] as const) {
      const routine = generateWorkoutRoutine(
        { ...BASE_REQUEST, daysPerWeek, availableEquipment: equipment },
        CATALOG,
      );
      routine.sessions.forEach((session, index) => {
        const upper = index % 2 === 0;
        expect(session.focusKey).toBe(upper ? 'workout.focus.upper' : 'workout.focus.lower');
        expect(session.key).toBe(
          upper ? `session.upper_${index / 2 + 1}` : `session.lower_${(index + 1) / 2}`,
        );
        const patterns = session.exercises.flatMap(
          (exercise) => byKey.get(exercise.exerciseKey)!.trainingPatterns,
        );
        const lowerBody = patterns.filter((pattern) => pattern === 'SQUAT' || pattern === 'HINGE');
        const upperBody = patterns.filter((pattern) =>
          [
            'HORIZONTAL_PUSH',
            'VERTICAL_PUSH',
            'HORIZONTAL_PULL',
            'VERTICAL_PULL',
            'UPPER_BACK',
          ].includes(pattern),
        );
        if (upper) {
          expect(lowerBody).toEqual([]);
          expect(upperBody.length).toBeGreaterThanOrEqual(2);
        } else {
          expect(upperBody).toEqual([]);
          expect(lowerBody.length).toBeGreaterThanOrEqual(2);
        }
        expect(patterns).toContain('CORE');
      });
    }
  });

  it('adds conditioning to lower sessions of 60 minutes or more', () => {
    const routine = generateWorkoutRoutine(
      { ...BODYWEIGHT_3, daysPerWeek: 4, sessionDurationMins: 60 },
      CATALOG,
    );
    const lower = routine.sessions.filter((session) => session.focusKey === 'workout.focus.lower');
    for (const session of lower) {
      expect(
        session.exercises.some((exercise) =>
          byKey.get(exercise.exerciseKey)!.trainingPatterns.includes('CONDITIONING'),
        ),
      ).toBe(true);
    }
  });

  it('prescribes the wall sit as a timed hold', () => {
    const prescriptions = WEEKS.flatMap((weekIndex) =>
      generateWorkoutRoutine({ ...BODYWEIGHT_3, weekIndex }, CATALOG).sessions.flatMap(
        (session) => session.exercises,
      ),
    ).filter((exercise) => exercise.exerciseKey === 'exercise.wall_sit');
    expect(prescriptions.length).toBeGreaterThan(0);
    for (const exercise of prescriptions) {
      expect(exercise.target).toEqual({ kind: 'DURATION_SECONDS', seconds: 30 });
    }
  });

  it('honours exclusions in every week and split session', () => {
    const excludedMovements = ['deep_squat', 'lunge', 'heavy_pressing', 'jumping'];
    for (const daysPerWeek of [3, 5]) {
      for (const routine of weeks({ ...BODYWEIGHT_3, daysPerWeek, excludedMovements })) {
        for (const exercise of routine.sessions.flatMap((session) => session.exercises)) {
          expect(byKey.get(exercise.exerciseKey)!.movementPatterns).toEqual(
            expect.not.arrayContaining(excludedMovements),
          );
        }
      }
    }
  });

  it('still substitutes an emptied slot with the injury map, now that the glute bridge is free', () => {
    // Every bodyweight squat is excluded; the hinge slot has other options, so
    // the glute bridge (bodyweight squat's preferred substitute) fills the
    // squat slot whenever the hinge slot did not take it.
    let substituted = 0;
    for (const routine of weeks({
      ...BODYWEIGHT_3,
      excludedMovements: ['deep_squat', 'lunge', 'jumping'],
    })) {
      for (const session of routine.sessions) {
        const keys = session.exercises.map((exercise) => exercise.exerciseKey);
        const adjustment = session.adjustments?.find((item) => item.slotKey === 'squat');
        if (keys.includes('exercise.glute_bridge') && adjustment?.kind === 'SUBSTITUTED') {
          substituted += 1;
          expect(adjustment).toEqual({
            slotKey: 'squat',
            kind: 'SUBSTITUTED',
            fromExerciseKey: 'exercise.bodyweight_squat',
            toExerciseKey: 'exercise.glute_bridge',
          });
          expect(keys[0]).toBe('exercise.glute_bridge');
        } else {
          // The hinge slot already used the glute bridge: no squat, recorded.
          expect(adjustment).toEqual({ slotKey: 'squat', kind: 'OMITTED' });
          expect(keys).toContain('exercise.glute_bridge');
        }
        // Never the same exercise twice in one session.
        expect(new Set(keys).size).toBe(keys.length);
      }
    }
    expect(substituted).toBeGreaterThan(0);
  });

  it('weekIndexOf counts whole weeks from a fixed Monday', () => {
    expect(weekIndexOf('2024-01-01')).toBe(0);
    expect(weekIndexOf('2024-01-08')).toBe(1);
    expect(weekIndexOf('2023-12-25')).toBe(-1);
    expect(weekIndexOf('2026-11-30') - weekIndexOf('2026-11-23')).toBe(1);
  });

  it('refuses a week index that is not an integer', () => {
    expect(() => generateWorkoutRoutine({ ...BASE_REQUEST, weekIndex: 1.5 }, CATALOG)).toThrow(
      WorkoutRoutineGenerationError,
    );
  });
});
