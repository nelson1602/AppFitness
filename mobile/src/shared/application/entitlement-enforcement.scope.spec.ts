declare const __dirname: string;
declare function require(id: 'node:fs'): {
  readFileSync(file: string, encoding: 'utf8'): string;
  readdirSync(dir: string): string[];
  statSync(path: string): { isDirectory(): boolean };
};

const SRC = `${__dirname}/../..`.replace(/\\/g, '/');

function source(path: string): string {
  return require('node:fs').readFileSync(`${SRC}/${path}`, 'utf8');
}

function repositories(dir = `${SRC}/features`): string[] {
  const fs = require('node:fs');
  return fs.readdirSync(dir).flatMap((name) => {
    const path = `${dir}/${name}`;
    if (fs.statSync(path).isDirectory()) return repositories(path);
    return name.endsWith('.repository.ts') ? [path.slice(SRC.length + 1)] : [];
  });
}

/** Every `enqueue(...)` call in a file, with its argument text. */
function enqueueCalls(text: string): string[] {
  const calls: string[] = [];
  let index = text.indexOf('await enqueue(');
  while (index >= 0) {
    let depth = 0;
    let end = index + 'await enqueue'.length;
    for (; end < text.length; end += 1) {
      if (text[end] === '(') depth += 1;
      else if (text[end] === ')' && --depth === 0) break;
    }
    calls.push(text.slice(index, end + 1));
    index = text.indexOf('await enqueue(', end);
  }
  return calls;
}

const SQL_WRITE = /INSERT INTO|UPDATE [a-z_]+\s+SET|DELETE FROM/;

/**
 * Repositories that write SQL without a tracked, synchronized entity: the
 * local account cache backs authentication itself, which Decision 6 keeps
 * available. Server-pull appliers live outside repositories and must keep
 * working in read-only mode, so they are not repositories at all. Notification
 * read state (ADR-P039 D4) is local-only and never synced, so there is no paid
 * write to guard: reading a notification works in read-only mode. Saved foods
 * (v10 Block B) are catalogue rows the server already holds, never enqueued;
 * v11-B only fills in a missing brand there (display data, not a user record).
 * Saving the food itself is gated where the server import happens. The water
 * goal (ADR-P048) is a device preference in `app_metadata`, never synced, and
 * so is the picked Health Connect source (ADR-P048 amendment 1). The water log
 * (ADR-P048 amendment 3) is local-only until its API sync lands, so it cannot
 * use the sync queue; it calls `assertPaidMutationAccess` itself before every
 * write (checked below).
 */
const UNTRACKED_REPOSITORIES = new Set([
  'features/authentication/infrastructure/local-user.repository.ts',
  'features/health-connect/infrastructure/data-source.repository.ts',
  'features/notifications/infrastructure/notification-read.repository.ts',
  'features/nutrition/infrastructure/saved-foods.repository.ts',
  'features/water/infrastructure/water-goal.repository.ts',
  'features/water/infrastructure/water-log.repository.ts',
]);

describe('local-only water log (ADR-P048 amendment 3)', () => {
  it('checks paid access before each of its writes', () => {
    const text = source('features/water/infrastructure/water-log.repository.ts');
    const writes = text.split(/export async function /).filter((part) => SQL_WRITE.test(part));
    expect(writes.length).toBe(2);
    for (const write of writes) {
      const assertion = write.indexOf('assertPaidMutationAccess(userId)');
      const statement = write.search(SQL_WRITE);
      expect(assertion).toBeGreaterThanOrEqual(0);
      expect(assertion).toBeLessThan(statement);
    }
  });
});

