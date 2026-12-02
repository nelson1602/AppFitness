// `node:sqlite` is a Node built-in used ONLY by this Node/Jest test.
import { DatabaseSync } from 'node:sqlite';

import { MIGRATIONS } from '@/shared/infrastructure/database/migrations';

import { listMealSwaps, setMealSwap } from './meal-swaps.repository';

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

// ADR-P053 decision 2: phone-only, per account and day.
describe('meal swaps (phone-only, per account and day)', () => {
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
  });

  it('ignores a corrupt or foreign value', async () => {
    mockDb
      .prepare(`INSERT INTO app_metadata (key, value) VALUES (?, ?)`)
      .run('meal-swaps:u1:2026-12-01', '{"LUNCH": 3, "BRUNCH": "x", "DINNER": "ok"}');
    expect(await listMealSwaps('u1', '2026-12-01')).toEqual({ DINNER: 'ok' });
  });
});
