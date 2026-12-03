import { inertExecutor } from '../../../shared/infrastructure/database/testing/fake-executor';
import { inTransaction, queryFirst, run } from '../../../shared/infrastructure/database';
import type { UserProfileRow } from '../../../shared/infrastructure/database/types';
import { generateUuid } from '../../../shared/infrastructure/ids';
import { enqueue } from '../../../shared/infrastructure/sync';
import { applyServerProfile, getProfile, saveProfile } from './profile.repository';

jest.mock('../../../shared/infrastructure/database', () => ({
  inTransaction: jest.fn(<T>(fn: (tx: unknown) => Promise<T>) => fn(mockTx)),
  queryFirst: jest.fn(),
  run: jest.fn(),
}));
jest.mock('../../../shared/infrastructure/ids', () => ({
  generateUuid: jest.fn(),
}));
jest.mock('../../../shared/infrastructure/sync', () => ({
  enqueue: jest.fn(),
}));

const mockQueryFirst = jest.mocked(queryFirst);
const mockRun = jest.mocked(run);
const mockEnqueue = jest.mocked(enqueue);
const mockUuid = jest.mocked(generateUuid);

const NOW = '2026-07-06T12:00:00.000Z';
const USER = 'user-1';

/** The database module is mocked here, so no statement reaches this. */
const mockTx = inertExecutor();

function profileRow(overrides: Partial<UserProfileRow> = {}): UserProfileRow {
  return {
    id: 'profile-1',
    user_id: USER,
    created_at: NOW,
    updated_at: NOW,
    version: 1,
    deleted_at: null,
    deleted_by: null,
    sync_status: 'pending',
    birth_date: '1990-01-15',
    gender: 'MALE',
    height_cm: 178,
    fitness_level: 'INTERMEDIATE',
    years_training: 2,
    activity_level: 'MODERATE',
    occupation: null,
    sleep_hours_baseline: 7,
    stress_level_baseline: 2,
    equipment: JSON.stringify(['dumbbells']),
    training_days_per_week: 4,
    session_duration_mins: 55,
    target_calories: null,
    target_protein_g: null,
    target_carbs_g: null,
    target_fat_g: null,
    country: 'DO',
    water_goal_ml: null,
    water_unit: 'GLASS',
    ...overrides,
  };
}

