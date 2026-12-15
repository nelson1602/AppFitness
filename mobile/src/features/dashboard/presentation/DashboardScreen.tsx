import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect } from 'react';

import { WatchCard } from '@/features/health-connect/presentation/WatchCard';
import { useProgressStore } from '@/features/progress/application/progress.store';
import { askReminderPermissionOnce } from '@/features/reminders/reminders-runtime';
import { useWellnessSafetyProfileStore } from '@/features/wellness/application/wellness-safety-profile.store';
import { WaterCard } from '@/features/water/presentation/WaterCard';
import { TabScreen } from '@/features/shell/presentation/tab-screen';
// Direct import: the barrel would also load the subscription store composition.
import { SubscriptionAccessNotice } from '@/features/subscriptions/presentation/SubscriptionAccessNotice';
import { TrialBanner, TrialPrompt } from '@/features/subscriptions/presentation/TrialNotices';
import {
  rebalanceCoachChange,
  useTodayRebalance,
} from '@/features/nutrition/presentation/use-today-rebalance';
import { type CoachChange, latestCoachChange } from '@/features/weekly-plan/domain/realtime-recalc';
import { PlanChangePrompt } from '@/features/weekly-plan/presentation/PlanChangePrompt';
import { useWeeklyReportStore } from '@/features/weekly-report/application/weekly-report.store';
import { WeeklyReportCard } from '@/features/weekly-report/presentation/WeeklyReportCard';
import { useLocalization } from '@/shared/localization';
import { Banner } from '@/shared/presentation';

import { useDashboardStore } from '../application/dashboard.store';
import { loadHomeData, useHomeData } from '../application/use-home-data';
import {
  CoachCard,
  ComingSoonCard,
  DueCheckInsCard,
  EvaluationCard,
  GoalCard,
  QuickActions,
  TodayTiles,
} from './components/home-cards';

/**
 * Inicio (ADR-P039, docs/design): exactly the prototype's six blocks, in its
 * order — the weekly goal, today's iCoach recommendation, today's training and
 * calories, today's evaluation, the quick actions and "Próximamente". Each
 * shows its empty state when its data does not exist yet.
 *
 * Everything the old dashboard also carried (setup checklist, sync, the email
 * reminder, the full recommendation list, subscription) lives in Perfil →
 * "Cuenta y ajustes" now; nothing was removed. ADR-P052 adds one timely card
 * above them: the weekly Coach report, Sunday to Tuesday.
 */
export function DashboardScreen() {
  const { t } = useLocalization();
  const status = useDashboardStore((s) => s.status);
  const refresh = useDashboardStore((s) => s.refresh);
  const {
    summary,
    goalType,
    evaluationDate,
    evaluation,
    latestChange: weekChange,
    carryOver,
    notifications,
  } = useHomeData();
  // ADR-P050 Amendment 1: a finished sync may bring a weigh-in or an
  // evaluation from the server; the due card and the bell follow at once.
  const lastSyncedAt = useDashboardStore((s) => s.data?.sync.lastSyncedAt ?? null);
  useEffect(() => {
    if (lastSyncedAt === null) return;
    void useProgressStore.getState().load();
    void useWellnessSafetyProfileStore.getState().load();
  }, [lastSyncedAt]);
  // ADR-P040 v10-B: a rebalance after a food outside the plan is the newest change.
  const rebalanced = useTodayRebalance();
  const latestChange = latestCoachChange(
    [weekChange, rebalanceCoachChange(rebalanced)].filter(
      (change): change is CoachChange => change != null,
    ),
  );

  // BUG-019: `back` reveals this screen's existing instance instead of
  // remounting it, so a mount-only effect never re-reads. Focus fires on that
  // reveal (and on the first mount), so one effect covers both.
  useFocusEffect(
    useCallback(() => {
      void refresh();
      loadHomeData();
      // ADR-P052 slice 2: the weekly report card.
      void useWeeklyReportStore.getState().load();
      // ADR-P050 Amendment 1: the default-on check-ins and water ask once.
      void askReminderPermissionOnce();
    }, [refresh]),
  );

  // Local database is dormant on Web (ADR-P019): a distinct, non-error
  // informational state — no retry and no fabricated data (ADR-P039 D2).
  if (status === 'web-unavailable') {
    return (
      <TabScreen>
        <Banner title={t('dashboard.webUnavailableTitle')} tone="info">
          {t('dashboard.webUnavailableBody')}
        </Banner>
      </TabScreen>
    );
  }

  return (
    <TabScreen>
      <PlanChangePrompt />
      {/* ADR-P034 Amendment A: everything saved shows, with "Activar Pro". */}
      <SubscriptionAccessNotice readOnlyOnly />
      {/* From day 20 of the app trial: days left, and a dismissible prompt. */}
      <TrialBanner />
      <TrialPrompt />
      {/* ADR-P052 slice 2: only Sunday to Tuesday, until the report is opened. */}
      <WeeklyReportCard />
      {/* ADR-P050 Amendment 1: weigh-in (15 d) and evaluation (60 d) when due. */}
      <DueCheckInsCard notifications={notifications} />
      <GoalCard goalType={goalType} summary={summary} />
      <CoachCard
        carryOver={carryOver}
        evaluationDate={evaluationDate}
        latestChange={latestChange}
        summary={summary}
      />
      <TodayTiles summary={summary} />
      <EvaluationCard evaluation={evaluation} />
      <QuickActions />
      {/* ADR-P048 amendment 3: water in glasses, always shown, with or
          without a watch (Health Connect's hydration is added in). */}
      <WaterCard />
      {/* ADR-P048: the watch card; "Próximamente" when the flag is off or the
          phone has no usable Health Connect. */}
      <WatchCard fallback={<ComingSoonCard />} />
    </TabScreen>
  );
}
