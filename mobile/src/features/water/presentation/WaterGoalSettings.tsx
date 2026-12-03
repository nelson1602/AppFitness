import { useState } from 'react';
import { View } from 'react-native';

import { Choice, Stepper } from '@/features/evaluation/presentation/evaluation-controls';
import { formatQuantity, interpolate, useLocalization } from '@/shared/localization';
import { AppButton, AppText } from '@/shared/presentation';
import { useTheme } from '@/shared/theme';

import { useWaterToday } from '../application/use-water-today';
import { useWaterStore } from '../application/water.store';
import {
  GOAL_STEPPER,
  goalInUnit,
  goalToMl,
  mlToUnit,
  WATER_UNITS,
  type WaterGoal,
  type WaterUnit,
} from '../domain/water';
import { formatWaterAmount, UNIT_KEY } from './water-format';

/**
 * Perfil → Agua (ADR-P048 amendment 3), with or without a watch: the unit
 * water is read and typed in (glasses of 250 ml, ml or US fl oz), the goal in
 * effect ("Meta: 8 vasos (2000 ml) — sugerida"), where the suggestion comes
 * from, a stepper in that unit to set one's own, and "Usar la sugerida".
 * Goal and unit live on the synced profile, so a new phone keeps them.
 */
export function WaterGoalSettings() {
  const water = useWaterToday();
  const { spacing } = useTheme();
  const { t } = useLocalization();
  // The message lives here so it survives the form's re-seed after a save.
  const [message, setMessage] = useState<string | null>(null);
  return (
    <View style={{ gap: spacing.md }}>
      <View accessibilityRole="radiogroup" style={{ gap: spacing.sm }} testID="profile-water-unit">
        <AppText tone="onStageVariant" variant="label">
          {t('water.unitTitle')}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {WATER_UNITS.map((unit) => (
            <Choice
              key={unit}
              label={t(UNIT_KEY[unit])}
              onPress={() => {
                setMessage(null);
                if (unit !== water.unit) void useWaterStore.getState().setUnit(unit);
              }}
              role="radio"
              selected={water.unit === unit}
              testID={`profile-water-unit-${unit}`}
            />
          ))}
        </View>
      </View>
      <WaterGoalForm
        goal={water.goal}
        isTrainingDay={water.isTrainingDay}
        // Re-seeded when the goal in effect or the unit changes.
        key={`${water.goal.ml}:${water.unit}`}
        message={message}
        setMessage={setMessage}
        unit={water.unit}
      />
    </View>
  );
}

function WaterGoalForm({
  goal,
  isTrainingDay,
  message,
  setMessage,
  unit,
}: {
  goal: WaterGoal;
  isTrainingDay: boolean;
  message: string | null;
  setMessage: (message: string | null) => void;
  unit: WaterUnit;
}) {
  const { spacing } = useTheme();
  const { language, t } = useLocalization();
  const [value, setValue] = useState(goalInUnit(goal.ml, unit));
  const amount = (ml: number) => formatWaterAmount(mlToUnit(ml, unit), unit, language, t);
  const amountText = amount(goal.ml);
  const line = interpolate(t('water.goalLine'), {
    amount:
      unit === 'ML'
        ? amountText
        : `${amountText} ${interpolate(t('water.ml'), { ml: formatQuantity(goal.ml, 'ml', language) })}`,
  });
  const stepper = GOAL_STEPPER[unit];

  const save = async () => {
    const ml = goalToMl(value, unit);
    await useWaterStore.getState().setGoal(ml);
    setMessage(interpolate(t('water.goalSaved'), { amount: amount(ml) }));
  };
  const resetToSuggested = async () => {
    await useWaterStore.getState().setGoal(null);
    setMessage(t('water.goalReset'));
  };

  return (
    <View style={{ gap: spacing.sm }} testID="profile-water-goal">
      <AppText tone="onStage" testID="profile-water-goal-line" variant="label">
        {goal.suggested ? `${line} — ${t('water.suggested')}` : line}
      </AppText>
      <AppText tone="onStageVariant" variant="caption">
        {t('water.suggestedHint')}
      </AppText>
      {goal.suggested && isTrainingDay ? (
        <AppText tone="onStageVariant" variant="caption">
          {t('water.trainingDay')}
        </AppText>
      ) : null}
      <Stepper
        display={formatWaterAmount(value, unit, language, t)}
        label={t('water.stepperLabel')}
        lessLabel={t('water.stepperLess')}
        max={stepper.max}
        min={stepper.min}
        moreLabel={t('water.stepperMore')}
        onChange={(next) => {
          setValue(next);
          setMessage(null);
        }}
        step={stepper.step}
        testID="profile-water-goal-stepper"
        value={value}
      />
      {message ? (
        <AppText
          accessibilityLiveRegion="polite"
          tone="onStageVariant"
          testID="profile-water-goal-message"
          variant="caption"
        >
          {message}
        </AppText>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        <AppButton onPress={() => void save()} testID="profile-water-goal-save">
          {t('water.goalSave')}
        </AppButton>
        {goal.suggested ? null : (
          <AppButton
            onPress={() => void resetToSuggested()}
            testID="profile-water-goal-suggested"
            variant="secondary"
          >
            {t('water.useSuggested')}
          </AppButton>
        )}
      </View>
    </View>
  );
}
