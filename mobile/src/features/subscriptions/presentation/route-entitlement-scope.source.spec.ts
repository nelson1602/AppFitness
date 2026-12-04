declare const __dirname: string;
declare function require(id: 'node:fs'): {
  readFileSync(file: string, encoding: 'utf8'): string;
  readdirSync(path: string): string[];
  statSync(path: string): { isDirectory(): boolean };
};

const fs = require('node:fs');

/**
 * ADR-P034 Amendment A (FEATURE-023 S-A), the mobile twin of the API's
 * `entitlement-enforcement.scope.spec.ts`: every route is classified, so a new
 * screen cannot ship without deciding what it shows without access.
 *
 * - `boundary`: the route wraps its screen in `SubscriptionWriteBoundary`.
 * - `screen`: the named screen renders `SubscriptionAccessNotice` itself and
 *   keeps its saved content visible (locked, never hidden).
 * - `self`: a Pro screen that locks itself in read-only with its own approved
 *   "Activar Pro" (ADR-P050, ADR-P052, ADR-P053): the named file must read the
 *   shared entitlement projection through `marker`.
 * - `free`: always available (Decision 6) or never reached without access; the
 *   reason is recorded here.
 */
type Policy =
  | { kind: 'boundary' }
  | { kind: 'screen'; file: string }
  | { kind: 'self'; file: string; marker: RegExp }
  | { kind: 'free'; reason: string };

const SRC = `${__dirname}/../../..`;

const ROUTES: Record<string, Policy> = {
  'dietary-preferences.tsx': { kind: 'boundary' },
  'exercises.tsx': { kind: 'boundary' },
  'food-log.tsx': { kind: 'boundary' },
  // ADR-P053 Amendment 1: "Registrar lo que comí"; the saved foods stay visible, locked.
  'meal-log.tsx': { kind: 'boundary' },
  'goal-edit.tsx': { kind: 'boundary' },
  'profile-edit.tsx': { kind: 'boundary' },
  'progress-log.tsx': { kind: 'boundary' },
  'routines.tsx': { kind: 'boundary' },
  'wellness-safety-profile.tsx': { kind: 'boundary' },
  'workout-log.tsx': { kind: 'boundary' },
  'evaluation.tsx': { kind: 'screen', file: 'app/evaluation.tsx' },
  'sync-conflicts.tsx': {
    kind: 'screen',
    file: 'features/sync-conflicts/presentation/SyncConflictsScreen.tsx',
  },
  'nutrition-plan.tsx': {
    kind: 'screen',
    file: 'features/nutrition/presentation/NutritionPlanScreen.tsx',
  },
  // ADR-P048 amendment 3: today's water stays visible, locked, in read-only.
  'water.tsx': { kind: 'screen', file: 'features/water/presentation/WaterTodayScreen.tsx' },
  '(tabs)/dashboard.tsx': {
    kind: 'screen',
    file: 'features/dashboard/presentation/DashboardScreen.tsx',
  },
  '(tabs)/nutrition.tsx': {
    kind: 'screen',
    file: 'features/nutrition/presentation/NutritionTab.tsx',
  },
  '(tabs)/workouts.tsx': { kind: 'screen', file: 'features/workout/presentation/WorkoutsTab.tsx' },
  '(tabs)/progress.tsx': { kind: 'screen', file: 'features/progress/presentation/ProgressTab.tsx' },
  '(tabs)/profile.tsx': {
    kind: 'screen',
    file: 'features/dashboard/presentation/AccountSettingsSection.tsx',
  },
  'ask-coach.tsx': {
    kind: 'self',
    file: 'features/coach-ask/presentation/AskCoachScreen.tsx',
    marker: /useCoachAccess\(\)/,
  },
  'reminders.tsx': {
    kind: 'self',
    file: 'features/reminders/presentation/ReminderSettingsScreen.tsx',
    marker: /useEntitlementAccess\(\)\.mode === 'read-only'/,
  },
  'weekly-report.tsx': {
    kind: 'self',
    file: 'features/weekly-report/presentation/WeeklyReportScreen.tsx',
    marker: /access === 'denied'/,
  },
  'sign-in.tsx': { kind: 'free', reason: 'authentication' },
  'forgot-password.tsx': { kind: 'free', reason: 'account recovery' },
  'reset-password.tsx': { kind: 'free', reason: 'account recovery' },
  'verify-email.tsx': { kind: 'free', reason: 'account verification' },
  'verify-pending.tsx': { kind: 'free', reason: 'account verification' },
  'welcome.tsx': { kind: 'free', reason: 'one-time greeting, no writes' },
  'index.tsx': { kind: 'free', reason: 'redirect only' },
  'delete-account.tsx': { kind: 'free', reason: 'Decision 6: deletion is always available' },
  'privacy-data.tsx': { kind: 'free', reason: 'Decision 6: privacy is always available' },
  'subscription.tsx': { kind: 'free', reason: 'Decision 6: subscribe/restore/manage' },
  'nutrition-targets.tsx': { kind: 'free', reason: 'read-only view of the saved targets' },
  'health-connect.tsx': {
    kind: 'free',
    reason: 'permission rationale; Health Connect reads are gated in the store (S-B)',
  },
  'plan-building.tsx': {
    kind: 'free',
    reason: 'reached only after a first evaluation, which needs access',
  },
};

// `+native-intent.tsx` is Expo Router's system-URL hook (ADR-P050), not a screen.
const NOT_ROUTES = new Set(['_layout.tsx', '+html.tsx', '+not-found.tsx', '+native-intent.tsx']);

function routes(dir: string, prefix = ''): string[] {
  return fs.readdirSync(dir).flatMap((name) => {
    const path = `${dir}/${name}`;
    if (fs.statSync(path).isDirectory()) return routes(path, `${prefix}${name}/`);
    if (!name.endsWith('.tsx') || name.endsWith('.spec.tsx') || NOT_ROUTES.has(name)) return [];
    return [`${prefix}${name}`];
  });
}

const read = (file: string) => fs.readFileSync(`${SRC}/${file}`, 'utf8');

describe('route entitlement scope (ADR-P034 Amendment A)', () => {
  const found = routes(`${SRC}/app`);

  it('classifies every route', () => {
    expect(found.filter((route) => !(route in ROUTES))).toEqual([]);
  });

  it('keeps the classification honest: every entry is still a route', () => {
    expect(Object.keys(ROUTES).filter((route) => !found.includes(route))).toEqual([]);
  });

  it.each(Object.entries(ROUTES).filter(([, policy]) => policy.kind === 'boundary'))(
    '%s wraps its screen in SubscriptionWriteBoundary',
    (route) => {
      expect(read(`app/${route}`)).toContain('<SubscriptionWriteBoundary>');
    },
  );

  it.each(
    Object.entries(ROUTES).flatMap(([route, policy]) =>
      policy.kind === 'screen' ? [[route, policy.file] as const] : [],
    ),
  )('%s shows the "Activar Pro" notice (%s)', (_route, file) => {
    expect(read(file)).toMatch(/SubscriptionAccessNotice|SubscriptionWriteBoundary/);
  });

  it.each(
    Object.entries(ROUTES).flatMap(([route, policy]) =>
      policy.kind === 'self' ? [[route, policy.file, policy.marker] as const] : [],
    ),
  )('%s locks itself from the shared entitlement (%s)', (_route, file, marker) => {
    expect(read(file)).toMatch(marker);
  });
});
