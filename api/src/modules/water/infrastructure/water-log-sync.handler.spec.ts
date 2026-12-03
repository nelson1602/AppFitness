import { SyncOperationType } from '@prisma/client';

import type { SyncOperationInput, SyncTx } from '../../sync/domain/sync.types';
import { WaterLogRepositoryPort } from '../domain/water-log.repository';
import type { WaterLogRecord } from '../domain/water-log.types';
import { WaterLogSyncHandler } from './water-log-sync.handler';

const USER = '11111111-1111-4111-8111-111111111111';
const ID = '22222222-2222-4222-8222-222222222222';
const TX = { marker: 'tx' } as unknown as SyncTx;

const record = (overrides: Partial<WaterLogRecord> = {}): WaterLogRecord => ({
  id: ID,
  userId: USER,
  date: new Date('2026-12-03T00:00:00.000Z'),
  ml: 250,
  source: 'QUICK',
  loggedAt: new Date('2026-12-03T14:05:00.000Z'),
  version: 2,
  syncSeq: 77,
  createdAt: new Date('2026-12-03T14:05:01.000Z'),
  updatedAt: new Date('2026-12-03T14:06:00.000Z'),
  deletedAt: null,
  ...overrides,
});

function op(overrides: Partial<SyncOperationInput> = {}): SyncOperationInput {
  return {
    opId: '33333333-3333-4333-8333-333333333333',
    entityType: 'water_logs',
    entityId: ID,
    operation: SyncOperationType.CREATE,
    payload: {
      id: ID,
      date: '2026-12-03',
      ml: 250,
      source: 'QUICK',
      logged_at: '2026-12-03T14:05:00.000Z',
    },
    baseVersion: 0,
    ...overrides,
  };
}

// jest.Mock fields (not jest.Mocked<T>) so mock references don't trip the
// unbound-method rule — the progress/workout spec idiom.
type MockRepo = { [K in keyof WaterLogRepositoryPort]: jest.Mock };

