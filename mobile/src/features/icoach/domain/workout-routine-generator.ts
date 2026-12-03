import { INJURY_PREFERRED_SUBSTITUTES } from './injury-movement-map';
import type { FitnessLevel, GoalType, Intensity } from './types';
import {
  WORKOUT_ROUTINE_CONTRACT_VERSION,
  type GeneratedWorkoutRoutine,
  type TrainingEquipment,
  type Weekday,
  type WorkoutExercisePrescription,
  type WorkoutProgressionRule,
  type WorkoutRoutineCatalog,
  type WorkoutRoutineExerciseCandidate,
  type WorkoutRoutineRequest,
  type WorkoutScheduleDay,
  type WorkoutSessionAdjustment,
  type WorkoutSessionPrescription,
  type WorkoutTrainingPattern,
} from './workout-routine';

/**
 * Deterministic public-v1 workout rules (ADR-P017, Phase 21 Slice 5D).
 *
 * The rule table intentionally stays simple for healthy-adult wellness use:
 * major movement roles, two to three working sets, goal-sensitive repetition
 * ranges, conservative RPE caps, stable rest periods, and gradual progression.
 * It contains no diagnosis, rehabilitation, medical clearance, randomness,
 * clock access, persistence, network access, or user-facing prose.
 */
// ADR-P031 W-4D: `@1.1.0` is the first revision whose routines are filtered by
// the user's own declared movements. `@1.2.0` (ADR-P040 D5, v8 Block 2): when
// the exclusions empty a slot, the injury map's preferred substitute fills it,
// and with no valid substitute the slot is left out and recorded — the
// exclusion itself is never dropped to make a plan buildable. `@1.3.0` (v10):
// plyometric moves (any jumping movement, such as the box jump) are prescribed
// in repetitions, never as a timed conditioning block. `@1.4.0`: the routine
// rotates week to week (`weekIndex`), no exercise repeats in two sessions in a
// row when the slot has another option, 4+ days alternate upper / lower
// sessions, a wall sit is a timed hold, and a jumping move that is only
// conditioning (jumping jacks, jump rope) is timed like the other cardio.
export const WORKOUT_ROUTINE_RULE_VERSION = 'icoach-workout-rules@1.4.0';

/** A Monday: week 0 of `weekIndexOf`. Any fixed Monday works; never changes. */
const WEEK_EPOCH_MS = Date.UTC(2024, 0, 1);
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Whole weeks from the fixed epoch Monday to a plan's week start
 * (`YYYY-MM-DD`, a Monday). Pure: the caller passes the plan's own week.
 */
export function weekIndexOf(weekStart: string): number {
  const [year, month, day] = weekStart.split('-').map(Number);
  return Math.floor((Date.UTC(year, month - 1, day) - WEEK_EPOCH_MS) / WEEK_MS);
}

export type WorkoutRoutineGenerationErrorCode = 'INVALID_REQUEST' | 'INSUFFICIENT_CATALOG_COVERAGE';

export class WorkoutRoutineGenerationError extends Error {
  constructor(
    readonly code: WorkoutRoutineGenerationErrorCode,
    message: string,
    readonly missingPatterns: readonly WorkoutTrainingPattern[] = [],
  ) {
    super(message);
    this.name = 'WorkoutRoutineGenerationError';
  }
}

interface ExerciseSlot {
  key: string;
  patterns: readonly WorkoutTrainingPattern[];
  /**
   * An extra slot of a split session: filled when an unused exercise fits,
   * otherwise left out silently (never a coverage error or an adjustment).
   */
  optional?: boolean;
  /** Prefer exercises with this movement when any is eligible (lunge, step-up). */
  preferMovement?: string;
}

type SessionFocus = 'full_body' | 'upper' | 'lower';

interface RepetitionProfile {
  min: number;
  max: number;
  restSeconds: number;
}

const WEEKDAYS: readonly Weekday[] = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
];

const TRAINING_DAY_INDEXES: Readonly<Record<number, readonly number[]>> = {
  1: [0],
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 5],
  5: [0, 1, 2, 4, 5],
  6: [0, 1, 2, 3, 4, 5],
};

