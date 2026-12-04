import { Redirect, Stack, useLocalSearchParams } from 'expo-router';

import { useSession } from '@/features/authentication';
import { DashboardSkeleton } from '@/features/dashboard/presentation/components/dashboard-skeleton';
import { MEAL_SLOTS, type MealSlot } from '@/features/nutrition/domain/meal-plan';
import { MealLogScreen } from '@/features/nutrition/presentation/meal-log/MealLogScreen';
// Direct import: the barrel would also load the subscription store composition.
import { SubscriptionWriteBoundary } from '@/features/subscriptions/presentation/SubscriptionWriteBoundary';
import { useLocalization } from '@/shared/localization';
import { StageScreen } from '@/shared/presentation';

/**
 * `/meal-log?slot=BREAKFAST` (ADR-P053 Amendment 1): "Registrar lo que comí"
 * for one of today's meals, opened from the meal card's "Cambiar plato" or
 * "Ver / editar". Session-guarded; without a valid meal it goes back to the
 * Nutrición tab. In read-only the saved foods stay visible, locked.
 */
export default function MealLogRoute() {
  const { status } = useSession();
  const { t } = useLocalization();
  const { slot } = useLocalSearchParams<{ slot?: string }>();

  if (status === 'unknown') {
    return (
      <StageScreen>
        <DashboardSkeleton />
      </StageScreen>
    );
  }
  if (status !== 'authenticated') return <Redirect href="/sign-in" />;
  if (!MEAL_SLOTS.includes(slot as MealSlot)) return <Redirect href="/nutrition" />;

  return (
    <>
      <Stack.Screen options={{ title: t('nutrition.mealLog.title') }} />
      <StageScreen>
        <SubscriptionWriteBoundary>
          <MealLogScreen slot={slot as MealSlot} />
        </SubscriptionWriteBoundary>
      </StageScreen>
    </>
  );
}
