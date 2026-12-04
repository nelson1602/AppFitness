// `node:sqlite` is a Node built-in used ONLY by this Node/Jest test.
import { DatabaseSync } from 'node:sqlite';

import { MIGRATIONS } from '@/shared/infrastructure/database/migrations';

import { listLoggedItems, logPlannedMeal, saveMealEntry } from './food-log.repository';

let mockDb: DatabaseSync;
let mockAccess = true;
let mockFailOn: string | null = null;

// The real sync queue runs on the same in-memory database, so each test sees
// the rows and their queued operations together (one transaction).
jest.mock('@/shared/infrastructure/database', () => {
  const exec = {
    get: (sql: string, params: unknown[] = []) =>
      Promise.resolve(mockDb.prepare(sql).get(...(params as never[])) ?? null),
    all: (sql: string, params: unknown[] = []) =>
      Promise.resolve(mockDb.prepare(sql).all(...(params as never[]))),
    run: (sql: string, params: unknown[] = []) => {
      if (mockFailOn && sql.includes(mockFailOn)) throw new Error('disk full');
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
  return { generateUuid: () => `id-${(n += 1)}` };
});
jest.mock('@/shared/application/entitlement-access', () => ({
  assertPaidMutationAccess: () => {
    if (!mockAccess) throw new Error('Subscription required');
  },
}));

const USER = 'u1';
const DAY = '2026-12-04';
const at = (minute: number) => `2026-12-04T08:${String(minute).padStart(2, '0')}:00.000Z`;

interface QueuedRow {
  type: string;
  id: string;
  op: string;
  base: number;
}

const queuedItems = () =>
  (
    mockDb
      .prepare(
        `SELECT entity_type AS type, entity_id AS id, operation AS op, base_version AS base
           FROM sync_queue ORDER BY rowid`,
      )
      .all() as unknown as QueuedRow[]
  ).filter((row) => row.type === 'meal_items');

beforeEach(() => {
  mockAccess = true;
  mockFailOn = null;
  mockDb = new DatabaseSync(':memory:');
  mockDb.exec('PRAGMA foreign_keys = ON');
  for (const migration of MIGRATIONS) {
    for (const statement of migration.statements) mockDb.exec(statement);
  }
  mockDb
    .prepare(
      `INSERT INTO local_user (id, email, username, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`,
    )
    .run(USER, 'u1@x.test', USER, at(0), at(0));
});

afterEach(() => mockDb.close());

// ADR-P053 Amendment 1: "Registrar lo que comí".
describe('saveMealEntry', () => {
  it('logs every food of the meal outside the plan, each with its queued CREATE', async () => {
    await saveMealEntry(
      USER,
      {
        date: DAY,
        mealType: 'BREAKFAST',
        add: [
          { catalogKey: 'food.green_banana_raw', servingCount: 2.36 },
          { catalogKey: 'food.egg_whole', servingCount: 2 },
        ],
        update: [],
        remove: [],
      },
      at(1),
    );
    const items = await listLoggedItems(USER, DAY);
    expect(items.map((item) => [item.catalogKey, item.mealType, item.servingCount])).toEqual([
      ['food.green_banana_raw', 'BREAKFAST', 2.36],
      ['food.egg_whole', 'BREAKFAST', 2],
    ]);
    // Off-plan: the meal becomes "Registrado".
    expect(items.every((item) => item.planned === false)).toBe(true);
    // The snapshot carries what re-portioning needs.
    expect(items[1]).toMatchObject({
      serving: { amount: 1, unit: 'piece' },
      gramsPerServing: 50,
      perServing: expect.objectContaining({ proteinG: 6 }) as unknown,
    });
    expect(queuedItems().map((row) => row.op)).toEqual(['CREATE', 'CREATE']);
  });

  it('edits and removes saved foods and adds new ones in one save', async () => {
    const planned = await logPlannedMeal(
      USER,
      {
        date: DAY,
        mealType: 'BREAKFAST',
        lines: [
          { catalogKey: 'food.egg_whole', servingCount: 2 },
          { catalogKey: 'food.whole_wheat_bread', servingCount: 2 },
        ],
        planLink: { planId: 'plan-1', planDate: DAY, planSlot: 'BREAKFAST' },
      },
      at(1),
    );
    const [egg, bread] = planned;
    await saveMealEntry(
      USER,
      {
        date: DAY,
        mealType: 'BREAKFAST',
        add: [{ catalogKey: 'food.queso_blanco', servingCount: 0.5 }],
        update: [{ id: egg.id, servingCount: 3 }],
        remove: [bread.id],
      },
      at(2),
    );
    const items = await listLoggedItems(USER, DAY);
    expect(items.map((item) => [item.catalogKey, item.servingCount, item.planned])).toEqual([
      ['food.egg_whole', 3, true],
      ['food.queso_blanco', 0.5, false],
    ]);
    expect(queuedItems().map(({ id, op }) => [id, op])).toEqual([
      [egg.id, 'CREATE'],
      [bread.id, 'CREATE'],
      [bread.id, 'DELETE'],
      [egg.id, 'UPDATE'],
      [expect.any(String), 'CREATE'],
    ]);
  });

  it('saves nothing when one write fails: no half-saved meal', async () => {
    mockFailOn = 'INSERT INTO meal_items';
    await expect(
      saveMealEntry(
        USER,
        {
          date: DAY,
          mealType: 'LUNCH',
          add: [{ catalogKey: 'food.egg_whole', servingCount: 1 }],
          update: [],
          remove: [],
        },
        at(1),
      ),
    ).rejects.toThrow('disk full');
    mockFailOn = null;
    expect(await listLoggedItems(USER, DAY)).toEqual([]);
    expect(mockDb.prepare(`SELECT COUNT(*) AS n FROM sync_queue`).get()).toEqual({ n: 0 });
  });

  it('rejects a portion that is not positive before writing anything', async () => {
    await expect(
      saveMealEntry(USER, {
        date: DAY,
        mealType: 'LUNCH',
        add: [{ catalogKey: 'food.egg_whole', servingCount: 0 }],
        update: [],
        remove: [],
      }),
    ).rejects.toThrow('serving count must be positive');
    expect(await listLoggedItems(USER, DAY)).toEqual([]);
  });

  it('writes nothing without access (read-only)', async () => {
    mockAccess = false;
    await expect(
      saveMealEntry(USER, {
        date: DAY,
        mealType: 'DINNER',
        add: [{ catalogKey: 'food.egg_whole', servingCount: 1 }],
        update: [],
        remove: [],
      }),
    ).rejects.toThrow('Subscription required');
    expect(await listLoggedItems(USER, DAY)).toEqual([]);
  });

  it('never touches another account’s food', async () => {
    mockDb
      .prepare(
        `INSERT INTO local_user (id, email, username, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`,
      )
      .run('u2', 'u2@x.test', 'u2', at(0), at(0));
    await saveMealEntry(
      'u2',
      {
        date: DAY,
        mealType: 'LUNCH',
        add: [{ catalogKey: 'food.egg_whole', servingCount: 1 }],
        update: [],
        remove: [],
      },
      at(1),
    );
    const [theirs] = await listLoggedItems('u2', DAY);
    await saveMealEntry(USER, {
      date: DAY,
      mealType: 'LUNCH',
      add: [],
      update: [{ id: theirs.id, servingCount: 5 }],
      remove: [theirs.id],
    });
    expect((await listLoggedItems('u2', DAY)).map((item) => item.servingCount)).toEqual([1]);
  });
});
