import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Choice } from '@/features/evaluation/presentation/evaluation-controls';
// Direct import: the barrel would also load the subscription store composition.
import { SubscriptionRequiredNotice } from '@/features/subscriptions/presentation/SubscriptionRequiredNotice';
import {
  formatKcalQuantity,
  formatQuantity,
  interpolate,
  type TranslationKey,
  useLocalization,
} from '@/shared/localization';
import {
  AppButton,
  AppText,
  AppTextInput,
  Banner,
  GlassCard,
  usePaidWriteDisabled,
} from '@/shared/presentation';
import { useTheme } from '@/shared/theme';

import { loggedFoodName } from '../../application/food-display.service';
import {
  foodItemFromCanonical,
  type RemoteFoodFailure,
  remoteFoodFailureOf,
  saveChosenFood,
} from '../../application/remote-food.service';
import { PORTION_LIMITS, type MealEntryOutcome, type PortionMode } from '../../domain/meal-entry';
import type { MealSlot } from '../../domain/meal-plan';
import { dishNameKeyFor } from '../dish-name';
import { CustomFoodForm } from '../food-log/CustomFoodForm';
import { ExclusionWarning } from '../food-log/FoodLogAddForm';
import { LocalFoodResults } from '../food-log/LocalFoodResults';
import { RemoteFoodResults } from '../food-log/RemoteFoodResults';
import { useFoodSearch } from '../food-log/use-food-search';
import { SLOT_KEY } from '../meal-plan-day';
import { unitName } from '../serving-amount';
import { type LineView, useMealEntry } from './use-meal-entry';

const MODE_KEY: Record<Exclude<PortionMode, 'household'>, TranslationKey> = {
  grams: 'nutrition.mealLog.mode.grams',
  ml: 'nutrition.mealLog.mode.ml',
};

const UNIT_SHORT_KEY: Record<Exclude<PortionMode, 'household'>, TranslationKey> = {
  grams: 'nutrition.unit.g',
  ml: 'nutrition.unit.ml',
};

const OUTCOME_KEY: Record<MealEntryOutcome['kind'], TranslationKey> = {
  adjusted: 'nutrition.mealLog.outcome.adjusted',
  covered: 'nutrition.mealLog.outcome.covered',
  unchanged: 'nutrition.mealLog.outcome.unchanged',
  dayOver: 'nutrition.mealLog.outcome.dayOver',
  dayUnder: 'nutrition.mealLog.outcome.dayUnder',
  dayOnTarget: 'nutrition.mealLog.outcome.dayOnTarget',
  dayLogged: 'nutrition.mealLog.outcome.dayLogged',
};

/**
 * "Registrar lo que comí" (ADR-P053 Amendment 1): the meal the person ate
 * instead of the suggested one, food by food, each in grams, ml or its
 * household unit, with the running total. Saving closes the meal
 * ("Registrado"), queues it for sync and lets the Coach re-plan the rest of
 * today; reopened from the meal card, the same screen edits or removes the
 * saved foods.
 */
