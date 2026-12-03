import { useEffect } from 'react';

import { useSession } from '@/features/authentication';
import { useDashboardStore } from '@/features/dashboard/application/dashboard.store';
import { useHealthConnectStore } from '@/features/health-connect/application/health-connect.store';
import { useWeeklyPlanStore } from '@/features/weekly-plan/application/weekly-plan.store';
import { effectivePlanDay } from '@/features/weekly-plan/domain/adherence';
import { useEntitlementAccess } from '@/shared/application/use-entitlement-access';
import { useViewDay } from '@/shared/application/view-clock';

import { mlToGlasses, waterGoal, waterProgress, type WaterGoal } from '../domain/water';
import { useWaterStore } from './water.store';

export interface WaterToday {
  date: string;
  /** Logged by hand today, in ml. */
  loggedMl: number;
  /** Health Connect's hydration today (0 when not shared), in ml. */
  healthMl: number;
  totalMl: number;
  glasses: number;
  goal: WaterGoal;
  goalGlasses: number;
  progress: number;
  isTrainingDay: boolean;
  /** False in read-only (ADR-P034 Amendment A): the total shows, nothing is logged. */
  canLog: boolean;
  addGlass: () => void;
  removeGlass: () => void;
}

/**
 * Today's water for Inicio (ADR-P048 amendment 3): what was logged by hand
 * plus Health Connect's hydration when it is shared, toward the goal in
 * effect (the person's own, else the suggestion for their sex and whether
 * today's plan has a workout). In read-only the day is the frozen instant's.
 */
export function useWaterToday(): WaterToday {
  const date = useViewDay();
  const userId = useSession().session?.user.id ?? null;
  const access = useEntitlementAccess().mode;
  const store = useWaterStore();
  const sex = useDashboardStore((s) => s.data?.assessment?.engineInput.subject.sex ?? null);
  const revisions = useWeeklyPlanStore((s) => s.revisions);
  const health = useHealthConnectStore();

  useEffect(() => {
    if (userId !== null) void useWaterStore.getState().load(date);
  }, [date, userId]);

  const mine = store.userId === userId && store.date === date;
  const loggedMl = mine ? store.loggedMl : 0;
  const healthMl =
    health.userId === userId && health.granted.includes('Hydration')
      ? Math.max(0, Math.round(health.totals?.hydrationMl ?? 0))
      : 0;
  const totalMl = loggedMl + healthMl;
  const isTrainingDay = effectivePlanDay(revisions, date)?.day.workout.kind === 'TRAINING';
  const goal = waterGoal(mine ? store.goalOverrideMl : null, sex, isTrainingDay);

  return {
    date,
    loggedMl,
    healthMl,
    totalMl,
    glasses: mlToGlasses(totalMl),
    goal,
    goalGlasses: mlToGlasses(goal.ml),
    progress: waterProgress(totalMl, goal.ml),
    isTrainingDay,
    canLog: access !== 'read-only' && userId !== null,
    addGlass: () => void useWaterStore.getState().addGlass(date),
    removeGlass: () => void useWaterStore.getState().removeGlass(date),
  };
}
