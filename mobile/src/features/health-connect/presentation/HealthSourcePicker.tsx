import { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

import { interpolate, useLocalization } from '@/shared/localization';
import { AppText } from '@/shared/presentation';
import { useTheme } from '@/shared/theme';

import { useHealthConnectStore } from '../application/health-connect.store';
import { sourceLabelMap } from '../domain/data-source';

const AUTO = 'auto';

/**
 * Perfil → "Fuente de datos" (ADR-P048 amendment): which app's data the card
 * and the iCoach read. "Automática" (the default) or one of the apps that
 * wrote data today; the pick is kept on the phone per account. Radio pills,
 * as the language selector draws them on the stage (BUG-039 Web semantics).
 * Apps show readable names only; package names appear solely under the
 * collapsed "Detalles técnicos" (BUG-061).
 */
export function HealthSourcePicker() {
  const theme = useTheme();
  const { t } = useLocalization();
  const sources = useHealthConnectStore((s) => s.sources);
  const source = useHealthConnectStore((s) => s.source);
  const picked = useHealthConnectStore((s) => s.pickedSource);
  const [saving, setSaving] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const isWeb = Platform.OS === 'web';

  if (source === null && sources.length === 0) return null;

  // A pick with no data today stays listed, so it remains visible and selected.
  const packages = sources.map((origin) => origin.packageName);
  if (picked !== null && !packages.includes(picked)) packages.push(picked);
  const names = sourceLabelMap(source !== null ? [...packages, source] : packages, {
    honor: t('profile.source.honor'),
    phone: t('profile.source.phone'),
    other: t('profile.source.other'),
  });
  const label = (packageName: string) => names.get(packageName) ?? t('profile.source.other');
  const detailPackages =
    source !== null && !packages.includes(source) ? [source, ...packages] : packages;
  const options = [
    { value: AUTO, text: t('profile.source.auto') },
    ...packages.map((packageName) => ({ value: packageName, text: label(packageName) })),
  ];
  const selectedValue = picked ?? AUTO;

  const select = async (value: string) => {
    setSaving(true);
    try {
      await useHealthConnectStore.getState().setSource(value === AUTO ? null : value);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={{ gap: theme.spacing.sm }} testID="profile-health-source">
      {source !== null ? (
        <AppText tone="onStage" testID="profile-health-source-current" variant="label">
          {interpolate(t('profile.source.current'), { source: label(source) })}
        </AppText>
      ) : null}
      <AppText tone="onStageVariant" variant="caption">
        {t('profile.source.hint')}
      </AppText>
      <View
        accessibilityLabel={t('profile.source.title')}
        accessibilityRole="radiogroup"
        style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}
      >
        {options.map(({ value, text }) => {
          const selected = value === selectedValue;
          return (
            <Pressable
              key={value}
              accessibilityLabel={`${t('profile.source.title')}: ${text}`}
              accessibilityRole="radio"
              accessibilityState={{ disabled: saving, selected }}
              aria-checked={isWeb ? selected : undefined}
              disabled={saving}
              onPress={() => void select(value)}
              style={{
                // Selected: solid fill and a heavier border, not colour alone.
                backgroundColor: selected
                  ? theme.colors.choiceSelectedFill
                  : theme.colors.glassFill,
                borderColor: selected ? theme.colors.choiceSelectedFill : theme.colors.glassBorder,
                borderRadius: theme.radius.field,
                borderWidth: selected ? 2 : 1,
                justifyContent: 'center',
                minHeight: theme.spacing.x5l,
                paddingHorizontal: theme.spacing.md,
              }}
              testID={`profile-health-source-${value}`}
            >
              <AppText
                style={{
                  color: selected ? theme.colors.onChoiceSelected : theme.colors.onStage,
                }}
                variant="label"
              >
                {text}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: detailsOpen }}
        onPress={() => setDetailsOpen((open) => !open)}
        style={{
          alignSelf: 'flex-start',
          justifyContent: 'center',
          minHeight: theme.spacing.x5l,
          minWidth: theme.spacing.x5l,
        }}
        testID="profile-health-source-details-toggle"
      >
        <AppText tone="linkOnStage" variant="caption">
          {t('profile.source.details')}
        </AppText>
      </Pressable>
      {detailsOpen ? (
        <View style={{ gap: theme.spacing.xs }} testID="profile-health-source-details">
          {detailPackages.map((packageName) => (
            <AppText
              key={packageName}
              selectable
              testID={`profile-health-source-details-${packageName}`}
              tone="onStageVariant"
              variant="caption"
            >
              {interpolate(t('profile.source.detailsLine'), {
                id: packageName,
                source: label(packageName),
              })}
            </AppText>
          ))}
        </View>
      ) : null}
    </View>
  );
}
