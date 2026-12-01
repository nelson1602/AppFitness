import { Redirect, Stack } from 'expo-router';

import { useSession } from '@/features/authentication';
import { AskCoachScreen } from '@/features/coach-ask/presentation/AskCoachScreen';
import { DashboardSkeleton } from '@/features/dashboard/presentation/components/dashboard-skeleton';
import { useLocalization } from '@/shared/localization';
import { StageScreen } from '@/shared/presentation';

/**
 * "Pregúntale al Coach" (ADR-P053), opened from Inicio's Coach card.
 * Session-guarded; in read-only the screen itself shows the questions
 * disabled with one "Activar Pro".
 */
export default function AskCoachRoute() {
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
      <Stack.Screen options={{ title: t('coachAsk.routeTitle') }} />
      <StageScreen>
        <AskCoachScreen />
      </StageScreen>
    </>
  );
}
