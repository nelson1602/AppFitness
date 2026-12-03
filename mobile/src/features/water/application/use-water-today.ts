import { useEffect } from 'react';

import { useSession } from '@/features/authentication';
import { useDashboardStore } from '@/features/dashboard/application/dashboard.store';
import { useHealthConnectStore } from '@/features/health-connect/application/health-connect.store';
import { useWeeklyPlanStore } from '@/features/weekly-plan/application/weekly-plan.store';
import { effectivePlanDay } from '@/features/weekly-plan/domain/adherence';
import { useEntitlementAccess } from '@/shared/application/use-entitlement-access';
import { useViewDay } from '@/shared/application/view-clock';

import {
  mlToUnit,
  quickAddAmount,
  waterGoal,
  waterProgress,
  type WaterGoal,
  type WaterUnit,
} from '../domain/water';
import type { WaterLog } from '../infrastructure/water-log.repository';
import { useWaterStore } from './water.store';

export interface WaterToday {
  date: string;
  unit: WaterUnit;
  /** Today's drinks the person logged, oldest first. */
  logs: WaterLog[];
  /** Logged by the person today, in ml. */
  loggedMl: number;
  /** Health Connect's hydration today (0 when not shared), in ml. Never stored. */
  healthMl: number;
  totalMl: number;
  /** The total and the goal in the person's unit. */
  total: number;
  goal: WaterGoal;
  goalAmount: number;
  /** What the quick button adds, in the unit (1, 250 or 8). */
  quickAmount: number;
  progress: number;
  isTrainingDay: boolean;
  /** False in read-only (ADR-P034 Amendment A): the total shows, nothing is logged. */
  canLog: boolean;
  quickAdd: () => void;
  removeLatest: () => void;
}

/**
 * Today's water for Inicio (ADR-P048 amendment 3): what the person logged plus
 * Health Connect's hydration when it is shared (added live, never stored, so
 * nothing counts twice), toward the goal in effect (the person's own, else
 * the suggestion for their sex and whether today's plan has a workout), in the
 * person's unit. In read-only the day is the frozen instant's.
 */
export function useWaterToday(): WaterToday {
  const date = useViewDay();
  const userId = useSession().session?.user.id ?? null;
  const access = useEntitlementAccess().mode;
  const store = useWaterStore();
  const sex = useDashboardStore((s) => s.data?.assessment?.engineInput.subject.sex ?? null);
  const revisions = useWeeklyPlanStore((s) => s.revisions);
  const health = useHealthConnectStore();

  // Every finished sync (automatic or "Sincronizar ahora") moves this stamp.
  const lastSyncedAt = useDashboardStore((s) => s.data?.sync.lastSyncedAt ?? null);

  useEffect(() => {
    if (userId !== null) void useWaterStore.getState().load(date);
  }, [date, userId]);

  // A pull may have brought drinks, a goal or a unit from another phone.
  useEffect(() => {
    if (lastSyncedAt !== null) void useWaterStore.getState().reload();
  }, [lastSyncedAt]);

  const mine = store.userId === userId && store.date === date;
  const logs = mine ? store.logs : [];
  const loggedMl = logs.reduce((sum, log) => sum + log.ml, 0);
  const healthMl =
    health.userId === userId && health.granted.includes('Hydration')
      ? Math.max(0, Math.round(health.totals?.hydrationMl ?? 0))
      : 0;
  const totalMl = loggedMl + healthMl;
  const isTrainingDay = effectivePlanDay(revisions, date)?.day.workout.kind === 'TRAINING';
  const goal = waterGoal(mine ? store.goalOverrideMl : null, sex, isTrainingDay);
  const unit = store.userId === userId ? store.unit : 'GLASS';

  return {
    date,
    unit,
    logs,
    loggedMl,
    healthMl,
    totalMl,
    total: mlToUnit(totalMl, unit),
    goal,
    goalAmount: mlToUnit(goal.ml, unit),
    quickAmount: quickAddAmount(unit),
    progress: waterProgress(totalMl, goal.ml),
    isTrainingDay,
    canLog: access !== 'read-only' && userId !== null,
    quickAdd: () => void useWaterStore.getState().quickAdd(date),
    removeLatest: () => void useWaterStore.getState().removeLatest(date),
  };
}