describe('ADR-P034 paid-write enforcement scope', () => {
  const TRACKED = repositories().filter(
    (path) => SQL_WRITE.test(source(path)) && !UNTRACKED_REPOSITORIES.has(path),
  );

  it('finds the tracked repositories', () => {
    expect(TRACKED.length).toBeGreaterThanOrEqual(10);
  });

  it('routes every tracked repository write through the guarded sync queue', () => {
    const missing = TRACKED.filter((path) => enqueueCalls(source(path)).length === 0);
    expect(missing).toEqual([]);
  });

  it('enqueues inside the row write transaction everywhere, so a refusal rolls the row back', () => {
    const outsideTransaction = TRACKED.flatMap((path) =>
      enqueueCalls(source(path))
        .filter((call) => !/,\s*tx\s*,?\s*\)$/.test(call.replace(/\s+/g, ' ')))
        .map((call) => `${path}: ${call.slice(0, 60)}`),
    );
    expect(outsideTransaction).toEqual([]);
  });

  it('checks access before encryption or SQL in the queue boundary', () => {
    const queue = source('shared/infrastructure/sync/sync-queue.ts');
    const enqueue = queue.indexOf('export async function enqueue');
    const assertion = queue.indexOf('assertPaidMutationAccess(input.userId)', enqueue);
    const encryption = queue.indexOf('encryptToBase64', enqueue);
    const statement = queue.indexOf('INSERT INTO sync_queue', enqueue);

    expect(assertion).toBeGreaterThan(enqueue);
    expect(assertion).toBeLessThan(encryption);
    expect(assertion).toBeLessThan(statement);
  });

  it.each([
    'app/profile-edit.tsx',
    'app/goal-edit.tsx',
    'app/wellness-safety-profile.tsx',
    'app/dietary-preferences.tsx',
    'app/food-log.tsx',
    // ADR-P039: the Progreso and Entrenamientos tabs only navigate; the full
    // progress screen and the workout spokes below keep the boundary.
    'app/progress-log.tsx',
    'app/exercises.tsx',
    'app/routines.tsx',
    'app/workout-log.tsx',
  ])('%s keeps content visible behind the shared write boundary', (path) => {
    expect(source(path)).toContain('SubscriptionWriteBoundary');
  });

  it.each([
    'features/workout/presentation/GeneratedWorkoutPlan.tsx',
    'features/nutrition/presentation/NutritionPlanScreen.tsx',
  ])('%s blocks new deterministic plan generation without active access', (path) => {
    const file = source(path);
    // v8.1: the plan surfaces read access through their shared hooks.
    const viaHook = (hook: string) => source(`features/${hook}`).includes('useEntitlementAccess');
    expect(
      file.includes('useEntitlementAccess') ||
        (file.includes('useWorkoutSelection') &&
          viaHook('workout/application/use-workout-selection.ts')) ||
        (file.includes('useNutritionPlanView') &&
          viaHook('nutrition/presentation/use-nutrition-plan-view.ts')),
    ).toBe(true);
    expect(file).toContain('SubscriptionAccessNotice');
  });

  it('the Entrenamientos tab shows the notice instead of generating without access', () => {
    const tab = source('features/workout/presentation/WorkoutsTab.tsx');
    expect(tab).toContain('useWorkoutSelection');
    expect(tab).toContain('SubscriptionAccessNotice');
  });

  it('blocks conflict choices while keeping their review surface mounted', () => {
    expect(source('features/sync-conflicts/presentation/SyncConflictsScreen.tsx')).toContain(
      'SubscriptionWriteBoundary',
    );
  });

  // Decision 6: sign-in, recovery, verification, subscription status/recovery
  // and account deletion stay available without an active entitlement.
  it.each([
    'app/sign-in.tsx',
    'app/forgot-password.tsx',
    'app/reset-password.tsx',
    'app/verify-email.tsx',
    'app/delete-account.tsx',
    'app/subscription.tsx',
  ])('%s is never placed behind a paid-write boundary', (path) => {
    const file = source(path);
    expect(file).not.toContain('SubscriptionWriteBoundary');
    expect(file).not.toContain('PaidWriteDisabledProvider');
  });
});
