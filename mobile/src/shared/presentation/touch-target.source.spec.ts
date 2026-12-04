/**
 * Structural guard for the touch-target floor — **BUG-023**.
 *
 * `.ai/08_UI_UX.md` requires every interactive element to be at least 44×44.
 * `AppButton` enforces that for itself, but a feature can still hand-roll a
 * `<Pressable>`: four ad-hoc ones shipped under the floor (24–42 dp tall), and
 * a short `FormSelect` option ("Sí") measured 39.6 dp wide. A
 * rendered test can only check the sites it renders, so this file reads the
 * floor off the source instead: every production `<Pressable>` is listed below
 * with the reason it meets the contract, and a new one fails here until it is
 * classified — an undersized target cannot return silently.
 *
 * The precedent is `shared/theme/color-usage.source.spec.ts`.
 */

/**
 * Node built-ins used only by this Node/Jest test; the React Native tsconfig
 * ships no Node types, so the sliver used here is declared locally — the same
 * idiom as `color-usage.source.spec.ts`.
 */
declare const __dirname: string;
declare function require(id: 'node:fs'): {
  readFileSync(file: string, encoding: 'utf8'): string;
  readdirSync(dir: string): string[];
  statSync(path: string): { isDirectory(): boolean };
};

const SRC = `${__dirname}/../..`;

function sourceFiles(dir: string): string[] {
  const fs = require('node:fs');
  return fs.readdirSync(dir).flatMap((entry: string) => {
    const path = `${dir}/${entry}`;
    if (fs.statSync(path).isDirectory()) return sourceFiles(path);
    if (!/\.tsx?$/.test(entry) || /\.spec\.tsx?$/.test(entry)) return [];
    return [path];
  });
}

/** Repo-relative and forward-slashed, so a failure names a file on any OS. */
function repoRelative(absolute: string): string {
  const resolved: string[] = [];
  for (const segment of absolute.replace(/\\/g, '/').split('/')) {
    if (segment === '..') resolved.pop();
    else if (segment !== '.') resolved.push(segment);
  }
  const joined = resolved.join('/');
  return joined.slice(joined.indexOf('/src/') + 1);
}

interface PressableSite {
  /** The opening tag, props included. */
  tag: string;
  /** The whole element, children included. */
  element: string;
}

/**
 * Every `<Pressable …>…</Pressable>` in a file. The opening tag ends at the first
 * `>` outside braces, so arrow functions inside props (`() => …`) are skipped.
 */
function pressables(text: string): PressableSite[] {
  const sites: PressableSite[] = [];
  const opener = /<Pressable\b/g;
  for (let match = opener.exec(text); match; match = opener.exec(text)) {
    let depth = 0;
    let end = match.index;
    for (let i = match.index; i < text.length; i += 1) {
      const char = text[i];
      if (char === '{') depth += 1;
      else if (char === '}') depth -= 1;
      else if (char === '>' && depth === 0) {
        end = i;
        break;
      }
    }
    const close = text.indexOf('</Pressable>', end);
    sites.push({
      tag: text.slice(match.index, end + 1),
      element: text.slice(match.index, close === -1 ? end + 1 : close),
    });
  }
  return sites;
}

/**
 * How each site meets the floor:
 * - `floor`: `minHeight: theme.spacing.x5l`; its width is a full-width row, or
 *   a padded label whose narrowest EN/ES option was measured on the Android
 *   emulator at 48 dp or more (BUG-023). A site whose labels could be shorter
 *   belongs in `floor-both`.
 * - `floor-both`: `minHeight` and `minWidth` at `theme.spacing.x5l` — for
 *   short labels, glyphs and numbers that could otherwise be narrower.
 * - `content`: a full-width padded row or card whose content alone is taller
 *   than the floor (two text lines inside padding, or a whole `Card`).
 * - `primitive`: `AppButton`, which owns its own `MIN_TOUCH_TARGET` floor.
 */
type Rule = 'floor' | 'floor-both' | 'content' | 'primitive';

