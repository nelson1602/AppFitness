import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { formatNumber, formatQuantity, interpolate, useLocalization } from '@/shared/localization';
import { AppButton, AppText, GlassCard, Icon, Ring } from '@/shared/presentation';
import { useTheme } from '@/shared/theme';

import { useWaterToday } from '../application/use-water-today';
import { ADD_KEY, ADD_LABEL_KEY, COUNT_KEY } from './water-format';

const RING_SIZE = 72;

/**
 * Inicio's water card (ADR-P048 amendment 3), always shown, with or without a
 * watch: today's water toward the goal in effect, in the person's unit, with
 * the unit's quick button ("+1 vaso", "+250 ml" or "+8 oz"), "−1" for the last
 * drink, and today's entries (edit or delete any of them). Health Connect's
 * water is added in, never stored. In read-only the total and the entries
 * show and nothing can be logged (ADR-P034 Amendment A).
 */
export function WaterCard() {
  const water = useWaterToday();
  const { colors, spacing } = useTheme();
  const { language, t } = useLocalization();
  const ml = (value: number) => formatQuantity(Math.round(value), 'ml', language);
  const count = interpolate(t(COUNT_KEY[water.unit]), {
    total: formatNumber(water.total, language),
    goal: formatNumber(water.goalAmount, language),
  });

  return (
    <GlassCard style={{ gap: spacing.md, padding: spacing.lg }} testID="home-water">
      <View style={[styles.row, { gap: spacing.sm }]}>
        <Icon color={colors.linkOnStage} name="drop" size={18} />
        <AppText accessibilityRole="header" tone="onStage" variant="panelTitle">
          {t('water.title')}
        </AppText>
      </View>
      <View style={[styles.row, { gap: spacing.md }]}>
        <Ring
          accessibilityLabel={interpolate(t('water.progressLabel'), { count })}
          size={RING_SIZE}
          strokeWidth={7}
          testID="home-water-ring"
          tone="cyan"
          value={water.progress}
        >
          <Icon color={colors.onStage} name="drop" size={20} />
        </Ring>
        <View style={[styles.grow, { gap: spacing.xs }]}>
          <AppText tone="onStage" testID="home-water-count" variant="label">
            {count}
          </AppText>
          {water.unit === 'ML' ? null : (
            <AppText tone="onStageVariant" testID="home-water-ml" variant="caption">
              {interpolate(t('water.ml'), { ml: ml(water.totalMl) })}
            </AppText>
          )}
          {water.healthMl > 0 ? (
            <AppText tone="onStageVariant" testID="home-water-health" variant="caption">
              {interpolate(t('water.fromHealth'), { ml: ml(water.healthMl) })}
            </AppText>
          ) : null}
          {water.goal.suggested && water.isTrainingDay ? (
            <AppText tone="onStageVariant" testID="home-water-training" variant="caption">
              {t('water.trainingDay')}
            </AppText>
          ) : null}
        </View>
      </View>
      <View style={[styles.row, styles.wrap, { gap: spacing.sm }]}>
        {water.canLog ? (
          <>
            <AppButton
              accessibilityLabel={t(ADD_LABEL_KEY[water.unit])}
              onPress={water.quickAdd}
              testID="home-water-add"
            >
              {t(ADD_KEY[water.unit])}
            </AppButton>
            <AppButton
              accessibilityLabel={t('water.removeLabel')}
              disabled={water.logs.length === 0}
              onPress={water.removeLatest}
              testID="home-water-remove"
              variant="secondary"
            >
              {t('water.remove')}
            </AppButton>
          </>
        ) : null}
        <AppButton
          onPress={() => router.push('/water')}
          testID="home-water-entries"
          variant="secondary"
        >
          {t('water.entries')}
        </AppButton>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1, minWidth: 0 },
  row: { alignItems: 'center', flexDirection: 'row' },
  wrap: { flexWrap: 'wrap' },
});
