import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';

import {
  formatNumber,
  interpolate,
  type TranslationKey,
  useLocalization,
} from '@/shared/localization';
import { AppButton, AppText, Banner, Card, useStageSurface } from '@/shared/presentation';
import { useTheme } from '@/shared/theme';

import { exerciseDisplayName } from '../application/exercise-display.service';
import { useWorkoutStore } from '../application/workout.store';
import {
  isFiltering,
  type LibraryFilter,
  matchesBuiltIn,
  matchesCustom,
  NO_FILTER,
} from '../domain/exercise-library-filter';
import { customExerciseType, type ExerciseType } from '../domain/exercise-type';
import type { CustomExercise } from '../domain/workout';
import { listBuiltInExercises } from '../infrastructure/exercise-catalog.data';
import { builtInExerciseType } from '../infrastructure/exercise-types.data';
import { CustomExerciseForm } from './CustomExerciseForm';
import { CustomExerciseNote } from './CustomExerciseNote';
import { ExerciseLibraryFilters, TYPE_KEYS } from './ExerciseLibraryFilters';

/**
 * Bilingual exercise library for built-in and user-authored exercises. All
 * persistence remains local-first through the workout store; this presentation
 * layer translates labels only and preserves stable catalog/category identities
 * plus user-authored names and muscle groups.
 */

const BUILT_INS = listBuiltInExercises();
/** FEATURE-033: the catalog's muscle groups, for the Músculo chips. */
const MUSCLES: readonly string[] = [
  'chest',
  'back',
  'shoulders',
  'triceps',
  'quadriceps',
  'hamstrings',
  'glutes',
  'core',
  'full_body',
].filter((muscle) => BUILT_INS.some((exercise) => exercise.muscleGroup === muscle));
/** An untagged exercise is caught by `exercise-types.data.spec.ts`; Fuerza until then. */
const typeOfBuiltIn = (key: string): ExerciseType => builtInExerciseType(key) ?? 'STRENGTH';
const CATEGORY_KEYS: Readonly<Record<CustomExercise['category'], TranslationKey>> = {
  STRENGTH: 'workout.custom.categoryStrength',
  CARDIO: 'workout.custom.categoryCardio',
  FLEXIBILITY: 'workout.custom.categoryFlexibility',
  BODYWEIGHT: 'workout.custom.categoryBodyweight',
};
const MUSCLE_GROUP_KEYS: Readonly<Record<string, TranslationKey>> = {
  back: 'workout.muscle.back',
  chest: 'workout.muscle.chest',
  core: 'workout.muscle.core',
  full_body: 'workout.muscle.fullBody',
  glutes: 'workout.muscle.glutes',
  hamstrings: 'workout.muscle.hamstrings',
  quadriceps: 'workout.muscle.quadriceps',
  shoulders: 'workout.muscle.shoulders',
  triceps: 'workout.muscle.triceps',
};

function SyncBadge({ syncStatus }: { syncStatus: CustomExercise['syncStatus'] }) {
  const { t } = useLocalization();
  if (syncStatus === 'conflict') {
    return (
      <AppText
        variant="caption"
        tone="warning"
        accessibilityLabel={t('workout.library.syncConflict')}
      >
        {t('workout.library.syncConflict')}
      </AppText>
    );
  }
  if (syncStatus === 'pending') {
    return (
      <AppText
        variant="caption"
        tone="muted"
        accessibilityLabel={t('workout.library.syncPendingAccessibility')}
      >
        {t('workout.library.syncPending')}
      </AppText>
    );
  }
  return null;
}

