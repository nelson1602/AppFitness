import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  formatDate,
  formatKcal,
  formatNumber,
  interpolate,
  useLocalization,
} from '@/shared/localization';
import { AppButton, AppText, Chip, GlassCard, Icon } from '@/shared/presentation';
import { useTheme } from '@/shared/theme';

import { useHealthConnectStore } from '../application/health-connect.store';
import { showsWatch, useWatchStatus } from '../application/use-watch-status';

/**
 * Inicio's watch card (ADR-P048), in place of the "Próximamente" placeholder.
 * When the flag is off or the phone has no usable Health Connect, `fallback`
 * (the old placeholder) is shown, so the screen is exactly as before.
 *
 * The title keeps the watch identity; the subtitle says the data comes from
 * Health Connect (watch or phone), and the lines state what was logged, never
 * which device logged it. Water is not here (ADR-P048 amendment 3): the water
 * card shows it, with Health Connect's hydration added to what was logged by
 * hand, so the two never show different amounts.
 */
export function WatchCard({ fallback }: { fallback: ReactNode }) {
  const status = useWatchStatus();
  const { colors, spacing } = useTheme();
  const { language, t } = useLocalization();
  const totals = useHealthConnectStore((s) => s.totals);
  const granted = useHealthConnectStore((s) => s.granted);
  const frozen = useHealthConnectStore((s) => s.frozen);
  const syncedAt = useHealthConnectStore((s) => s.syncedAt);

  if (!showsWatch(status)) return <>{fallback}</>;

  // ADR-P034 Amendment A item 5: read-only shows the last snapshot, dated.
  const lastSync =
    frozen && syncedAt !== null ? (
      <AppText tone="onStageVariant" testID="home-watch-last-sync" variant="caption">
        {interpolate(t('watch.lastSync'), {
          date: formatDate(Date.parse(syncedAt), language, {
            day: 'numeric',
            month: 'long',
            hour: 'numeric',
            minute: '2-digit',
          }),
        })}
      </AppText>
    ) : null;

  const header = (
    <View style={{ gap: spacing.xs }}>
      <View style={[styles.row, styles.spread, styles.wrap, { gap: spacing.sm }]}>
        <View style={[styles.row, { gap: spacing.sm }]}>
          <Icon color={colors.linkOnStage} name="watch" size={18} />
          <AppText accessibilityRole="header" tone="onStage" variant="panelTitle">
            {t('watch.title')}
          </AppText>
        </View>
        <Chip label={t('watch.chip')} testID="home-watch-chip" />
      </View>
      <AppText tone="onStageVariant" testID="home-watch-subtitle" variant="caption">
        {t('watch.subtitle')}
      </AppText>
    </View>
  );

  if (status !== 'connected') {
    return (
      <GlassCard style={{ gap: spacing.md, padding: spacing.lg }} testID="home-watch">
        {header}
        <AppText tone="onStageVariant" variant="caption">
          {t(
            frozen
              ? 'watch.readOnlyBody'
              : status === 'needs-update'
                ? 'watch.needsUpdateBody'
                : 'watch.connectBody',
          )}
        </AppText>
        {status === 'not-connected' && !frozen ? (
          <AppButton
            onPress={() => router.push('/health-connect')}
            testID="home-watch-connect"
            variant="secondary"
          >
            {t('watch.connectAction')}
          </AppButton>
        ) : null}
      </GlassCard>
    );
  }

  const footer = granted.includes('ExerciseSession') ? (
    <AppText tone="onStageVariant" testID="home-watch-footer" variant="caption">
      {t('watch.activityNote')}
    </AppText>
  ) : null;

  // Connected, but Health Connect has no activity for today yet (or shares
  // none). Water alone shows on the water card.
  const hasData = totals !== null && ((totals.steps ?? 0) > 0 || (totals.activeKcal ?? 0) > 0);
  if (!hasData) {
    return (
      <GlassCard style={{ gap: spacing.md, padding: spacing.lg }} testID="home-watch">
        {header}
        <AppText tone="onStageVariant" testID="home-watch-empty" variant="caption">
          {t(frozen ? 'watch.readOnlyBody' : 'watch.empty')}
        </AppText>
        {lastSync}
        {footer}
      </GlassCard>
    );
  }

  const activity = [
    granted.includes('Steps')
      ? interpolate(t('watch.steps'), { steps: formatNumber(totals.steps ?? 0, language) })
      : null,
    granted.includes('ActiveCaloriesBurned')
      ? interpolate(t('watch.activeKcal'), { kcal: formatKcal(totals.activeKcal ?? 0, language) })
      : null,
  ].filter((part): part is string => part !== null);

  return (
    <GlassCard style={{ gap: spacing.md, padding: spacing.lg }} testID="home-watch">
      {header}
      <View style={{ gap: spacing.xs }} testID="home-watch-activity">
        <View style={[styles.row, { gap: spacing.sm }]}>
          <Icon color={colors.onStageVariant} name="flame" size={18} />
          <AppText tone="onStage" variant="label">
            {t('watch.activityTitle')}
          </AppText>
        </View>
        <AppText tone="onStageVariant" testID="home-watch-activity-line" variant="caption">
          {activity.length > 0 ? activity.join(' · ') : t('watch.notShared')}
        </AppText>
      </View>
      {lastSync}
      {footer}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', flexDirection: 'row' },
  spread: { justifyContent: 'space-between' },
  wrap: { flexWrap: 'wrap' },
});
