// `node:sqlite` is a Node built-in used ONLY by this Node/Jest test.
import { DatabaseSync } from 'node:sqlite';

import { MIGRATIONS } from '@/shared/infrastructure/database/migrations';
import { inertExecutor } from '@/shared/infrastructure/database/testing/fake-executor';

import { applyServerBodyWeight, createBodyWeight, listBodyWeights } from './progress.repository';

let mockDb: DatabaseSync;

// The real sync queue runs on the same in-memory database, so each test sees
// the weigh-in and its queued operation together.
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

jest.mock('@/shared/infrastructure/ids', () => {
  let n = 0;
  return { generateUuid: () => `id-${(n += 1)}` };
});

jest.mock('@/shared/infrastructure/crypto/sealed-note', () => ({
  sealNote: (plain: string | null | undefined) => Promise.resolve(plain ?? null),
  openNote: (sealed: string | null | undefined) => Promise.resolve(sealed ?? null),
}));

jest.mock('@/shared/application/entitlement-access', () => ({
  assertPaidMutationAccess: () => undefined,
}));

const USER = 'u1';
const DAY = '2026-12-15';
const tx = inertExecutor();

interface QueuedRow {
  entity_id: string;
  operation: string;
  base_version: number;
  payload: string;
}

const queued = () =>
  (
    mockDb
      .prepare(
        `SELECT entity_id, operation, base_version, payload FROM sync_queue
          WHERE entity_type = 'body_weights' ORDER BY rowid`,
      )
      .all() as unknown as QueuedRow[]
  ).map((row) => ({ ...row, payload: JSON.parse(row.payload) as unknown }));

const rows = () =>
  mockDb
    .prepare(`SELECT id, date, weight_kg, version, sync_status, deleted_at FROM body_weights`)
    .all();

/** The same day's weigh-in as the server holds it, logged on another device. */
const serverRow = (over: Record<string, unknown> = {}) => ({
  id: 'srv-1',
  user_id: USER,
  date: DAY,
  weight_kg: 82,
  notes: null,
  version: 1,
  created_at: '2026-12-15T12:00:00.000Z',
  updated_at: '2026-12-15T12:00:00.000Z',
  deleted_at: null,
  deleted_by: null,
  ...over,
});

beforeEach(() => {
  mockDb = new DatabaseSync(':memory:');
  mockDb.exec('PRAGMA foreign_keys = ON');
  for (const migration of MIGRATIONS) {
    for (const statement of migration.statements) mockDb.exec(statement);
  }
  mockDb
    .prepare(
      `INSERT INTO local_user (id, email, username, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`,
    )
    .run(USER, 'u1@x.test', 'u1', '2026-12-01T10:00:00.000Z', '2026-12-01T10:00:00.000Z');
});

afterEach(() => mockDb.close());

// BUG-063: one weigh-in per day on both ends; a pull used to REPLACE the local
// row of the same date, deleting a newer weigh-in with no trace.
describe('pulling a weigh-in for a date that already has a local one (other id)', () => {
  it('keeps the newer local weigh-in and re-queues it as an UPDATE of the server row', async () => {
    await createBodyWeight(USER, { date: DAY, weightKg: 76 }, '2026-12-15T19:27:00.000Z');

    await applyServerBodyWeight(serverRow(), false, tx);

    expect(rows()).toEqual([
      {
        id: 'srv-1',
        date: DAY,
        weight_kg: 76,
        version: 1,
        sync_status: 'pending',
        deleted_at: null,
      },
    ]);
    expect(queued()).toEqual([
      {
        entity_id: 'srv-1',
        operation: 'UPDATE',
        base_version: 1,
        payload: { date: DAY, weight_kg: 76, notes: null },
      },
    ]);
    // Inicio's assessment reads this: the newer weight is the latest.
    expect((await listBodyWeights(USER, 1))[0]?.weightKg).toBe(76);
  });

  it('lets a newer server weigh-in replace the older local one and drops its queued CREATE', async () => {
    await createBodyWeight(USER, { date: DAY, weightKg: 76 }, '2026-12-15T08:00:00.000Z');

    await applyServerBodyWeight(serverRow(), false, tx);

    expect(rows()).toEqual([
      {
        id: 'srv-1',
        date: DAY,
        weight_kg: 82,
        version: 1,
        sync_status: 'synced',
        deleted_at: null,
      },
    ]);
    expect(queued()).toEqual([]);
  });

  it('never lets an older tombstone erase a newer live local weigh-in', async () => {
    const local = await createBodyWeight(
      USER,
      { date: DAY, weightKg: 76 },
      '2026-12-15T19:27:00.000Z',
    );

    await applyServerBodyWeight(
      serverRow({ deleted_at: '2026-12-15T13:00:00.000Z', updated_at: '2026-12-15T13:00:00.000Z' }),
      true,
      tx,
    );

    expect(rows()).toEqual([
      expect.objectContaining({ id: local.id, weight_kg: 76, deleted_at: null }),
    ]);
    expect(queued()).toEqual([
      expect.objectContaining({ entity_id: local.id, operation: 'CREATE' }),
    ]);
  });

  it('still applies a pulled weigh-in of another date as before', async () => {
    const local = await createBodyWeight(
      USER,
      { date: '2026-12-14', weightKg: 77 },
      '2026-12-15T19:27:00.000Z',
    );

    await applyServerBodyWeight(serverRow(), false, tx);

    expect(rows()).toHaveLength(2);
    expect(queued()).toEqual([
      expect.objectContaining({ entity_id: local.id, operation: 'CREATE' }),
    ]);
  });
});