export function ExerciseLibrary() {
  const theme = useTheme();
  const stage = useStageSurface();
  const { language, t } = useLocalization();
  const {
    status,
    customExercises,
    error,
    load,
    createCustomExercise,
    updateCustomExercise,
    removeCustomExercise,
    countRoutineReferences,
  } = useWorkoutStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [refCount, setRefCount] = useState<number | null>(null);
  const [filter, setFilter] = useState<LibraryFilter>(NO_FILTER);

  useEffect(() => {
    void load();
  }, [load]);

  // FEATURE-033: search either name (Spanish or the catalog's English) and the chips.
  const shownBuiltIns = useMemo(
    () =>
      BUILT_INS.filter((exercise) =>
        matchesBuiltIn(
          {
            names: [exerciseDisplayName(exercise.key, 'es'), exercise.name],
            type: typeOfBuiltIn(exercise.key),
            muscleGroup: exercise.muscleGroup,
            equipment: exercise.equipment,
          },
          filter,
        ),
      ),
    [filter],
  );
  const shownCustom = useMemo(
    () =>
      customExercises.filter((exercise) =>
        matchesCustom({ name: exercise.name, type: customExerciseType(exercise.category) }, filter),
      ),
    [customExercises, filter],
  );
  const filtering = isFiltering(filter);
  const shownCount = shownBuiltIns.length + shownCustom.length;

  const initialLoading = status === 'loading' && customExercises.length === 0;
  const saving = status === 'saving';
  const categoryLabel = (category: CustomExercise['category']): string =>
    t(CATEGORY_KEYS[category]);
  const typeLabel = (type: ExerciseType): string => t(TYPE_KEYS[type]);
  const builtInMuscleGroup = (muscleGroup: string): string => {
    const key = MUSCLE_GROUP_KEYS[muscleGroup];
    return key ? t(key) : muscleGroup;
  };

  const onAskDelete = async (id: string) => {
    setPendingDeleteId(id);
    setRefCount(null);
    setRefCount(await countRoutineReferences(id));
  };

  const onConfirmDelete = async (id: string) => {
    if (await removeCustomExercise(id)) {
      setPendingDeleteId(null);
      setRefCount(null);
    }
  };

  // Local database is dormant on Web (ADR-P019): render an honest, info-tone
  // bilingual state — no forms, lists, editing controls, or retry.
  if (status === 'web-unavailable') {
    return (
      <View style={{ gap: theme.spacing.lg }}>
        <View style={{ gap: theme.spacing.xs }}>
          <AppText tone="muted">{t('workout.library.subtitle')}</AppText>
        </View>
        <Banner title={t('workout.library.webUnavailableTitle')} tone="info">
          {t('workout.library.webUnavailableBody')}
        </Banner>
      </View>
    );
  }

  return (
    <View style={{ gap: theme.spacing.lg }}>
      <View style={{ gap: theme.spacing.xs }}>
        <AppText tone="muted">{t('workout.library.subtitle')}</AppText>
      </View>

      {error ? (
        <Banner title={t('workout.library.errorTitle')} tone="error">
          {t('workout.library.errorMessage')}
        </Banner>
      ) : null}

      <Card accessibilityLabel={t('workout.library.addAccessibility')}>
        <View style={{ gap: theme.spacing.md }}>
          <AppText variant="title">{t('workout.library.addTitle')}</AppText>
          <CustomExerciseForm
            existing={customExercises}
            saving={saving}
            onSubmit={createCustomExercise}
          />
        </View>
      </Card>

      <ExerciseLibraryFilters
        filter={filter}
        muscleLabel={builtInMuscleGroup}
        muscles={MUSCLES}
        onChange={setFilter}
      />
      {filtering ? (
        <AppText accessibilityLiveRegion="polite" testID="library-result-count" tone="muted">
          {shownCount === 0
            ? t('workout.library.noResults')
            : shownCount === 1
              ? t('workout.library.resultOne')
              : interpolate(t('workout.library.resultMany'), {
                  count: formatNumber(shownCount, language),
                })}
        </AppText>
      ) : null}

      {filtering && shownCustom.length === 0 ? null : (
        <View style={{ gap: theme.spacing.md }}>
          <AppText variant="title">{t('workout.library.yourExercises')}</AppText>
          {initialLoading ? (
            <AppText accessibilityLabel={t('workout.library.loadingAccessibility')}>
              {t('workout.library.loading')}
            </AppText>
          ) : customExercises.length === 0 ? (
            <AppText tone="muted">{t('workout.library.empty')}</AppText>
          ) : (
            shownCustom.map((exercise) => (
              <Card
                key={exercise.id}
                accessibilityLabel={`${t('workout.library.customAccessibility')}: ${exercise.name}`}
              >
                {editingId === exercise.id ? (
                  <View style={{ gap: theme.spacing.sm }}>
                    <AppText variant="title">{t('workout.library.editTitle')}</AppText>
                    <CustomExerciseForm
                      initial={exercise}
                      existing={customExercises}
                      saving={saving}
                      onSubmit={(input) => updateCustomExercise(exercise.id, input)}
                      onDone={() => setEditingId(null)}
                      onCancel={() => setEditingId(null)}
                    />
                  </View>
                ) : (
                  <View style={{ gap: theme.spacing.sm }}>
                    <AppText variant="label">{exercise.name}</AppText>
                    <AppText variant="caption" tone="muted">
                      {exercise.muscleGroup} · {categoryLabel(exercise.category)}
                    </AppText>
                    <SyncBadge syncStatus={exercise.syncStatus} />
                    <CustomExerciseNote />
                    <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
                      <AppButton
                        accessibilityLabel={`${t('workout.library.editAccessibility')} ${exercise.name}`}
                        testID={`custom-edit-${exercise.id}`}
                        variant="secondary"
                        onPress={() => setEditingId(exercise.id)}
                      >
                        {t('workout.library.edit')}
                      </AppButton>
                      <AppButton
                        accessibilityLabel={`${t('workout.library.deleteAccessibility')} ${exercise.name}`}
                        testID={`custom-delete-${exercise.id}`}
                        variant="text"
                        onPress={() => void onAskDelete(exercise.id)}
                      >
                        {t('workout.library.delete')}
                      </AppButton>
                    </View>

                    {pendingDeleteId === exercise.id ? (
                      <View
                        style={{
                          gap: theme.spacing.sm,
                          marginTop: theme.spacing.xs,
                          borderColor: stage ? theme.colors.glassBorder : theme.colors.outline,
                          borderRadius: theme.radius.medium,
                          borderWidth: 1,
                          padding: theme.spacing.sm,
                        }}
                      >
                        <AppText variant="caption">
                          {refCount === null
                            ? t('workout.library.checkingUsage')
                            : refCount > 0
                              ? `${t('workout.library.usedIn')} ${formatNumber(refCount, language)} ${t(refCount === 1 ? 'workout.library.routineOne' : 'workout.library.routineMany')} — ${t('workout.library.referencePreserved')}`
                              : t('workout.library.notUsed')}
                        </AppText>
                        {/* BUG-026: wraps so "Cancel" is never clipped at large text. */}
                        <View
                          style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}
                        >
                          <AppButton
                            accessibilityLabel={`${t('workout.library.confirmDeleteAccessibility')} ${exercise.name}`}
                            testID={`custom-delete-confirm-${exercise.id}`}
                            loading={saving}
                            onPress={() => void onConfirmDelete(exercise.id)}
                          >
                            {t('workout.library.confirmDelete')}
                          </AppButton>
                          <AppButton
                            accessibilityLabel={t('workout.library.cancelDeleteAccessibility')}
                            testID={`custom-delete-cancel-${exercise.id}`}
                            variant="text"
                            onPress={() => {
                              setPendingDeleteId(null);
                              setRefCount(null);
                            }}
                          >
                            {t('workout.custom.cancel')}
                          </AppButton>
                        </View>
                      </View>
                    ) : null}
                  </View>
                )}
              </Card>
            ))
          )}
        </View>
      )}

      {filtering && shownBuiltIns.length === 0 ? null : (
        <View style={{ gap: theme.spacing.md }}>
          <AppText variant="title">{t('workout.library.builtInTitle')}</AppText>
          <AppText variant="caption" tone="muted">
            {t('workout.library.builtInDescription')}
          </AppText>
          {shownBuiltIns.map((exercise) => {
            const displayName = exerciseDisplayName(exercise.key, language);
            return (
              <Card
                key={exercise.id}
                accessibilityLabel={`${t('workout.library.builtInAccessibility')}: ${displayName}`}
              >
                <View style={{ gap: theme.spacing.xs }}>
                  <AppText variant="label">{displayName}</AppText>
                  <AppText variant="caption" tone="muted">
                    {builtInMuscleGroup(exercise.muscleGroup)} ·{' '}
                    {typeLabel(typeOfBuiltIn(exercise.key))}
                  </AppText>
                </View>
              </Card>
            );
          })}
        </View>
      )}
    </View>
  );
}
