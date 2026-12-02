import { useState } from 'react';
import { Pressable, View } from 'react-native';

import {
  formatKcal,
  formatNumber,
  type TranslationKey,
  useLocalization,
} from '@/shared/localization';
import { interpolate } from '@/shared/localization/format';
import { AppButton, AppText, Chip, useStageSurface } from '@/shared/presentation';
import { useTheme } from '@/shared/theme';

import { foodOrigin, shownFoodName } from '../../application/food-display.service';
import { orderRemoteResults } from '../../domain/remote-ranking';
import type { FoodSearchResult } from '../../infrastructure/food-search-api';
import type { RemoteSearchStatus } from './use-food-search';

const SOURCE_KEY: Record<FoodSearchResult['source'], TranslationKey> = {
  catalog: 'nutrition.search.sourceShared',
  custom: 'nutrition.search.sourceMine',
  fdc: 'nutrition.search.sourceFdc',
  off: 'nutrition.search.sourceOff',
};

const STATUS_KEY: Partial<Record<RemoteSearchStatus, TranslationKey>> = {
  loading: 'nutrition.search.loading',
  offline: 'nutrition.search.offline',
  unavailable: 'nutrition.search.unavailable',
  error: 'nutrition.search.unavailable',
};

/**
 * "Más alimentos" (v10 Block B, item 7): server results beyond the phone —
 * the shared catalogue, USDA FoodData Central and Open Food Facts — each
 * labelled with its source, plus why there are none (offline, unavailable).
 * Open Food Facts data is shown with its attribution (ODbL).
 *
 * BUG-059: Spanish sources first and USDA last; branded USDA products wait
 * behind "Ver más productos (N)", and in Spanish USDA names read in Spanish.
 */
export function RemoteFoodResults({
  results,
  query,
  status,
  disabled,
  onChoose,
}: {
  results: readonly FoodSearchResult[];
  /** The search, so a product whose brand it names is not hidden. */
  query: string;
  status: RemoteSearchStatus;
  disabled: boolean;
  onChoose: (result: FoodSearchResult) => void;
}) {
  const theme = useTheme();
  const stage = useStageSurface();
  const { language, t } = useLocalization();
  // "Ver más" opens for one search; a new search starts closed.
  const [moreFor, setMoreFor] = useState<string | null>(null);
  const statusKey = STATUS_KEY[status];
  if (status === 'idle' || (!statusKey && results.length === 0)) return null;
  const { shown: first, more } = orderRemoteResults(results, query);
  const showMore = moreFor === query;
  const listed = showMore ? [...first, ...more] : first;

  return (
    <View style={{ gap: theme.spacing.xs }} testID="food-remote-results">
      <AppText accessibilityRole="header" tone="muted" variant="caption">
        {t('nutrition.search.remoteTitle')}
      </AppText>
      {statusKey ? (
        <AppText
          accessibilityLiveRegion="polite"
          testID={`food-remote-status-${status}`}
          tone="muted"
          variant="caption"
        >
          {t(statusKey)}
        </AppText>
      ) : null}
      {listed.map((result) => {
        const serving = `${formatNumber(result.servingAmount, language)} ${result.servingUnit}`;
        // v11-B: the name as shown (sentence case, a repeated brand in parentheses);
        // BUG-059: a USDA food in Spanish.
        const origin = result.source === 'fdc' ? 'usda' : foodOrigin(result.sourceId);
        const shown = shownFoodName(result.name, result.brand, language, origin);
        return (
          <Pressable
            key={`${result.source}:${result.sourceId}`}
            accessibilityLabel={`${t('nutrition.log.choose')} ${shown.name}`}
            accessibilityRole="button"
            accessibilityState={{ disabled }}
            disabled={disabled}
            onPress={() => onChoose(result)}
            style={{
              borderColor: stage ? theme.colors.glassBorder : theme.colors.outline,
              borderRadius: theme.radius.medium,
              borderWidth: 1,
              gap: theme.spacing.xs,
              minHeight: theme.spacing.x5l,
              opacity: disabled ? 0.56 : 1,
              padding: theme.spacing.md,
            }}
            testID={`food-remote-${result.source}-${result.sourceId}`}
          >
            <AppText>{shown.name}</AppText>
            <View
              style={{
                alignItems: 'center',
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: theme.spacing.sm,
              }}
            >
              <AppText tone="muted" variant="caption">
                {`${serving} · ${formatKcal(result.caloriesPerServing, language)} kcal`}
                {result.brand && !shown.brandInName ? ` · ${result.brand}` : ''}
              </AppText>
              <Chip label={t(SOURCE_KEY[result.source])} tone="neutral" />
            </View>
          </Pressable>
        );
      })}
      {more.length > 0 && !showMore ? (
        <AppButton
          onPress={() => setMoreFor(query)}
          testID="food-remote-more"
          variant={stage ? 'stage-secondary' : 'secondary'}
        >
          {interpolate(t('nutrition.search.more'), { n: formatNumber(more.length, language) })}
        </AppButton>
      ) : null}
      {listed.some((result) => result.source === 'fdc' || result.source === 'off') ? (
        <AppText testID="food-remote-attribution" tone="muted" variant="caption">
          {t('nutrition.search.attribution')}
        </AppText>
      ) : null}
    </View>
  );
}
