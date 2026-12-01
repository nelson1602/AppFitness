import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { calendar, sessionName, weekLabel } from '@/features/weekly-plan/presentation/week-copy';
import {
  formatDate,
  formatKcalQuantity,
  formatNumber,
  useLocalization,
} from '@/shared/localization';
import { interpolate } from '@/shared/localization/format';
import {
  AppButton,
  AppText,
  Banner,
  Chip,
  GlassCard,
  Ring,
  withAlpha,
} from '@/shared/presentation';
import { useTheme } from '@/shared/theme';
import { formatWeight, useUnits } from '@/shared/units';

import { selectReport, useWeeklyReportStore } from '../application/weekly-report.store';
import type { CoachLine, WeeklyReport } from '../domain/weekly-report';
import { coachLineText, HEADLINE, RING_TONE, SLOT_LABEL } from './report-copy';

/**
 * One week's Coach report (ADR-P052): plan adherence by meal slot, workouts,
 * calories against the target, weight against the goal, and what the Coach
 * adjusted, each line with its plain reason and, under "¿Por qué?", its rule.
 * Read-only: it only shows what the report holds.
 */
export function WeeklyReportScreen({ weekStart }: { weekStart: string }) {
  const { spacing } = useTheme();
  const { t } = useLocalization();
  const status = useWeeklyReportStore((s) => s.status);
  const access = useWeeklyReportStore((s) => s.access);
  const report = useWeeklyReportStore((s) => selectReport(s, weekStart));

  useEffect(() => {
    if (useWeeklyReportStore.getState().status === 'idle') {
      void useWeeklyReportStore.getState().load();
    }
  }, []);

  // Slice 2: once shown, the Inicio card stops offering this week.
  const shown = report?.weekStart ?? null;
  useEffect(() => {
    if (shown !== null) void useWeeklyReportStore.getState().markSeen(shown);
  }, [shown]);

  return (
    // The stage screen scrolls; this is its content.
    <View style={{ gap: spacing.md }}>
      {access === 'denied' ? (
        <View style={{ gap: spacing.sm }} testID="weekly-report-locked">
          <Banner title={t('weeklyReport.locked')} tone="info" />
          <AppButton
            onPress={() => router.push('/subscription')}
            testID="weekly-report-activate-pro"
            variant="stage-secondary"
          >
            {t('weeklyReport.activatePro')}
          </AppButton>
        </View>
      ) : null}
      {report ? (
        <ReportBody report={report} />
      ) : status === 'ready' || status === 'error' || status === 'web-unavailable' ? (
        <AppText tone="onStageVariant" testID="weekly-report-unavailable">
          {t('weeklyReport.unavailable')}
        </AppText>
      ) : null}
    </View>
  );
}

