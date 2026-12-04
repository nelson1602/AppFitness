// `node:sqlite` is a Node built-in used ONLY by this Node/Jest test.
import { DatabaseSync } from 'node:sqlite';

import { MIGRATIONS } from '@/shared/infrastructure/database/migrations';

import { mealDayChoiceIdFor } from '../domain/meal-day-choice-ids';
import {
  applyServerMealDayChoice,
  changeDayChoice,
  listDayChoices,
  markMealDayChoiceConflict,
  moveLegacyChoices,
} from './meal-day-choices.repository';
import { listMealSwaps, setMealSwap } from './meal-swaps.repository';
import { listSkippedMeals, skipMeal, unskipMeal } from './skipped-meals.repository';

let mockDb: DatabaseSync;
let mockAccess = true;

// The real sync queue runs on the same in-memory database, so each test sees
// the row write and its queued operation together (one transaction).
jest.mock('@/shared/infrastructure/database', () => {
  const exec = {
    get: (sql: string, params: unknown[] = []) =>
      Promise.resolve(mockDb.prepare(sql).get(...(params as never[])) ?? null),
    all: (sql: string, params: unknown[] = []) =>
      Promise.resolve(mockDb.prepare(sql).all(...(params as never[]))),
    run: (sql: string, params: unknown[] = []) => {
      const result = mockDb.prepare(sql).run(...(params as never[])) as {
        changes: number | bigint;
      };
      return Promise.resolve({ changes: Number(result.changes), lastInsertRowId: 0 });
    },
  };
  return {
    queryFirst: jest.fn((sql: string, params?: unknown[]) => exec.get(sql, params)),
    queryAll: jest.fn((sql: string, params?: unknown[]) => exec.all(sql, params)),
    run: jest.fn((sql: string, params?: unknown[]) => exec.run(sql, params)),
    inTransaction: jest.fn(async (work: (tx: unknown) => Promise<unknown>) => {
      mockDb.exec('BEGIN');
      try {
        const result = await work({ marker: 'tx' });
        mockDb.exec('COMMIT');
        return result;
      } catch (error) {
        mockDb.exec('ROLLBACK');
        throw error;
      }
    }),
  };
});
jest.mock('@/shared/infrastructure/crypto/field-cipher', () => ({
  encryptToBase64: jest.fn((plain: string) => Promise.resolve(`enc:${plain}`)),
  decryptFromBase64: jest.fn((encoded: string) => Promise.resolve(encoded.replace(/^enc:/, ''))),
}));
jest.mock('@/shared/infrastructure/ids', () => {
  let n = 0;
  return { generateUuid: () => `op-${(n += 1)}` };
});
jest.mock('@/shared/application/entitlement-access', () => ({
  assertPaidMutationAccess: () => {
    if (!mockAccess) throw new Error('Subscription required');
  },
}));

const A = 'user-a';
const B = 'user-b';
const DAY = '2026-12-05';
const T = (minute: number) => `2026-12-05T12:${String(minute).padStart(2, '0')}:00.000Z`;

interface Queued {
  id: string;
  op: string;
  base: number;
  payload: unknown;
}

/** The queued meal-choice operations, payloads decrypted by the test cipher. */
const queued = (): Queued[] =>
  (
    mockDb
      .prepare(
        `SELECT entity_id AS id, operation AS op, base_version AS base, payload
           FROM sync_queue WHERE entity_type = 'meal_day_choices' ORDER BY rowid`,
      )
      .all() as unknown as { id: string; op: string; base: number; payload: string }[]
  ).map((row) => {
    const stored = JSON.parse(row.payload) as { __enc?: string };
    // Sensitive: the queue keeps only the encrypted envelope.
    expect(typeof stored.__enc).toBe('string');
    return {
      ...row,
      payload: JSON.parse((stored.__enc as string).replace(/^enc:/, '')) as unknown,
    };
  });

const meta = (key: string, value: string) =>
  mockDb.prepare(`INSERT INTO app_metadata (key, value) VALUES (?, ?)`).run(key, value);
const metaKeys = () =>
  (mockDb.prepare(`SELECT key FROM app_metadata ORDER BY key`).all() as { key: string }[]).map(
    (row) => row.key,
  );

beforeEach(() => {
  mockAccess = true;
  mockDb = new DatabaseSync(':memory:');
  mockDb.exec('PRAGMA foreign_keys = ON');
  for (const migration of MIGRATIONS) {
    for (const statement of migration.statements) mockDb.exec(statement);
  }
  for (const id of [A, B]) {
    mockDb
      .prepare(
        `INSERT INTO local_user (id, email, username, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`,
      )
      .run(id, `${id}@x.test`, id, T(0), T(0));
  }
});

