import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import type { PrismaService } from '../../database/prisma.service';
import type { SyncTx } from '../../sync/domain/sync.types';
import { MealDayChoiceRepositoryPort } from '../domain/meal-day-choice.repository';
import {
  mealDayChoiceIdFor,
  type MealDayChoiceRecord,
} from '../domain/meal-day-choice.types';
import { MealDayChoiceService } from './meal-day-choice.service';

const USER = '11111111-1111-4111-8111-111111111111';
const DAY = '2026-12-05';
const ID = mealDayChoiceIdFor(USER, DAY, 'LUNCH');
const TX = { marker: 'tx' } as unknown as SyncTx;

const record = (
  overrides: Partial<MealDayChoiceRecord> = {},
): MealDayChoiceRecord => ({
  id: ID,
  userId: USER,
  date: new Date(`${DAY}T00:00:00.000Z`),
  slot: 'LUNCH',
  skipped: true,
  swapDishId: null,
  version: 1,
  syncSeq: 5,
  createdAt: new Date(),
  updatedAt: new Date(),
  deletedAt: null,
  ...overrides,
});

// jest.Mock fields (not jest.Mocked<T>) so mock references don't trip the
// unbound-method rule — the progress/workout spec idiom.
type MockRepo = { [K in keyof MealDayChoiceRepositoryPort]: jest.Mock };

describe('MealDayChoiceService — REST meal day choices (FEATURE-032)', () => {
  let repo: MockRepo;
  let service: MealDayChoiceService;

  beforeEach(() => {
    repo = {
      findOwned: jest.fn().mockResolvedValue(record()),
      create: jest.fn().mockResolvedValue(1),
      update: jest.fn().mockResolvedValue(1),
      softDelete: jest.fn().mockResolvedValue(1),
      changedSince: jest.fn(),
      listActive: jest.fn().mockResolvedValue([record()]),
      resolve: jest.fn().mockResolvedValue(1),
    };
    const prisma = {
      $transaction: jest.fn((run: (tx: SyncTx) => Promise<unknown>) => run(TX)),
    } as unknown as PrismaService;
    service = new MealDayChoiceService(prisma, repo);
  });

  it('lists one owner’s active choices in an inclusive date range', async () => {
    await service.list(USER, '2026-12-01', DAY);
    expect(repo.listActive).toHaveBeenCalledWith(
      USER,
      new Date('2026-12-01T00:00:00.000Z'),
      new Date(`${DAY}T00:00:00.000Z`),
    );
  });

  it('refuses a reversed or too-long range', async () => {
    await expect(service.list(USER, DAY, '2026-12-01')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    await expect(
      service.list(USER, '2025-01-01', '2026-12-31'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('the first choice for a meal creates its row under the deterministic id', async () => {
    repo.findOwned.mockResolvedValueOnce(null).mockResolvedValueOnce(record());
    await service.put(USER, DAY, 'LUNCH', { skipped: true, swapDishId: null });
    expect(repo.create).toHaveBeenCalledWith(TX, USER, ID, {
      date: new Date(`${DAY}T00:00:00.000Z`),
      slot: 'LUNCH',
      skipped: true,
      swapDishId: null,
    });
  });

  it('a later choice updates at the version read (undo "Omitir")', async () => {
    await service.put(USER, DAY, 'LUNCH', {
      skipped: false,
      swapDishId: null,
      version: 1,
    });
    expect(repo.update).toHaveBeenCalledWith(
      TX,
      USER,
      ID,
      { skipped: false, swapDishId: null },
      1,
    );
  });

  it('an existing choice without a version is a 409 naming the current one', async () => {
    await expect(
      service.put(USER, DAY, 'LUNCH', { skipped: true, swapDishId: null }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(repo.update).not.toHaveBeenCalled();
  });

  it('a stale version is a 409', async () => {
    repo.update.mockResolvedValue(0);
    repo.findOwned.mockResolvedValue(record({ version: 3 }));
    await expect(
      service.put(USER, DAY, 'LUNCH', {
        skipped: false,
        swapDishId: null,
        version: 1,
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('a removed choice is restored at the version read', async () => {
    repo.findOwned.mockResolvedValue(
      record({ deletedAt: new Date(), version: 2 }),
    );
    await service.put(USER, DAY, 'LUNCH', {
      skipped: true,
      swapDishId: 'mangu_salami',
      version: 2,
    });
    expect(repo.resolve).toHaveBeenCalledWith(TX, USER, ID, {
      operation: 'UPDATE',
      data: { skipped: true, swapDishId: 'mangu_salami' },
      expectedVersion: 2,
      expectedDeleted: true,
      resolvedBy: USER,
    });
  });

  it('a version for a meal with no choice is a 404', async () => {
    repo.findOwned.mockResolvedValue(null);
    await expect(
      service.put(USER, DAY, 'LUNCH', {
        skipped: true,
        swapDishId: null,
        version: 1,
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it.each([
    ['2026-02-30', 'LUNCH', { skipped: true, swapDishId: null }],
    [DAY, 'BRUNCH', { skipped: true, swapDishId: null }],
    [DAY, 'LUNCH', { skipped: true, swapDishId: 'Bad Dish' }],
  ])('refuses bad input %s %s', async (date, slot, choice) => {
    await expect(service.put(USER, date, slot, choice)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('removes at the version read; missing is 404, stale is 409', async () => {
    await service.remove(USER, DAY, 'LUNCH', 1);
    expect(repo.softDelete).toHaveBeenCalledWith(TX, USER, ID, 1);

    repo.softDelete.mockResolvedValue(0);
    repo.findOwned.mockResolvedValue(null);
    await expect(service.remove(USER, DAY, 'LUNCH', 1)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    repo.findOwned.mockResolvedValue(record({ version: 4 }));
    await expect(service.remove(USER, DAY, 'LUNCH', 1)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });
});
