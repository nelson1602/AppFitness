import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useLocalDay } from '@/shared/application/local-day';
import { useLocalization } from '@/shared/localization';
import { AppButton, AppText, GlassCard, Icon } from '@/shared/presentation';
import { useTheme } from '@/shared/theme';

import { useWeeklyReportStore } from '../application/weekly-report.store';
import { reportCardFor } from '../domain/report-card';

/**
 * Inicio → "Tu reporte semanal está listo" (ADR-P052 slice 2). Sunday through
 * Tuesday until that week's report is opened; in read-only, on Sunday, one
 * "Activar Pro". Renders nothing otherwise. The rule is `reportCardFor`.
 */
export function WeeklyReportCard() {
  const { colors, spacing } = useTheme();
  const { t } = useLocalization();
  const today = useLocalDay((s) => s.today);
  const access = useWeeklyReportStore((s) => s.access);
  const current = useWeeklyReportStore((s) => s.current);
  const history = useWeeklyReportStore((s) => s.history);
  const seenWeek = useWeeklyReportStore((s) => s.seenWeek);
  const card = reportCardFor({ today, access, current, history, seenWeek });
  if (!card) return null;

  const locked = card.kind === 'locked';
  return (
    <GlassCard style={{ gap: spacing.md, padding: spacing.lg }} testID="home-weekly-report">
      <View style={[styles.row, { gap: spacing.sm }]}>
        <Icon color={colors.linkOnStage} name="chart" size={18} />
        <AppText accessibilityRole="header" style={styles.grow} tone="onStage" variant="panelTitle">
          {t(locked ? 'weeklyReport.card.lockedTitle' : 'weeklyReport.card.title')}
        </AppText>
      </View>
      <AppText tone="onStageVariant">
        {t(locked ? 'weeklyReport.card.lockedBody' : 'weeklyReport.card.body')}
      </AppText>
      <AppButton
        onPress={() =>
          card.kind === 'ready'
            ? router.push({ pathname: '/weekly-report', params: { week: card.weekStart } })
            : router.push('/subscription')
        }
        testID={locked ? 'home-weekly-report-pro' : 'home-weekly-report-open'}
        variant="stage-secondary"
      >
        {t(locked ? 'weeklyReport.activatePro' : 'weeklyReport.card.open')}
      </AppButton>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  row: { alignItems: 'center', flexDirection: 'row' },
});
