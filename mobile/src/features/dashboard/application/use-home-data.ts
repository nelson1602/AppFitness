import { useMemo } from 'react';

import { getSession } from '@/features/authentication';
import type { GeneratedWorkoutRoutine } from '@/features/icoach';
import type { BmiCategory } from '@/features/icoach/domain/types';
import { isoWeekStart } from '@/features/icoach/domain/progress-analysis';
import { useFoodLogStore } from '@/features/nutrition/application/food-log.store';
import type { CarryOverView } from './use-carry-over';
import { buildNotifications, type AppNotification } from '@/features/notifications';
import { useNotificationsStore } from '@/features/notifications/application/notifications.store';
import { useGoalStore } from '@/features/profile/application/goal.store';
import { useProfileStore } from '@/features/profile/application/profile.store';
import { deviceLocalDate } from '@/features/progress/application/progress.gathering';
import { useProgressStore } from '@/features/progress/application/progress.store';
import { useWellnessSafetyProfileStore } from '@/features/wellness/application/wellness-safety-profile.store';
import { selectWorkoutRoutine } from '@/features/workout/application/workout-routine.service';
import { useWorkoutStore } from '@/features/workout/application/workout.store';
import { useRealtimeWeek } from '@/features/weekly-plan/application/use-realtime-week';
import { useWeeklyPlanStore } from '@/features/weekly-plan/application/weekly-plan.store';
import { planStartDate } from '@/features/weekly-plan/domain/adherence';
import { planAsRoutine } from '@/features/weekly-plan/domain/plan-routine';
import type { CoachChange } from '@/features/weekly-plan/domain/realtime-recalc';
import { onLocalDayChange, useLocalDay } from '@/shared/application/local-day';
import { useEntitlementAccess } from '@/shared/application/use-entitlement-access';
import { useViewNow } from '@/shared/application/view-clock';
import type { GoalType } from '@/shared/infrastructure/database/types';

import { buildHomeSummary, type HomeSummary } from '../domain/home-summary';
import { useCarryOver } from './use-carry-over';
import { useDashboardStore } from './dashboard.store';

/** The design's session length clamp, the same one the routine generator uses. */
function sessionMinutes(value: number | undefined): number {
  return Math.min(90, Math.max(20, value ?? 45));
}

/**
 * Loads everything Inicio and the header read (ADR-P039), from the existing
 * stores only — no new query, no direct SQLite. Each store keeps its own
 * session gating and Web-unavailable handling.
 */
export function loadHomeData(): void {
  void useProfileStore.getState().load();
  void useGoalStore.getState().load();
  void useProgressStore.getState().load();
  void useWorkoutStore.getState().load();
  void useFoodLogStore.getState().load();
  void useWellnessSafetyProfileStore.getState().load();
  void useNotificationsStore.getState().load();
  // ADR-P042: the saved week, then whether its deciding inputs changed since.
  void useWeeklyPlanStore
    .getState()
    .load()
    .then(() => useWeeklyPlanStore.getState().checkForChanges());
}

/**
 * BUG-045: a new local day (the app left open past midnight, or resumed on a
 * later day) reloads everything day-bound. The food log is told the new date
 * first, since a load without one keeps the date it already has.
 */
export function registerDayRollover(): () => void {
  return onLocalDayChange((today) => {
    if (!getSession()) return;
    void useFoodLogStore.getState().load(today);
    loadHomeData();
    void useDashboardStore.getState().refresh();
  });
}

/** One macro of "Tu evaluación de hoy": grams eaten today against the target. */
export interface HomeMacro {
  kind: 'protein' | 'carbs' | 'fat';
  /** Null until the food log has loaded. */
  consumed: number | null;
  target: number;
}

export interface HomeEvaluation {
  bmi: number;
  bmiCategory: BmiCategory;
  macros: HomeMacro[];
}

export interface HomeData {
  summary: HomeSummary;
  notifications: AppNotification[];
  /** The generated weekly plan, or null without one (gap, blocked, no access). */
  routine: GeneratedWorkoutRoutine | null;
  /** Monday = 0 … Sunday = 6, today's index into `routine.schedule`. */
  weekdayIndex: number;
  /** The latest body weight, with or without a target weight. */
  currentWeightKg: number | null;
  goalType: GoalType | null;
  goalTargetDate: string | null;
  evaluationDate: string | null;
  /** The iCoach assessment's BMI and macro targets, or null before it can compute. */
  evaluation: HomeEvaluation | null;
  /** The iCoach's latest real-time change this week (ADR-P040 Addendum v10-A R5). */
  latestChange: CoachChange | null;
  /** ADR-P040 Addendum v11-B: today's day-to-day carry-over, or null. */
  carryOver: CarryOverView | null;
}

/** "Today" from the device clock, resolved once per render. */
function todayParts(now: Date) {
  const today = deviceLocalDate(now.toISOString());
  return { today, weekStart: isoWeekStart(today), weekdayIndex: (now.getDay() + 6) % 7 };
}