function ReportBody({ report }: { report: WeeklyReport }) {
  const theme = useTheme();
  const { colors, radius, spacing } = theme;
  const { language, t } = useLocalization();
  const { weightSystem: units } = useUnits();
  const kcal = (value: number) => formatKcalQuantity(value, language);
  const kg = (value: number) => formatWeight(value, units, language);
  const n = (value: number) => formatNumber(value, language);
  const { meals, workouts, calories, weight } = report;
  const during = report.coach.filter((line) => line.code.startsWith('week.'));
  const next = report.coach.filter((line) => line.code.startsWith('next.'));
  const tile = {
    backgroundColor: withAlpha(colors.onStage, 0.05),
    borderRadius: radius.field,
    padding: spacing.sm,
  };

  return (
    <View style={{ gap: spacing.md }} testID={`weekly-report-${report.weekStart}`}>
      <View style={{ gap: 2 }}>
        <AppText tone="primary" variant="caption">
          {t('weeklyReport.caption')}
        </AppText>
        <AppText accessibilityRole="header" tone="onStage" variant="title">
          {weekLabel(report.weekStart, language)}
        </AppText>
        {report.status === 'provisional' ? (
          <AppText tone="onStageVariant" testID="weekly-report-provisional" variant="caption">
            {t('weeklyReport.provisional')}
          </AppText>
        ) : null}
      </View>

      <GlassCard style={{ gap: spacing.md, padding: spacing.lg }}>
        <View style={[styles.row, { gap: spacing.md }]}>
          <Ring
            accessibilityLabel={interpolate(t('plan.history.scoreLabel'), {
              score: n(report.score),
            })}
            size={84}
            strokeWidth={9}
            tone={RING_TONE[report.tone]}
            value={report.score / 100}
          >
            <AppText tone="onStage" variant="title">
              {`${n(report.score)}%`}
            </AppText>
          </Ring>
          <View style={[styles.grow, { gap: 2 }]}>
            <AppText tone="onStage" variant="title">
              {t(HEADLINE[report.tone])}
            </AppText>
            <AppText tone="onStageVariant" variant="caption">
              {t('plan.history.scoreExplain')}
            </AppText>
          </View>
        </View>
      </GlassCard>

      <GlassCard style={{ gap: spacing.sm, padding: spacing.lg }} testID="weekly-report-meals">
        <AppText accessibilityRole="header" tone="onStage" variant="label">
          {interpolate(t('weeklyReport.meals'), { pct: n(meals.pct) })}
        </AppText>
        {meals.slots.map((slot) => (
          <View
            key={slot.slot}
            style={[styles.row, styles.wrap, tile, { gap: spacing.sm }]}
            testID={`weekly-report-slot-${slot.slot}`}
          >
            <AppText style={styles.grow} tone="onStage">
              {t(SLOT_LABEL[slot.slot])}
            </AppText>
            <AppText tone="onStageVariant" variant="caption">
              {slot.pct === null
                ? t('weeklyReport.slotNone')
                : `${interpolate(t('weeklyReport.slotRow'), {
                    done: n(slot.done),
                    planned: n(slot.planned),
                  })} · ${n(slot.pct)} %`}
            </AppText>
          </View>
        ))}
      </GlassCard>

      <GlassCard style={{ gap: spacing.sm, padding: spacing.lg }} testID="weekly-report-workouts">
        <AppText accessibilityRole="header" tone="onStage" variant="label">
          {interpolate(t('plan.history.workouts'), {
            done: n(workouts.done),
            planned: n(workouts.planned),
          })}
        </AppText>
        {workouts.sessions.map((session) => (
          <View
            key={`${session.date}-${session.sessionKey}`}
            style={[styles.row, styles.wrap, tile, { gap: spacing.sm }]}
          >
            <View style={[styles.grow, { gap: 2 }]}>
              <AppText tone="primary" variant="caption">
                {formatDate(calendar(session.date), language, { weekday: 'long' })}
              </AppText>
              <AppText tone="onStage">{sessionName(session.sessionKey, t, language)}</AppText>
            </View>
            <Chip
              label={t(session.done ? 'plan.history.done' : 'plan.history.missed')}
              testID={`weekly-report-session-${session.date}-${session.done ? 'done' : 'missed'}`}
              tone={session.done ? 'cyan' : 'energy'}
            />
          </View>
        ))}
        {workouts.extra > 0 ? (
          <AppText tone="onStageVariant" testID="weekly-report-extra" variant="caption">
            {workouts.extra === 1
              ? t('weeklyReport.extraOne')
              : interpolate(t('weeklyReport.extraMany'), { n: n(workouts.extra) })}
          </AppText>
        ) : null}
      </GlassCard>

      <GlassCard style={{ gap: spacing.xs, padding: spacing.lg }} testID="weekly-report-calories">
        <AppText accessibilityRole="header" tone="onStage" variant="label">
          {t('weeklyReport.calories')}
        </AppText>
        <AppText tone="onStage">
          {calories.average === null
            ? t('weeklyReport.noCalories')
            : interpolate(t('weeklyReport.averageVsTarget'), {
                average: kcal(calories.average),
                target: kcal(calories.target),
              })}
        </AppText>
        <AppText tone="onStageVariant" variant="caption">
          {interpolate(t('weeklyReport.loggedDays'), {
            days: n(calories.loggedDays),
            inTarget: n(calories.daysInTarget),
          })}
        </AppText>
      </GlassCard>

      <GlassCard style={{ gap: spacing.xs, padding: spacing.lg }} testID="weekly-report-weight">
        <AppText accessibilityRole="header" tone="onStage" variant="label">
          {t('plan.history.weight')}
        </AppText>
        <AppText tone="onStage">
          {weight.changeKg === null
            ? t('plan.history.noWeight')
            : interpolate(t('plan.history.weightChange'), {
                kg: `${weight.changeKg > 0 ? '+' : ''}${kg(weight.changeKg)}`,
              })}
        </AppText>
        {weight.direction ? (
          <AppText tone="onStage" testID="weekly-report-direction">
            {t(
              weight.direction === 'toward'
                ? 'weeklyReport.toward'
                : weight.direction === 'away'
                  ? 'weeklyReport.away'
                  : 'weeklyReport.steady',
            )}
          </AppText>
        ) : null}
        {weight.remainingKg !== null ? (
          <AppText tone="onStageVariant" testID="weekly-report-remaining" variant="caption">
            {weight.remainingKg < 0.1
              ? t('weeklyReport.atGoal')
              : interpolate(t('weeklyReport.remaining'), { kg: kg(weight.remainingKg) })}
          </AppText>
        ) : null}
      </GlassCard>

      <View
        style={{
          backgroundColor: withAlpha(colors.accentCyan, 0.12),
          borderRadius: radius.field,
          gap: spacing.sm,
          padding: spacing.md,
        }}
        testID="weekly-report-coach"
      >
        <AppText accessibilityRole="header" tone="primary" variant="label">
          {t('weeklyReport.coach')}
        </AppText>
        <CoachSection lines={during} title={t('weeklyReport.thisWeek')} />
        <CoachSection lines={next} title={t('weeklyReport.nextWeek')} />
      </View>
    </View>
  );
}

