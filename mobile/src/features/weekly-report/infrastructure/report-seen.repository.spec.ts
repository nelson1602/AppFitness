// `node:sqlite` is a Node built-in used ONLY by this Node/Jest test.
import { DatabaseSync } from 'node:sqlite';

import { MIGRATIONS } from '@/shared/infrastructure/database/migrations';

import { getSeenReportWeek, markReportWeekSeen } from './report-seen.repository';

let mockDb: DatabaseSync;

jest.mock('@/shared/infrastructure/database', () => ({
  queryFirst: jest.fn((sql: string, params: unknown[] = []) =>
    Promise.resolve(mockDb.prepare(sql).get(...params) ?? null),
  ),
  run: jest.fn((sql: string, params: unknown[] = []) => {
    mockDb.prepare(sql).run(...params);
    return Promise.resolve({ changes: 1, lastInsertRowId: 0 });
  }),
}));

beforeEach(() => {
  mockDb = new DatabaseSync(':memory:');
  for (const migration of MIGRATIONS) {
    for (const statement of migration.statements) mockDb.exec(statement);
  }
});

afterEach(() => mockDb.close());

describe('opened weekly report (ADR-P052 slice 2)', () => {
  it('starts empty and keeps the latest week opened, per account', async () => {
    expect(await getSeenReportWeek('u1')).toBeNull();
    await markReportWeekSeen('u1', '2026-11-23');
    await markReportWeekSeen('u1', '2026-11-16');
    expect(await getSeenReportWeek('u1')).toBe('2026-11-23');
    expect(await getSeenReportWeek('u2')).toBeNull();
    await markReportWeekSeen('u1', '2026-11-30');
    expect(await getSeenReportWeek('u1')).toBe('2026-11-30');
  });
});
