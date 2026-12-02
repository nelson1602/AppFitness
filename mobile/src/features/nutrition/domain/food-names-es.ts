/**
 * Spanish display names for USDA FoodData Central foods (BUG-059, ADR-P045
 * Amendment BUG-059, rule `food-names-es@1.0.0`). Pure and deterministic.
 *
 * Display only: the stored name stays the USDA description, the source name
 * the server snapshots on every logged item (ADR-P012).
 *
 * All or nothing (owner decision 3): a name translates only when every word is
 * known; otherwise `null`, and the caller keeps the English name.
 *
 * - Generic foods ("Plantains, yellow, raw") read "Plátano maduro, crudo": the
 *   first segment is the food (singular, as FDC lists categories in plural), and
 *   later segments describe it (one adjective joins without a comma).
 * - Branded foods ("MADUROS SWEET PLANTAIN CHIPS, MADUROS", brand Goya) read
 *   "Chips de plátano maduro": the brand is shown apart, segments naming the
 *   brand or repeating the product are dropped, and English noun order
 *   ("plantain chips") becomes Spanish ("chips de plátano").
 *
 * Extending the tables is a reviewed code change; a change in wording is a new
 * rule version.
 */
export const FOOD_NAMES_ES_RULE_VERSION = 'food-names-es@1.0.0';

type Gender = 'm' | 'f';

interface Noun {
  readonly es: string;
  readonly g: Gender;
  /** The Spanish plural when it is not regular. */
  readonly pl?: string;
  /** Already plural in Spanish ("papas fritas"). */
  readonly plural?: true;
}

/** Spanish adjective: masculine and feminine forms, or one invariable form. */
type Adjective = { readonly m: string; readonly f: string } | string;

const n = (es: string, g: Gender, extra: Partial<Noun> = {}): Noun => ({ es, g, ...extra });
const a = (m: string, f?: string): Adjective => (f ? { m, f } : m);

/** Singular English noun (folded) → Spanish (Dominican usage). */
const NOUNS: Readonly<Record<string, Noun>> = {
  apple: n('manzana', 'f'),
  avocado: n('aguacate', 'm'),
  bacon: n('tocino', 'm'),
  banana: n('guineo', 'm'),
  bean: n('habichuela', 'f'),
  beef: n('carne de res', 'f', { pl: 'carne de res' }),
  bread: n('pan', 'm', { pl: 'panes' }),
  breast: n('pechuga', 'f'),
  butter: n('mantequilla', 'f'),
  cassava: n('yuca', 'f'),
  cheese: n('queso', 'm'),
  chicken: n('pollo', 'm'),
  chip: n('chip', 'm', { pl: 'chips' }),
  chocolate: n('chocolate', 'm'),
  coffee: n('café', 'm', { pl: 'cafés' }),
  cookie: n('galleta', 'f'),
  corn: n('maíz', 'm', { pl: 'maíces' }),
  egg: n('huevo', 'm'),
  fish: n('pescado', 'm'),
  flour: n('harina', 'f'),
  ham: n('jamón', 'm', { pl: 'jamones' }),
  juice: n('jugo', 'm'),
  lettuce: n('lechuga', 'f'),
  mango: n('mango', 'm'),
  milk: n('leche', 'f'),
  oat: n('avena', 'f'),
  oatmeal: n('avena', 'f'),
  oil: n('aceite', 'm'),
  onion: n('cebolla', 'f'),
  orange: n('naranja', 'f'),
  papaya: n('lechosa', 'f'),
  peanut: n('maní', 'm', { pl: 'maníes' }),
  pineapple: n('piña', 'f'),
  plantain: n('plátano', 'm'),
  pork: n('cerdo', 'm'),
  potato: n('papa', 'f'),
  rice: n('arroz', 'm', { pl: 'arroces' }),
  salami: n('salami', 'm'),
  sausage: n('salchicha', 'f'),
  shrimp: n('camarón', 'm', { pl: 'camarones' }),
  strip: n('tira', 'f'),
  sugar: n('azúcar', 'f'),
  tomato: n('tomate', 'm'),
  tuna: n('atún', 'm', { pl: 'atunes' }),
  turkey: n('pavo', 'm'),
  yogurt: n('yogur', 'm', { pl: 'yogures' }),
  yuca: n('yuca', 'f'),
  yucca: n('yuca', 'f'),
};

/** Multi-word English foods, matched before single words (longest first). */
const PHRASES: Readonly<Record<string, Noun>> = {
  'cassava bread': n('casabe', 'm'),
  'egg white': n('clara de huevo', 'f', { pl: 'claras de huevo' }),
  'egg yolk': n('yema de huevo', 'f', { pl: 'yemas de huevo' }),
  'french fries': n('papas fritas', 'f', { plural: true }),
  'peanut butter': n('mantequilla de maní', 'f', { pl: 'mantequilla de maní' }),
  'pork rinds': n('chicharrón', 'm', { pl: 'chicharrones' }),
  'sweet potato': n('batata', 'f'),
  'yuca fries': n('yuca frita', 'f', { pl: 'yuca frita' }),
  'cassava fries': n('yuca frita', 'f', { pl: 'yuca frita' }),
};

