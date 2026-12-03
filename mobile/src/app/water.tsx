import { Redirect, Stack } from 'expo-router';

import { useSession } from '@/features/authentication';
import { DashboardSkeleton } from '@/features/dashboard/presentation/components/dashboard-skeleton';
import { WaterTodayScreen } from '@/features/water/presentation/WaterTodayScreen';
import { useLocalization } from '@/shared/localization';
import { StageScreen } from '@/shared/presentation';

/**
 * `/water` (ADR-P048 amendment 3): today's water entries, opened from the
 * Inicio card. Session-guarded; in read-only the entries stay visible, locked.
 */
export default function WaterRoute() {
  const { status } = useSession();
  const { t } = useLocalization();

  if (status === 'unknown') {
    return (
      <StageScreen>
        <DashboardSkeleton />
      </StageScreen>
    );
  }
  if (status !== 'authenticated') return <Redirect href="/sign-in" />;

  return (
    <>
      <Stack.Screen options={{ title: t('water.today.title') }} />
      <StageScreen>
        <WaterTodayScreen />
      </StageScreen>
    </>
  );
}