const REQUIRED_SLOTS: readonly ExerciseSlot[] = [
  { key: 'squat', patterns: ['SQUAT'] },
  { key: 'hinge', patterns: ['HINGE'] },
  { key: 'push', patterns: ['HORIZONTAL_PUSH', 'VERTICAL_PUSH'] },
  {
    key: 'back',
    patterns: ['HORIZONTAL_PULL', 'VERTICAL_PULL', 'UPPER_BACK'],
  },
  { key: 'core', patterns: ['CORE'] },
];

const CONDITIONING_SLOT: ExerciseSlot = {
  key: 'conditioning',
  patterns: ['CONDITIONING'],
};

const slotByKey = (key: string): ExerciseSlot => {
  const slot = REQUIRED_SLOTS.find((candidate) => candidate.key === key);
  if (!slot) throw new Error(`Unknown slot ${key}`);
  return slot;
};

/** 4+ days a week alternate these two (`@1.4.0`); 1–3 days stay full body. */
const SPLIT_FROM_DAYS = 4;

const UPPER_SLOTS: readonly ExerciseSlot[] = [
  slotByKey('push'),
  slotByKey('back'),
  slotByKey('core'),
  {
    key: 'upper_accessory',
    patterns: [
      'HORIZONTAL_PUSH',
      'VERTICAL_PUSH',
      'HORIZONTAL_PULL',
      'VERTICAL_PULL',
      'UPPER_BACK',
    ],
    optional: true,
  },
];

const LOWER_SLOTS: readonly ExerciseSlot[] = [
  slotByKey('squat'),
  slotByKey('hinge'),
  slotByKey('core'),
  { key: 'lower_accessory', patterns: ['SQUAT', 'HINGE'], optional: true, preferMovement: 'lunge' },
];

/** Held positions prescribed in seconds like the core holds. */
const ISOMETRIC_HOLDS: readonly string[] = ['exercise.wall_sit'];

const LOWER_BODY_PATTERNS: readonly WorkoutTrainingPattern[] = ['SQUAT', 'HINGE'];
const UPPER_BODY_PATTERNS: readonly WorkoutTrainingPattern[] = [
  'HORIZONTAL_PUSH',
  'VERTICAL_PUSH',
  'HORIZONTAL_PULL',
  'VERTICAL_PULL',
  'UPPER_BACK',
];

/**
 * A split session stays on its half: an exercise with a role of the other
 * half (the bent-over barbell row is a pull and a hinge) is left for the
 * other session. Full-body sessions take everything.
 */
function fitsFocus(exercise: WorkoutRoutineExerciseCandidate, focus: SessionFocus): boolean {
  const other =
    focus === 'upper' ? LOWER_BODY_PATTERNS : focus === 'lower' ? UPPER_BODY_PATTERNS : [];
  return !exercise.trainingPatterns.some((pattern) => other.includes(pattern));
}

const REPETITION_PROFILES: Readonly<
  Record<Exclude<GoalType, 'REHABILITATION'>, RepetitionProfile>
> = {
  FAT_LOSS: { min: 10, max: 15, restSeconds: 60 },
  MUSCLE_GAIN: { min: 8, max: 12, restSeconds: 90 },
  RECOMPOSITION: { min: 8, max: 12, restSeconds: 90 },
  STRENGTH: { min: 4, max: 6, restSeconds: 180 },
  ENDURANCE: { min: 12, max: 20, restSeconds: 60 },
  GENERAL_HEALTH: { min: 8, max: 12, restSeconds: 90 },
  MAINTENANCE: { min: 8, max: 12, restSeconds: 90 },
};

const LEVEL_RPE: Readonly<Record<FitnessLevel, number>> = {
  BEGINNER: 6,
  INTERMEDIATE: 7,
  ADVANCED: 8,
};

const INTENSITY_RPE: Readonly<Record<Intensity, number>> = {
  LOW: 6,
  MODERATE: 8,
  HIGH: 9,
};

const DURATION_SECONDS: Readonly<Record<FitnessLevel, number>> = {
  BEGINNER: 300,
  INTERMEDIATE: 480,
  ADVANCED: 600,
};

