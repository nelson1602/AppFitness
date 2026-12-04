import { Pressable, View } from 'react-native';

import {
  formatKcal,
  formatNumber,
  type TranslationKey,
  useLocalization,
} from '@/shared/localization';
import { AppText, useStageSurface } from '@/shared/presentation';
import { useTheme } from '@/shared/theme';

import type { FoodItem, ServingUnit } from '../../domain/food-catalog';

/** Same dimming as a disabled `AppButton` (S-4 read-only write controls). */
const DISABLED_OPACITY = 0.56;

export const UNIT_KEY: Record<ServingUnit, TranslationKey> = {
  g: 'nutrition.unit.g',
  ml: 'nutrition.unit.ml',
  piece: 'nutrition.unit.piece',
  cup: 'nutrition.unit.cup',
  tbsp: 'nutrition.unit.tbsp',
  tsp: 'nutrition.unit.tsp',
  slice: 'nutrition.unit.slice',
};

/**
 * The phone's catalogue results for a search, one button per food with its
 * serving and kcal. Shared by "Registrar comida" and "Registrar lo que comí"
 * (ADR-P053 Amendment 1).
 */
export function LocalFoodResults({
  results,
  displayName,
  disabled,
  onChoose,
}: {
  results: readonly FoodItem[];
  displayName: (food: FoodItem) => string;
  disabled: boolean;
  onChoose: (food: FoodItem) => void;
}) {
  const theme = useTheme();
  const stage = useStageSurface();
  const { language, t } = useLocalization();
  if (results.length === 0) return null;
  return (
    <View style={{ gap: theme.spacing.xs }}>
      {results.map((food) => {
        const name = displayName(food);
        return (
          <Pressable
            key={food.id}
            accessibilityRole="button"
            accessibilityLabel={`${t('nutrition.log.choose')} ${name}`}
            accessibilityState={{ disabled }}
            disabled={disabled}
            testID={`food-option-${food.id}`}
            onPress={() => onChoose(food)}
            style={{
              opacity: disabled ? DISABLED_OPACITY : 1,
              // `outline`, not `divider`: this border is the only thing
              // bounding an interactive element, so WCAG 1.4.11's 3:1
              // applies. `divider` is exempt only while it stays
              // decorative, and measures 1.27:1 light / 1.29:1 dark —
              // the escape `.ai/08_UI_UX.md` already names for this case
              // ("if a divider ever becomes the sole boundary of an
              // interactive element, it must meet 3:1 or an `outline`
              // must be used instead"). ADR-P022 Addendum A.
              // On the stage the glass hairline bounds it (v8 Block 3).
              borderColor: stage ? theme.colors.glassBorder : theme.colors.outline,
              borderRadius: theme.radius.medium,
              borderWidth: 1,
              padding: theme.spacing.md,
            }}
          >
            <AppText>{name}</AppText>
            <AppText variant="caption" tone="muted">
              {formatNumber(food.servingSize.amount, language)} {t(UNIT_KEY[food.servingSize.unit])}{' '}
              · {formatKcal(food.calories, language)} kcal
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
