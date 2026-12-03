import {
  formatNumber,
  formatQuantity,
  type SupportedLanguage,
  type TranslationKey,
} from '@/shared/localization';

import type { WaterUnit } from '../domain/water';

type Translate = (key: TranslationKey) => string;

/**
 * Water amounts as the person reads them (ADR-P048 amendment 3): "1 vaso",
 * "3,5 vasos", "750 ml", "8 oz". The number is already in the unit
 * (`mlToUnit`); ml and oz are joined by a no-break space like every unit.
 */
export function formatWaterAmount(
  value: number,
  unit: WaterUnit,
  language: SupportedLanguage,
  t: Translate,
): string {
  if (unit === 'ML') return formatQuantity(value, 'ml', language);
  if (unit === 'OZ') return formatQuantity(value, 'oz', language);
  const key: TranslationKey = value === 1 ? 'water.amount.glassOne' : 'water.amount.glassMany';
  return t(key).replace('{n}', formatNumber(value, language));
}

/** "{total} de {goal} vasos" and its ml / oz forms. */
export const COUNT_KEY: Readonly<Record<WaterUnit, TranslationKey>> = {
  GLASS: 'water.count.glass',
  ML: 'water.count.ml',
  OZ: 'water.count.oz',
};

/** The quick button: "+1 vaso", "+250 ml", "+8 oz". */
export const ADD_KEY: Readonly<Record<WaterUnit, TranslationKey>> = {
  GLASS: 'water.add.glass',
  ML: 'water.add.ml',
  OZ: 'water.add.oz',
};

export const ADD_LABEL_KEY: Readonly<Record<WaterUnit, TranslationKey>> = {
  GLASS: 'water.addLabel.glass',
  ML: 'water.addLabel.ml',
  OZ: 'water.addLabel.oz',
};

/** The unit names in Perfil → Agua. */
export const UNIT_KEY: Readonly<Record<WaterUnit, TranslationKey>> = {
  GLASS: 'water.unit.glass',
  ML: 'water.unit.ml',
  OZ: 'water.unit.oz',
};

/** The unit shown inside a typed-amount field. */
export const UNIT_SHORT_KEY: Readonly<Record<WaterUnit, TranslationKey>> = {
  GLASS: 'water.unitShort.glass',
  ML: 'water.unitShort.ml',
  OZ: 'water.unitShort.oz',
};

/** The typed-amount field's label, with its unit. */
export const AMOUNT_LABEL_KEY: Readonly<Record<WaterUnit, TranslationKey>> = {
  GLASS: 'water.today.amountLabel.glass',
  ML: 'water.today.amountLabel.ml',
  OZ: 'water.today.amountLabel.oz',
};