/**
 * Plyometric moves: explosive reps with full recovery between sets, so a few
 * short sets, never minutes of continuous work. Recognised by the catalogue's
 * movement pattern, so a new jumping exercise follows the rule on its own.
 */
const PLYOMETRIC_MOVEMENTS: readonly string[] = ['jumping'];
const PLYOMETRIC_REPS = { min: 6, max: 8 } as const;
const PLYOMETRIC_REST_SECONDS = 90;

const CORE_SECONDS: Readonly<Record<FitnessLevel, number>> = {
  BEGINNER: 20,
  INTERMEDIATE: 30,
  ADVANCED: 45,
};

export function generateWorkoutRoutine(
  request: WorkoutRoutineRequest,
  catalog: WorkoutRoutineCatalog,
): GeneratedWorkoutRoutine {
  validateRequest(request, catalog);

  if (request.goal === 'REHABILITATION') {
    throw new WorkoutRoutineGenerationError(
      'INVALID_REQUEST',
      'REHABILITATION is not available in the public-v1 workout generator',
    );
  }

  const publicRequest = { ...request, goal: request.goal };

  const availableEquipment = new Set<TrainingEquipment>([
    'bodyweight',
    'none',
    ...request.availableEquipment,
  ]);
  const excludedMovements = new Set(request.excludedMovements);
  const eligible = catalog.exercises.filter(
    (exercise) =>
      exercise.equipment.some((equipment) => availableEquipment.has(equipment)) &&
      !exercise.movementPatterns.some((movement) => excludedMovements.has(movement)),
  );

  const duration = Math.min(90, Math.max(20, request.sessionDurationMins ?? 45));
  const slots = duration >= 60 ? [...REQUIRED_SLOTS, CONDITIONING_SLOT] : REQUIRED_SLOTS;
  // A slot emptied by the person's exclusions is handled per session
  // (substitute or omit); only a slot the catalog and equipment cannot cover
  // at all is still a coverage error.
  const missingPatterns = slots
    .filter(
      (slot) =>
        !hasMatchingExercise(eligible, slot.patterns) &&
        !emptiedByExclusions(catalog.exercises, slot, availableEquipment, excludedMovements),
    )
    .map((slot) => slot.patterns[0]);

  if (missingPatterns.length > 0) {
    throw new WorkoutRoutineGenerationError(
      'INSUFFICIENT_CATALOG_COVERAGE',
      `No eligible exercise for: ${missingPatterns.join(',')}`,
      missingPatterns,
    );
  }

  const trainingIndexes = TRAINING_DAY_INDEXES[request.daysPerWeek];
  if (!trainingIndexes) {
    throw new WorkoutRoutineGenerationError(
      'INVALID_REQUEST',
      'daysPerWeek must be between 1 and 6',
    );
  }

  const split = request.daysPerWeek >= SPLIT_FROM_DAYS;
  const focusCounts: Record<SessionFocus, number> = { full_body: 0, upper: 0, lower: 0 };
  let previousKeys: ReadonlySet<string> = new Set();
  const sessions = trainingIndexes.map((_dayIndex, sessionIndex) => {
    const focus: SessionFocus = !split ? 'full_body' : sessionIndex % 2 === 0 ? 'upper' : 'lower';
    focusCounts[focus] += 1;
    const sessionSlots =
      focus === 'upper'
        ? UPPER_SLOTS
        : focus === 'lower'
          ? duration >= 60
            ? [...LOWER_SLOTS, CONDITIONING_SLOT]
            : LOWER_SLOTS
          : slots;
    const session = buildSession(
      publicRequest,
      eligible,
      catalog.exercises,
      sessionSlots,
      availableEquipment,
      {
        sessionIndex,
        sessionsPerWeek: trainingIndexes.length,
        weekIndex: request.weekIndex,
        previousKeys,
      },
      { focus, number: focusCounts[focus] },
    );
    previousKeys = new Set(session.exercises.map((exercise) => exercise.exerciseKey));
    return session;
  });
  const schedule = buildSchedule(trainingIndexes, sessions);
  const progression = buildProgression(publicRequest.goal, sessions, eligible, availableEquipment);

  return {
    contractVersion: WORKOUT_ROUTINE_CONTRACT_VERSION,
    ruleVersion: WORKOUT_ROUTINE_RULE_VERSION,
    exerciseCatalogVersion: catalog.version,
    schedule,
    sessions,
    progression,
    explanationKeys: [
      `workout.plan.goal.${request.goal.toLowerCase()}`,
      `workout.plan.level.${request.fitnessLevel.toLowerCase()}`,
      `workout.plan.intensity.${request.intensity.toLowerCase()}`,
      'workout.plan.progress_gradually',
    ],
  };
}

