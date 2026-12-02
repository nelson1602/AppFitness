import { Redirect, Stack, useLocalSearchParams } from 'expo-router';

import { useSession } from '@/features/authentication';
import { DashboardSkeleton } from '@/features/dashboard/presentation/components/dashboard-skeleton';
import { WeeklyReportScreen } from '@/features/weekly-report/presentation/WeeklyReportScreen';
import { useLocalization } from '@/shared/localization';
import { StageScreen } from '@/shared/presentation';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * One week's Coach report (ADR-P052), opened from "Semanas anteriores", the
 * Inicio card or the Sunday reminder as `/weekly-report?week=YYYY-MM-DD`.
 * Session-guarded; read-only, so it is open in read-only access too.
 */
export default function WeeklyReportRoute() {
  const { status } = useSession();
  const { t } = useLocalization();
  const { week } = useLocalSearchParams<{ week?: string }>();

  if (status === 'unknown') {
    return (
      <StageScreen>
        <DashboardSkeleton />
      </StageScreen>
    );
  }
  if (status !== 'authenticated') return <Redirect href="/sign-in" />;
  if (typeof week !== 'string' || !ISO_DATE.test(week)) return <Redirect href="/progress" />;

  return (
    <>
      <Stack.Screen options={{ title: t('weeklyReport.routeTitle') }} />
      <StageScreen>
        <WeeklyReportScreen weekStart={week} />
      </StageScreen>
    </>
  );
}
