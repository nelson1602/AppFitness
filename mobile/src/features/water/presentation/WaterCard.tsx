import { StyleSheet, View } from 'react-native';

import { formatNumber, formatQuantity, interpolate, useLocalization } from '@/shared/localization';
import { AppButton, AppText, GlassCard, Icon, Ring } from '@/shared/presentation';
import { useTheme } from '@/shared/theme';

import { useWaterToday } from '../application/use-water-today';

const RING_SIZE = 72;

/**
 * Inicio's water card (ADR-P048 amendment 3), always shown, with or without a
 * watch: today's glasses toward the goal in effect, the amount in ml, and
 * "+1 vaso" / "−1". Water Health Connect recorded is added in (never logged
 * twice: hand-logged glasses stay in the app). In read-only the total shows
 * and nothing can be logged (ADR-P034 Amendment A).
 */
export function WaterCard() {
  const water = useWaterToday();
  const { colors, spacing } = useTheme();
  const { language, t } = useLocalization();
  const glasses = (value: number) => formatNumber(value, language);
  const ml = (value: number) => formatQuantity(Math.round(value), 'ml', language);
  const count = interpolate(t('water.count'), {
    glasses: glasses(water.glasses),
    goal: glasses(water.goalGlasses),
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
          accessibilityLabel={interpolate(t('water.progressLabel'), {
            glasses: glasses(water.glasses),
            goal: glasses(water.goalGlasses),
          })}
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
          <AppText tone="onStageVariant" testID="home-water-ml" variant="caption">
            {interpolate(t('water.ml'), { ml: ml(water.totalMl) })}
          </AppText>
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
      {water.canLog ? (
        <View style={[styles.row, styles.wrap, { gap: spacing.sm }]}>
          <AppButton
            accessibilityLabel={t('water.addLabel')}
            onPress={water.addGlass}
            testID="home-water-add"
          >
            {t('water.add')}
          </AppButton>
          <AppButton
            accessibilityLabel={t('water.removeLabel')}
            disabled={water.loggedMl <= 0}
            onPress={water.removeGlass}
            testID="home-water-remove"
            variant="secondary"
          >
            {t('water.remove')}
          </AppButton>
        </View>
      ) : null}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1, minWidth: 0 },
  row: { alignItems: 'center', flexDirection: 'row' },
  wrap: { flexWrap: 'wrap' },
});