/** English adjective (folded) → Spanish. */
const ADJECTIVES: Readonly<Record<string, Adjective>> = {
  baked: a('horneado', 'horneada'),
  boiled: a('hervido', 'hervida'),
  canned: a('enlatado', 'enlatada'),
  cooked: a('cocido', 'cocida'),
  dried: a('seco', 'seca'),
  fresh: a('fresco', 'fresca'),
  fried: a('frito', 'frita'),
  frozen: a('congelado', 'congelada'),
  grated: a('rallado', 'rallada'),
  green: a('verde'),
  grilled: a('a la parrilla'),
  low: a('bajo', 'baja'),
  mashed: a('majado', 'majada'),
  overripe: a('muy maduro', 'muy madura'),
  underripe: a('poco maduro', 'poco madura'),
  plain: a('natural'),
  raw: a('crudo', 'cruda'),
  ripe: a('maduro', 'madura'),
  roasted: a('asado', 'asada'),
  salted: a('salado', 'salada'),
  sliced: a('rebanado', 'rebanada'),
  steamed: a('al vapor'),
  sweet: a('dulce'),
  unsalted: a('sin sal'),
  whole: a('entero', 'entera'),
  yellow: a('amarillo', 'amarilla'),
  // Spanish words in English product names ("MADUROS SWEET PLANTAIN CHIPS").
  maduro: a('maduro', 'madura'),
  maduros: a('maduro', 'madura'),
};

/** A word's meaning on a given food: a yellow or sweet plantain is "maduro". */
const NOUN_ADJECTIVES: Readonly<Record<string, Readonly<Record<string, Adjective>>>> = {
  plátano: {
    overripe: a('muy maduro'),
    ripe: a('maduro'),
    sweet: a('maduro'),
    underripe: a('pintón'),
    yellow: a('maduro'),
  },
};

/** Marketing words that carry no meaning in the name. */
const IGNORED_WORDS: ReadonlySet<string> = new Set(['naturally', 'original', 'classic', 'nfs']);

/** Whole segments that add nothing for the person. */
const IGNORED_SEGMENTS: ReadonlySet<string> = new Set(['all commercial varieties', 'nfs']);