function validateRequest(request: WorkoutRoutineRequest, catalog: WorkoutRoutineCatalog): void {
  if (
    !Number.isInteger(request.daysPerWeek) ||
    request.daysPerWeek < 1 ||
    request.daysPerWeek > 6
  ) {
    throw new WorkoutRoutineGenerationError(
      'INVALID_REQUEST',
      'daysPerWeek must be an integer between 1 and 6',
    );
  }
  if (!Number.isFinite(request.rpeCap) || request.rpeCap < 1 || request.rpeCap > 10) {
    throw new WorkoutRoutineGenerationError('INVALID_REQUEST', 'rpeCap must be between 1 and 10');
  }
  if (
    request.sessionDurationMins !== null &&
    (!Number.isInteger(request.sessionDurationMins) ||
      request.sessionDurationMins < 1 ||
      request.sessionDurationMins > 600)
  ) {
    throw new WorkoutRoutineGenerationError(
      'INVALID_REQUEST',
      'sessionDurationMins must be null or an integer between 1 and 600',
    );
  }
  if (!Number.isInteger(request.weekIndex)) {
    throw new WorkoutRoutineGenerationError('INVALID_REQUEST', 'weekIndex must be an integer');
  }
  if (!catalog.version || catalog.exercises.length === 0) {
    throw new WorkoutRoutineGenerationError(
      'INVALID_REQUEST',
      'a non-empty versioned exercise catalog is required',
    );
  }
}

