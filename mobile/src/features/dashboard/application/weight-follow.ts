import { getSession } from '@/features/authentication';
import { useProgressStore } from '@/features/progress/application/progress.store';

import { useDashboardStore } from './dashboard.store';

/**
 * BUG-062: "Tu evaluación de hoy" follows the latest weigh-in, wherever it
 * came from, without waiting for Inicio to regain focus.
 *
 * - A weigh-in that lands in the Progress store (saved on this device, or
 *   pulled by a sync) re-runs the iCoach assessment when the assessment used
 *   another weight, so the BMI, its category and the targets move with it.
 * - A successful sync re-reads the weigh-ins, because the server's rows are
 *   the truth and a pull may have replaced the latest one.
 *
 * Each trigger fires once per change, so the two can never loop.
 */
export function registerWeightFollow(): () => void {
  const stopWeights = useProgressStore.subscribe((state, previous) => {
    const latest = state.bodyWeights[0];
    const before = previous.bodyWeights[0];
    if (!latest || (latest.date === before?.date && latest.weightKg === before.weightKg)) return;
    if (!getSession()) return;
    const assessed = useDashboardStore.getState().data?.assessment?.engineInput.subject.weightKg;
    if (assessed === undefined || assessed === latest.weightKg) return;
    void useDashboardStore.getState().refresh();
  });
  const stopSync = useDashboardStore.subscribe((state, previous) => {
    const syncedAt = state.data?.sync.lastSyncedAt ?? null;
    if (!syncedAt || syncedAt === (previous.data?.sync.lastSyncedAt ?? null)) return;
    if (!getSession() || useProgressStore.getState().status !== 'ready') return;
    void useProgressStore.getState().load();
  });
  return () => {
    stopWeights();
    stopSync();
  };
}
