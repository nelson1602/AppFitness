import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { NumberField } from '@/features/evaluation/presentation/evaluation-controls';
import { SubscriptionAccessNotice } from '@/features/subscriptions';
import {
  formatDate,
  formatNumber,
  formatQuantity,
  interpolate,
  useLocalization,
} from '@/shared/localization';
import { AppButton, AppText, GlassCard } from '@/shared/presentation';
import { useTheme } from '@/shared/theme';

import { useWaterToday } from '../application/use-water-today';
import { useWaterStore } from '../application/water.store';
import { mlToUnit, parseAmount, type WaterUnit } from '../domain/water';
import type { WaterLog } from '../infrastructure/water-log.repository';
import { AMOUNT_LABEL_KEY, formatWaterAmount, UNIT_SHORT_KEY } from './water-format';

/**
 * "Agua de hoy" (ADR-P048 amendment 3): every drink logged today, in the
 * person's unit. Add another amount, or edit or delete any entry; each change
 * is saved, queued for sync and shown on Inicio at once. In read-only the
 * entries stay visible, locked, under the "Activar Pro" notice.
 */
export function WaterTodayScreen() {
  const water = useWaterToday();
  const { spacing } = useTheme();
  const { language, t } = useLocalization();
  const [amount, setAmount] = useState('');
  const [addError, setAddError] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const amountOf = (ml: number) =>
    formatWaterAmount(mlToUnit(ml, water.unit), water.unit, language, t);

  const add = async () => {
    const ml = parseAmount(amount, water.unit);
    if (ml === null) {
      setAddError(t('water.today.invalid'));
      return;
    }
    setAddError(null);
    setAmount('');
    await useWaterStore.getState().addMl(water.date, ml);
  };

  return (
    <View style={{ gap: spacing.md }} testID="water-today">
      <SubscriptionAccessNotice />
      <AppText accessibilityRole="header" tone="onStage" variant="title">
        {t('water.today.title')}
      </AppText>
      <AppText tone="onStageVariant" testID="water-today-total" variant="label">
        {interpolate(t('water.today.total'), {
          total: amountOf(water.totalMl),
          goal: amountOf(water.goal.ml),
        })}
      </AppText>
      {water.healthMl > 0 ? (
        <AppText tone="onStageVariant" testID="water-today-health" variant="caption">
          {interpolate(t('water.fromHealth'), {
            ml: formatQuantity(water.healthMl, 'ml', language),
          })}
        </AppText>
      ) : null}

      {water.canLog ? (
        <GlassCard style={{ gap: spacing.sm, padding: spacing.lg }} testID="water-today-add">
          <AppText accessibilityRole="header" tone="onStage" variant="panelTitle">
            {t('water.today.addTitle')}
          </AppText>
          <NumberField
            error={addError ?? undefined}
            label={t(AMOUNT_LABEL_KEY[water.unit])}
            onChangeText={(text) => {
              setAmount(text);
              setAddError(null);
            }}
            testID="water-today-amount"
            unit={t(UNIT_SHORT_KEY[water.unit])}
            value={amount}
          />
          <AppButton onPress={() => void add()} testID="water-today-add-save">
            {t('water.today.add')}
          </AppButton>
        </GlassCard>
      ) : null}

      <GlassCard style={{ gap: spacing.sm, padding: spacing.lg }} testID="water-today-list">
        <AppText accessibilityRole="header" tone="onStage" variant="panelTitle">
          {t('water.entries')}
        </AppText>
        {water.logs.length === 0 ? (
          <AppText tone="onStageVariant" testID="water-today-empty" variant="caption">
            {t('water.today.empty')}
          </AppText>
        ) : (
          water.logs.map((log) => (
            <WaterEntry
              amount={amountOf(log.ml)}
              canEdit={water.canLog}
              editing={editing === log.id}
              key={log.id}
              log={log}
              onEdit={() => setEditing(log.id)}
              onDone={() => setEditing(null)}
              time={formatDate(Date.parse(log.loggedAt), language, {
                hour: 'numeric',
                minute: '2-digit',
              })}
              unit={water.unit}
            />
          ))
        )}
      </GlassCard>
    </View>
  );
}

interface WaterEntryProps {
  log: WaterLog;
  amount: string;
  time: string;
  unit: WaterUnit;
  canEdit: boolean;
  editing: boolean;
  onEdit: () => void;
  onDone: () => void;
}

function WaterEntry({
  log,
  amount,
  time,
  unit,
  canEdit,
  editing,
  onEdit,
  onDone,
}: WaterEntryProps) {
  const { spacing } = useTheme();
  const { language, t } = useLocalization();
  const [text, setText] = useState(
    formatNumber(mlToUnit(log.ml, unit), language, { useGrouping: false }),
  );
  const [error, setError] = useState<string | null>(null);
  const entry = { time, amount };

  const save = async () => {
    const ml = parseAmount(text, unit);
    if (ml === null) {
      setError(t('water.today.invalid'));
      return;
    }
    onDone();
    if (ml !== log.ml) await useWaterStore.getState().editLog(log.id, ml);
  };

  return (
    <View style={{ gap: spacing.xs }} testID={`water-entry-${log.id}`}>
      <AppText tone="onStage" variant="label">
        {interpolate(t('water.today.entry'), entry)}
      </AppText>
      {editing ? (
        <View style={{ gap: spacing.sm }}>
          <NumberField
            error={error ?? undefined}
            label={interpolate(t('water.today.editField'), entry)}
            onChangeText={(next) => {
              setText(next);
              setError(null);
            }}
            testID={`water-entry-${log.id}-amount`}
            unit={t(UNIT_SHORT_KEY[unit])}
            value={text}
          />
          <View style={[styles.row, { gap: spacing.sm }]}>
            <AppButton onPress={() => void save()} testID={`water-entry-${log.id}-save`}>
              {t('water.today.save')}
            </AppButton>
            <AppButton onPress={onDone} testID={`water-entry-${log.id}-cancel`} variant="secondary">
              {t('water.today.cancel')}
            </AppButton>
          </View>
        </View>
      ) : canEdit ? (
        <View style={[styles.row, { gap: spacing.sm }]}>
          <AppButton
            accessibilityLabel={interpolate(t('water.today.editLabel'), entry)}
            onPress={onEdit}
            testID={`water-entry-${log.id}-edit`}
            variant="secondary"
          >
            {t('water.today.edit')}
          </AppButton>
          <AppButton
            accessibilityLabel={interpolate(t('water.today.deleteLabel'), entry)}
            onPress={() => void useWaterStore.getState().deleteLog(log.id)}
            testID={`water-entry-${log.id}-delete`}
            variant="secondary"
          >
            {t('water.today.delete')}
          </AppButton>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap' },
});
