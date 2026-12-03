// `node:sqlite` is a Node built-in used ONLY by this Node/Jest test.
import { DatabaseSync } from 'node:sqlite';

import { MIGRATIONS } from '@/shared/infrastructure/database/migrations';

import { addGlass, loggedWaterMl, removeLatestGlass } from './water-log.repository';

let mockDb: DatabaseSync;
let mockAccess = true;

jest.mock('@/shared/infrastructure/database', () => ({
  queryFirst: jest.fn((sql: string, params: unknown[] = []) =>
    Promise.resolve(mockDb.prepare(sql).get(...params) ?? null),
  ),
  run: jest.fn((sql: string, params: unknown[] = []) => {
    mockDb.prepare(sql).run(...params);
    return Promise.resolve({ changes: 1, lastInsertRowId: 0 });
  }),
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

const DAY = '2026-12-03';
const at = (minute: number) => `2026-12-03T10:${String(minute).padStart(2, '0')}:00.000Z`;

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

// ADR-P048 amendment 3: water logged by hand, in glasses.
describe('water log', () => {
  it('adds a glass of 250 ml per +1', async () => {
    await addGlass('u1', DAY, at(1));
    await addGlass('u1', DAY, at(2));
    await addGlass('u1', DAY, at(3));
    expect(await loggedWaterMl('u1', DAY)).toBe(750);
  });

  it('−1 removes the latest glass of that day only', async () => {
    await addGlass('u1', '2026-12-02', at(1));
    await addGlass('u1', DAY, at(2));
    await addGlass('u1', DAY, at(3));
    await removeLatestGlass('u1', DAY);
    expect(await loggedWaterMl('u1', DAY)).toBe(250);
    expect(await loggedWaterMl('u1', '2026-12-02')).toBe(250);
    const left = mockDb.prepare(`SELECT created_at FROM water_log WHERE local_date = ?`).all(DAY);
    expect(left).toEqual([{ created_at: at(2) }]);
  });

  it('never goes below zero', async () => {
    await removeLatestGlass('u1', DAY);
    expect(await loggedWaterMl('u1', DAY)).toBe(0);
    await addGlass('u1', DAY, at(1));
    await removeLatestGlass('u1', DAY);
    await removeLatestGlass('u1', DAY);
    expect(await loggedWaterMl('u1', DAY)).toBe(0);
  });

  it('keeps each day apart', async () => {
    await addGlass('u1', '2026-12-02', at(1));
    await addGlass('u1', DAY, at(2));
    expect(await loggedWaterMl('u1', '2026-12-02')).toBe(250);
    expect(await loggedWaterMl('u1', DAY)).toBe(250);
    expect(await loggedWaterMl('u1', '2026-12-04')).toBe(0);
  });

  it('keeps each account apart, also for −1', async () => {
    await addGlass('u1', DAY, at(1));
    await addGlass('u2', DAY, at(2));
    await removeLatestGlass('u2', DAY);
    expect(await loggedWaterMl('u1', DAY)).toBe(250);
    expect(await loggedWaterMl('u2', DAY)).toBe(0);
  });

  it('writes nothing without access (read-only)', async () => {
    await addGlass('u1', DAY, at(1));
    mockAccess = false;
    await expect(addGlass('u1', DAY, at(2))).rejects.toThrow();
    await expect(removeLatestGlass('u1', DAY)).rejects.toThrow();
    expect(await loggedWaterMl('u1', DAY)).toBe(250);
  });
});
