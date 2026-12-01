import { FOOD_NAMES_ES_RULE_VERSION, spanishUsdaName } from './food-names-es';

// BUG-059: real USDA FoodData Central names (searched 2026-12-01).
describe('Spanish names for USDA foods (food-names-es@1.0.0)', () => {
  it('is versioned', () => {
    expect(FOOD_NAMES_ES_RULE_VERSION).toBe('food-names-es@1.0.0');
  });

  describe('generic foods', () => {
    it.each([
      ['Plantain, raw', 'Plátano crudo'],
      ['Plantains, yellow, raw', 'Plátano maduro, crudo'],
      ['Plantains, green, boiled', 'Plátano verde, hervido'],
      ['Plantains, ripe, raw', 'Plátano maduro, crudo'],
      ['Plantains, underripe, raw', 'Plátano pintón, crudo'],
      ['Plantains, yellow, baked', 'Plátano maduro, horneado'],
      ['Plantain, cooked with oil', 'Plátano cocido con aceite'],
      ['Plantain chips', 'Chips de plátano'],
      ['Avocado, raw', 'Aguacate crudo'],
      ['Avocados, raw, all commercial varieties', 'Aguacate crudo'],
      ['Cassava, raw', 'Yuca cruda'],
      ['Cassava, cooked', 'Yuca cocida'],
      ['Flour, cassava', null],
      ['Oil, avocado', null],
      ['Beans, NFS', 'Habichuelas'],
      ['Baked beans', 'Habichuelas horneadas'],
      ['Yuca fries', 'Yuca frita'],
      ['Chicken feet', null],
    ])('%s → %s', (name, expected) => {
      expect(spanishUsdaName(name, null)).toBe(expected);
    });
  });

  describe('branded foods: the brand is shown apart, the product translated', () => {
    it.each([
      ['MADUROS SWEET PLANTAIN CHIPS, MADUROS', 'GOYA', 'Chips de plátano maduro'],
      ['MADURO NATURALLY SWEET PLANTAIN CHIPS, MADURO', 'MARELI', 'Chips de plátano maduro'],
      ['MADUROS SWEET PLANTAIN STRIPS, MADUROS', 'GOYA', 'Tiras de plátano maduro'],
      ['MADUROS RIPE PLANTAINS', 'GOYA', 'Plátanos maduros'],
      ['RIPE PLANTAINS MADUROS', 'CHIQUITA', 'Plátanos maduros'],
      ['RAYLICIOUS, PLANTAIN CHIPS, SWEET MADURO, SWEET MADURO', 'RAYLICIOUS', 'Chips de plátano'],
      ['GOYA, YUCA', 'GOYA', 'Yuca'],
      ['YUCA CASSAVA', 'GOYA', 'Yuca'],
      ['GRATED YUCA', 'GOYA', 'Yuca rallada'],
      ['FROZEN YUCA', 'TROPISOL PRODUCE', 'Yuca congelada'],
      ['CASSAVA BREAD, CASSAVA', 'SEFRE', 'Casabe'],
      ['RICE', 'RICO', 'Arroz'],
      ['BEANS', 'TEXAS', 'Habichuelas'],
      ['YUCA CUPS', 'GOYA', null],
    ])('%s (%s) → %s', (name, brand, expected) => {
      expect(spanishUsdaName(name, brand)).toBe(expected);
    });
  });

  it('reads a capitalized USDA name as branded even without its brand (old logs)', () => {
    expect(spanishUsdaName('MADUROS SWEET PLANTAIN CHIPS, MADUROS', null)).toBe(
      'Chips de plátano maduro',
    );
  });

  it('keeps the English name when any word is unknown (all or nothing)', () => {
    expect(spanishUsdaName('Plantains, yellow, fried, Latino restaurant', null)).toBeNull();
    expect(spanishUsdaName('Eggs, Grade A, Large, egg white', null)).toBeNull();
    expect(spanishUsdaName('', null)).toBeNull();
  });

  it('agrees in gender and number', () => {
    expect(spanishUsdaName('Potatoes, boiled', null)).toBe('Papa hervida');
    expect(spanishUsdaName('FRIED PLANTAINS', 'GOYA')).toBe('Plátanos fritos');
    expect(spanishUsdaName('FRIED SWEET POTATOES', 'X')).toBe('Batatas fritas');
  });

  it('is deterministic', () => {
    const name = 'Plantains, yellow, raw';
    expect(spanishUsdaName(name, null)).toBe(spanishUsdaName(name, null));
  });
});
