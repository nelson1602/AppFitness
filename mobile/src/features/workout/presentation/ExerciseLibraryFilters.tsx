import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Choice } from '@/features/evaluation/presentation/evaluation-controls';
import { interpolate, type TranslationKey, useLocalization } from '@/shared/localization';
import {
  AppButton,
  AppText,
  AppTextInput,
  Icon,
  useReducedMotion,
  withAlpha,
} from '@/shared/presentation';
import { useTheme } from '@/shared/theme';

import {
  EQUIPMENT_CHIPS,
  type EquipmentChip,
  isFiltering,
  type LibraryFilter,
  NO_FILTER,
} from '../domain/exercise-library-filter';
import { EXERCISE_TYPES, type ExerciseType } from '../domain/exercise-type';

export const TYPE_KEYS: Readonly<Record<ExerciseType, TranslationKey>> = {
  STRENGTH: 'workout.type.strength',
  CARDIO: 'workout.type.cardio',
  ENDURANCE: 'workout.type.endurance',
  MOBILITY: 'workout.type.mobility',
  CORE: 'workout.type.core',
};

const EQUIPMENT_KEYS: Readonly<Record<EquipmentChip, TranslationKey>> = {
  barbell: 'workout.equipment.barbell',
  dumbbell: 'workout.equipment.dumbbell',
  kettlebell: 'workout.equipment.kettlebell',
  machine: 'workout.equipment.machine',
  cable: 'workout.equipment.cable',
  band: 'workout.equipment.band',
  bodyweight: 'workout.equipment.bodyweight',
};

/**
 * One compact filter dropdown: the group's name over its value ("Todos" until
 * one is picked). Tapping opens a sheet of one-of options; once a value is
 * picked an ✕ beside it clears that filter in one tap.
 */