export function useHomeData(at?: Date): HomeData {
  // ADR-P034 Amendment A: in read-only Inicio is the frozen instant's.
  const viewNow = useViewNow();
  const now = at ?? viewNow;
  const assessment = useDashboardStore((s) => s.data?.assessment ?? null);
  const profile = useProfileStore((s) => s.profile);
  const goal = useGoalStore((s) => s.goal);
  const bodyWeights = useProgressStore((s) => s.bodyWeights);
  const workoutLogs = useWorkoutStore((s) => s.workoutLogs);
  const totals = useFoodLogStore((s) => s.totals);
  const foodLogReady = useFoodLogStore((s) => s.status === 'ready');
  const evaluationDate = useWellnessSafetyProfileStore((s) => s.profile?.evaluationDate ?? null);
  const { mode } = useEntitlementAccess();
  const planRevisions = useWeeklyPlanStore((s) => s.revisions);
  // Re-render when the local day changes (BUG-045); `now` is read afresh.
  useLocalDay((s) => s.today);
  const { today, weekStart, weekdayIndex } = todayParts(now);

  // Generation follows the same access rule as the plan screen.
  const mayGenerate = mode === 'unregulated' || mode === 'active';
  const routine = useMemo(() => {
    const selection =
      mayGenerate && profile
        ? selectWorkoutRoutine(assessment, {
            equipment: profile.equipment,
            sessionDurationMins: profile.sessionDurationMins,
            excludedMovements: assessment?.assessment.training.excludedMovements ?? [],
            weekStart,
          })
        : null;
    // ADR-P042: the saved week is what the person is measured against; the
    // live routine is only a fallback until the week's plan exists. Without
    // access the saved week still shows, as it was (ADR-P034 Amendment A).
    return planRevisions.length > 0
      ? planAsRoutine(planRevisions)
      : selection?.status === 'ready'
        ? selection.routine
        : null;
  }, [assessment, mayGenerate, planRevisions, profile, weekStart]);
  // ADR-P040 Addendum v10-A: progress with extras, the activity bonus and the
  // latest change, recomputed from the stores after every local write.
  const realtime = useRealtimeWeek(routine, now);
  const carryOver = useCarryOver();

  return useMemo(() => {
    const summary = buildHomeSummary({
      today,
      weekStart,
      weekdayIndex,
      routine,
      sessionMinutes: profile ? sessionMinutes(profile.sessionDurationMins) : null,
      logs: workoutLogs.map((log) => ({
        localDate: deviceLocalDate(log.startedAt),
        finished: log.finishedAt !== null,
        planned: log.planLink !== null,
      })),
      weightsNewestFirst: bodyWeights.map((weight) => weight.weightKg),
      targetWeightKg: goal?.targetWeightKg ?? null,
      caloriesConsumed: foodLogReady ? totals.calories : null,
      calorieTarget: assessment?.assessment.nutrition.calories ?? null,
      planStart: planStartDate(planRevisions),
      weekProgress: routine
        ? { done: realtime.progress.done, extra: realtime.progress.extra }
        : null,
      activityCalories: realtime.calorieBonus,
      carryOverCalories: carryOver?.carryOver.adjustment ?? 0,
      // TASK-v11B-4: a session moved to today trains today, as Entrenamientos shows.
      moves: realtime.moves,
    });

    const notifications = buildNotifications({
      today,
      weekStart,
      todayPlan:
        summary.today.kind === 'training'
          ? 'training'
          : summary.today.kind === 'rest'
            ? 'rest'
            : null,
      lastWeightDate: bodyWeights[0]?.date ?? null,
      evaluationDate,
      // ADR-P034 Amendment A item 6: read-only shows the one "Activa Pro" item.
      readOnly: mode === 'read-only',
    });

    const result = assessment?.assessment ?? null;
    const evaluation: HomeEvaluation | null = result
      ? {
          bmi: result.bodyComposition.bmi,
          bmiCategory: result.bodyComposition.bmiCategory,
          macros: [
            {
              kind: 'protein',
              target: result.nutrition.proteinG,
              consumed: foodLogReady ? totals.proteinG : null,
            },
            {
              kind: 'carbs',
              target: result.nutrition.carbsG,
              consumed: foodLogReady ? totals.carbsG : null,
            },
            {
              kind: 'fat',
              target: result.nutrition.fatG,
              consumed: foodLogReady ? totals.fatG : null,
            },
          ],
        }
      : null;

    return {
      summary,
      notifications,
      routine,
      weekdayIndex,
      currentWeightKg: bodyWeights[0]?.weightKg ?? null,
      goalType: goal?.goalType ?? null,
      goalTargetDate: goal?.targetDate ?? null,
      evaluationDate,
      evaluation,
      latestChange: realtime.latestChange,
      carryOver,
    };
  }, [
    assessment,
    bodyWeights,
    carryOver,
    evaluationDate,
    foodLogReady,
    goal,
    mode,
    planRevisions,
    profile,
    realtime,
    routine,
    today,
    totals,
    weekStart,
    weekdayIndex,
    workoutLogs,
  ]);
}
