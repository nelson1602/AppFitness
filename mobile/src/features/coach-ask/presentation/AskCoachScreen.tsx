import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { MealSlot } from '@/features/nutrition/domain/meal-plan';
import { MEAL_REBALANCE_RULE_VERSION } from '@/features/nutrition/domain/meal-rebalance';
import { useWeeklyPlanStore } from '@/features/weekly-plan/application/weekly-plan.store';
import { useMealSwapsStore } from '@/features/nutrition/application/meal-swaps.store';
import { useSkippedMealsStore } from '@/features/nutrition/application/skipped-meals.store';
import {
  formatDate,
  formatKcalQuantity,
  formatNumber,
  type TranslationKey,
  useLocalization,
} from '@/shared/localization';
import { interpolate } from '@/shared/localization/format';
import { AppButton, AppText, Banner, GlassCard, Icon, withAlpha } from '@/shared/presentation';
import { useTheme } from '@/shared/theme';

import { useCoachAccess } from '../application/coach-access';
import { type CoachToday, useCoachToday } from '../application/use-coach-today';
import { COACH_ASK_REMAINING_RULE_VERSION, type DishOption } from '../domain/remaining';
import { COACH_ASK_SKIP_RULE_VERSION } from '../domain/skip';
import { COACH_ASK_SWAP_RULE_VERSION } from '../domain/swap';

export const SLOT_LABEL: Record<MealSlot, TranslationKey> = {
  BREAKFAST: 'nutrition.plan.breakfast',
  LUNCH: 'nutrition.plan.lunch',
  SNACK: 'nutrition.plan.snack',
  DINNER: 'nutrition.plan.dinner',
};

export type QuestionId = 'remaining' | 'swap' | 'skip';

const QUESTIONS: readonly { id: QuestionId; key: TranslationKey }[] = [
  { id: 'remaining', key: 'coachAsk.remaining.question' },
  { id: 'swap', key: 'coachAsk.swap.question' },
  { id: 'skip', key: 'coachAsk.skip.question' },
];

const MEAL_SLOT_IDS: readonly string[] = ['BREAKFAST', 'LUNCH', 'SNACK', 'DINNER'];

/** A deep link's question and meal (`/ask-coach?q=swap&slot=LUNCH`), when valid. */
export function parseAskCoachParams(
  q: string | undefined,
  slot: string | undefined,
): { question: QuestionId | null; slot: MealSlot | null } {
  const question = QUESTIONS.some((candidate) => candidate.id === q) ? (q as QuestionId) : null;
  return { question, slot: slot && MEAL_SLOT_IDS.includes(slot) ? (slot as MealSlot) : null };
}

/**
 * "Pregúntale al Coach" (ADR-P053): guided questions only, no free text and no
 * language model. Each answer comes from a versioned rule over today's plan
 * and log, says why, and offers one action that applies it. In read-only the
 * questions stay visible but disabled, with one "Activar Pro".
 */
export function AskCoachScreen({
  initialQuestion = null,
  initialSlot = null,
}: {
  /** Opened from a meal's "Cambiar plato": that question, that meal. */
  initialQuestion?: QuestionId | null;
  initialSlot?: MealSlot | null;
} = {}) {
  const { spacing } = useTheme();
  const { t } = useLocalization();
  const access = useCoachAccess();
  const today = useCoachToday();
  const [open, setOpen] = useState<QuestionId | null>(initialQuestion);
  const enabled = access === 'allowed';

  return (
    <View style={{ gap: spacing.md }} testID="ask-coach">
      {access === 'locked' ? (
        <View style={{ gap: spacing.sm }} testID="ask-coach-locked">
          <Banner title={t('coachAsk.locked')} tone="info" />
          <AppButton
            onPress={() => router.push('/subscription')}
            testID="ask-coach-activate-pro"
            variant="stage-secondary"
          >
            {t('coachAsk.activatePro')}
          </AppButton>
        </View>
      ) : (
        <AppText tone="onStageVariant">{t('coachAsk.intro')}</AppText>
      )}
      {QUESTIONS.map((question) => (
        <Question
          disabled={!enabled}
          key={question.id}
          onToggle={() => setOpen((current) => (current === question.id ? null : question.id))}
          open={enabled && open === question.id}
          testID={`ask-coach-q-${question.id}`}
          title={t(question.key)}
        >
          {today === null ? (
            <AppText tone="onStageVariant">{t('coachAsk.noPlan')}</AppText>
          ) : question.id === 'remaining' ? (
            <RemainingAnswerView today={today} />
          ) : question.id === 'swap' ? (
            <SwapAnswerView initialSlot={initialSlot} today={today} />
          ) : (
            <SkipAnswerView today={today} />
          )}
        </Question>
      ))}
    </View>
  );
}

