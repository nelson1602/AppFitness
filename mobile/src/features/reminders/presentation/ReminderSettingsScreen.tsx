import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import type { MealSlot } from '@/features/nutrition/domain/meal-plan';
import { MEAL_SLOTS } from '@/features/nutrition/domain/meal-plan';
import { useEntitlementAccess } from '@/shared/application/use-entitlement-access';
import { type TranslationKey, useLocalization } from '@/shared/localization';
import {
  AppButton,
  AppText,
  AppTextInput,
  Banner,
  GlassCard,
  withAlpha,
} from '@/shared/presentation';
import { lightColors, useTheme } from '@/shared/theme';

import { isClockTime, type ClockTime } from '../domain/reminder-plan';
import { useReminderSettingsStore } from '../reminders-runtime';

/** The prototype's switch: a 56 × 32 track with a 24 dp thumb (as Seguridad). */
const TRACK_WIDTH = 56;
const TRACK_HEIGHT = 32;
const THUMB = 24;
const DISABLED_OPACITY = 0.4;

/** Quiet hours offered when first turned on. */
const DEFAULT_QUIET = { start: '22:00', end: '07:00' };

const MEAL_LABEL: Record<MealSlot, TranslationKey> = {
  BREAKFAST: 'nutrition.plan.breakfast',
  LUNCH: 'nutrition.plan.lunch',
  SNACK: 'nutrition.plan.snack',
  DINNER: 'nutrition.plan.dinner',
};

function SwitchRow({
  label,
  hint,
  on,
  disabled,
  onToggle,
  testID,
}: {
  label: string;
  hint: string;
  on: boolean;
  disabled: boolean;
  onToggle: () => void;
  testID: string;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityHint={hint}
      accessibilityLabel={label}
      accessibilityRole="switch"
      accessibilityState={{ checked: on, disabled }}
      disabled={disabled}
      onPress={onToggle}
      style={[styles.row, { gap: theme.spacing.md, minHeight: theme.spacing.x5l }]}
      testID={testID}
    >
      <View style={styles.text}>
        <AppText tone="onStage" variant="label">
          {label}
        </AppText>
        <AppText tone="onStageVariant" variant="caption">
          {hint}
        </AppText>
      </View>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[
          styles.track,
          {
            alignItems: on ? 'flex-end' : 'flex-start',
            backgroundColor: on ? theme.colors.accentCyan : withAlpha(theme.colors.onStage, 0.2),
            borderRadius: theme.radius.full,
            opacity: disabled ? DISABLED_OPACITY : 1,
          },
        ]}
      >
        <View
          style={{
            backgroundColor: lightColors.surface,
            borderRadius: theme.radius.full,
            height: THUMB,
            width: THUMB,
          }}
        />
      </View>
    </Pressable>
  );
}

/**
 * An `HH:MM` field that saves a valid time when editing ends. The draft starts
 * from the saved value; the caller keys the field by that value, so a saved
 * change (or another account's settings) starts it afresh.
 */
function TimeField({
  label,
  value,
  disabled,
  onCommit,
  testID,
}: {
  label: string;
  value: ClockTime;
  disabled: boolean;
  onCommit: (time: ClockTime) => void;
  testID: string;
}) {
  const theme = useTheme();
  const { t } = useLocalization();
  const [draft, setDraft] = useState(value);
  const [invalid, setInvalid] = useState(false);

  const commit = () => {
    const next = draft.trim();
    if (!isClockTime(next)) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    if (next !== value) onCommit(next);
  };

  return (
    <View style={{ gap: theme.spacing.xs }}>
      <AppText tone="onStage" variant="label">
        {label}
      </AppText>
      <AppTextInput
        accessibilityLabel={label}
        appearance="stage"
        disabled={disabled}
        keyboardType="numeric"
        onBlur={commit}
        onChangeText={setDraft}
        onWebSubmit={commit}
        testID={testID}
        value={draft}
      />
      {invalid ? (
        <AppText testID={`${testID}-error`} tone="error" variant="caption">
          {t('reminders.settings.timeInvalid')}
        </AppText>
      ) : null}
    </View>
  );
}

/**
 * Perfil → Recordatorios (ADR-P050 items 4 to 7). Local reminders on this
 * phone for meals and training, their times and quiet hours. The permission
 * is asked when a switch is turned on; denied, the system settings are offered.
 * In read-only nothing is scheduled, so the controls are off and say why.
 */