function buildSession(
  request: WorkoutRoutineRequest & { goal: Exclude<GoalType, 'REHABILITATION'> },
  eligible: readonly WorkoutRoutineExerciseCandidate[],
  allExercises: readonly WorkoutRoutineExerciseCandidate[],
  slots: readonly ExerciseSlot[],
  availableEquipment: ReadonlySet<TrainingEquipment>,
  rotation: {
    sessionIndex: number;
    sessionsPerWeek: number;
    weekIndex: number;
    /** The exercises of the session before this one in the same week. */
    previousKeys: ReadonlySet<string>;
  },
  name: { focus: SessionFocus; number: number },
): WorkoutSessionPrescription {
  const selectedKeys = new Set<string>();
  const bySlot = new Map<number, WorkoutExercisePrescription>();
  const adjustments: WorkoutSessionAdjustment[] = [];

  // Pass 1 — slots with their own eligible exercises, in slot order, rotated
  // by week, session and slot index (`@1.4.0`).
  const emptied: number[] = [];
  slots.forEach((slot, slotIndex) => {
    if (!hasMatchingExercise(eligible, slot.patterns)) {
      // An optional slot is an extra: nothing to substitute or record.
      if (!slot.optional) emptied.push(slotIndex);
      return;
    }
    const forSlot = matchingExercises(eligible, slot.patterns);
    const onFocus = forSlot.filter((candidate) => fitsFocus(candidate, name.focus));
    // Never empties a slot: with nothing on this half, any eligible exercise.
    const unused = (onFocus.length > 0 ? onFocus : forSlot).filter(
      (candidate) => !selectedKeys.has(candidate.key),
    );
    const preferred = slot.preferMovement
      ? unused.filter((candidate) => candidate.movementPatterns.includes(slot.preferMovement ?? ''))
      : [];
    const matches = preferred.length > 0 ? preferred : unused;
    if (matches.length === 0) {
      if (slot.optional) return;
      throw new WorkoutRoutineGenerationError(
        'INSUFFICIENT_CATALOG_COVERAGE',
        `No unique eligible exercise for: ${slot.patterns[0]}`,
        [slot.patterns[0]],
      );
    }
    const selected = rotatedPick(matches, rotation, slotIndex);
    selectedKeys.add(selected.key);
    bySlot.set(slotIndex, prescribeExercise(request, selected, eligible, slot, availableEquipment));
  });

  // Pass 2 — slots the person's exclusions emptied (ADR-P040 D5): a preferred
  // substitute not already used, otherwise the slot is left out. Running after
  // pass 1 means a substitute can never take the exercise another slot needs.
  for (const slotIndex of emptied) {
    const slot = slots[slotIndex];
    const substitute = preferredSubstitute(
      slot,
      allExercises,
      eligible,
      selectedKeys,
      availableEquipment,
    );
    if (substitute) {
      selectedKeys.add(substitute.exercise.key);
      bySlot.set(
        slotIndex,
        prescribeExercise(request, substitute.exercise, eligible, slot, availableEquipment),
      );
      adjustments.push({
        slotKey: slot.key,
        kind: 'SUBSTITUTED',
        fromExerciseKey: substitute.fromKey,
        toExerciseKey: substitute.exercise.key,
      });
    } else {
      adjustments.push({ slotKey: slot.key, kind: 'OMITTED' });
    }
  }
  const exercises = slots
    .map((_, slotIndex) => bySlot.get(slotIndex))
    .filter((exercise): exercise is WorkoutExercisePrescription => exercise !== undefined);
  adjustments.sort(
    (a, b) =>
      slots.findIndex((slot) => slot.key === a.slotKey) -
      slots.findIndex((slot) => slot.key === b.slotKey),
  );

  if (exercises.length === 0) {
    throw new WorkoutRoutineGenerationError(
      'INSUFFICIENT_CATALOG_COVERAGE',
      'No eligible exercise for any slot',
      slots.map((slot) => slot.patterns[0]),
    );
  }

  return {
    key: `session.${name.focus}_${name.number}`,
    focusKey: `workout.focus.${name.focus}`,
    exercises,
    ...(adjustments.length > 0 ? { adjustments } : {}),
  };
}

/**
 * `@1.4.0` weekly rotation: start at (week × sessions + session + slot) mod n,
 * so the same slot moves on each week. When n divides the sessions per week
 * that start would land on the same exercise every week, so the week index is
 * added once more. Then the first candidate (from the start, in order) that
 * the previous session of the week did not use; if all were used, the start.
 * Deterministic: no randomness, no clock.
 */
function rotatedPick(
  matches: readonly WorkoutRoutineExerciseCandidate[],
  rotation: {
    sessionIndex: number;
    sessionsPerWeek: number;
    weekIndex: number;
    previousKeys: ReadonlySet<string>;
  },
  slotIndex: number,
): WorkoutRoutineExerciseCandidate {
  const n = matches.length;
  const { weekIndex, sessionsPerWeek, sessionIndex, previousKeys } = rotation;
  const weekShift = sessionsPerWeek % n === 0 ? weekIndex : 0;
  const raw = weekIndex * sessionsPerWeek + sessionIndex + slotIndex + weekShift;
  const start = ((raw % n) + n) % n;
  for (let offset = 0; offset < n; offset += 1) {
    const candidate = matches[(start + offset) % n];
    if (!previousKeys.has(candidate.key)) return candidate;
  }
  return matches[start];
}

/** True when the slot has equipment-compatible exercises that are all excluded. */
function emptiedByExclusions(
  allExercises: readonly WorkoutRoutineExerciseCandidate[],
  slot: ExerciseSlot,
  availableEquipment: ReadonlySet<TrainingEquipment>,
  excludedMovements: ReadonlySet<string>,
): boolean {
  const usable = matchingExercises(allExercises, slot.patterns).filter((exercise) =>
    exercise.equipment.some((equipment) => availableEquipment.has(equipment)),
  );
  return (
    usable.length > 0 &&
    usable.every((exercise) =>
      exercise.movementPatterns.some((movement) => excludedMovements.has(movement)),
    )
  );
}

