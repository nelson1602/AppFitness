// `node:sqlite` is a Node built-in used ONLY by this Node/Jest test (no runtime
// dependency added); its minimal types live in the migrations' node-sqlite.d.ts.
import { DatabaseSync } from 'node:sqlite';

import { MIGRATIONS } from '@/shared/infrastructure/database/migrations';
import { runSync } from '@/shared/infrastructure/sync/sync-worker';
import {
  createSyncTransport,
  type PulledChange,
  type PullResponse,
  type PushOperation,
  type PushOperationResult,
  type SyncTransport,
} from '@/shared/infrastructure/sync/sync-transport';

import { mealDayChoiceIdFor } from '../domain/meal-day-choice-ids';
import { moveLegacyChoices } from './meal-day-choices.repository';
import { listMealSwaps, setMealSwap } from './meal-swaps.repository';
import { listSkippedMeals, skipMeal, unskipMeal } from './skipped-meals.repository';
import { registerNutritionSyncAppliers } from './sync-appliers';

/**
 * FEATURE-032, end to end on a real SQLite schema and the real sync worker:
 * a skip and a swap made on one phone reach the account and come back on a
 * second phone (or a reinstall); the undo travels the same way; and the
 * choices kept only on the phone before this change reach the account.
 */

let mockDb: DatabaseSync;
let mockSeq = 0;

