import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import type { PrismaService } from '../../database/prisma.service';
import type { SyncTx } from '../../sync/domain/sync.types';
import { WaterLogRepositoryPort } from '../domain/water-log.repository';
import type { WaterLogRecord } from '../domain/water-log.types';
import { WaterLogService } from './water-log.service';

const USER = '11111111-1111-4111-8111-111111111111';
const ID = '22222222-2222-4222-8222-222222222222';
const TX = { marker: 'tx' } as unknown as SyncTx;

const record = (overrides: Partial<WaterLogRecord> = {}): WaterLogRecord => ({
  id: ID,
  userId: USER,
  date: new Date('2026-12-03T00:00:00.000Z'),
  ml: 250,
  source: 'MANUAL',
  loggedAt: new Date('2026-12-03T14:05:00.000Z'),
  version: 1,
  syncSeq: 5,
  createdAt: new Date(),
  updatedAt: new Date(),
  deletedAt: null,
  ...overrides,
});

// jest.Mock fields (not jest.Mocked<T>) so mock references don't trip the
// unbound-method rule — the progress/workout spec idiom.
type MockRepo = { [K in keyof WaterLogRepositoryPort]: jest.Mock };

describe('WaterLogService — REST water logs (ADR-P048 amendment 3)', () => {
  let repo: MockRepo;
  let service: WaterLogService;

  beforeEach(() => {
    repo = {
      findOwned: jest.fn().mockResolvedValue(record()),
      create: jest.fn().mockResolvedValue(1),
      update: jest.fn().mockResolvedValue(1),
      softDelete: jest.fn().mockResolvedValue(1),
      changedSince: jest.fn(),
      listActive: jest.fn().mockResolvedValue([record()]),
      resolve: jest.fn(),
    };
    const prisma = {
      $transaction: jest.fn((run: (tx: SyncTx) => Promise<unknown>) => run(TX)),
    } as unknown as PrismaService;
    service = new WaterLogService(prisma, repo);
  });

  it('lists one owner’s active logs in an inclusive date range', async () => {
    await service.list(USER, '2026-12-01', '2026-12-03');
    expect(repo.listActive).toHaveBeenCalledWith(
      USER,
      new Date('2026-12-01T00:00:00.000Z'),
      new Date('2026-12-03T00:00:00.000Z'),
    );
  });

  it.each([
    ['2026-12-04', '2026-12-03'],
    ['2025-01-01', '2026-12-03'],
    ['2026-02-30', '2026-03-01'],
  ])('refuses the range %s → %s', async (from, to) => {
    await expect(service.list(USER, from, to)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('creates through the sync repository in one transaction', async () => {
    const created = await service.create(USER, {
      id: ID,
      date: '2026-12-03',
      ml: 250,
      source: 'MANUAL',
      loggedAt: '2026-12-03T14:05:00.000Z',
    });
    expect(repo.create).toHaveBeenCalledWith(TX, USER, ID, {
      date: new Date('2026-12-03T00:00:00.000Z'),
      ml: 250,
      source: 'MANUAL',
      loggedAt: new Date('2026-12-03T14:05:00.000Z'),
    });
    expect(created.id).toBe(ID);
  });

  it('mints an id when the client sends none', async () => {
    await service.create(USER, {
      date: '2026-12-03',
      ml: 250,
      source: 'QUICK',
      loggedAt: '2026-12-03T14:05:00.000Z',
    });
    expect(repo.create).toHaveBeenCalledWith(
      TX,
      USER,
      expect.stringMatching(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
      ),
      expect.anything(),
    );
  });

  it('refuses an id that already exists (409), never reusing it', async () => {
    repo.create.mockResolvedValue(0);
    await expect(
      service.create(USER, {
        id: ID,
        date: '2026-12-03',
        ml: 250,
        source: 'QUICK',
        loggedAt: '2026-12-03T14:05:00.000Z',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('refuses an out-of-range amount with the sync parser’s rule (400)', async () => {
    await expect(service.update(USER, ID, 6000, 1)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(repo.update).not.toHaveBeenCalled();
  });

  it('updates the amount at the expected version', async () => {
    repo.findOwned.mockResolvedValue(record({ ml: 400, version: 2 }));
    await expect(service.update(USER, ID, 400, 1)).resolves.toMatchObject({
      ml: 400,
      version: 2,
    });
    expect(repo.update).toHaveBeenCalledWith(TX, USER, ID, { ml: 400 }, 1);
  });

  it('a stale version is 409; a missing or deleted log is 404', async () => {
    repo.update.mockResolvedValue(0);
    repo.findOwned.mockResolvedValueOnce(record({ version: 3 }));
    await expect(service.update(USER, ID, 400, 1)).rejects.toBeInstanceOf(
      ConflictException,
    );

    repo.softDelete.mockResolvedValue(0);
    repo.findOwned.mockResolvedValueOnce(null);
    await expect(service.remove(USER, ID, 1)).rejects.toBeInstanceOf(
      NotFoundException,
    );

    repo.findOwned.mockResolvedValueOnce(record({ deletedAt: new Date() }));
    await expect(service.remove(USER, ID, 1)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('deletes (soft) at the expected version', async () => {
    await service.remove(USER, ID, 1);
    expect(repo.softDelete).toHaveBeenCalledWith(TX, USER, ID, 1);
  });
});
