import { isBrandedUsda, orderRemoteResults, type RankableResult } from './remote-ranking';

const r = (
  source: RankableResult['source'],
  sourceId: string,
  name: string,
  brand: string | null = null,
): RankableResult => ({ source, sourceId, name, brand });

// BUG-059 (screenshot): "maduro" listed USDA chips first.
describe('server results order (BUG-059)', () => {
  const chips = r('fdc', '1001', 'MADUROS SWEET PLANTAIN CHIPS, MADUROS', 'GOYA');
  const raw = r('fdc', '1002', 'Plantain, raw');
  const offEs = r('off', '7501', 'Plátano maduro');
  const shared = r('catalog', 'staff.abc', 'Maduro frito');
  const importedFdc = r('catalog', 'fdc.1003', 'Plantains, yellow, raw');

  it('puts Spanish catalogue, then Open Food Facts, then generic USDA; branded USDA behind "Ver más"', () => {
    const { shown, more } = orderRemoteResults([chips, raw, importedFdc, offEs, shared], 'maduro');
    expect(shown).toEqual([shared, offEs, raw, importedFdc]);
    expect(more).toEqual([chips]);
  });

  it('shows the branded products when they are all there is', () => {
    expect(orderRemoteResults([chips], 'maduro')).toEqual({ shown: [chips], more: [] });
  });

  it('shows a branded product when the search names its brand', () => {
    const { shown, more } = orderRemoteResults([raw, chips], 'goya maduros');
    expect(shown).toEqual([raw, chips]);
    expect(more).toEqual([]);
  });

  it('reads a capitalized USDA description as branded, and nothing else', () => {
    expect(isBrandedUsda(r('catalog', 'fdc.9', 'RIPE PLANTAINS MADUROS'))).toBe(true);
    expect(isBrandedUsda(raw)).toBe(false);
    expect(isBrandedUsda(r('off', '1', 'PLÁTANO', 'Goya'))).toBe(false);
  });

  it('keeps the server order within a group', () => {
    const a = r('fdc', '1', 'Plantain, raw');
    const b = r('fdc', '2', 'Plantains, green, boiled');
    expect(orderRemoteResults([a, b], 'x').shown).toEqual([a, b]);
  });
});
