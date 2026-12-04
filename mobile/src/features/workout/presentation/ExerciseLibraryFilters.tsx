import { View } from 'react-native';

import { Choice } from '@/features/evaluation/presentation/evaluation-controls';
import { interpolate, type TranslationKey, useLocalization } from '@/shared/localization';
import { AppButton, AppText, AppTextInput } from '@/shared/presentation';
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

function ChipRow<T extends string>({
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
  const { spacing } = useTheme();
  const { t } = useLocalization();
  const chip = (value: T | null, label: string) => (
    <Choice
      accessibilityLabel={interpolate(t('workout.library.filterChipA11y'), {
        group: title,
        value: label,
      })}
      key={value ?? 'all'}
      label={label}
      onPress={() => onSelect(value)}
      role="radio"
      selected={selected === value}
      testID={`${testID}-${value ?? 'all'}`}
    />
  );
  return (
    <View accessibilityRole="radiogroup" style={{ gap: spacing.xs }} testID={testID}>
      <AppText tone="onStageVariant" variant="label">
        {title}
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {chip(null, t('workout.library.filterAll'))}
        {options.map((option) => chip(option, labelOf(option)))}
      </View>
    </View>
  );
}

/**
 * The library's search and filter chips (FEATURE-033): a name search, then one
 * chip per row for type, muscle group and equipment.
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
      <ChipRow
        labelOf={(type) => t(TYPE_KEYS[type])}
        onSelect={(type) => onChange({ ...filter, type })}
        options={EXERCISE_TYPES}
        selected={filter.type}
        testID="library-type"
        title={t('workout.library.filterType')}
      />
      <ChipRow
        labelOf={muscleLabel}
        onSelect={(muscle) => onChange({ ...filter, muscle })}
        options={muscles}
        selected={filter.muscle}
        testID="library-muscle"
        title={t('workout.library.filterMuscle')}
      />
      <ChipRow
        labelOf={(equipment) => t(EQUIPMENT_KEYS[equipment])}
        onSelect={(equipment) => onChange({ ...filter, equipment })}
        options={EQUIPMENT_CHIPS}
        selected={filter.equipment}
        testID="library-equipment"
        title={t('workout.library.filterEquipment')}
      />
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
