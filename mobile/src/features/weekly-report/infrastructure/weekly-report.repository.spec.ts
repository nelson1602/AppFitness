// `node:sqlite` is a Node built-in used ONLY by this Node/Jest test.
import { DatabaseSync } from 'node:sqlite';

import { MIGRATIONS } from '@/shared/infrastructure/database/migrations';

import type { WeeklyReport } from '../domain/weekly-report';
import { freezeReport, listFrozenReports } from './weekly-report.repository';

let mockDb: DatabaseSync;

jest.mock('@/shared/infrastructure/database', () => ({
  queryAll: jest.fn((sql: string, params: unknown[] = []) =>
    Promise.resolve(mockDb.prepare(sql).all(...params)),
  ),
  run: jest.fn((sql: string, params: unknown[] = []) => {
    mockDb.prepare(sql).run(...params);
    return Promise.resolve({ changes: 1, lastInsertRowId: 0 });
  }),
}));

const NOW = '2026-11-30T10:00:00.000Z';

const report = (weekStart: string, score = 80): WeeklyReport => ({
  ruleVersion: 'weekly-report@1.0.0',
  weekStart,
  status: 'final',
  score,
  tone: 'good',
  meals: { planned: 28, done: 20, pct: 71, slots: [] },
  workouts: { planned: 3, done: 3, extra: 0, sessions: [] },
  calories: { average: 2000, target: 2000, daysInTarget: 5, loggedDays: 7 },
  weight: { changeKg: null, latestKg: null, targetKg: null, remainingKg: null, direction: null },
  coach: [],
});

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
      .run(id, `${id}@x.test`, id, NOW, NOW);
  }
});

afterEach(() => mockDb.close());

describe('weekly report snapshots (ADR-P052)', () => {
  it('lists an account’s reports, newest week first, and only its own', async () => {
    await freezeReport('u1', report('2026-11-16'), NOW);
    await freezeReport('u1', report('2026-11-23'), NOW);
    await freezeReport('u2', report('2026-11-23'), NOW);
    const weeks = (await listFrozenReports('u1')).map((r) => r.weekStart);
    expect(weeks).toEqual(['2026-11-23', '2026-11-16']);
  });

  it('never rewrites a frozen week', async () => {
    await freezeReport('u1', report('2026-11-23', 80), NOW);
    await freezeReport(
      'u1',
      { ...report('2026-11-23', 40), ruleVersion: 'weekly-report@2.0.0' },
      NOW,
    );
    const [kept] = await listFrozenReports('u1');
    expect(kept).toMatchObject({ score: 80, ruleVersion: 'weekly-report@1.0.0' });
  });

  it('refuses to freeze a provisional report', async () => {
    await expect(
      freezeReport('u1', { ...report('2026-11-30'), status: 'provisional' }, NOW),
    ).rejects.toThrow();
  });
});