/**
 * The first eligible preferred substitute for any exercise of this slot, in
 * catalog order, preferring originals the person has the equipment for.
 * Deterministic: no randomness, a fixed scan order.
 */
function preferredSubstitute(
  slot: ExerciseSlot,
  allExercises: readonly WorkoutRoutineExerciseCandidate[],
  eligible: readonly WorkoutRoutineExerciseCandidate[],
  selectedKeys: ReadonlySet<string>,
  availableEquipment: ReadonlySet<TrainingEquipment>,
): { exercise: WorkoutRoutineExerciseCandidate; fromKey: string } | null {
  const eligibleByKey = new Map(eligible.map((exercise) => [exercise.key, exercise]));
  const originals = matchingExercises(allExercises, slot.patterns);
  const usable = (exercise: WorkoutRoutineExerciseCandidate) =>
    exercise.equipment.some((equipment) => availableEquipment.has(equipment));
  for (const original of [...originals.filter(usable), ...originals.filter((e) => !usable(e))]) {
    for (const key of INJURY_PREFERRED_SUBSTITUTES[original.key] ?? []) {
      const candidate = eligibleByKey.get(key);
      if (candidate && !selectedKeys.has(key))
        return { exercise: candidate, fromKey: original.key };
    }
  }
  return null;
}

function prescribeExercise(
  request: WorkoutRoutineRequest & { goal: Exclude<GoalType, 'REHABILITATION'> },
  exercise: WorkoutRoutineExerciseCandidate,
  eligible: readonly WorkoutRoutineExerciseCandidate[],
  slot: ExerciseSlot,
  availableEquipment: ReadonlySet<TrainingEquipment>,
): WorkoutExercisePrescription {
  const baseSets = request.intensity === 'LOW' || request.fitnessLevel === 'BEGINNER' ? 2 : 3;
  const targetRpe = Math.min(
    request.rpeCap,
    LEVEL_RPE[request.fitnessLevel],
    INTENSITY_RPE[request.intensity],
  );
  // `@1.4.0`: a jumping move that is only conditioning (jumping jacks, jump
  // rope) is cardio, timed like the rest; a jump with a strength role (box
  // jump) stays plyometric reps.
  const isConditioningOnly = exercise.trainingPatterns.every(
    (pattern) => pattern === 'CONDITIONING',
  );
  const isPlyometric =
    !isConditioningOnly &&
    exercise.movementPatterns.some((movement) => PLYOMETRIC_MOVEMENTS.includes(movement));
  const isConditioning = !isPlyometric && exercise.trainingPatterns.includes('CONDITIONING');
  const isCore =
    exercise.trainingPatterns.includes('CORE') || ISOMETRIC_HOLDS.includes(exercise.key);
  const profile = REPETITION_PROFILES[request.goal];
  const alternatives = matchingExercises(eligible, slot.patterns)
    .filter((candidate) => candidate.key !== exercise.key)
    .slice(0, 2)
    .map((candidate) => ({
      exerciseKey: candidate.key,
      compatibleEquipment: candidate.equipment.filter((equipment) =>
        availableEquipment.has(equipment),
      ),
    }));

  return {
    exerciseKey: exercise.key,
    sets: isConditioning ? 1 : baseSets,
    target: isPlyometric
      ? { kind: 'REPETITIONS', ...PLYOMETRIC_REPS }
      : isConditioning
        ? { kind: 'DURATION_SECONDS', seconds: DURATION_SECONDS[request.fitnessLevel] }
        : isCore
          ? { kind: 'DURATION_SECONDS', seconds: CORE_SECONDS[request.fitnessLevel] }
          : { kind: 'REPETITIONS', min: profile.min, max: profile.max },
    restSeconds: isPlyometric
      ? PLYOMETRIC_REST_SECONDS
      : isConditioning
        ? 60
        : isCore
          ? 45
          : profile.restSeconds,
    targetRpe,
    substitutions: alternatives,
    explanationKeys: [
      `workout.exercise.pattern.${slot.key}`,
      `workout.exercise.goal.${request.goal.toLowerCase()}`,
    ],
  };
}