/** Lower-case, accent-free, punctuation-free words. */
function fold(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** The singular forms an English plural may stand for, most likely first. */
function singulars(word: string): string[] {
  const out = [word];
  if (word.endsWith('ies')) out.push(`${word.slice(0, -3)}y`);
  if (word.endsWith('es')) out.push(word.slice(0, -2));
  if (word.endsWith('s')) out.push(word.slice(0, -1));
  return out;
}

/** Regular Spanish plural ("maduro" → "maduros", "pintón" → "pintones"). */
function pluralize(word: string): string {
  // Only the first word changes ("carne de res" stays as written by callers).
  const [first, ...rest] = word.split(' ');
  let plural: string;
  if (/[aeiouáéó]$/.test(first)) plural = `${first}s`;
  else if (first.endsWith('z')) plural = `${first.slice(0, -1)}ces`;
  else plural = `${first.replace(/ó(n)$/, 'o$1').replace(/á(n)$/, 'a$1')}es`;
  return [plural, ...rest].join(' ');
}

type Token =
  { kind: 'noun'; noun: Noun; plural: boolean } | { kind: 'adj'; word: string } | { kind: 'with' };

/** Words → tokens, or null when a word is unknown (all or nothing). */
function tokenize(segment: string): Token[] | null {
  const words = fold(segment).split(' ').filter(Boolean);
  const tokens: Token[] = [];
  for (let i = 0; i < words.length;) {
    let matched = false;
    for (let size = Math.min(3, words.length - i); size >= 2 && !matched; size -= 1) {
      const leading = words.slice(i, i + size - 1).join(' ');
      const last = words[i + size - 1];
      // "sweet potatoes" is the plural of "sweet potato".
      const singular = singulars(last).find((form) => PHRASES[`${leading} ${form}`]);
      if (singular !== undefined) {
        const noun = PHRASES[`${leading} ${singular}`];
        tokens.push({ kind: 'noun', noun, plural: noun.plural === true || singular !== last });
        i += size;
        matched = true;
      }
    }
    if (matched) continue;
    const word = words[i];
    i += 1;
    if (IGNORED_WORDS.has(word)) continue;
    if (word === 'with') {
      tokens.push({ kind: 'with' });
      continue;
    }
    if (ADJECTIVES[word] !== undefined) {
      tokens.push({ kind: 'adj', word });
      continue;
    }
    const singular = singulars(word).find((candidate) => NOUNS[candidate] !== undefined);
    if (!singular) return null;
    tokens.push({ kind: 'noun', noun: NOUNS[singular], plural: singular !== word });
  }
  return tokens;
}

function adjectiveFor(word: string, noun: Noun, plural: boolean): string {
  const adjective = NOUN_ADJECTIVES[noun.es]?.[word] ?? ADJECTIVES[word];
  const form = typeof adjective === 'string' ? adjective : adjective[noun.g];
  // Phrases ("a la parrilla", "sin sal", "muy maduro") do not take a plural.
  return plural && !form.includes(' ') ? pluralize(form) : form;
}

function nounForm(noun: Noun, plural: boolean): string {
  if (!plural || noun.plural) return noun.es;
  return noun.pl ?? pluralize(noun.es);
}

interface Phrase {
  text: string;
  head: Noun;
  plural: boolean;
}

/**
 * One English noun phrase → Spanish. Adjectives go with the next noun (after
 * the last noun: with it); the last noun is the head and earlier nouns follow it
 * with "de" ("sweet plantain chips" → "chips de plátano maduro"). The same
 * Spanish noun twice ("yuca cassava") counts once.
 */
function nounPhrase(tokens: readonly Token[], singularHead: boolean): Phrase | null {
  const groups: { noun: Noun; plural: boolean; adjectives: string[] }[] = [];
  let pending: string[] = [];
  for (const token of tokens) {
    if (token.kind === 'with') return null;
    if (token.kind === 'adj') {
      pending.push(token.word);
      continue;
    }
    const last = groups.at(-1);
    if (last && last.noun.es === token.noun.es) {
      last.adjectives.push(...pending);
    } else {
      groups.push({ noun: token.noun, plural: token.plural, adjectives: pending });
    }
    pending = [];
  }
  if (groups.length === 0) return null;
  const head = groups[groups.length - 1];
  head.adjectives.push(...pending);
  const headPlural = singularHead ? false : head.plural;

  const describe = (group: (typeof groups)[number], plural: boolean): string => {
    const words = [nounForm(group.noun, plural)];
    for (const adjective of group.adjectives) {
      const form = adjectiveFor(adjective, group.noun, plural);
      if (!words.includes(form)) words.push(form);
    }
    return words.join(' ');
  };
  const parts = [describe(head, headPlural)];
  for (let i = groups.length - 2; i >= 0; i -= 1) parts.push(`de ${describe(groups[i], false)}`);
  return { text: parts.join(' '), head: head.noun, plural: headPlural };
}

/**
 * A describing segment ("raw", "cooked with oil") agreeing with the food:
 * adjectives, optionally followed by "with" and a noun phrase ("con aceite").
 */
function descriptor(tokens: readonly Token[], head: Noun, plural: boolean): string | null {
  const withAt = tokens.findIndex((token) => token.kind === 'with');
  const before = withAt === -1 ? tokens : tokens.slice(0, withAt);
  if (before.some((token) => token.kind !== 'adj')) return null;
  const words = before.map((token) => adjectiveFor((token as { word: string }).word, head, plural));
  if (withAt !== -1) {
    const object = nounPhrase(tokens.slice(withAt + 1), true);
    if (!object) return null;
    words.push(`con ${object.text}`);
  }
  return words.length > 0 ? words.join(' ') : null;
}

const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase('es') + text.slice(1);

/**
 * The Spanish name of a USDA food, or null to keep the English name.
 * `brand` marks a branded food (FDC Branded), whose brand is shown apart.
 */
export function spanishUsdaName(name: string, brand: string | null | undefined): string | null {
  const segments = name
    .split(',')
    .map((segment) => segment.trim())
    .filter((segment) => segment !== '' && !IGNORED_SEGMENTS.has(fold(segment)));
  if (segments.length === 0) return null;

  const brandKey = brand ? fold(brand) : '';
  // FDC Branded descriptions are written in capitals, so a logged item without
  // a stored brand still reads as branded.
  const branded = brandKey !== '' || (/\p{L}/u.test(name) && name === name.toUpperCase());
  if (branded) {
    // The product is the first segment that is not the brand; later segments
    // repeat its category ("…, MADUROS") or are marketing copy.
    const product = segments.find((segment) => fold(segment) !== brandKey);
    const tokens = product ? tokenize(product) : null;
    const phrase = tokens ? nounPhrase(tokens, false) : null;
    return phrase ? capitalize(phrase.text) : null;
  }

  const [first, ...rest] = segments;
  const firstTokens = tokenize(first);
  // "Plantains, raw" lists a category in the plural: one food, singular. A
  // name of one segment keeps its number ("Plantain chips", "Baked beans").
  const main = firstTokens ? nounPhrase(firstTokens, rest.length > 0) : null;
  if (!main) return null;
  let text = main.text;
  rest.forEach((segment, index) => {
    if (text === '') return;
    const tokens = tokenize(segment);
    const words = tokens ? descriptor(tokens, main.head, main.plural) : null;
    if (!words) {
      text = '';
      return;
    }
    // The first description is part of the name ("Plátano maduro", "Plátano
    // cocido con aceite"); the rest follow a comma (", crudo").
    text += index === 0 ? ` ${words}` : `, ${words}`;
  });
  return text === '' ? null : capitalize(text);
}
