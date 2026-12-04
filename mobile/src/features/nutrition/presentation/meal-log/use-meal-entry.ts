import { useCallback, useEffect, useMemo, useState } from 'react';

import { localDayOf } from '@/shared/application/local-day';
import type { SupportedLanguage } from '@/shared/localization';

import { useDietaryPreferenceStore } from '../../application/dietary-preference.store';
import { useFoodLogStore } from '../../application/food-log.store';
import type { DietaryPreference } from '../../domain/dietary-preference';
import {
  isLoggingBlocked,
  matchFoodExclusion,
  type ExclusionMatch,
} from '../../domain/dietary-preference-match';
import type { FoodItem } from '../../domain/food-catalog';
import type { LoggedMealItem } from '../../domain/food-log';
import {
  amountFromServings,
  entryTotals,
  isValidAmount,
  mealEntryOutcome,
  parsePortionAmount,
  portionModes,
  servingsFromAmount,
  type MealEntryOutcome,
  type PortionMode,
  type PortionServing,
} from '../../domain/meal-entry';
import { MEAL_SLOTS, type MealMacros, type MealSlot } from '../../domain/meal-plan';
import { householdPieceGrams } from '../serving-amount';
import { useTodayRebalance } from '../use-today-rebalance';

/**
 * "Registrar lo que comí" (ADR-P053 Amendment 1): the meal being entered on
 * today's food log. Holds only the draft — the portions, units and running
 * total come from `domain/meal-entry.ts`; the save goes through the food-log
 * store in one transaction; what the Coach did is read back from the live
 * rebalance once the log has reloaded.
 */

export interface DraftLine {
  key: string;
  /** The saved meal item, or null for a food added in this draft. */
  itemId: string | null;
  catalogKey: string;
  /** The catalogue food (or snapshot) fields the name is shown from. */
  food: { catalogKey: string; name: string; brand?: string | null };
  serving: PortionServing;
  pieceGrams: number | null;
  perServing: MealMacros;
  modes: PortionMode[];
  mode: PortionMode;
  text: string;
  /** The saved serving count, for a saved item. */
  originalServings: number | null;
  /** True once the person changed the amount or the unit. */
  touched: boolean;
  /** A preference (not an allergy) the food matches: shown as a warning. */
  exclusion: ExclusionMatch | null;
}

export interface LineView extends DraftLine {
  amount: number | null;
  valid: boolean;
  servings: number | null;
  calories: number | null;
}

/** An amount as an editable field shows it, with the language's decimal mark. */
export function amountText(amount: number, language: SupportedLanguage): string {
  const text = String(Math.round(amount * 100) / 100);
  return language === 'es' ? text.replace('.', ',') : text;
}

/** The unit a saved portion reads best in: one that shows it exactly, else grams. */
function bestMode(modes: PortionMode[], servings: number, line: DraftLine): PortionMode {
  const exact = modes.find((mode) => {
    const amount = amountFromServings(mode, servings, line.serving, line.pieceGrams);
    const back =
      amount === null ? null : servingsFromAmount(mode, amount, line.serving, line.pieceGrams);
    return back !== null && Math.abs(back - servings) < 0.01;
  });
  return exact ?? (modes.includes('grams') ? 'grams' : (modes[0] ?? 'household'));
}

/** The first amount of a new food: one household unit, else one serving's grams or ml. */
function firstAmount(line: DraftLine, mode: PortionMode): number {
  if (mode === 'household') return 1;
  return amountFromServings(mode, 1, line.serving, line.pieceGrams) ?? 1;
}

function lineFromItem(item: LoggedMealItem, language: SupportedLanguage): DraftLine | null {
  if (!item.perServing) return null;
  const catalogKey = item.catalogKey ?? item.foodId;
  const serving: PortionServing = {
    amount: item.serving.amount,
    unit: item.serving.unit,
    grams: item.gramsPerServing ?? null,
  };
  const pieceGrams = householdPieceGrams(catalogKey);
  const modes = portionModes(serving, pieceGrams);
  if (modes.length === 0) return null;
  const base: DraftLine = {
    key: item.id,
    itemId: item.id,
    catalogKey,
    food: { catalogKey, name: item.name, brand: item.brand ?? null },
    serving,
    pieceGrams,
    perServing: item.perServing,
    modes,
    mode: modes[0],
    text: '',
    originalServings: item.servingCount,
    touched: false,
    exclusion: null,
  };
  const mode = bestMode(modes, item.servingCount, base);
  const amount = amountFromServings(mode, item.servingCount, serving, pieceGrams) ?? 0;
  return { ...base, mode, text: amountText(amount, language) };
}