afterEach(() => mockDb.close());

// FEATURE-032: "Omitir" and "Cambia este plato" synced to the account.
describe('meal day choices', () => {
  it('the first change of a meal is a CREATE under the deterministic id, in the same transaction', async () => {
    await skipMeal(A, DAY, 'LUNCH');
    const id = mealDayChoiceIdFor(A, DAY, 'LUNCH');
    expect(mockDb.prepare(`SELECT id, skipped, sync_status FROM meal_day_choices`).all()).toEqual([
      { id, skipped: 1, sync_status: 'pending' },
    ]);
    expect(queued()).toEqual([
      {
        id,
        op: 'CREATE',
        base: 0,
        payload: { date: DAY, slot: 'LUNCH', skipped: true, swap_dish_id: null },
      },
    ]);
  });

  it('undo "Omitir" reopens the meal and queues an UPDATE with the whole choice', async () => {
    await skipMeal(A, DAY, 'LUNCH');
    await expect(unskipMeal(A, DAY, 'LUNCH')).resolves.toEqual([]);
    await expect(listSkippedMeals(A, DAY)).resolves.toEqual([]);
    expect(queued().map(({ op, base, payload }) => ({ op, base, payload }))).toEqual([
      expect.objectContaining({ op: 'CREATE' }),
      { op: 'UPDATE', base: 1, payload: { skipped: false, swap_dish_id: null } },
    ]);
  });

  it('a skip and a swap of the same meal share its one row', async () => {
    await setMealSwap(A, DAY, 'DINNER', 'pescado_guisado');
    await skipMeal(A, DAY, 'DINNER');
    await expect(listMealSwaps(A, DAY)).resolves.toEqual({ DINNER: 'pescado_guisado' });
    await expect(listSkippedMeals(A, DAY)).resolves.toEqual(['DINNER']);
    // Back to the plan's dish; the skip stays.
    await setMealSwap(A, DAY, 'DINNER', null);
    await expect(listDayChoices(A, DAY)).resolves.toEqual([
      { slot: 'DINNER', skipped: true, swapDishId: null },
    ]);
    expect(mockDb.prepare(`SELECT COUNT(*) AS n FROM meal_day_choices`).get()).toEqual({ n: 1 });
  });

  it('keeps choices per account and day, in meal order', async () => {
    await skipMeal(A, DAY, 'DINNER');
    await skipMeal(A, DAY, 'BREAKFAST');
    await skipMeal(A, DAY, 'BREAKFAST');
    await expect(listSkippedMeals(A, DAY)).resolves.toEqual(['BREAKFAST', 'DINNER']);
    await expect(listSkippedMeals(B, DAY)).resolves.toEqual([]);
    await expect(listSkippedMeals(A, '2026-12-06')).resolves.toEqual([]);
    // The repeated skip changed nothing, so nothing more was queued.
    expect(queued()).toHaveLength(2);
  });

  it('writes nothing without access (read-only): the row rolls back with its op', async () => {
    mockAccess = false;
    await expect(skipMeal(A, DAY, 'LUNCH')).rejects.toThrow('Subscription required');
    expect(mockDb.prepare(`SELECT COUNT(*) AS n FROM meal_day_choices`).get()).toEqual({ n: 0 });
    expect(queued()).toEqual([]);
  });

  it('refuses a dish id that is not a catalogue id', async () => {
    await expect(setMealSwap(A, DAY, 'LUNCH', 'Mangú!')).rejects.toThrow('catalogue dish id');
    await expect(
      changeDayChoice(A, '05/12/2026', 'LUNCH', () => ({ skipped: true, swapDishId: null })),
    ).rejects.toThrow('YYYY-MM-DD');
  });

  it('a pull restores a choice on a new phone, and a conflict is marked, never dropped', async () => {
    const id = mealDayChoiceIdFor(A, DAY, 'SNACK');
    mockDb.exec('BEGIN');
    await applyServerMealDayChoice(
      {
        id,
        user_id: A,
        date: DAY,
        slot: 'SNACK',
        skipped: false,
        swap_dish_id: 'yogur_frutas',
        version: 3,
        created_at: T(1),
        updated_at: T(2),
        deleted_at: null,
      },
      false,
      { marker: 'tx' } as never,
    );
    mockDb.exec('COMMIT');
    await expect(listMealSwaps(A, DAY)).resolves.toEqual({ SNACK: 'yogur_frutas' });
    // The next local change is an UPDATE at the pulled version.
    await skipMeal(A, DAY, 'SNACK');
    expect(queued()).toEqual([
      expect.objectContaining({
        id,
        op: 'UPDATE',
        base: 3,
        payload: { skipped: true, swap_dish_id: 'yogur_frutas' },
      }),
    ]);
    await markMealDayChoiceConflict(id, T(3));
    expect(
      mockDb.prepare(`SELECT sync_status, skipped FROM meal_day_choices WHERE id = ?`).get(id),
    ).toEqual({ sync_status: 'conflict', skipped: 1 });
  });
});