const REGISTRY: Record<string, readonly Rule[]> = {
  // ADR-P035 sign-in: the show/hide password glyph button.
  'src/app/sign-in.tsx': ['floor-both'],
  // ADR-P036 Perfil → Seguridad: the biometric switch is a full-width row.
  'src/features/authentication/presentation/biometric-switch.tsx': ['floor'],
  // ADR-P039 Inicio: the coach card's "Empezar" and each quick action.
  'src/features/dashboard/presentation/components/home-cards.tsx': ['floor', 'floor'],
  // v8 Evaluación física: choice chip, option row, group header, stepper button;
  // the wizard's back button; each Revisión section's edit button.
  'src/features/evaluation/presentation/evaluation-controls.tsx': [
    'floor',
    'floor',
    'floor',
    'floor-both',
  ],
  'src/features/evaluation/presentation/EvaluationWizard.tsx': ['floor-both'],
  'src/features/evaluation/presentation/steps/review-step.tsx': ['floor-both'],
  // Each choice chip, (v10) an excluded food chip's X glyph, then each search result row.
  'src/features/nutrition/presentation/DietaryPreferences.tsx': [
    'floor-both',
    'floor-both',
    'floor',
  ],
  // v10 Block B: the custom food's unit choices; each server search result.
  'src/features/nutrition/presentation/food-log/CustomFoodForm.tsx': ['floor-both'],
  'src/features/nutrition/presentation/food-log/RemoteFoodResults.tsx': ['floor'],
  'src/features/nutrition/presentation/food-log/FoodLogAddForm.tsx': ['floor'],
  // ADR-P053 Amendment 1: the catalogue results, shared with "Registrar lo que comí".
  'src/features/nutrition/presentation/food-log/LocalFoodResults.tsx': ['content'],
  // ADR-P053 Amendment 1: a food's "Quitar" in "Registrar lo que comí".
  'src/features/nutrition/presentation/meal-log/MealLogScreen.tsx': ['floor-both'],
  'src/features/nutrition/presentation/food-log/ServingStepper.tsx': ['floor-both'],
  'src/features/nutrition/presentation/FoodLogScreen.tsx': ['floor-both'],
  // v8 Block 3 Plan alimentario: the day arrows, each day chip, a meal's
  // ingredients toggle (a full-width row), and its round 'Lo comí' check.
  'src/features/nutrition/presentation/meal-plan-day.tsx': [
    'floor-both',
    'floor-both',
    'floor',
    'floor-both',
  ],
  'src/features/profile/presentation/ProfileTab.tsx': ['floor'],
  'src/features/profile/presentation/EraseDeviceDataRow.tsx': ['floor'],
  'src/features/progress/presentation/ProgressSummaryCard.tsx': ['content'],
  // v8.1 Progreso: the dashed "Agregar medidas" tile (half the panel's width).
  'src/features/progress/presentation/ProgressTabPanels.tsx': ['floor'],
  // ADR-P050 Perfil → Recordatorios: each switch is a full-width row (as Seguridad).
  'src/features/reminders/presentation/ReminderSettingsScreen.tsx': ['floor'],
  // ADR-P039 shell: the bell, each tab, and each notification row.
  'src/features/shell/presentation/app-header.tsx': ['floor-both'],
  'src/features/shell/presentation/app-tab-bar.tsx': ['floor-both'],
  // The list's round close button, then each notification row.
  'src/features/shell/presentation/notification-list.tsx': ['floor-both', 'floor'],
  'src/features/wellness/presentation/wellness-token-group.tsx': ['floor'],
  // ADR-P053 Pregúntale al Coach: each question's full-width header, then
  // each answer's "¿Por qué?" toggle (at least 48 × 48).
  'src/features/coach-ask/presentation/AskCoachScreen.tsx': ['floor', 'floor-both'],
  // ADR-P042 / ADR-P052 Semanas anteriores: each week row (full width); it
  // opens the week's report, which replaced the detail sheet and its close button.
  'src/features/weekly-report/presentation/PastWeeksPanel.tsx': ['floor'],
  // ADR-P052: each Coach line's "¿Por qué?" toggle (at least 48 × 48).
  'src/features/weekly-report/presentation/WeeklyReportScreen.tsx': ['floor-both'],
  // v8 Block 3 Plan completo: each row of the week's sessions (full width),
  // then each day of the week strip (it scrolls on a narrow phone).
  'src/features/workout/presentation/GeneratedWorkoutPlan.tsx': ['floor', 'floor-both'],
  // v8.1 Entrenamientos: each day of the strip, the rest timer's Saltar, (v10)
  // "Marcar la sesión como hecha" on an earlier day, each exercise's demo
  // toggle, its Serie N button, then each row of the week.
  'src/features/workout/presentation/WorkoutWeek.tsx': [
    'floor',
    'floor',
    'floor',
    'floor',
    'floor-both',
    // v11-B: "Quitar" on the cardio the iCoach added (48 × 48 at least).
    'floor-both',
    'floor',
  ],
  // ADR-P048 amendment 1: the data-source radio pills, drawn like the language pills;
  // BUG-061: the "Detalles técnicos" toggle.
  'src/features/health-connect/presentation/HealthSourcePicker.tsx': ['floor', 'floor-both'],
  'src/features/workout/presentation/RoutineBuilder.tsx': ['content', 'content'],
  'src/features/workout/presentation/WorkoutLogScreen.tsx': ['floor', 'content'],
  // FEATURE-033 follow-up: a library filter dropdown (a third of a full-width
  // row) and its ✕ clear glyph.
  'src/features/workout/presentation/ExerciseLibraryFilters.tsx': ['floor', 'floor-both'],
  'src/shared/localization/language-selector.tsx': ['floor'],
  // v11-B: a field's unit dropdown ("kg ▾", at least 48 × 48), then each
  // unit row of its sheet (full width, at least 48 dp tall).
  'src/shared/units/unit-dropdown.tsx': ['floor-both', 'floor'],
  'src/shared/presentation/app-button.tsx': ['primitive'],
  // v8.1 (ADR-P043 amendment): the birth-date field, and each wheel row (it
  // fills its column, and every row is at least 48 dp tall).
  'src/shared/presentation/birth-date-field.tsx': ['floor'],
  'src/shared/presentation/date-wheel-picker.tsx': ['floor'],
  // ADR-P043: the date field opens the native picker.
  'src/shared/presentation/date-field.tsx': ['floor'],
  'src/shared/presentation/form/FormSelect.tsx': ['floor-both'],
  // ADR-P039: the tabs' navigation rows.
  'src/shared/presentation/glass-row.tsx': ['floor'],
};

