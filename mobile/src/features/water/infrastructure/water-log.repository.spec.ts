// `node:sqlite` is a Node built-in used ONLY by this Node/Jest test.
import { DatabaseSync } from 'node:sqlite';

import { MIGRATIONS } from '@/shared/infrastructure/database/migrations';

import {
  addWaterLog,
  applyServerWaterLog,
  deleteWaterLog,
  listWaterLogs,
  updateWaterLog,
} from './water-log.repository';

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

jest.mock('@/shared/infrastructure/ids', () => {
  let n = 0;
  return { generateUuid: () => `id-${(n += 1)}` };
});

jest.mock('@/shared/application/entitlement-access', () => ({
  assertPaidMutationAccess: () => {
    if (!mockAccess) throw new Error('Subscription required');
  },
}));

const DAY = '2026-12-03';
const at = (minute: number) => `2026-12-03T10:${String(minute).padStart(2, '0')}:00.000Z`;

interface QueuedRow {
  id: string;
  op: string;
  base: number;
  payload: string;
}

const queued = () =>
  (
    mockDb
      .prepare(
        `SELECT entity_id AS id, operation AS op, base_version AS base, payload FROM sync_queue ORDER BY rowid`,
      )
      .all() as unknown as QueuedRow[]
  ).map((row) => ({ ...row, payload: JSON.parse(row.payload) as unknown }));

beforeEach(() => {
  mockAccess = true;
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
      .run(id, `${id}@x.test`, id, at(0), at(0));
  }
});

afterEach(() => mockDb.close());

// ADR-P048 amendment 3: water synced to the account.
describe('water logs repository', () => {
  it('logs a drink as pending and enqueues its CREATE in the same transaction', async () => {
    const log = await addWaterLog('u1', { date: DAY, ml: 250, source: 'QUICK' }, at(1), 'w1');
    expect(log).toEqual({
      id: 'w1',
      date: DAY,
      ml: 250,
      source: 'QUICK',
      loggedAt: at(1),
      syncStatus: 'pending',
    });
    expect(queued()).toEqual([
      {
        id: 'w1',
        op: 'CREATE',
        base: 0,
        payload: { id: 'w1', date: DAY, ml: 250, source: 'QUICK', logged_at: at(1) },
      },
    ]);
  });

  it('edits any drink of the day: the amount changes and an UPDATE is queued', async () => {
    await addWaterLog('u1', { date: DAY, ml: 250, source: 'QUICK' }, at(1), 'w1');
    const edited = await updateWaterLog('u1', 'w1', 400, at(2));
    expect(edited.ml).toBe(400);
    // Folded into nothing: the CREATE is still queued, so the UPDATE chains on version 1.
    expect(queued().map(({ op, base, payload }) => ({ op, base, payload }))).toEqual([
      { op: 'CREATE', base: 0, payload: expect.objectContaining({ ml: 250 }) },
      { op: 'UPDATE', base: 1, payload: { ml: 400 } },
    ]);
  });

  it('deletes any drink of the day as a synced tombstone', async () => {
    await addWaterLog('u1', { date: DAY, ml: 250, source: 'QUICK' }, at(1), 'w1');
    await addWaterLog('u1', { date: DAY, ml: 330, source: 'MANUAL' }, at(2), 'w2');
    await deleteWaterLog('u1', 'w1', at(3));
    expect((await listWaterLogs('u1', DAY)).map((log) => log.id)).toEqual(['w2']);
    expect(mockDb.prepare(`SELECT deleted_by FROM water_logs WHERE id = 'w1'`).get()).toEqual({
      deleted_by: 'u1',
    });
    expect(queued().at(-1)).toMatchObject({ id: 'w1', op: 'DELETE', payload: {} });
  });

  it('lists one day for one account only, oldest first', async () => {
    await addWaterLog('u1', { date: '2026-12-02', ml: 250, source: 'QUICK' }, at(1), 'y');
    await addWaterLog('u1', { date: DAY, ml: 300, source: 'MANUAL' }, at(5), 'b');
    await addWaterLog('u1', { date: DAY, ml: 250, source: 'QUICK' }, at(2), 'a');
    await addWaterLog('u2', { date: DAY, ml: 999, source: 'MANUAL' }, at(3), 'other');
    expect((await listWaterLogs('u1', DAY)).map((log) => log.id)).toEqual(['a', 'b']);
  });

  it("refuses to edit or delete another account's drink, or one already deleted", async () => {
    await addWaterLog('u2', { date: DAY, ml: 250, source: 'QUICK' }, at(1), 'theirs');
    await expect(updateWaterLog('u1', 'theirs', 1, at(2))).rejects.toThrow('not found');
    await expect(deleteWaterLog('u1', 'theirs', at(2))).rejects.toThrow('not found');
    await deleteWaterLog('u2', 'theirs', at(3));
    await expect(deleteWaterLog('u2', 'theirs', at(4))).rejects.toThrow('not found');
  });

  it('in read-only writes nothing: the row rolls back with the refused op', async () => {
    await addWaterLog('u1', { date: DAY, ml: 250, source: 'QUICK' }, at(1), 'w1');
    mockAccess = false;
    await expect(
      addWaterLog('u1', { date: DAY, ml: 250, source: 'QUICK' }, at(2), 'w2'),
    ).rejects.toThrow('Subscription required');
    await expect(updateWaterLog('u1', 'w1', 500, at(3))).rejects.toThrow();
    await expect(deleteWaterLog('u1', 'w1', at(4))).rejects.toThrow();
    expect(await listWaterLogs('u1', DAY)).toEqual([
      expect.objectContaining({ id: 'w1', ml: 250 }),
    ]);
    expect(queued()).toHaveLength(1);
  });

  it('restores pulled drinks (a new phone) as synced, and drops pulled tombstones', async () => {
    const server = {
      id: 'srv-1',
      user_id: 'u1',
      date: DAY,
      ml: 237,
      source: 'QUICK',
      logged_at: at(7),
      version: 2,
      created_at: at(8),
      updated_at: at(9),
      deleted_at: null,
    };
    await applyServerWaterLog(server, false, {} as never);
    expect(await listWaterLogs('u1', DAY)).toEqual([
      { id: 'srv-1', date: DAY, ml: 237, source: 'QUICK', loggedAt: at(7), syncStatus: 'synced' },
    ]);
    expect(queued()).toEqual([]); // a pull never re-enqueues

    await applyServerWaterLog({ ...server, version: 3, deleted_at: at(10) }, true, {} as never);
    expect(await listWaterLogs('u1', DAY)).toEqual([]);
  });
});
