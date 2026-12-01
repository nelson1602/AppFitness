import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useLocalization } from '@/shared/localization';
import { AppButton } from '@/shared/presentation';
import { useTheme } from '@/shared/theme';

import { useCoachAccess } from '../application/coach-access';

/**
 * The entry on Inicio's Coach card (ADR-P053): always visible; in read-only
 * disabled, with one "Activar Pro" (ADR-P034 Amendment A). Kept apart from the
 * screen so Inicio loads no question logic.
 */
export function AskCoachEntry() {
  const { spacing } = useTheme();
  const { t } = useLocalization();
  const access = useCoachAccess();
  return (
    <View style={[styles.row, { gap: spacing.sm }]} testID="home-ask-coach">
      <AppButton
        disabled={access !== 'allowed'}
        onPress={() => router.push('/ask-coach')}
        testID="home-ask-coach-open"
        variant="stage-secondary"
      >
        {t('coachAsk.entry')}
      </AppButton>
      {access === 'locked' ? (
        <AppButton
          onPress={() => router.push('/subscription')}
          testID="home-ask-coach-pro"
          variant="stage-link"
        >
          {t('coachAsk.activatePro')}
        </AppButton>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap' },
});
