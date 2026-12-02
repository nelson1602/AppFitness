import { Redirect, Stack, useLocalSearchParams } from 'expo-router';

import { useSession } from '@/features/authentication';
import {
  AskCoachScreen,
  parseAskCoachParams,
} from '@/features/coach-ask/presentation/AskCoachScreen';
import { DashboardSkeleton } from '@/features/dashboard/presentation/components/dashboard-skeleton';
import { useLocalization } from '@/shared/localization';
import { StageScreen } from '@/shared/presentation';

/**
 * "Pregúntale al Coach" (ADR-P053), opened from Inicio's Coach card, or from a
 * meal's "Cambiar plato" as `/ask-coach?q=swap&slot=LUNCH`. Session-guarded;
 * in read-only the screen itself shows the questions disabled with one
 * "Activar Pro".
 */
export default function AskCoachRoute() {
  const { status } = useSession();
  const { t } = useLocalization();
  const params = useLocalSearchParams<{ q?: string; slot?: string }>();

  if (status === 'unknown') {
    return (
      <StageScreen>
        <DashboardSkeleton />
      </StageScreen>
    );
  }
  if (status !== 'authenticated') return <Redirect href="/sign-in" />;
  const { question, slot } = parseAskCoachParams(params.q, params.slot);

  return (
    <>
      <Stack.Screen options={{ title: t('coachAsk.routeTitle') }} />
      <StageScreen>
        <AskCoachScreen initialQuestion={question} initialSlot={slot} />
      </StageScreen>
    </>
  );
}