const FLOOR_HEIGHT = /minHeight:\s*theme\.spacing\.x5l\b/;
const FLOOR_WIDTH = /minWidth:\s*theme\.spacing\.x5l\b/;

const discovered = sourceFiles(SRC)
  .map((path) => {
    const text = require('node:fs').readFileSync(path, 'utf8');
    return { path: repoRelative(path), text, sites: pressables(text) };
  })
  .filter(({ sites }) => sites.length > 0);

it('has production Pressables to scan', () => {
  expect(discovered.length).toBeGreaterThanOrEqual(10);
});

it('classifies every production Pressable, and only those', () => {
  const found = Object.fromEntries(discovered.map(({ path, sites }) => [path, sites.length]));
  const expected = Object.fromEntries(
    Object.entries(REGISTRY).map(([path, rules]) => [path, rules.length]),
  );
  // A new or removed <Pressable> changes this map: classify it in REGISTRY.
  expect(found).toEqual(expected);
});

// v11-B: the units radios (one Pressable) became a dropdown and its sheet rows (two), and
// the added cardio got its "Quitar" (one).
// ADR-P047 D4: "Cerrar sesión y borrar datos de este teléfono" (one).
// ADR-P048 amendment 1: the Health Connect data-source pills (one).
// ADR-P050: the reminder settings' switch row (one).
// ADR-P053: a Coach question's header and its "¿Por qué?" (two).
// BUG-061: the data source's "Detalles técnicos" toggle (one).
// ADR-P053 Amendment 1: a food's "Quitar" in "Registrar lo que comí" (one).
it('counts exactly 64 production Pressables', () => {
  expect(discovered.reduce((total, { sites }) => total + sites.length, 0)).toBe(64);
});

describe.each(
  discovered.flatMap(({ path, text, sites }) =>
    sites.map((site, index) => ({
      label: `${path} #${index + 1}`,
      rule: REGISTRY[path]?.[index],
      site,
      text,
    })),
  ),
)('$label', ({ rule, site, text }) => {
  it('meets the 44×44 touch-target floor', () => {
    expect(rule).toBeDefined();

    switch (rule) {
      case 'floor':
        expect(site.tag).toMatch(FLOOR_HEIGHT);
        break;
      case 'floor-both':
        expect(site.tag).toMatch(FLOOR_HEIGHT);
        expect(site.tag).toMatch(FLOOR_WIDTH);
        break;
      case 'content': {
        // A whole Card, or padding around at least two lines of text.
        const isCard = /<Card\b/.test(site.element);
        const textLines = (site.element.match(/<(AppText|CustomExerciseNote)\b/g) ?? []).length;
        const padded = /padding:\s*theme\.spacing\.(sm|md)\b/.test(site.tag);
        expect(isCard || (padded && textLines >= 2)).toBe(true);
        break;
      }
      case 'primitive': {
        const floor = Number(/const MIN_TOUCH_TARGET = (\d+);/.exec(text)?.[1]);
        expect(floor).toBeGreaterThanOrEqual(44);
        expect(site.tag).toMatch(/minHeight:\s*MIN_TOUCH_TARGET\b/);
        expect(site.tag).toMatch(/minWidth:\s*MIN_TOUCH_TARGET\b/);
        break;
      }
      default:
        throw new Error('unclassified Pressable');
    }
  });
});