function Question({
  title,
  open,
  disabled,
  onToggle,
  testID,
  children,
}: {
  title: string;
  open: boolean;
  disabled: boolean;
  onToggle: () => void;
  testID: string;
  children: ReactNode;
}) {
  const theme = useTheme();
  const { colors, spacing } = theme;
  return (
    <GlassCard style={{ gap: spacing.sm, padding: spacing.md }} testID={testID}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled, expanded: open }}
        disabled={disabled}
        onPress={onToggle}
        style={[
          styles.row,
          { gap: spacing.sm, minHeight: theme.spacing.x5l, opacity: disabled ? 0.56 : 1 },
        ]}
        testID={`${testID}-toggle`}
      >
        <AppText style={styles.grow} tone="onStage" variant="label">
          {title}
        </AppText>
        <Icon color={colors.onStageVariant} name="chevron" size={18} />
      </Pressable>
      {open ? <View style={{ gap: spacing.sm }}>{children}</View> : null}
    </GlassCard>
  );
}

/** The reason in plain words; the rule id only once "¿Por qué?" is open. */
function Why({ reason, rule, testID }: { reason: string; rule: string; testID: string }) {
  const theme = useTheme();
  const { radius, spacing } = theme;
  const { t } = useLocalization();
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: 2 }}>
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
        testID={`${testID}-why`}
      >
        <AppText tone="linkOnStage" variant="caption">
          {t('coachAsk.why')}
        </AppText>
      </Pressable>
      {open ? (
        <View style={{ gap: 2, marginBottom: spacing.sm }} testID={`${testID}-why-body`}>
          <AppText tone="onStageVariant" variant="caption">
            {reason}
          </AppText>
          <AppText tone="onStageVariant" variant="caption">
            {interpolate(t('coachAsk.rule'), { rule })}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

function RemainingAnswerView({ today }: { today: CoachToday }) {
  const theme = useTheme();
  const { colors, radius, spacing } = theme;
  const { language, t } = useLocalization();
  const markMealEaten = useWeeklyPlanStore((s) => s.markMealEaten);
  // The meal it went to: once logged, the answer moves on to the next open meal.
  const [result, setResult] = useState<{ kind: 'logged' | 'failed'; slot: MealSlot } | null>(null);
  const [busy, setBusy] = useState(false);
  const answer = today.remaining;
  const kcal = (value: number) => formatKcalQuantity(value, language);

  if (answer.kind === 'covered') {
    return (
      <AppText testID="ask-coach-remaining-covered" tone="onStage">
        {t('coachAsk.remaining.covered')}
      </AppText>
    );
  }
  if (answer.kind === 'noOpenMeal') {
    return (
      <AppText testID="ask-coach-remaining-no-meal" tone="onStage">
        {interpolate(t('coachAsk.remaining.noOpenMeal'), { kcal: kcal(answer.remainingCalories) })}
      </AppText>
    );
  }
  const slotName = (value: MealSlot) => t(SLOT_LABEL[value]).toLocaleLowerCase(language);
  const slot = slotName(answer.slot);
  const log = async (option: DishOption) => {
    const target = answer.slot;
    setBusy(true);
    const ok = await markMealEaten(
      today.today,
      target,
      option.foods.map((food) => ({ foodId: food.foodId, servings: food.servings })),
    );
    setBusy(false);
    setResult({ kind: ok ? 'logged' : 'failed', slot: target });
  };

  return (
    <View style={{ gap: spacing.sm }} testID="ask-coach-remaining">
      <AppText tone="onStage">
        {interpolate(
          t(
            answer.options.length > 0
              ? 'coachAsk.remaining.options'
              : 'coachAsk.remaining.planOnly',
          ),
          { slot, kcal: kcal(answer.budgetCalories) },
        )}
      </AppText>
      {answer.options.map((option) => (
        <View
          key={option.dishId}
          style={{
            backgroundColor: withAlpha(colors.onStage, 0.05),
            borderRadius: radius.field,
            gap: spacing.xs,
            padding: spacing.sm,
          }}
          testID={`ask-coach-option-${option.dishId}`}
        >
          <AppText tone="onStage" variant="label">
            {t(option.dishNameKey as TranslationKey)}
          </AppText>
          <AppText tone="onStageVariant" variant="caption">
            {interpolate(t('coachAsk.remaining.option'), {
              kcal: kcal(option.totals.calories),
              protein: formatNumber(Math.round(option.totals.proteinG), language),
            })}
          </AppText>
          <AppButton
            disabled={busy}
            onPress={() => void log(option)}
            testID={`ask-coach-log-${option.dishId}`}
            variant="stage-secondary"
          >
            {t('coachAsk.remaining.log')}
          </AppButton>
        </View>
      ))}
      {answer.options.length === 0 ? (
        <AppButton
          onPress={() => router.navigate('/nutrition')}
          testID="ask-coach-open-plan"
          variant="stage-secondary"
        >
          {t('coachAsk.remaining.openPlan')}
        </AppButton>
      ) : null}
      {result ? (
        <AppText
          accessibilityLiveRegion="polite"
          testID={`ask-coach-remaining-${result.kind}`}
          tone="onStage"
        >
          {result.kind === 'logged'
            ? interpolate(t('coachAsk.remaining.logged'), { slot: slotName(result.slot) })
            : t('coachAsk.remaining.logFailed')}
        </AppText>
      ) : null}
      <Why
        reason={interpolate(t('coachAsk.remaining.why'), {
          remaining: kcal(answer.remainingCalories),
          budget: kcal(answer.budgetCalories),
          slot,
        })}
        rule={COACH_ASK_REMAINING_RULE_VERSION}
        testID="ask-coach-remaining"
      />
    </View>
  );
}

function SwapAnswerView({
  today,
  initialSlot,
}: {
  today: CoachToday;
  initialSlot: MealSlot | null;
}) {
  const theme = useTheme();
  const { colors, radius, spacing } = theme;
  const { language, t } = useLocalization();
  const [slot, setSlot] = useState<MealSlot | null>(
    initialSlot && today.openSlots.includes(initialSlot) ? initialSlot : null,
  );
  const [applied, setApplied] = useState<string | null>(null);
  const kcal = (value: number) => formatKcalQuantity(value, language);
  const slotName = (value: MealSlot) => t(SLOT_LABEL[value]).toLocaleLowerCase(language);
  const dishName = (dishId: string) => t(`nutrition.dish.${dishId}` as TranslationKey);

  if (today.openSlots.length === 0) {
    return <AppText tone="onStage">{t('coachAsk.skip.noOpenMeals')}</AppText>;
  }
  const answer = slot ? today.swapMeal(slot) : null;
  const current = slot ? today.swappedTo(slot) : undefined;
  const apply = (dishId: string | null) => {
    if (!slot) return;
    void useMealSwapsStore.getState().swap(today.today, slot, dishId);
    setApplied(dishId ?? 'plan');
  };

  return (
    <View style={{ gap: spacing.sm }} testID="ask-coach-swap">
      <AppText tone="onStageVariant">{t('coachAsk.swap.pick')}</AppText>
      <View style={[styles.row, styles.wrap, { gap: spacing.sm }]}>
        {today.openSlots.map((value) => (
          <AppButton
            key={value}
            accessibilityState={{ selected: slot === value }}
            onPress={() => {
              setSlot(value);
              setApplied(null);
            }}
            testID={`ask-coach-swap-slot-${value}`}
            variant={slot === value ? 'primary' : 'stage-secondary'}
          >
            {t(SLOT_LABEL[value])}
          </AppButton>
        ))}
      </View>
      {answer && slot ? (
        <View style={{ gap: spacing.sm }} testID="ask-coach-swap-answer">
          {current ? (
            <View style={{ gap: spacing.xs }}>
              <AppText testID="ask-coach-swap-current" tone="onStage">
                {interpolate(t('coachAsk.swap.swapped'), {
                  slot: slotName(slot),
                  dish: dishName(current),
                })}
              </AppText>
              <AppButton
                onPress={() => apply(null)}
                testID="ask-coach-swap-undo"
                variant="stage-link"
              >
                {t('coachAsk.swap.undo')}
              </AppButton>
            </View>
          ) : null}
          <AppText tone="onStage">
            {interpolate(
              t(answer.options.length > 0 ? 'coachAsk.swap.current' : 'coachAsk.swap.none'),
              { slot: slotName(slot), kcal: kcal(answer.currentCalories) },
            )}
          </AppText>
          {answer.options.map((option) => (
            <View
              key={option.dishId}
              style={{
                backgroundColor: withAlpha(colors.onStage, 0.05),
                borderRadius: radius.field,
                gap: spacing.xs,
                padding: spacing.sm,
              }}
              testID={`ask-coach-swap-option-${option.dishId}`}
            >
              <AppText tone="onStage" variant="label">
                {t(option.dishNameKey as TranslationKey)}
              </AppText>
              <AppText tone="onStageVariant" variant="caption">
                {interpolate(t('coachAsk.remaining.option'), {
                  kcal: kcal(option.totals.calories),
                  protein: formatNumber(Math.round(option.totals.proteinG), language),
                })}
              </AppText>
              <AppButton
                onPress={() => apply(option.dishId)}
                testID={`ask-coach-swap-apply-${option.dishId}`}
                variant="stage-secondary"
              >
                {t('coachAsk.swap.apply')}
              </AppButton>
            </View>
          ))}
          {applied && applied !== 'plan' ? (
            <AppText
              accessibilityLiveRegion="polite"
              testID="ask-coach-swap-applied"
              tone="onStage"
            >
              {interpolate(t('coachAsk.swap.applied'), {
                slot: slotName(slot),
                dish: dishName(applied),
              })}
            </AppText>
          ) : null}
          <Why
            reason={interpolate(t('coachAsk.swap.why'), { slot: slotName(slot) })}
            rule={`${COACH_ASK_SWAP_RULE_VERSION} · ${MEAL_REBALANCE_RULE_VERSION}`}
            testID="ask-coach-swap"
          />
        </View>
      ) : null}
    </View>
  );
}

function SkipAnswerView({ today }: { today: CoachToday }) {
  const { spacing } = useTheme();
  const { language, t } = useLocalization();
  const [mode, setMode] = useState<'meal' | 'workout'>('meal');
  const [slot, setSlot] = useState<MealSlot | null>(null);
  const [omitted, setOmitted] = useState<MealSlot | null>(null);
  const kcal = (value: number) => formatKcalQuantity(value, language);
  const slotName = (value: MealSlot) => t(SLOT_LABEL[value]).toLocaleLowerCase(language);
  const weekday = (date: string) =>
    formatDate(new Date(`${date}T12:00:00`), language, { weekday: 'long' });
  const meal = slot && today.openSlots.includes(slot) ? today.skipMeal(slot) : null;

  return (
    <View style={{ gap: spacing.sm }} testID="ask-coach-skip">
      <View style={[styles.row, styles.wrap, { gap: spacing.sm }]}>
        {(['meal', 'workout'] as const).map((value) => (
          <AppButton
            key={value}
            accessibilityState={{ selected: mode === value }}
            onPress={() => setMode(value)}
            testID={`ask-coach-skip-${value}`}
            variant={mode === value ? 'primary' : 'stage-secondary'}
          >
            {t(value === 'meal' ? 'coachAsk.skip.meal' : 'coachAsk.skip.workout')}
          </AppButton>
        ))}
      </View>

      {mode === 'meal' ? (
        today.openSlots.length === 0 ? (
          <AppText tone="onStage">{t('coachAsk.skip.noOpenMeals')}</AppText>
        ) : (
          <View style={{ gap: spacing.sm }}>
            <View style={[styles.row, styles.wrap, { gap: spacing.sm }]}>
              {today.openSlots.map((value) => (
                <AppButton
                  key={value}
                  accessibilityState={{ selected: slot === value }}
                  onPress={() => setSlot(value)}
                  testID={`ask-coach-skip-slot-${value}`}
                  variant={slot === value ? 'primary' : 'stage-secondary'}
                >
                  {t(SLOT_LABEL[value])}
                </AppButton>
              ))}
            </View>
            {meal ? (
              <View style={{ gap: spacing.xs }} testID="ask-coach-skip-meal-answer">
                {meal.others.length > 0 ? (
                  <>
                    <AppText tone="onStage">
                      {interpolate(t('coachAsk.skip.others'), { slot: slotName(meal.slot) })}
                    </AppText>
                    {meal.others.map((other) => (
                      <AppText key={other.slot} tone="onStageVariant">
                        {interpolate(t('coachAsk.skip.otherMeal'), {
                          slot: t(SLOT_LABEL[other.slot]),
                          kcal: kcal(other.calories),
                        })}
                      </AppText>
                    ))}
                  </>
                ) : (
                  <AppText tone="onStage">{t('coachAsk.skip.last')}</AppText>
                )}
                {meal.belowFloor ? (
                  <AppText testID="ask-coach-skip-below-floor" tone="onStage">
                    {interpolate(t('coachAsk.skip.belowFloor'), {
                      kcal: kcal(meal.dayCalories),
                      floor: kcal(today.floorCalories),
                    })}
                  </AppText>
                ) : omitted === meal.slot ? (
                  <AppText
                    accessibilityLiveRegion="polite"
                    testID="ask-coach-skip-omitted"
                    tone="onStage"
                  >
                    {interpolate(t('coachAsk.skip.omitted'), { slot: slotName(meal.slot) })}
                  </AppText>
                ) : (
                  <AppButton
                    onPress={() => {
                      void useSkippedMealsStore.getState().skip(today.today, meal.slot);
                      setOmitted(meal.slot);
                    }}
                    testID="ask-coach-skip-omit"
                    variant="stage-secondary"
                  >
                    {interpolate(t('coachAsk.skip.omit'), { slot: slotName(meal.slot) })}
                  </AppButton>
                )}
                <Why
                  reason={interpolate(t('coachAsk.skip.mealWhy'), { slot: slotName(meal.slot) })}
                  rule={COACH_ASK_SKIP_RULE_VERSION}
                  testID="ask-coach-skip-meal"
                />
              </View>
            ) : null}
          </View>
        )
      ) : today.missedWorkouts.length === 0 ? (
        <AppText testID="ask-coach-skip-no-missed" tone="onStage">
          {t('coachAsk.skip.noMissed')}
        </AppText>
      ) : (
        <View style={{ gap: spacing.xs }} testID="ask-coach-skip-workout-answer">
          {today.missedWorkouts.map((missed) => (
            <AppText key={missed.date} testID={`ask-coach-missed-${missed.date}`} tone="onStage">
              {missed.answer.kind === 'moved'
                ? missed.answer.today
                  ? interpolate(t('coachAsk.skip.movedToday'), { from: weekday(missed.date) })
                  : interpolate(t('coachAsk.skip.moved'), {
                      from: weekday(missed.date),
                      to: weekday(missed.answer.to),
                    })
                : interpolate(t('coachAsk.skip.noRoom'), { from: weekday(missed.date) })}
            </AppText>
          ))}
          <AppButton
            onPress={() => router.navigate('/workouts')}
            testID="ask-coach-open-workouts"
            variant="stage-secondary"
          >
            {t('coachAsk.skip.openWorkouts')}
          </AppButton>
          <Why
            reason={t('coachAsk.skip.workoutWhy')}
            rule={`${COACH_ASK_SKIP_RULE_VERSION} · realtime-recalc@1.0.0 R3`}
            testID="ask-coach-skip-workout"
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  grow: { flex: 1 },
  row: { alignItems: 'center', flexDirection: 'row' },
  wrap: { flexWrap: 'wrap' },
});
