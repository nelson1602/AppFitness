import { Pressable, StyleSheet, View } from 'react-native';

import { weekLabel } from '@/features/weekly-plan/presentation/week-copy';
import { formatNumber, useLocalization } from '@/shared/localization';
import { interpolate } from '@/shared/localization/format';
import { AppButton, AppText, Chip, GlassCard, Icon, Ring, withAlpha } from '@/shared/presentation';
import { useTheme } from '@/shared/theme';

import type { WeeklyReport } from '../domain/weekly-report';
import { RING_TONE } from './report-copy';

/**
 * Progreso → "Semanas anteriores" (ADR-P042 D7, ADR-P052 decision 1): one row
 * per week with its adherence ring; a row opens that week's Coach report. On
 * Sunday this week's provisional report leads the list.
 */
export function PastWeeksPanel({
  reports,
  current = null,
  onOpen,
  onSeed,
}: {
  reports: readonly WeeklyReport[];
  current?: WeeklyReport | null;
  onOpen: (weekStart: string) => void;
  /** DEV ONLY: offered on an empty history in a development build on a local API. */
  onSeed?: () => void;
}) {
  const theme = useTheme();
  const { colors, radius, spacing } = theme;
  const { language, t } = useLocalization();
  const rows = current ? [current, ...reports] : reports;

  return (
    <GlassCard style={{ gap: spacing.md, padding: spacing.lg }} testID="past-weeks">
      {/* Synced prototype (v8.1 round 2): "Plan vs. lo cumplido" sits at the
          end of the title row. The title keeps its natural width and the
          subtitle wraps below it when both do not fit, so neither breaks. */}
      <View
        style={[styles.row, { flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'space-between' }]}
        testID="past-weeks-header"
      >
        <View style={[styles.row, { flexShrink: 0, gap: spacing.sm, maxWidth: '100%' }]}>
          <Icon color={colors.linkOnStage} name="calendar" size={18} />
          <AppText accessibilityRole="header" tone="onStage" variant="panelTitle">
            {t('plan.history.title')}
          </AppText>
        </View>
        <AppText testID="past-weeks-subtitle" tone="onStageVariant" variant="caption">
          {t('plan.history.subtitle')}
        </AppText>
      </View>
      {rows.length === 0 ? (
        <View style={{ gap: spacing.sm }}>
          <AppText tone="onStageVariant" testID="past-weeks-empty">
            {t('plan.history.empty')}
          </AppText>
          {onSeed ? (
            <AppButton onPress={onSeed} testID="past-weeks-dev-seed" variant="stage-secondary">
              {t('plan.history.devSeed')}
            </AppButton>
          ) : null}
        </View>
      ) : (
        rows.map((report) => {
          const label = weekLabel(report.weekStart, language);
          const provisional = report.status === 'provisional';
          const score = interpolate(t('plan.history.scoreLabel'), {
            score: formatNumber(report.score, language),
          });
          const summary = interpolate(t('plan.history.row'), {
            done: formatNumber(report.workouts.done, language),
            planned: formatNumber(report.workouts.planned, language),
            meals: formatNumber(report.meals.pct, language),
          });
          return (
            <Pressable
              accessibilityHint={t('plan.history.openHint')}
              accessibilityLabel={[
                label,
                provisional ? t('weeklyReport.provisionalChip') : null,
                score,
                summary,
              ]
                .filter(Boolean)
                .join('. ')}
              accessibilityRole="button"
              key={report.weekStart}
              onPress={() => onOpen(report.weekStart)}
              style={({ pressed }) => [
                styles.row,
                {
                  backgroundColor: pressed
                    ? withAlpha(colors.onStage, 0.09)
                    : withAlpha(colors.onStage, 0.05),
                  borderRadius: radius.large,
                  gap: spacing.md,
                  minHeight: theme.spacing.x5l,
                  padding: spacing.sm,
                },
              ]}
              testID={`past-week-${report.weekStart}`}
            >
              <Ring
                accessibilityLabel={score}
                size={52}
                strokeWidth={6}
                tone={RING_TONE[report.tone]}
                value={report.score / 100}
              >
                <AppText tone="onStage" variant="label">
                  {`${formatNumber(report.score, language)}%`}
                </AppText>
              </Ring>
              <View style={[styles.grow, { gap: 2 }]}>
                <View style={[styles.row, styles.wrap, { gap: spacing.xs }]}>
                  <AppText tone="onStage" variant="label">
                    {label}
                  </AppText>
                  {provisional ? (
                    <Chip
                      label={t('weeklyReport.provisionalChip')}
                      testID={`past-week-${report.weekStart}-provisional`}
                      tone="cyan"
                    />
                  ) : null}
                </View>
                <AppText tone="onStageVariant" variant="caption">
                  {summary}
                </AppText>
              </View>
              <Icon color={colors.onStageVariant} name="chevron" size={18} />
            </Pressable>
          );
        })
      )}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  row: { alignItems: 'center', flexDirection: 'row' },
  wrap: { flexWrap: 'wrap' },
});