export function ReminderSettingsScreen() {
  const theme = useTheme();
  const { t } = useLocalization();
  const { status, settings, permission, load, setEnabled, update } = useReminderSettingsStore();
  const readOnly = useEntitlementAccess().mode === 'read-only';

  useEffect(() => {
    void load();
  }, [load]);

  if (status !== 'ready') {
    return (
      <AppText accessibilityLabel={t('reminders.settings.loading')} tone="onStageVariant">
        {t('reminders.settings.loading')}
      </AppText>
    );
  }

  const denied = permission === 'denied';
  const quietOn = settings.quietHours !== null;

  return (
    <View style={{ gap: theme.spacing.lg }}>
      <AppText tone="onStageVariant">{t('reminders.settings.subtitle')}</AppText>

      {readOnly ? (
        <Banner title={t('reminders.settings.readOnlyTitle')} tone="info">
          {t('reminders.settings.readOnlyBody')}
        </Banner>
      ) : null}

      {denied ? (
        <Banner title={t('reminders.settings.deniedTitle')} tone="warning">
          {t('reminders.settings.deniedBody')}
        </Banner>
      ) : null}
      {denied ? (
        <AppButton
          onPress={() => void Linking.openSettings()}
          testID="reminders-open-settings"
          variant="secondary"
        >
          {t('reminders.settings.openSettings')}
        </AppButton>
      ) : null}

      <GlassCard style={{ gap: theme.spacing.md, padding: theme.spacing.lg }}>
        <SwitchRow
          disabled={readOnly}
          hint={t('reminders.settings.mealsHint')}
          label={t('reminders.settings.meals')}
          on={settings.mealsEnabled && !readOnly}
          onToggle={() => void setEnabled('meals', !settings.mealsEnabled)}
          testID="reminders-meals-switch"
        />
        {settings.mealsEnabled
          ? MEAL_SLOTS.map((slot) => (
              <TimeField
                disabled={readOnly}
                key={`${slot}-${settings.mealTimes[slot]}`}
                label={t(MEAL_LABEL[slot])}
                onCommit={(time) =>
                  void update({ mealTimes: { ...settings.mealTimes, [slot]: time } })
                }
                testID={`reminders-time-${slot}`}
                value={settings.mealTimes[slot]}
              />
            ))
          : null}
      </GlassCard>

      <GlassCard style={{ gap: theme.spacing.md, padding: theme.spacing.lg }}>
        <SwitchRow
          disabled={readOnly}
          hint={t('reminders.settings.trainingHint')}
          label={t('reminders.settings.training')}
          on={settings.trainingEnabled && !readOnly}
          onToggle={() => void setEnabled('training', !settings.trainingEnabled)}
          testID="reminders-training-switch"
        />
        {settings.trainingEnabled ? (
          <TimeField
            disabled={readOnly}
            key={settings.trainingTime}
            label={t('reminders.settings.trainingTime')}
            onCommit={(time) => void update({ trainingTime: time })}
            testID="reminders-time-training"
            value={settings.trainingTime}
          />
        ) : null}
      </GlassCard>

      {/* ADR-P050 Amendment 1: check-ins (15 / 60 days) and the 15:00 water check. */}
      <GlassCard style={{ gap: theme.spacing.md, padding: theme.spacing.lg }}>
        <SwitchRow
          disabled={readOnly}
          hint={t('reminders.settings.checkInsHint')}
          label={t('reminders.settings.checkIns')}
          on={settings.checkInsEnabled && !readOnly}
          onToggle={() => void setEnabled('checkIns', !settings.checkInsEnabled)}
          testID="reminders-checkins-switch"
        />
        <SwitchRow
          disabled={readOnly}
          hint={t('reminders.settings.waterHint')}
          label={t('reminders.settings.water')}
          on={settings.waterEnabled && !readOnly}
          onToggle={() => void setEnabled('water', !settings.waterEnabled)}
          testID="reminders-water-switch"
        />
      </GlassCard>

      <GlassCard style={{ gap: theme.spacing.md, padding: theme.spacing.lg }}>
        <SwitchRow
          disabled={readOnly}
          hint={t('reminders.settings.quietHint')}
          label={t('reminders.settings.quiet')}
          on={quietOn}
          onToggle={() => void update({ quietHours: quietOn ? null : DEFAULT_QUIET })}
          testID="reminders-quiet-switch"
        />
        {settings.quietHours ? (
          <>
            <TimeField
              disabled={readOnly}
              key={`start-${settings.quietHours.start}`}
              label={t('reminders.settings.quietFrom')}
              onCommit={(start) =>
                void update({ quietHours: { ...(settings.quietHours ?? DEFAULT_QUIET), start } })
              }
              testID="reminders-quiet-start"
              value={settings.quietHours.start}
            />
            <TimeField
              disabled={readOnly}
              key={`end-${settings.quietHours.end}`}
              label={t('reminders.settings.quietTo')}
              onCommit={(end) =>
                void update({ quietHours: { ...(settings.quietHours ?? DEFAULT_QUIET), end } })
              }
              testID="reminders-quiet-end"
              value={settings.quietHours.end}
            />
          </>
        ) : null}
      </GlassCard>

      <AppText tone="onStageVariant" variant="caption">
        {t('reminders.settings.privacyNote')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', flexDirection: 'row' },
  text: { flex: 1, gap: 2 },
  track: {
    height: TRACK_HEIGHT,
    justifyContent: 'center',
    paddingHorizontal: (TRACK_HEIGHT - THUMB) / 2,
    width: TRACK_WIDTH,
  },
});
