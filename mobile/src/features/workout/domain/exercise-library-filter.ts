import type { ExerciseType } from './exercise-type';

/**
 * Exercise library search and filters (FEATURE-033). Pure: the screen passes
 * each exercise's names and data, and gets back whether it shows.
 *
 * - Search: every word typed must appear in one of the exercise's names (the
 *   name in the reader's language and the catalog's English name), ignoring
 *   case and accents — "sentadilla" and "squat" both find a squat.
 * - Chips: one per row (type, muscle, equipment), the rows combined.
 *   Bodyweight and "no equipment" are one chip ("Sin equipo").
 * - A person's own exercise has a type (its category) but its muscle group is
 *   free text and it has no equipment, so a muscle or equipment chip hides it.
 */

export const EQUIPMENT_CHIPS = [
  'barbell',
  'dumbbell',
  'kettlebell',
  'machine',
  'cable',
  'band',
  'bodyweight',
] as const;
export type EquipmentChip = (typeof EQUIPMENT_CHIPS)[number];

export interface LibraryFilter {
  query: string;
  type: ExerciseType | null;
  muscle: string | null;
  equipment: EquipmentChip | null;
}

export const NO_FILTER: LibraryFilter = { query: '', type: null, muscle: null, equipment: null };

export function isFiltering(filter: LibraryFilter): boolean {
  return (
    normalizeSearch(filter.query) !== '' ||
    filter.type !== null ||
    filter.muscle !== null ||
    filter.equipment !== null
  );
}

/** Lower case, no accents, single spaces. */
export function normalizeSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9ñ]+/g, ' ')
    .trim();
}

function matchesQuery(names: readonly string[], query: string): boolean {
  const words = normalizeSearch(query).split(' ').filter(Boolean);
  if (words.length === 0) return true;
  const haystack = names.map(normalizeSearch).join(' ');
  return words.every((word) => haystack.includes(word));
}

/** "Sin equipo" covers both bodyweight and no equipment at all. */
export function equipmentChipsOf(equipment: readonly string[]): EquipmentChip[] {
  const chips = new Set<EquipmentChip>();
  for (const item of equipment) {
    if (item === 'none' || item === 'bodyweight') chips.add('bodyweight');
    else if ((EQUIPMENT_CHIPS as readonly string[]).includes(item))
      chips.add(item as EquipmentChip);
  }
  return EQUIPMENT_CHIPS.filter((chip) => chips.has(chip));
}

export interface BuiltInEntry {
  names: readonly string[];
  type: ExerciseType;
  muscleGroup: string;
  equipment: readonly string[];
}

export function matchesBuiltIn(entry: BuiltInEntry, filter: LibraryFilter): boolean {
  if (filter.type !== null && entry.type !== filter.type) return false;
  if (filter.muscle !== null && entry.muscleGroup !== filter.muscle) return false;
  if (filter.equipment !== null && !equipmentChipsOf(entry.equipment).includes(filter.equipment)) {
    return false;
  }
  return matchesQuery(entry.names, filter.query);
}

export interface CustomEntry {
  name: string;
  type: ExerciseType;
}

export function matchesCustom(entry: CustomEntry, filter: LibraryFilter): boolean {
  if (filter.muscle !== null || filter.equipment !== null) return false;
  if (filter.type !== null && entry.type !== filter.type) return false;
  return matchesQuery([entry.name], filter.query);
}
