import { Redirect, Stack } from 'expo-router';

import { useSession } from '@/features/authentication';
import { DashboardSkeleton } from '@/features/dashboard/presentation/components/dashboard-skeleton';
import { ReminderSettingsScreen } from '@/features/reminders/presentation/ReminderSettingsScreen';
import { useLocalization } from '@/shared/localization';
import { StageScreen } from '@/shared/presentation';

/**
 * Perfil → Recordatorios (ADR-P050). Session-guarded. Not a paid write: the
 * settings are a device preference, and read-only is explained on the screen
 * (nothing is scheduled without access).
 */
export default function RemindersRoute() {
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
      <Stack.Screen options={{ title: t('reminders.settings.title') }} />
      <StageScreen>
        <ReminderSettingsScreen />
      </StageScreen>
    </>
  );
}