describe('profile repository (local-first, ADR-0006)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    let n = 0;
    mockUuid.mockImplementation(() => `uuid-${++n}`);
  });

  it('getProfile reads only non-deleted rows and maps to the domain shape', async () => {
    mockQueryFirst.mockResolvedValue(profileRow());

    const profile = await getProfile(USER);

    expect(mockQueryFirst.mock.calls[0][0]).toContain('deleted_at IS NULL');
    expect(profile).toMatchObject({
      id: 'profile-1',
      userId: USER,
      equipment: ['dumbbells'],
      version: 1,
      syncStatus: 'pending',
    });
  });

  it('creates a new profile at version 1 and enqueues CREATE with baseVersion 0 in the same transaction', async () => {
    mockQueryFirst
      .mockResolvedValueOnce(null) // no existing profile
      .mockResolvedValueOnce(profileRow({ id: 'uuid-1' })); // mustRead after insert

    await saveProfile(USER, { heightCm: 178 }, NOW);

    expect(jest.mocked(inTransaction)).toHaveBeenCalledTimes(1);
    expect(mockQueryFirst).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining('FROM user_profiles'),
      [USER],
      mockTx,
    );
    expect(mockQueryFirst).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining('FROM user_profiles'),
      ['uuid-1'],
      mockTx,
    );
    const [insertSql, insertParams, insertTx] = mockRun.mock.calls[0];
    expect(insertSql).toContain('INSERT INTO user_profiles');
    expect(insertSql).toContain(`1, 'pending'`); // version 1, pending
    expect((insertParams as unknown[])[0]).toBe('uuid-1');
    expect(insertTx).toBe(mockTx);

    expect(mockEnqueue).toHaveBeenCalledTimes(1);
    const [op, enqueueTime, enqueueTx] = mockEnqueue.mock.calls[0];
    expect(op).toMatchObject({
      entityType: 'user_profiles',
      entityId: 'uuid-1',
      operation: 'CREATE',
      baseVersion: 0,
    });
    // Wire payload carries equipment as a real array, not a JSON string.
    expect(op.payload['equipment']).toEqual(['dumbbells']);
    expect(enqueueTime).toBe(NOW);
    expect(enqueueTx).toBe(mockTx);
  });

  it('updates an existing profile without bumping version and enqueues UPDATE with the acked baseVersion', async () => {
    const existing = profileRow({ version: 4, sync_status: 'synced' });
    mockQueryFirst
      .mockResolvedValueOnce(existing)
      .mockResolvedValueOnce(profileRow({ version: 4, height_cm: 180 }));

    await saveProfile(USER, { heightCm: 180 }, NOW);

    expect(mockQueryFirst).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining('FROM user_profiles'),
      ['profile-1'],
      mockTx,
    );
    const [updateSql, , updateTx] = mockRun.mock.calls[0];
    expect(updateSql).toContain('UPDATE user_profiles SET');
    expect(updateSql).toContain(`sync_status = 'pending'`);
    expect(updateSql).not.toContain('version ='); // version stays server-acked
    expect(updateTx).toBe(mockTx);

    expect(mockEnqueue.mock.calls[0][0]).toMatchObject({
      operation: 'UPDATE',
      entityId: 'profile-1',
      baseVersion: 4,
    });
    expect(mockEnqueue.mock.calls[0][2]).toBe(mockTx);
  });

  it('merge preserves fields the input does not mention', async () => {
    const existing = profileRow({ occupation: 'nurse', version: 2 });
    mockQueryFirst.mockResolvedValueOnce(existing).mockResolvedValueOnce(existing);

    await saveProfile(USER, { heightCm: 180 }, NOW);

    const updateParams = mockRun.mock.calls[0][1] as unknown[];
    expect(updateParams).toContain('nurse'); // untouched field survives the merge
  });

  it('applyServerProfile upserts as synced and honors the deleted flag', async () => {
    await applyServerProfile({ ...profileRow({ version: 7 }), equipment: ['bench'] }, true, mockTx);

    const [sql, params] = mockRun.mock.calls[0];
    expect(sql).toContain('INSERT OR REPLACE INTO user_profiles');
    expect(sql).toContain(`'synced'`);
    expect((params as unknown[])[4]).toBe(7); // server version wins
    expect((params as unknown[])[5]).toEqual(expect.any(String)); // deleted_at stamped
    expect(mockEnqueue).not.toHaveBeenCalled(); // pulls never re-enqueue
  });

  describe('country (v8.1)', () => {
    // INSERT / pull: country, then water_goal_ml and water_unit (amendment 3).
    const lastParam = (call: number) => {
      const params = mockRun.mock.calls[call][1] as unknown[];
      return params[params.length - 3];
    };

    it('creates a profile as DO when nothing names a country', async () => {
      mockQueryFirst
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(profileRow({ id: 'uuid-1' }));

      await saveProfile(USER, { heightCm: 178 }, NOW);

      expect(mockRun.mock.calls[0][0]).toContain('target_fat_g, country');
      expect(lastParam(0)).toBe('DO');
      expect(mockEnqueue.mock.calls[0][0].payload['country']).toBe('DO');
    });

    it('creates a profile with the sign-up country when the input names none', async () => {
      mockQueryFirst
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(profileRow({ id: 'uuid-1', country: 'MX' }));

      await saveProfile(USER, { heightCm: 178 }, NOW, { countryForNewProfile: 'MX' });

      expect(lastParam(0)).toBe('MX');
      expect(mockEnqueue.mock.calls[0][0].payload['country']).toBe('MX');
    });

    it('prefers the country the input names over the sign-up one', async () => {
      mockQueryFirst
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(profileRow({ id: 'uuid-1' }));

      await saveProfile(USER, { country: 'US' }, NOW, { countryForNewProfile: 'MX' });

      expect(lastParam(0)).toBe('US');
    });

    it('never applies the sign-up country to an existing profile', async () => {
      const existing = profileRow({ country: 'CO', version: 3 });
      mockQueryFirst.mockResolvedValueOnce(existing).mockResolvedValueOnce(existing);

      await saveProfile(USER, { heightCm: 181 }, NOW, { countryForNewProfile: 'MX' });

      const params = mockRun.mock.calls[0][1] as unknown[];
      expect(params[params.length - 4]).toBe('CO'); // country, before water goal/unit and the id
    });

    it('updates the country and ships it in the UPDATE payload', async () => {
      const existing = profileRow({ version: 3 });
      mockQueryFirst
        .mockResolvedValueOnce(existing)
        .mockResolvedValueOnce(profileRow({ version: 3, country: 'ES' }));

      const saved = await saveProfile(USER, { country: 'ES' }, NOW);

      expect(mockRun.mock.calls[0][0]).toContain('country = ?');
      const params = mockRun.mock.calls[0][1] as unknown[];
      expect(params[params.length - 4]).toBe('ES');
      expect(mockEnqueue.mock.calls[0][0].payload['country']).toBe('ES');
      expect(saved.country).toBe('ES');
    });

    it('applies a pulled country, and reads a server without the field as DO', async () => {
      await applyServerProfile({ ...profileRow({ country: 'PE' }), equipment: [] }, false, mockTx);
      expect(lastParam(0)).toBe('PE');

      const { country: _omitted, ...older } = profileRow();
      await applyServerProfile({ ...older, equipment: [] }, false, mockTx);
      expect(lastParam(1)).toBe('DO');

      await applyServerProfile({ ...profileRow(), country: 'pe', equipment: [] }, false, mockTx);
      expect(lastParam(2)).toBe('DO');
    });
  });

  describe('water goal and unit (ADR-P048 amendment 3)', () => {
    const tail = (call: number) => (mockRun.mock.calls[call][1] as unknown[]).slice(-3);

    it('creates a profile with the suggested goal in glasses', async () => {
      mockQueryFirst
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(profileRow({ id: 'uuid-1' }));
      await saveProfile(USER, { heightCm: 178 }, NOW);
      expect(tail(0)).toEqual(['DO', null, 'GLASS']);
    });

    it('saves a goal (ml) and unit, ships both, and null goes back to the suggestion', async () => {
      const existing = profileRow({ version: 3 });
      mockQueryFirst
        .mockResolvedValueOnce(existing)
        .mockResolvedValueOnce(profileRow({ version: 3, water_goal_ml: 2500, water_unit: 'OZ' }));
      const saved = await saveProfile(USER, { waterGoalMl: 2500, waterUnit: 'OZ' }, NOW);
      expect(mockRun.mock.calls[0][0]).toContain('water_goal_ml = ?, water_unit = ?');
      expect((mockRun.mock.calls[0][1] as unknown[]).slice(-3)).toEqual([2500, 'OZ', 'profile-1']);
      expect(mockEnqueue.mock.calls[0][0].payload).toMatchObject({
        water_goal_ml: 2500,
        water_unit: 'OZ',
      });
      expect(saved).toMatchObject({ waterGoalMl: 2500, waterUnit: 'OZ' });

      const withGoal = profileRow({ version: 4, water_goal_ml: 2500, water_unit: 'OZ' });
      mockQueryFirst.mockResolvedValueOnce(withGoal).mockResolvedValueOnce(withGoal);
      await saveProfile(USER, { waterGoalMl: null }, NOW);
      expect((mockRun.mock.calls[1][1] as unknown[]).slice(-3)).toEqual([null, 'OZ', 'profile-1']);
    });

    it('keeps the goal and unit when another field is saved', async () => {
      const existing = profileRow({ version: 3, water_goal_ml: 3000, water_unit: 'ML' });
      mockQueryFirst.mockResolvedValueOnce(existing).mockResolvedValueOnce(existing);
      await saveProfile(USER, { heightCm: 181 }, NOW);
      expect((mockRun.mock.calls[0][1] as unknown[]).slice(-3)).toEqual([3000, 'ML', 'profile-1']);
    });

    it('applies pulled water fields; a server without them (or bad values) reads as suggested/glasses', async () => {
      await applyServerProfile(
        { ...profileRow({ water_goal_ml: 2250, water_unit: 'ML' }), equipment: [] },
        false,
        mockTx,
      );
      expect(tail(0)).toEqual(['DO', 2250, 'ML']);

      const { water_goal_ml: _g, water_unit: _u, ...older } = profileRow();
      await applyServerProfile({ ...older, equipment: [] }, false, mockTx);
      expect(tail(1)).toEqual(['DO', null, 'GLASS']);

      await applyServerProfile(
        { ...profileRow(), water_goal_ml: 9999, water_unit: 'L', equipment: [] },
        false,
        mockTx,
      );
      expect(tail(2)).toEqual(['DO', null, 'GLASS']);
    });
  });
});