describe('moving the choices kept only on the phone', () => {
  it('moves this account’s skips and swaps, every day, and deletes the keys in the same transaction', async () => {
    meta(`meal-skipped:${A}:2026-12-01`, '["LUNCH","DINNER"]');
    meta(`meal-swaps:${A}:2026-12-01`, '{"LUNCH":"mangu_salami"}');
    meta(`meal-swaps:${A}:${DAY}`, '{"BREAKFAST":"avena_guineo"}');
    meta(`meal-skipped:${B}:${DAY}`, '["SNACK"]');
    meta('unrelated', 'x');

    await expect(moveLegacyChoices(A, T(5))).resolves.toBe(3);

    await expect(listDayChoices(A, '2026-12-01')).resolves.toEqual([
      { slot: 'LUNCH', skipped: true, swapDishId: 'mangu_salami' },
      { slot: 'DINNER', skipped: true, swapDishId: null },
    ]);
    await expect(listMealSwaps(A, DAY)).resolves.toEqual({ BREAKFAST: 'avena_guineo' });
    // Every row is queued for the server; B's key waits for B.
    expect(queued().map((op) => op.op)).toEqual(['CREATE', 'CREATE', 'CREATE']);
    expect(metaKeys()).toEqual([`meal-skipped:${B}:${DAY}`, 'unrelated']);
    // Nothing left to move.
    await expect(moveLegacyChoices(A, T(6))).resolves.toBe(0);
  });

  it('keeps a choice already pulled from another phone and adds what it lacks', async () => {
    const id = mealDayChoiceIdFor(A, DAY, 'LUNCH');
    mockDb.exec('BEGIN');
    await applyServerMealDayChoice(
      {
        id,
        user_id: A,
        date: DAY,
        slot: 'LUNCH',
        skipped: false,
        swap_dish_id: 'pollo_guisado',
        version: 2,
        created_at: T(1),
        updated_at: T(1),
        deleted_at: null,
      },
      false,
      { marker: 'tx' } as never,
    );
    mockDb.exec('COMMIT');
    meta(`meal-skipped:${A}:${DAY}`, '["LUNCH"]');
    meta(`meal-swaps:${A}:${DAY}`, '{"LUNCH":"mangu_salami"}');

    await moveLegacyChoices(A, T(5));
    await expect(listDayChoices(A, DAY)).resolves.toEqual([
      { slot: 'LUNCH', skipped: true, swapDishId: 'pollo_guisado' },
    ]);
    expect(queued()).toEqual([
      expect.objectContaining({
        op: 'UPDATE',
        base: 2,
        payload: { skipped: true, swap_dish_id: 'pollo_guisado' },
      }),
    ]);
  });

  it('ignores damaged keys and values but still clears them', async () => {
    meta(`meal-skipped:${A}:${DAY}`, 'not json');
    meta(`meal-swaps:${A}:${DAY}`, '{"LUNCH":"Not A Dish","SNACK":42}');
    meta(`meal-skipped:${A}:not-a-date`, '["LUNCH"]');
    await expect(moveLegacyChoices(A, T(5))).resolves.toBe(3);
    await expect(listDayChoices(A, DAY)).resolves.toEqual([]);
    expect(metaKeys()).toEqual([]);
  });

  it('read-only: nothing moves and every key stays for the next attempt', async () => {
    meta(`meal-skipped:${A}:${DAY}`, '["LUNCH"]');
    mockAccess = false;
    await expect(moveLegacyChoices(A, T(5))).rejects.toThrow('Subscription required');
    expect(metaKeys()).toEqual([`meal-skipped:${A}:${DAY}`]);
    expect(mockDb.prepare(`SELECT COUNT(*) AS n FROM meal_day_choices`).get()).toEqual({ n: 0 });
    mockAccess = true;
    await expect(moveLegacyChoices(A, T(6))).resolves.toBe(1);
    await expect(listSkippedMeals(A, DAY)).resolves.toEqual(['LUNCH']);
  });
});
