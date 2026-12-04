// `node:sqlite` is a Node built-in used ONLY by this Node/Jest test.
import { DatabaseSync } from 'node:sqlite';

import { MIGRATIONS } from '@/shared/infrastructure/database/migrations';

import { listMealSwaps, setMealSwap } from './meal-swaps.repository';

let mockDb: DatabaseSync;

// The real sync queue runs on the same in-memory database.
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
  assertPaidMutationAccess: () => undefined,
}));

beforeEach(() => {
  mockDb = new DatabaseSync(':memory:');
  mockDb.exec('PRAGMA foreign_keys = ON');
  for (const migration of MIGRATIONS) {
    for (const statement of migration.statements) mockDb.exec(statement);
  }
  for (const id of ['u1', 'u2']) {
    mockDb
      .prepare(
        `INSERT INTO local_user (id, email, username, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`,
      )
      .run(id, `${id}@x.test`, id, '2026-12-01T00:00:00.000Z', '2026-12-01T00:00:00.000Z');
  }
});

afterEach(() => mockDb.close());

// ADR-P053 item 4, synced since FEATURE-032: per account and day.
describe('meal swaps (synced, per account and day)', () => {
  it('keeps a swap per account and day, and clears it', async () => {
    expect(await listMealSwaps('u1', '2026-12-01')).toEqual({});
    await setMealSwap('u1', '2026-12-01', 'LUNCH', 'moro_guandules_pollo');
    await setMealSwap('u1', '2026-12-01', 'DINNER', 'pescado_guisado');
    expect(await listMealSwaps('u1', '2026-12-01')).toEqual({
      LUNCH: 'moro_guandules_pollo',
      DINNER: 'pescado_guisado',
    });
    expect(await listMealSwaps('u1', '2026-12-02')).toEqual({});
    expect(await listMealSwaps('u2', '2026-12-01')).toEqual({});
    await setMealSwap('u1', '2026-12-01', 'LUNCH', null);
    expect(await listMealSwaps('u1', '2026-12-01')).toEqual({ DINNER: 'pescado_guisado' });
    // Two CREATEs and one UPDATE, all queued for the account.
    expect(
      mockDb
        .prepare(`SELECT operation FROM sync_queue WHERE entity_type = 'meal_day_choices'`)
        .all(),
    ).toEqual([{ operation: 'CREATE' }, { operation: 'CREATE' }, { operation: 'UPDATE' }]);
  });

  it('no longer reads the phone-only key: that moves once, into the synced table', async () => {
    mockDb
      .prepare(`INSERT INTO app_metadata (key, value) VALUES (?, ?)`)
      .run('meal-swaps:u1:2026-12-01', '{"DINNER": "pescado_guisado"}');
    expect(await listMealSwaps('u1', '2026-12-01')).toEqual({});
  });
});
