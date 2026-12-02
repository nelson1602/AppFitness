/** What the ranking reads of a server result. */
export interface RankableResult {
  readonly source: 'catalog' | 'custom' | 'fdc' | 'off';
  /** For a shared-catalogue food, its catalogue key (`fdc.<id>`, `off.<code>`…). */
  readonly sourceId: string;
  readonly name: string;
  readonly brand: string | null;
}

/**
 * Server results in the order the person reads them (BUG-059, owner decisions
 * 2 and 4), the phone's side of the server ranking:
 * 1. the shared catalogue and the person's own foods (Spanish names),
 * 2. Open Food Facts,
 * 3. generic USDA foods,
 * 4. branded USDA products, behind "Ver más" unless they are all there is or
 *    the search names their brand.
 * Within a group the server's order stays. Pure and deterministic.
 */
export interface OrderedRemoteResults<T extends RankableResult> {
  shown: T[];
  /** Branded USDA products, behind "Ver más productos (N)". */
  more: T[];
}

const usdaKey = (result: RankableResult) =>
  result.source === 'fdc' || result.sourceId.startsWith('fdc.');
const offKey = (result: RankableResult) =>
  result.source === 'off' || result.sourceId.startsWith('off.');

/** FDC Branded: a brand, or a description written in capitals. */
export function isBrandedUsda(result: RankableResult): boolean {
  if (!usdaKey(result)) return false;
  if (result.brand?.trim()) return true;
  return /\p{L}/u.test(result.name) && result.name === result.name.toUpperCase();
}

function tier(result: RankableResult): number {
  if (isBrandedUsda(result)) return 3;
  if (usdaKey(result)) return 2;
  if (offKey(result)) return 1;
  return 0;
}

const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

/** True when every word of the brand is a word of the query ("goya maduros"). */
function queryNamesBrand(query: string, brand: string | null): boolean {
  const brandWords = brand ? fold(brand).split(' ').filter(Boolean) : [];
  if (brandWords.length === 0) return false;
  const queryWords = new Set(fold(query).split(' '));
  return brandWords.every((word) => queryWords.has(word));
}

export function orderRemoteResults<T extends RankableResult>(
  results: readonly T[],
  query: string,
): OrderedRemoteResults<T> {
  const ordered = results
    .map((result, index) => ({ result, index, tier: tier(result) }))
    .sort((a, b) => a.tier - b.tier || a.index - b.index)
    .map(({ result }) => result);
  const hidden = (result: T) => isBrandedUsda(result) && !queryNamesBrand(query, result.brand);
  const shown = ordered.filter((result) => !hidden(result));
  // With nothing else to show, the branded products are the results.
  if (shown.length === 0) return { shown: ordered, more: [] };
  return { shown, more: ordered.filter(hidden) };
}