jest.mock('@/shared/infrastructure/database', () => {
  const executor = {
    runAsync: (sql: string, params: unknown[]) => {
      const result = mockDb.prepare(sql).run(...(params as never[])) as {
        changes: number | bigint;
      };
      return Promise.resolve({ changes: Number(result.changes), lastInsertRowId: 0 });
    },
    getFirstAsync: (sql: string, params: unknown[]) =>
      Promise.resolve(mockDb.prepare(sql).get(...(params as never[])) ?? null),
    getAllAsync: (sql: string, params: unknown[]) =>
      Promise.resolve(mockDb.prepare(sql).all(...(params as never[]))),
  };
  return {
    queryAll: jest.fn((sql: string, params: unknown[] = []) => executor.getAllAsync(sql, params)),
    queryFirst: jest.fn((sql: string, params: unknown[] = []) =>
      executor.getFirstAsync(sql, params),
    ),
    run: jest.fn((sql: string, params: unknown[] = []) => executor.runAsync(sql, params)),
    rootExecutor: jest.fn(() => Promise.resolve(executor)),
    inTransaction: jest.fn(async (fn: (tx: typeof executor) => Promise<unknown>) => {
      mockDb.exec('BEGIN');
      try {
        const result = await fn(executor);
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
jest.mock('@/shared/infrastructure/ids', () => ({
  generateUuid: jest.fn(() => `id-${++mockSeq}`),
}));
jest.mock('@/shared/infrastructure/logging', () => ({ logWarn: jest.fn(), logError: jest.fn() }));
jest.mock('@/shared/infrastructure/sync/sync-transport', () => ({
  ...jest.requireActual('@/shared/infrastructure/sync/sync-transport'),
  createSyncTransport: jest.fn(),
}));

const USER = 'user-a';
const DAY = '2026-12-05';
const T0 = '2026-12-05T08:00:00.000Z';

interface ServerRow {
  data: Record<string, unknown>;
  version: number;
  seq: number;
}

/** The API's rules for `meal_day_choices` (FEATURE-032 handler), in memory. */
class FakeServer implements Pick<SyncTransport, 'push' | 'pull'> {
  readonly rows = new Map<string, ServerRow>();
  private seq = 0;

  push = jest.fn(async (operations: PushOperation[]): Promise<PushOperationResult[]> =>
    operations.map((op) => {
      const result = (status: PushOperationResult['status'], extra = {}) => ({
        opId: op.opId,
        status,
        duplicate: false,
        errorCode: null,
        ...extra,
      });
      if (op.entityType !== 'meal_day_choices') return result('APPLIED');
      const row = this.rows.get(op.entityId);
      const state = { skipped: op.payload['skipped'], swap_dish_id: op.payload['swap_dish_id'] };
      if (op.operation === 'CREATE') {
        const date = String(op.payload['date']);
        const slot = op.payload['slot'] as 'LUNCH';
        if (op.entityId !== mealDayChoiceIdFor(USER, date, slot)) {
          return { ...result('REJECTED'), errorCode: 'VALIDATION' };
        }
        if (row) {
          const same =
            row.data['skipped'] === state.skipped &&
            row.data['swap_dish_id'] === state.swap_dish_id;
          return same
            ? result('APPLIED')
            : result('CONFLICT', { serverVersion: row.version, serverSnapshot: row.data });
        }
        this.write(op.entityId, { date, slot, ...state }, 1);
        return result('APPLIED');
      }
      if (!row || row.version !== op.baseVersion) {
        return result('CONFLICT', { serverVersion: row?.version ?? 0, serverSnapshot: row?.data });
      }
      this.write(op.entityId, { ...row.data, ...state }, row.version + 1);
      return result('APPLIED');
    }),
  );

  pull = jest.fn(async (since: number, entityTypes: string[]): Promise<PullResponse> => {
    if (!entityTypes.includes('meal_day_choices')) {
      return { changes: [], nextCursor: since, hasMore: false };
    }
    const changes: PulledChange[] = [...this.rows.entries()]
      .filter(([, row]) => row.seq > since)
      .sort(([, a], [, b]) => a.seq - b.seq)
      .map(([id, row]) => ({
        entityType: 'meal_day_choices',
        entityId: id,
        syncSeq: row.seq,
        deleted: false,
        data: row.data,
      }));
    return { changes, nextCursor: changes.at(-1)?.syncSeq ?? since, hasMore: false };
  });

  private write(id: string, fields: Record<string, unknown>, version: number): void {
    this.seq += 1;
    this.rows.set(id, {
      version,
      seq: this.seq,
      data: {
        ...fields,
        id,
        user_id: USER,
        version,
        created_at: T0,
        updated_at: T0,
        deleted_at: null,
      },
    });
  }
}

let server: FakeServer;

/** A phone with the app freshly installed for the account. */
function freshPhone(): void {
  mockDb = new DatabaseSync(':memory:');
  mockDb.exec('PRAGMA foreign_keys = ON');
  for (const migration of MIGRATIONS) {
    for (const statement of migration.statements) mockDb.exec(statement);
  }
  mockDb
    .prepare(
      `INSERT INTO local_user (id, email, username, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`,
    )
    .run(USER, 'a@example.com', USER, T0, T0);
}

const sync = () => runSync({ userId: USER, getToken: () => 'token', now: () => T0 });

beforeAll(() => registerNutritionSyncAppliers());

beforeEach(() => {
  mockSeq = 0;
  freshPhone();
  server = new FakeServer();
  jest.mocked(createSyncTransport).mockReturnValue(server as unknown as SyncTransport);
});

describe('meal day choices sync (FEATURE-032)', () => {
  it('a skip and a swap made on one phone are restored on a second phone', async () => {
    await skipMeal(USER, DAY, 'LUNCH');
    await setMealSwap(USER, DAY, 'DINNER', 'pescado_guisado');
    await sync();
    expect(server.rows.size).toBe(2);
    const phoneA = mockDb;

    freshPhone(); // the same account on another phone (or after a reinstall)
    await expect(listSkippedMeals(USER, DAY)).resolves.toEqual([]);
    await sync();
    await expect(listSkippedMeals(USER, DAY)).resolves.toEqual(['LUNCH']);
    await expect(listMealSwaps(USER, DAY)).resolves.toEqual({ DINNER: 'pescado_guisado' });
    phoneA.close();
  });

  it('"Deshacer" on the second phone reopens the meal on the first', async () => {
    await skipMeal(USER, DAY, 'LUNCH');
    await sync();
    const phoneA = mockDb;

    freshPhone();
    const phoneB = mockDb;
    await sync();
    await unskipMeal(USER, DAY, 'LUNCH');
    await sync();
    expect(server.rows.get(mealDayChoiceIdFor(USER, DAY, 'LUNCH'))).toMatchObject({
      version: 2,
      data: { skipped: false },
    });

    mockDb = phoneA;
    await sync();
    await expect(listSkippedMeals(USER, DAY)).resolves.toEqual([]);
    phoneB.close();
  });

  it('the skips and swaps kept only on the phone reach the account after the move', async () => {
    mockDb
      .prepare(`INSERT INTO app_metadata (key, value) VALUES (?, ?)`)
      .run(`meal-skipped:${USER}:2026-12-01`, '["SNACK"]');
    mockDb
      .prepare(`INSERT INTO app_metadata (key, value) VALUES (?, ?)`)
      .run(`meal-swaps:${USER}:2026-12-01`, '{"LUNCH":"mangu_salami"}');
    await moveLegacyChoices(USER, T0);
    await sync();

    expect(server.rows.get(mealDayChoiceIdFor(USER, '2026-12-01', 'SNACK'))?.data).toMatchObject({
      skipped: true,
      swap_dish_id: null,
    });
    expect(server.rows.get(mealDayChoiceIdFor(USER, '2026-12-01', 'LUNCH'))?.data).toMatchObject({
      skipped: false,
      swap_dish_id: 'mangu_salami',
    });
    expect(mockDb.prepare(`SELECT COUNT(*) AS n FROM sync_queue`).get()).toEqual({ n: 0 });
  });

  it("a second phone's identical first choice is the same row, not a conflict", async () => {
    await skipMeal(USER, DAY, 'BREAKFAST');
    await sync();
    const phoneA = mockDb;

    freshPhone();
    mockSeq = 100;
    await skipMeal(USER, DAY, 'BREAKFAST');
    const report = await sync();
    expect(report).toMatchObject({ conflicts: 0 });
    expect(server.rows.size).toBe(1);
    phoneA.close();
  });
});