export function MealLogScreen({ slot }: { slot: MealSlot }) {
  const theme = useTheme();
  const { spacing } = theme;
  const { language, t } = useLocalization();
  const disabled = usePaidWriteDisabled();
  const entry = useMealEntry(slot, language);
  const slotLabel = t(SLOT_KEY[slot]);
  const [query, setQuery] = useState('');
  const [showCustom, setShowCustom] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addProblem, setAddProblem] = useState<RemoteFoodFailure | null>(null);
  const { local, brands, remote, remoteStatus } = useFoodSearch(query, language, !disabled);

  const nameOf = (food: { catalogKey: string; name: string; brand?: string | null }) =>
    loggedFoodName(
      { catalogKey: food.catalogKey, name: food.name, brand: food.brand ?? null },
      language,
    );

  const clearSearch = () => {
    setQuery('');
    setShowCustom(false);
    setAddProblem(null);
  };

  const suggestedTitle = entry.suggested
    ? (() => {
        const key = dishNameKeyFor(entry.suggested.dishId);
        return key
          ? t(key)
          : entry.suggested.foods
              .map((food) => loggedFoodName({ catalogKey: food.foodId, name: food.name }, language))
              .join(' · ');
      })()
    : null;

  return (
    <View style={{ gap: spacing.md }} testID="meal-log">
      <AppText accessibilityRole="header" tone="onStage" variant="title">
        {interpolate(t('nutrition.mealLog.heading'), { meal: slotLabel })}
      </AppText>
      {entry.suggested && suggestedTitle ? (
        <AppText tone="onStageVariant" testID="meal-log-suggested" variant="caption">
          {interpolate(t('nutrition.mealLog.suggested'), {
            dish: suggestedTitle,
            kcal: formatKcalQuantity(entry.suggested.totals.calories, language),
          })}
        </AppText>
      ) : null}

      {entry.saved ? (
        <Banner title={t('nutrition.mealLog.saved')} tone="success">
          {entry.outcome ? <OutcomeText outcome={entry.outcome} /> : null}
        </Banner>
      ) : null}

      <GlassCard style={{ gap: spacing.md, padding: spacing.lg }} testID="meal-log-lines">
        <AppText accessibilityRole="header" tone="onStage" variant="panelTitle">
          {t('nutrition.mealLog.whatIAte')}
        </AppText>
        {entry.lines.length === 0 ? (
          <AppText tone="onStageVariant" testID="meal-log-empty" variant="caption">
            {t('nutrition.mealLog.empty')}
          </AppText>
        ) : null}
        {entry.lines.map((line) => (
          <LineRow
            disabled={disabled}
            key={line.key}
            line={line}
            name={nameOf(line.food)}
            onMode={(mode) => entry.setMode(line.key, mode)}
            onRemove={() => entry.removeLine(line.key)}
            onText={(text) => entry.setText(line.key, text)}
          />
        ))}
        <View
          accessibilityLiveRegion="polite"
          style={[
            styles.totals,
            { borderTopColor: theme.colors.glassBorder, paddingTop: spacing.sm },
          ]}
          testID="meal-log-totals"
        >
          <AppText tone="onStage" variant="label">
            {interpolate(t('nutrition.mealLog.total'), {
              kcal: formatKcalQuantity(entry.totals.calories, language),
            })}
          </AppText>
          <AppText tone="onStageVariant" variant="caption">
            {t('nutrition.plan.protein')} {formatQuantity(entry.totals.proteinG, 'g', language)} ·{' '}
            {t('nutrition.plan.carbs')} {formatQuantity(entry.totals.carbsG, 'g', language)} ·{' '}
            {t('nutrition.plan.fat')} {formatQuantity(entry.totals.fatG, 'g', language)}
          </AppText>
          {entry.suggested ? (
            <AppText tone="onStageVariant" testID="meal-log-vs-suggested" variant="caption">
              {interpolate(t('nutrition.mealLog.vsSuggested'), {
                kcal: formatKcalQuantity(entry.suggested.totals.calories, language),
              })}
            </AppText>
          ) : null}
        </View>
      </GlassCard>

      {disabled ? null : (
        <GlassCard style={{ gap: spacing.sm, padding: spacing.lg }} testID="meal-log-add">
          <AppText accessibilityRole="header" tone="onStage" variant="panelTitle">
            {t('nutrition.mealLog.addTitle')}
          </AppText>
          <AppTextInput
            accessibilityLabel={t('nutrition.log.searchAccessibility')}
            appearance="stage"
            autoCorrect={false}
            onChangeText={(text) => {
              setQuery(text);
              setAddProblem(null);
            }}
            placeholder={t('nutrition.log.searchPlaceholder')}
            testID="meal-log-search"
            value={query}
          />
          <LocalFoodResults
            disabled={adding}
            displayName={(food) =>
              nameOf({ catalogKey: food.id, name: food.name, brand: brands[food.id] ?? null })
            }
            onChoose={(food) => {
              entry.addFood(food, brands[food.id] ?? null);
              clearSearch();
            }}
            results={local}
          />
          {!showCustom ? (
            <RemoteFoodResults
              disabled={adding}
              onChoose={(result) => {
                // A server food is saved on the phone (shared catalogue) when added.
                setAdding(true);
                setAddProblem(null);
                saveChosenFood(result)
                  .then((food) => {
                    entry.addFood(foodItemFromCanonical(food), result.brand);
                    clearSearch();
                  })
                  .catch((error: unknown) => setAddProblem(remoteFoodFailureOf(error)))
                  .finally(() => setAdding(false));
              }}
              query={query.trim()}
              results={remote}
              status={remoteStatus}
            />
          ) : null}
          {query.trim() &&
          local.length === 0 &&
          remote.length === 0 &&
          remoteStatus !== 'loading' ? (
            <AppText tone="onStageVariant" testID="meal-log-no-results">
              {t('nutrition.log.noResults')}
            </AppText>
          ) : null}
          {query.trim() && !showCustom ? (
            <AppButton
              onPress={() => setShowCustom(true)}
              testID="meal-log-custom-open"
              variant="stage-secondary"
            >
              {t('nutrition.custom.open')}
            </AppButton>
          ) : null}
          {showCustom ? (
            <CustomFoodForm
              initialName={query}
              offline={remoteStatus === 'offline'}
              onCancel={() => setShowCustom(false)}
              onCreated={(food) => {
                entry.addFood(foodItemFromCanonical(food), null);
                clearSearch();
              }}
            />
          ) : null}
          {addProblem === 'subscription' ? (
            <SubscriptionRequiredNotice outcome="not-saved" testID="meal-log-add-subscription" />
          ) : addProblem ? (
            <Banner
              title={t(
                addProblem === 'offline'
                  ? 'nutrition.search.saveOffline'
                  : 'nutrition.search.saveError',
              )}
              tone="error"
            />
          ) : null}
        </GlassCard>
      )}

      {entry.refused ? (
        <ExclusionWarning
          foodName={nameOf({ catalogKey: '', name: entry.refused.name })}
          match={entry.refused.match}
        />
      ) : null}
      {entry.emptiesMeal ? (
        <AppText tone="onStageVariant" testID="meal-log-empties" variant="caption">
          {t('nutrition.mealLog.emptiesMeal')}
        </AppText>
      ) : null}
      {entry.saveError ? (
        <Banner
          title={t(
            entry.saveError === 'blocked'
              ? 'nutrition.mealLog.errorBlocked'
              : 'nutrition.mealLog.errorFailed',
          )}
          tone="error"
        />
      ) : null}

      <AppButton
        accessibilityLabel={interpolate(t('nutrition.mealLog.saveA11y'), { meal: slotLabel })}
        disabled={disabled || !entry.canSave}
        loading={entry.saving}
        onPress={() => void entry.save()}
        testID="meal-log-save"
      >
        {t('nutrition.mealLog.save')}
      </AppButton>
      <AppButton
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/nutrition'))}
        testID="meal-log-done"
        variant="stage-secondary"
      >
        {t('nutrition.mealLog.done')}
      </AppButton>
    </View>
  );
}