function FilterDropdown<T extends string>({
  title,
  options,
  selected,
  labelOf,
  onSelect,
  testID,
}: {
  title: string;
  options: readonly T[];
  selected: T | null;
  labelOf: (option: T) => string;
  onSelect: (option: T | null) => void;
  testID: string;
}) {
  const theme = useTheme();
  const { colors, spacing } = theme;
  const { t } = useLocalization();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const all = t('workout.library.filterAll');
  const current = selected === null ? all : labelOf(selected);
  const pick = (value: T | null) => {
    onSelect(value);
    setOpen(false);
  };
  const option = (value: T | null, label: string) => (
    <Choice
      accessibilityLabel={interpolate(t('workout.library.filterChipA11y'), {
        group: title,
        value: label,
      })}
      key={value ?? 'all'}
      label={label}
      onPress={() => pick(value)}
      role="radio"
      selected={selected === value}
      testID={`${testID}-${value ?? 'all'}`}
    />
  );

  return (
    <View
      style={{
        alignItems: 'center',
        backgroundColor: withAlpha(colors.onStage, 0.06),
        borderColor: selected === null ? withAlpha(colors.onStage, 0.3) : colors.accentCyan,
        borderRadius: theme.radius.field,
        borderWidth: selected === null ? 1 : 2,
        flex: 1,
        flexDirection: 'row',
        minWidth: 0,
      }}
    >
      <Pressable
        accessibilityLabel={interpolate(t('workout.library.filterChipA11y'), {
          group: title,
          value: current,
        })}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(true)}
        style={{
          alignItems: 'center',
          flex: 1,
          flexDirection: 'row',
          gap: spacing.xs,
          minHeight: theme.spacing.x5l,
          paddingLeft: spacing.sm,
          paddingRight: selected === null ? spacing.sm : 0,
          paddingVertical: spacing.xs,
        }}
        testID={testID}
      >
        <View style={{ flex: 1 }}>
          <AppText numberOfLines={1} tone="onStageVariant" variant="caption">
            {title}
          </AppText>
          <AppText numberOfLines={1} testID={`${testID}-value`} tone="onStage" variant="label">
            {current}
          </AppText>
        </View>
        {selected === null ? <Icon color={colors.onStage} name="chevron" size={14} /> : null}
      </Pressable>
      {selected === null ? null : (
        <Pressable
          accessibilityLabel={interpolate(t('workout.library.clearOneA11y'), { group: title })}
          accessibilityRole="button"
          onPress={() => onSelect(null)}
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: theme.spacing.x5l,
            minWidth: theme.spacing.x5l,
          }}
          testID={`${testID}-clear`}
        >
          <Icon color={colors.onStage} name="x" size={16} />
        </Pressable>
      )}
      {open ? (
        <Modal
          animationType={reduceMotion ? 'none' : 'slide'}
          onRequestClose={() => setOpen(false)}
          statusBarTranslucent
          transparent
          visible
        >
          <View style={[styles.scrim, { backgroundColor: withAlpha(colors.stage, 0.75) }]}>
            <View
              accessibilityViewIsModal
              style={{
                backgroundColor: colors.stageDeep,
                borderColor: colors.glassBorder,
                borderTopLeftRadius: theme.radius.sheet,
                borderTopRightRadius: theme.radius.sheet,
                borderWidth: 1,
                gap: spacing.lg,
                maxHeight: '80%',
                paddingBottom: spacing.x3l,
                paddingHorizontal: spacing.lg,
                paddingTop: spacing.lg,
              }}
              testID={`${testID}-sheet`}
            >
              <AppText accessibilityRole="header" tone="onStage" variant="title">
                {title}
              </AppText>
              <ScrollView>
                <View
                  accessibilityLabel={title}
                  accessibilityRole="radiogroup"
                  style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}
                >
                  {option(null, all)}
                  {options.map((value) => option(value, labelOf(value)))}
                </View>
              </ScrollView>
              <AppButton
                onPress={() => setOpen(false)}
                testID={`${testID}-close`}
                variant="stage-secondary"
              >
                {t('workout.library.closeFilter')}
              </AppButton>
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

/**
 * The library's search and filters (FEATURE-033): a name search, then one row
 * of three compact dropdowns for type, muscle group and equipment.
 */
export function ExerciseLibraryFilters({
  filter,
  onChange,
  muscles,
  muscleLabel,
}: {
  filter: LibraryFilter;
  onChange: (next: LibraryFilter) => void;
  /** The muscle groups the catalog has, in display order. */
  muscles: readonly string[];
  muscleLabel: (muscle: string) => string;
}) {
  const { spacing } = useTheme();
  const { t } = useLocalization();
  return (
    <View style={{ gap: spacing.md }} testID="library-filters">
      <AppTextInput
        accessibilityLabel={t('workout.library.searchLabel')}
        appearance="stage"
        autoCorrect={false}
        onChangeText={(query) => onChange({ ...filter, query })}
        placeholder={t('workout.library.searchPlaceholder')}
        testID="library-search"
        value={filter.query}
      />
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <FilterDropdown
          labelOf={(type) => t(TYPE_KEYS[type])}
          onSelect={(type) => onChange({ ...filter, type })}
          options={EXERCISE_TYPES}
          selected={filter.type}
          testID="library-type"
          title={t('workout.library.filterType')}
        />
        <FilterDropdown
          labelOf={muscleLabel}
          onSelect={(muscle) => onChange({ ...filter, muscle })}
          options={muscles}
          selected={filter.muscle}
          testID="library-muscle"
          title={t('workout.library.filterMuscle')}
        />
        <FilterDropdown
          labelOf={(equipment) => t(EQUIPMENT_KEYS[equipment])}
          onSelect={(equipment) => onChange({ ...filter, equipment })}
          options={EQUIPMENT_CHIPS}
          selected={filter.equipment}
          testID="library-equipment"
          title={t('workout.library.filterEquipment')}
        />
      </View>
      {isFiltering(filter) ? (
        <View style={{ flexDirection: 'row' }}>
          <AppButton
            onPress={() => onChange(NO_FILTER)}
            testID="library-clear-filters"
            variant="stage-secondary"
          >
            {t('workout.library.clearFilters')}
          </AppButton>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    justifyContent: 'flex-end',
  },
});
