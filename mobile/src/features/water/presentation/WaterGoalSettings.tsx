import { useState } from 'react';
import { View } from 'react-native';

import { Stepper } from '@/features/evaluation/presentation/evaluation-controls';
import { formatNumber, formatQuantity, interpolate, useLocalization } from '@/shared/localization';
import { AppButton, AppText } from '@/shared/presentation';
import { useTheme } from '@/shared/theme';

import { useWaterToday } from '../application/use-water-today';
import { useWaterStore } from '../application/water.store';
import {
  GLASS_ML,
  WATER_GOAL_MAX_GLASSES,
  WATER_GOAL_MIN_GLASSES,
  goalGlasses,
  type WaterGoal,
} from '../domain/water';

/**
 * Perfil → Agua (ADR-P048 amendment 3), with or without a watch: the goal in
 * effect ("Meta: 8 vasos (2000 ml) — sugerida"), where the suggestion comes
 * from, a 4–20 glass stepper to set one's own, and "Usar la sugerida" to go
 * back to the suggestion.
 */
export function WaterGoalSettings() {
  const water = useWaterToday();
  // Re-seeded when the goal in effect changes (loaded, saved or reset).
  // The message lives here so it survives the form's re-seed after a save.
  const [message, setMessage] = useState<string | null>(null);
  return (
    <WaterGoalForm
      goal={water.goal}
      isTrainingDay={water.isTrainingDay}
      key={water.goal.ml}
      message={message}
      setMessage={setMessage}
    />
  );
}

function WaterGoalForm({
  goal,
  isTrainingDay,
  message,
  setMessage,
}: {
  goal: WaterGoal;
  isTrainingDay: boolean;
  message: string | null;
  setMessage: (message: string | null) => void;
}) {
  const { spacing } = useTheme();
  const { language, t } = useLocalization();
  const [glasses, setGlasses] = useState(goalGlasses(goal.ml));
  const count = (value: number) => formatNumber(value, language);
  const line = interpolate(t('water.goalLine'), {
    glasses: count(goal.ml / GLASS_ML),
    ml: formatQuantity(goal.ml, 'ml', language),
  });

  const save = async () => {
    await useWaterStore.getState().setGoal(glasses * GLASS_ML);
    setMessage(interpolate(t('water.goalSaved'), { glasses: count(glasses) }));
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
        display={count(glasses)}
        label={t('water.stepperLabel')}
        lessLabel={t('water.stepperLess')}
        max={WATER_GOAL_MAX_GLASSES}
        min={WATER_GOAL_MIN_GLASSES}
        moreLabel={t('water.stepperMore')}
        onChange={(value) => {
          setGlasses(value);
          setMessage(null);
        }}
        step={1}
        testID="profile-water-goal-stepper"
        value={glasses}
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