function OutcomeText({ outcome }: { outcome: MealEntryOutcome }) {
  const { language, t } = useLocalization();
  const values: Record<string, string> = {};
  if (outcome.kind === 'adjusted') {
    const names = outcome.meals.map((slot) => t(SLOT_KEY[slot]).toLowerCase());
    values.meals =
      names.length > 1
        ? `${names.slice(0, -1).join(', ')} ${t('nutrition.mealLog.and')} ${names[names.length - 1]}`
        : (names[0] ?? '');
  }
  if (outcome.kind === 'dayOver' || outcome.kind === 'dayUnder') {
    values.kcal = formatKcalQuantity(outcome.kcal, language);
  }
  const unplaced = outcome.kind === 'adjusted' ? outcome.unplacedCalories : 0;
  return (
    <AppText testID={`meal-log-outcome-${outcome.kind}`}>
      {interpolate(t(OUTCOME_KEY[outcome.kind]), values)}
      {unplaced > 0
        ? ` ${interpolate(t('nutrition.rebalance.unplaced'), {
            kcal: formatKcalQuantity(unplaced, language),
          })}`
        : ''}
    </AppText>
  );
}

function LineRow({
  line,
  name,
  disabled,
  onText,
  onMode,
  onRemove,
}: {
  line: LineView;
  name: string;
  disabled: boolean;
  onText: (text: string) => void;
  onMode: (mode: PortionMode) => void;
  onRemove: () => void;
}) {
  const theme = useTheme();
  const { spacing } = theme;
  const { language, t } = useLocalization();
  const unitOf = (mode: PortionMode, amount: number): string =>
    mode === 'household'
      ? (unitName(line.pieceGrams !== null ? 'piece' : line.serving.unit, amount, t) ??
        line.serving.unit)
      : t(UNIT_SHORT_KEY[mode]);
  const modeLabel = (mode: PortionMode): string =>
    mode === 'household' ? unitOf('household', 2) : t(MODE_KEY[mode]);
  const shownUnit = unitOf(line.mode, line.amount ?? 1);
  const limits = PORTION_LIMITS[line.mode];

  return (
    <View style={{ gap: spacing.xs }} testID={`meal-log-line-${line.key}`}>
      <View style={[styles.row, { gap: spacing.sm }]}>
        <AppText style={styles.grow} tone="onStage" variant="label">
          {name}
        </AppText>
        <AppText tone="onStageVariant" testID={`meal-log-line-kcal-${line.key}`} variant="caption">
          {line.calories === null ? '—' : formatKcalQuantity(line.calories, language)}
        </AppText>
      </View>
      {line.modes.length > 1 ? (
        <View accessibilityRole="radiogroup" style={[styles.row, styles.wrap, { gap: spacing.sm }]}>
          {line.modes.map((mode) => (
            <Choice
              accessibilityLabel={interpolate(t('nutrition.mealLog.unitA11y'), {
                food: name,
                unit: modeLabel(mode),
              })}
              key={mode}
              label={modeLabel(mode)}
              onPress={() => (disabled ? undefined : onMode(mode))}
              role="radio"
              selected={line.mode === mode}
              testID={`meal-log-mode-${line.key}-${mode}`}
            />
          ))}
        </View>
      ) : null}
      {disabled ? (
        // Read-only: the saved portion stays visible, locked (ADR-P034 Amendment A).
        <AppText tone="onStageVariant" testID={`meal-log-amount-${line.key}`} variant="caption">
          {`${line.text} ${shownUnit}`}
        </AppText>
      ) : (
        <View style={[styles.row, { gap: spacing.sm }]}>
          <View style={styles.grow}>
            <AppTextInput
              accessibilityLabel={interpolate(t('nutrition.mealLog.amountA11y'), {
                food: name,
                unit: shownUnit,
              })}
              appearance="stage"
              insetEnd={theme.spacing.x5l + theme.spacing.lg}
              keyboardType="decimal-pad"
              onChangeText={onText}
              testID={`meal-log-amount-${line.key}`}
              value={line.text}
            />
            <View pointerEvents="none" style={[styles.unit, { right: spacing.md }]}>
              <AppText style={{ color: theme.colors.fieldIcon }} variant="label">
                {shownUnit}
              </AppText>
            </View>
          </View>
          <Pressable
            accessibilityLabel={`${t('nutrition.log.removeAccessibility')} ${name}`}
            accessibilityRole="button"
            hitSlop={4}
            onPress={onRemove}
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: theme.spacing.x5l,
              minWidth: theme.spacing.x5l,
              paddingHorizontal: spacing.sm,
            }}
            testID={`meal-log-remove-${line.key}`}
          >
            <AppText style={{ color: theme.colors.linkOnStage }} variant="label">
              {t('nutrition.log.remove')}
            </AppText>
          </Pressable>
        </View>
      )}
      {line.valid || disabled ? null : (
        <AppText testID={`meal-log-invalid-${line.key}`} tone="errorOnStage" variant="caption">
          {interpolate(t('nutrition.mealLog.invalid'), {
            min: String(limits.min).replace('.', language === 'es' ? ',' : '.'),
            max: String(limits.max),
            unit: unitOf(line.mode, limits.max),
          })}
        </AppText>
      )}
      {line.exclusion ? <ExclusionWarning foodName={name} match={line.exclusion} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1, minWidth: 0 },
  row: { alignItems: 'center', flexDirection: 'row' },
  totals: { borderTopWidth: StyleSheet.hairlineWidth, gap: 2 },
  unit: { bottom: 0, justifyContent: 'center', position: 'absolute', top: 0 },
  wrap: { flexWrap: 'wrap' },
});