function CoachSection({ title, lines }: { title: string; lines: readonly CoachLine[] }) {
  const { spacing } = useTheme();
  const { language, t } = useLocalization();
  const worded = lines
    .map((line) => ({ line, text: coachLineText(line, t, language) }))
    .filter((entry): entry is { line: CoachLine; text: string } => entry.text !== null);

  return (
    <View style={{ gap: spacing.xs }}>
      <AppText tone="onStageVariant" variant="caption">
        {title}
      </AppText>
      {worded.length === 0 ? (
        <AppText tone="onStage">{t('weeklyReport.none')}</AppText>
      ) : (
        worded.map(({ line, text }, index) => (
          <CoachLineRow key={`${line.code}-${line.date ?? ''}-${index}`} line={line} text={text} />
        ))
      )}
    </View>
  );
}

function CoachLineRow({ line, text }: { line: CoachLine; text: string }) {
  const theme = useTheme();
  const { radius, spacing } = theme;
  const { t } = useLocalization();
  const [open, setOpen] = useState(false);
  const id = `weekly-report-line-${line.code}${line.date ? `-${line.date}` : ''}`;

  return (
    <View style={{ gap: 2 }} testID={id}>
      <AppText tone="onStage">{text}</AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((value) => !value)}
        style={[
          styles.center,
          {
            alignSelf: 'flex-start',
            borderRadius: radius.full,
            minHeight: theme.spacing.x5l,
            minWidth: theme.spacing.x5l,
            paddingHorizontal: spacing.sm,
          },
        ]}
        testID={`${id}-why`}
      >
        <AppText tone="linkOnStage" variant="caption">
          {t('weeklyReport.why')}
        </AppText>
      </Pressable>
      {open ? (
        // Space below, so the rule never reads as the next line's heading.
        <AppText
          style={{ marginBottom: spacing.md }}
          tone="onStageVariant"
          testID={`${id}-rule`}
          variant="caption"
        >
          {interpolate(t('weeklyReport.rule'), { rule: line.ruleId })}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  grow: { flex: 1 },
  row: { alignItems: 'center', flexDirection: 'row' },
  wrap: { flexWrap: 'wrap' },
});