function lineFromFood(
  food: FoodItem,
  brand: string | null,
  exclusion: ExclusionMatch | null,
  key: string,
  language: SupportedLanguage,
): DraftLine | null {
  const serving: PortionServing = {
    amount: food.servingSize.amount,
    unit: food.servingSize.unit,
    grams: food.servingSize.grams ?? null,
  };
  const pieceGrams = householdPieceGrams(food.id);
  const modes = portionModes(serving, pieceGrams);
  if (modes.length === 0) return null;
  const base: DraftLine = {
    key,
    itemId: null,
    catalogKey: food.id,
    food: { catalogKey: food.id, name: food.name, brand },
    serving,
    pieceGrams,
    perServing: {
      calories: food.calories,
      proteinG: food.proteinG,
      carbsG: food.carbsG,
      fatG: food.fatG,
    },
    modes,
    mode: modes[0],
    text: '',
    originalServings: null,
    touched: true,
    exclusion,
  };
  return { ...base, text: amountText(firstAmount(base, modes[0]), language) };
}

function viewOf(line: DraftLine): LineView {
  const amount = parsePortionAmount(line.text);
  const valid = isValidAmount(line.mode, amount);
  const servings = valid
    ? servingsFromAmount(line.mode, amount, line.serving, line.pieceGrams)
    : null;
  return {
    ...line,
    amount,
    valid: valid && servings !== null && servings > 0,
    servings,
    calories: servings === null ? null : Math.round(line.perServing.calories * servings),
  };
}

export type MealEntrySaveError = 'blocked' | 'failed';

