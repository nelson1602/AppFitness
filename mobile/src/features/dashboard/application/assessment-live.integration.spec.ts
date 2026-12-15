// `node:sqlite` is a Node built-in used ONLY by this Node/Jest test.
import { DatabaseSync } from 'node:sqlite';

import {
  loadEvaluationDraft,
  saveEvaluation,
} from '@/features/evaluation/application/evaluation.service';
import { MIGRATIONS } from '@/shared/infrastructure/database/migrations';

import { useDashboardStore } from './dashboard.store';

let mockDb: DatabaseSync;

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

jest.mock('@/features/authentication', () => ({
  getSession: () => ({ user: { id: 'u1' } }),
  requireSessionSnapshot: () => ({ userId: 'u1', accessToken: 't', generation: 1 }),
  isSessionCurrent: () => true,
  bindStoreToSession: jest.fn(),
  refreshTokens: jest.fn(),
}));

jest.mock('@/features/wellness', () => ({
  resolveWellnessDeclaration: () => Promise.resolve({ status: 'absent' }),
}));
jest.mock('@/features/wellness/application/wellness-safety-profile.service', () => ({
  getMyWellnessSafetyProfile: () => Promise.resolve(null),
  saveMyWellnessSafetyProfile: jest.fn(() => Promise.resolve()),
}));
jest.mock('@/features/nutrition/application/dietary-preference.service', () => ({
  addDietaryPreference: jest.fn(),
  getMyDietaryPreferences: () => Promise.resolve([]),
  removeDietaryPreference: jest.fn(),
}));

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
    .run('u1', 'u1@x.test', 'u1', '2026-12-01T10:00:00.000Z', '2026-12-01T10:00:00.000Z');
});

afterEach(() => mockDb.close());

const assessed = () => useDashboardStore.getState().data?.assessment ?? null;

describe('Inicio "Tu evaluación de hoy" after Perfil → Actualizar evaluación', () => {
  it('recomputes BMI/status and the goal from the new weight and goal', async () => {
    const first = await loadEvaluationDraft(new Date('2026-12-01T15:00:00'));
    await saveEvaluation(
      {
        ...first.draft,
        weightKg: 82,
        heightCm: 178,
        birthDate: '1990-01-15',
        sex: 'MALE',
        goalType: 'FAT_LOSS',
        targetWeightKg: 75,
      },
      first.sources,
    );
    await useDashboardStore.getState().refresh();
    expect(assessed()?.assessment.bodyComposition.bmiCategory).toBe('OVERWEIGHT');

    const update = await loadEvaluationDraft(new Date('2026-12-15T15:00:00'));
    await saveEvaluation(
      { ...update.draft, weightKg: 76, goalType: 'ENDURANCE', targetWeightKg: null },
      update.sources,
    );
    await useDashboardStore.getState().refresh();

    expect(assessed()?.engineInput.subject.weightKg).toBe(76);
    expect(assessed()?.engineInput.goal).toBe('ENDURANCE');
    expect(assessed()?.assessment.bodyComposition.bmiCategory).toBe('NORMAL');
  });
});