function buildSchedule(
  trainingIndexes: readonly number[],
  sessions: readonly WorkoutSessionPrescription[],
): WorkoutScheduleDay[] {
  const byDay = new Map<number, WorkoutSessionPrescription>();
  trainingIndexes.forEach((dayIndex, index) => byDay.set(dayIndex, sessions[index]));

  return WEEKDAYS.map((weekday, dayIndex) => {
    const session = byDay.get(dayIndex);
    if (session) return { weekday, kind: 'TRAINING', sessionKey: session.key };
    return {
      weekday,
      kind: 'RECOVERY',
      recovery: dayIndex === 2 || dayIndex === 5 ? 'ACTIVE_RECOVERY' : 'FULL_REST',
    };
  });
}

function buildProgression(
  goal: Exclude<GoalType, 'REHABILITATION'>,
  sessions: readonly WorkoutSessionPrescription[],
  eligible: readonly WorkoutRoutineExerciseCandidate[],
  availableEquipment: ReadonlySet<TrainingEquipment>,
): WorkoutProgressionRule[] {
  const byKey = new Map(eligible.map((exercise) => [exercise.key, exercise]));
  const prescriptions = Array.from(
    new Map(
      sessions
        .flatMap((session) => session.exercises)
        .map((exercise) => [exercise.exerciseKey, exercise]),
    ).values(),
  );
  const durationKeys: string[] = [];
  const externallyLoadedKeys: string[] = [];
  const repetitionKeys: string[] = [];

  for (const prescription of prescriptions) {
    if (prescription.target.kind === 'DURATION_SECONDS') {
      durationKeys.push(prescription.exerciseKey);
      continue;
    }
    const candidate = byKey.get(prescription.exerciseKey);
    const hasAvailableExternalLoad = candidate?.equipment.some(
      (equipment) =>
        availableEquipment.has(equipment) && equipment !== 'bodyweight' && equipment !== 'none',
    );
    if (hasAvailableExternalLoad) externallyLoadedKeys.push(prescription.exerciseKey);
    else repetitionKeys.push(prescription.exerciseKey);
  }

  const rules: WorkoutProgressionRule[] = [];
  if (externallyLoadedKeys.length > 0) {
    rules.push({
      id: 'progression.external_load',
      strategy: 'DOUBLE_PROGRESSION',
      appliesToExerciseKeys: externallyLoadedKeys,
      requiredSuccessfulSessions: 2,
      loadIncreasePct: goal === 'STRENGTH' ? 5 : 2.5,
      repetitionIncrease: null,
      durationIncreaseSeconds: null,
      explanationKey: 'workout.progression.external_load',
    });
  }
  if (repetitionKeys.length > 0) {
    rules.push({
      id: 'progression.repetitions',
      strategy: 'REPETITION_PROGRESSION',
      appliesToExerciseKeys: repetitionKeys,
      requiredSuccessfulSessions: 2,
      loadIncreasePct: null,
      repetitionIncrease: goal === 'ENDURANCE' ? 2 : 1,
      durationIncreaseSeconds: null,
      explanationKey: 'workout.progression.repetitions',
    });
  }
  if (durationKeys.length > 0) {
    rules.push({
      id: 'progression.duration',
      strategy: 'DURATION_PROGRESSION',
      appliesToExerciseKeys: durationKeys,
      requiredSuccessfulSessions: 2,
      loadIncreasePct: null,
      repetitionIncrease: null,
      durationIncreaseSeconds: goal === 'ENDURANCE' ? 60 : 30,
      explanationKey: 'workout.progression.duration',
    });
  }
  return rules;
}

function hasMatchingExercise(
  exercises: readonly WorkoutRoutineExerciseCandidate[],
  patterns: readonly WorkoutTrainingPattern[],
): boolean {
  return matchingExercises(exercises, patterns).length > 0;
}

function matchingExercises(
  exercises: readonly WorkoutRoutineExerciseCandidate[],
  patterns: readonly WorkoutTrainingPattern[],
): WorkoutRoutineExerciseCandidate[] {
  return exercises.filter((exercise) =>
    exercise.trainingPatterns.some((pattern) => patterns.includes(pattern)),
  );
}