export function useMealEntry(slot: MealSlot, language: SupportedLanguage) {
  const today = localDayOf(new Date());
  const status = useFoodLogStore((s) => s.status);
  const date = useFoodLogStore((s) => s.date);
  const items = useFoodLogStore((s) => s.items);
  const prefStatus = useDietaryPreferenceStore((s) => s.status);
  const preferences = useDietaryPreferenceStore((s) => s.preferences);
  const activePreferences: readonly DietaryPreference[] = useMemo(
    () => (prefStatus === 'ready' ? preferences : []),
    [prefStatus, preferences],
  );
  const rebalanced = useTodayRebalance();

  // Null until the person changes something: the meal as saved shows until then.
  const [draft, setDraft] = useState<DraftLine[] | null>(null);
  const [removed, setRemoved] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<MealEntrySaveError | null>(null);
  const [saved, setSaved] = useState(false);
  const [refused, setRefused] = useState<{ name: string; match: ExclusionMatch } | null>(null);
  const [nextKey, setNextKey] = useState(1);

  // The meal is entered on today's log.
  useEffect(() => {
    if (date !== today || status === 'idle') void useFoodLogStore.getState().load(today);
  }, [date, status, today]);
  useEffect(() => {
    if (prefStatus === 'idle') void useDietaryPreferenceStore.getState().load();
  }, [prefStatus]);

  const ready = status === 'ready' && date === today;

  // The saved foods of this meal: the draft starts from them (again after each save).
  const savedLines = useMemo(
    () =>
      ready
        ? items
            .filter((item) => item.mealType === slot)
            .flatMap((item) => lineFromItem(item, language) ?? [])
        : [],
    [ready, items, slot, language],
  );
  const lines = draft ?? savedLines;
  const setLines = useCallback(
    (change: (current: DraftLine[]) => DraftLine[]) =>
      setDraft((current) => change(current ?? savedLines)),
    [savedLines],
  );

  const views = useMemo(() => lines.map(viewOf), [lines]);
  const totals = useMemo(
    () =>
      entryTotals(
        views.flatMap((line) =>
          line.servings === null ? [] : [{ perServing: line.perServing, servings: line.servings }],
        ),
      ),
    [views],
  );

  const add = views.filter((line) => line.itemId === null);
  const update = views.filter(
    (line) =>
      line.itemId !== null &&
      line.touched &&
      line.servings !== null &&
      Math.abs(line.servings - (line.originalServings ?? 0)) > 0.0001,
  );
  const hasChanges = add.length > 0 || update.length > 0 || removed.length > 0;
  const allValid = views.every((line) => line.valid);
  const canSave = ready && hasChanges && allValid && !saving;

  const addFood = useCallback(
    (food: FoodItem, brand: string | null) => {
      setSaved(false);
      setSaveError(null);
      const match = matchFoodExclusion(food, activePreferences);
      if (isLoggingBlocked(match) && match) {
        setRefused({ name: food.name, match });
        return;
      }
      setRefused(null);
      const line = lineFromFood(food, brand, match, `new-${nextKey}`, language);
      setNextKey((value) => value + 1);
      if (line) setLines((current) => [...current, line]);
    },
    [activePreferences, language, nextKey, setLines],
  );

  const setText = useCallback(
    (key: string, text: string) => {
      setSaved(false);
      setLines((current) =>
        current.map((line) => (line.key === key ? { ...line, text, touched: true } : line)),
      );
    },
    [setLines],
  );

  const setMode = useCallback(
    (key: string, mode: PortionMode) => {
      setSaved(false);
      setLines((current) =>
        current.map((line) => {
          if (line.key !== key || line.mode === mode) return line;
          // The same portion, read in the new unit.
          const view = viewOf(line);
          const servings = view.servings ?? line.originalServings;
          const amount =
            servings === null
              ? null
              : amountFromServings(mode, servings, line.serving, line.pieceGrams);
          return {
            ...line,
            mode,
            text: amount === null ? line.text : amountText(amount, language),
          };
        }),
      );
    },
    [language, setLines],
  );

  const removeLine = useCallback(
    (key: string) => {
      setSaved(false);
      const itemId = lines.find((candidate) => candidate.key === key)?.itemId ?? null;
      if (itemId) setRemoved((ids) => [...ids, itemId]);
      setLines((current) => current.filter((candidate) => candidate.key !== key));
    },
    [lines, setLines],
  );

  const save = useCallback(async () => {
    if (!canSave) return;
    setSaving(true);
    setSaveError(null);
    const ok = await useFoodLogStore.getState().saveMeal({
      mealType: slot,
      add: add.map((line) => ({
        catalogKey: line.catalogKey,
        servingCount: line.servings as number,
      })),
      update: update.map((line) => ({
        id: line.itemId as string,
        servingCount: line.servings as number,
      })),
      remove: removed,
    });
    setSaving(false);
    if (ok) {
      // The reloaded log holds the meal as saved: the draft starts from it again.
      setSaved(true);
      setDraft(null);
      setRemoved([]);
    } else {
      setSaveError(useFoodLogStore.getState().writeError === 'blocked' ? 'blocked' : 'failed');
    }
  }, [add, canSave, removed, slot, update]);

  // What the Coach suggested for this meal today, as the plan card shows it.
  const suggested = useMemo(() => {
    if (!rebalanced) return null;
    const meal =
      rebalanced.rebalance.meals.find((candidate) => candidate.slot === slot) ??
      rebalanced.input?.meals.find((candidate) => candidate.slot === slot);
    return meal ?? null;
  }, [rebalanced, slot]);

  // O1: read once the saved meal is in the reloaded log.
  const outcome: MealEntryOutcome | null = useMemo(() => {
    if (!saved || !rebalanced?.input) return null;
    const planned = new Set(rebalanced.input.meals.map((meal) => meal.slot));
    const openSlots = MEAL_SLOTS.filter(
      (candidate) => planned.has(candidate) && !rebalanced.input?.closedSlots.has(candidate),
    ).length;
    return mealEntryOutcome({
      rebalance: rebalanced.rebalance,
      openSlots,
      mealsLogged: new Set(items.map((item) => item.mealType)).size,
    });
  }, [saved, rebalanced, items]);

  return {
    ready,
    lines: views,
    totals,
    suggested,
    refused,
    addFood,
    setText,
    setMode,
    removeLine,
    save,
    saving,
    saveError,
    saved,
    outcome,
    canSave,
    hasChanges,
    /** Saving now leaves the meal without food: it opens again. */
    emptiesMeal: views.length === 0 && removed.length > 0,
    activePreferences,
  };
}