describe('WaterLogSyncHandler (ADR-P048 amendment 3)', () => {
  let repo: MockRepo;
  let handler: WaterLogSyncHandler;

  beforeEach(() => {
    repo = {
      findOwned: jest.fn().mockResolvedValue(record()),
      create: jest.fn().mockResolvedValue(1),
      update: jest.fn().mockResolvedValue(1),
      softDelete: jest.fn().mockResolvedValue(1),
      changedSince: jest.fn().mockResolvedValue([]),
      listActive: jest.fn().mockResolvedValue([]),
      resolve: jest.fn().mockResolvedValue(1),
    };
    handler = new WaterLogSyncHandler(repo);
  });

  it('is registered under the mobile table name', () => {
    expect(handler.entityType).toBe('water_logs');
  });

  it('CREATE parses the payload and writes on the operation transaction, owner from auth', async () => {
    await expect(handler.apply(USER, op(), TX)).resolves.toEqual({
      status: 'APPLIED',
    });
    expect(repo.create).toHaveBeenCalledWith(TX, USER, ID, {
      date: new Date('2026-12-03T00:00:00.000Z'),
      ml: 250,
      source: 'QUICK',
      loggedAt: new Date('2026-12-03T14:05:00.000Z'),
    });
  });

  it('ignores a user_id in the payload (never trusted)', async () => {
    await handler.apply(
      USER,
      op({ payload: { ...op().payload, user_id: 'someone-else' } }),
      TX,
    );
    expect(repo.create).toHaveBeenCalledWith(TX, USER, ID, expect.anything());
  });

  it('UPDATE changes the amount only, at the expected version', async () => {
    await handler.apply(
      USER,
      op({
        operation: SyncOperationType.UPDATE,
        payload: { ml: 400, date: '2020-01-01' },
        baseVersion: 2,
      }),
      TX,
    );
    expect(repo.update).toHaveBeenCalledWith(TX, USER, ID, { ml: 400 }, 2);
  });

  it('DELETE soft-deletes at the expected version', async () => {
    await handler.apply(
      USER,
      op({ operation: SyncOperationType.DELETE, payload: {}, baseVersion: 2 }),
      TX,
    );
    expect(repo.softDelete).toHaveBeenCalledWith(TX, USER, ID, 2);
  });

  it('reports 0 affected rows as STALE (a late race becomes a conflict)', async () => {
    repo.update.mockResolvedValue(0);
    await expect(
      handler.apply(
        USER,
        op({
          operation: SyncOperationType.UPDATE,
          payload: { ml: 400 },
          baseVersion: 1,
        }),
        TX,
      ),
    ).resolves.toEqual({ status: 'STALE' });
  });

  it.each([
    [{ ml: 0 }, 'ml'],
    [{ ml: 5001 }, 'ml'],
    [{ ml: 250.5 }, 'ml'],
    [{ ml: '250' }, 'ml'],
    [{ source: 'HEALTH_CONNECT' }, 'source'],
    [{ date: '2026-02-30' }, 'date'],
    [{ date: '03/12/2026' }, 'date'],
    [{ logged_at: 'yesterday' }, 'logged_at'],
  ])(
    'rejects %p before writing (mirrors the DB CHECKs)',
    async (patch, field) => {
      await expect(
        handler.apply(USER, op({ payload: { ...op().payload, ...patch } }), TX),
      ).rejects.toThrow(field);
      expect(repo.create).not.toHaveBeenCalled();
    },
  );

  it('pulls changes in the snake_case wire shape, tombstones flagged', async () => {
    repo.changedSince.mockResolvedValue([
      record(),
      record({
        id: 'gone',
        syncSeq: 78,
        deletedAt: new Date('2026-12-03T15:00:00.000Z'),
      }),
    ]);
    const changes = await handler.pullChanges(USER, 10, 100);
    expect(repo.changedSince).toHaveBeenCalledWith(USER, 10, 100);
    expect(changes[0]).toEqual({
      entityType: 'water_logs',
      entityId: ID,
      syncSeq: 77,
      deleted: false,
      data: {
        id: ID,
        user_id: USER,
        date: '2026-12-03',
        ml: 250,
        source: 'QUICK',
        logged_at: '2026-12-03T14:05:00.000Z',
        version: 2,
        created_at: '2026-12-03T14:05:01.000Z',
        updated_at: '2026-12-03T14:06:00.000Z',
        deleted_at: null,
      },
    });
    expect(changes[1]?.deleted).toBe(true);
  });

  it('reads the current owned row for conflict review on the transaction', async () => {
    await expect(
      handler.readCurrentOwnedRow(USER, ID, TX),
    ).resolves.toMatchObject({
      version: 2,
      deleted: false,
      row: { ml: 250 },
    });
    expect(repo.findOwned).toHaveBeenCalledWith(TX, USER, ID);
  });

  it('resolves a retained UPDATE with the reviewed version and tombstone state', async () => {
    await handler.resolveConflictMutation(
      USER,
      ID,
      {
        operation: SyncOperationType.UPDATE,
        payload: { ml: 500 },
        expectedServerVersion: 3,
        expectedDeleted: false,
      },
      TX,
    );
    expect(repo.resolve).toHaveBeenCalledWith(TX, USER, ID, {
      operation: 'UPDATE',
      data: { ml: 500 },
      expectedVersion: 3,
      expectedDeleted: false,
      resolvedBy: USER,
    });
  });

  it('refuses a malformed retained payload as an invalid conflict payload', () => {
    expect(() =>
      handler.resolveConflictMutation(
        USER,
        ID,
        {
          operation: SyncOperationType.UPDATE,
          payload: { ml: -1 },
          expectedServerVersion: 3,
          expectedDeleted: false,
        },
        TX,
      ),
    ).toThrow('ml');
    expect(repo.resolve).not.toHaveBeenCalled();
  });
});
