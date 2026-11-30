import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';

import { getSession } from '@/features/authentication';
import { useLocalDay } from '@/shared/application/local-day';
import { logError } from '@/shared/infrastructure/logging';
import { interpolate, useLocalization } from '@/shared/localization';
import { AppButton, AppText, Banner, useReducedMotion, withAlpha } from '@/shared/presentation';
import { useTheme } from '@/shared/theme';

import { TRIAL_PROMPT_DAYS_LEFT } from '../application/access-sources';
import {
  readTrialPromptDismissedOn,
  writeTrialPromptDismissedOn,
} from '../infrastructure/trial-prompt.repository';
import { useAppTrial } from '../subscription-store';

/** Days left when the trial notices show; `null` when they do not. */
function useTrialNoticeDays(): number | null {
  const { daysLeft, subscribed } = useAppTrial();
  if (subscribed || daysLeft === null || daysLeft > TRIAL_PROMPT_DAYS_LEFT) return null;
  return daysLeft;
}

/**
 * Inicio's banner from day 20 of the app trial (ADR-P034 Amendment A item 2):
 * the days left and "Activar Pro". Full access continues until the end.
 */
export function TrialBanner() {
  const { t } = useLocalization();
  const theme = useTheme();
  const days = useTrialNoticeDays();
  if (days === null) return null;
  return (
    <View style={{ gap: theme.spacing.md }} testID="trial-banner">
      <Banner
        title={
          days === 1
            ? t('subscription.trial.daysLeftOne')
            : interpolate(t('subscription.trial.daysLeftMany'), { n: String(days) })
        }
        tone="info"
      >
        {t('subscription.trial.bannerBody')}
      </Banner>
      <AppButton
        onPress={() => router.push('/subscription')}
        testID="trial-banner-open"
        variant="secondary"
      >
        {t('subscription.open')}
      </AppButton>
    </View>
  );
}

/**
 * The dismissible paywall prompt from day 20 of the app trial (ADR-P034
 * Amendment A item 2). "Ahora no" hides it until the next local day.
 */
export function TrialPrompt() {
  const { t } = useLocalization();
  const { colors, radius, spacing } = useTheme();
  const reduceMotion = useReducedMotion();
  const days = useTrialNoticeDays();
  const today = useLocalDay((s) => s.today);
  const userId = getSession()?.user.id ?? null;
  const [dismissedOn, setDismissedOn] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    if (userId === null || days === null) return;
    let active = true;
    readTrialPromptDismissedOn(userId)
      .then((day) => {
        if (active) setDismissedOn(day);
      })
      .catch((error: unknown) => {
        logError('subscriptions.trialPrompt', error);
        if (active) setDismissedOn(null);
      });
    return () => {
      active = false;
    };
  }, [userId, days]);

  if (userId === null || days === null || dismissedOn === undefined || dismissedOn === today) {
    return null;
  }

  const dismiss = () => {
    setDismissedOn(today);
    void writeTrialPromptDismissedOn(userId, today).catch((error: unknown) =>
      logError('subscriptions.trialPrompt', error),
    );
  };

  return (
    <Modal
      animationType={reduceMotion ? 'none' : 'slide'}
      onRequestClose={dismiss}
      statusBarTranslucent
      transparent
      visible
    >
      <View style={[styles.scrim, { backgroundColor: withAlpha(colors.stage, 0.6) }]}>
        <View
          accessibilityViewIsModal
          style={{
            backgroundColor: colors.stageDeep,
            borderColor: colors.glassBorder,
            borderTopLeftRadius: radius.sheet,
            borderTopRightRadius: radius.sheet,
            borderWidth: 1,
            gap: spacing.lg,
            padding: spacing.xl,
            paddingBottom: spacing.x3l,
          }}
          testID="trial-prompt"
        >
          <View style={{ gap: spacing.xs }}>
            <AppText accessibilityRole="header" tone="onStage" variant="title">
              {t('subscription.trial.promptTitle')}
            </AppText>
            <AppText tone="onStageVariant">
              {days === 1
                ? t('subscription.trial.promptBodyOne')
                : interpolate(t('subscription.trial.promptBodyMany'), { n: String(days) })}
            </AppText>
          </View>
          <AppButton
            onPress={() => {
              dismiss();
              router.push('/subscription');
            }}
            testID="trial-prompt-open"
          >
            {t('subscription.trial.promptCta')}
          </AppButton>
          <AppButton onPress={dismiss} testID="trial-prompt-later" variant="stage-link">
            {t('subscription.trial.promptLater')}
          </AppButton>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    justifyContent: 'flex-end',
  },
});
