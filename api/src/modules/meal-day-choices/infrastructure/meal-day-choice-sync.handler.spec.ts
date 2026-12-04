import { SyncOperationType } from '@prisma/client';

import type { SyncOperationInput, SyncTx } from '../../sync/domain/sync.types';
import { MealDayChoiceRepositoryPort } from '../domain/meal-day-choice.repository';
import {
  mealDayChoiceIdFor,
  type MealDayChoiceRecord,
} from '../domain/meal-day-choice.types';
import { MealDayChoiceSyncHandler } from './meal-day-choice-sync.handler';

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
  version: 2,
  syncSeq: 77,
  createdAt: new Date('2026-12-05T14:05:01.000Z'),
  updatedAt: new Date('2026-12-05T14:06:00.000Z'),
  deletedAt: null,
  ...overrides,
});

function op(overrides: Partial<SyncOperationInput> = {}): SyncOperationInput {
  return {
    opId: '33333333-3333-4333-8333-333333333333',
    entityType: 'meal_day_choices',
    entityId: ID,
    operation: SyncOperationType.CREATE,
    payload: { date: DAY, slot: 'LUNCH', skipped: true, swap_dish_id: null },
    baseVersion: 0,
    ...overrides,
  };
}

// jest.Mock fields (not jest.Mocked<T>) so mock references don't trip the
// unbound-method rule — the progress/workout spec idiom.
type MockRepo = { [K in keyof MealDayChoiceRepositoryPort]: jest.Mock };

describe('MealDayChoiceSyncHandler (FEATURE-032)', () => {
  let repo: MockRepo;
  let handler: MealDayChoiceSyncHandler;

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
    handler = new MealDayChoiceSyncHandler(repo);
  });

  it('is registered under the mobile table name', () => {
    expect(handler.entityType).toBe('meal_day_choices');
  });

  it('the id is a stable UUIDv5 of user, day and meal', () => {
    expect(ID).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    expect(mealDayChoiceIdFor(USER, DAY, 'LUNCH')).toBe(ID);
    expect(mealDayChoiceIdFor(USER, DAY, 'DINNER')).not.toBe(ID);
    expect(mealDayChoiceIdFor(USER, '2026-12-06', 'LUNCH')).not.toBe(ID);
  });

  it('CREATE writes on the operation transaction, owner from auth', async () => {
    await expect(handler.apply(USER, op(), TX)).resolves.toEqual({
      status: 'APPLIED',
    });
    expect(repo.create).toHaveBeenCalledWith(TX, USER, ID, {
      date: new Date(`${DAY}T00:00:00.000Z`),
      slot: 'LUNCH',
      skipped: true,
      swapDishId: null,
    });
  });

  it('rejects a CREATE under any id but its day and meal’s, before writing', async () => {
    await expect(
      handler.apply(
        USER,
        op({ entityId: '22222222-2222-4222-8222-222222222222' }),
        TX,
      ),
    ).rejects.toThrow('id must be the meal day choice id');
    // Another person's id for the same day and meal is not this person's.
    await expect(
      handler.apply('44444444-4444-4444-8444-444444444444', op(), TX),
    ).rejects.toThrow('id must be the meal day choice id');
    expect(repo.create).not.toHaveBeenCalled();
  });

  it.each([
    [{ slot: 'BRUNCH' }, 'slot must be one of'],
    [{ skipped: 'yes' }, 'skipped must be a boolean'],
    [{ swap_dish_id: 'Mangú con Salami!' }, 'swap_dish_id must be null'],
    [{ swap_dish_id: undefined }, 'swap_dish_id must be null'],
    [{ date: '2026-02-30' }, 'date must be a valid calendar date'],
  ])('rejects a bad payload %j', async (patch, message) => {
    await expect(
      handler.apply(
        USER,
        op({
          payload: {
            date: DAY,
            slot: 'LUNCH',
            skipped: true,
            swap_dish_id: null,
            ...patch,
          },
        }),
        TX,
      ),
    ).rejects.toThrow(message);
  });

  it('UPDATE sends the whole choice at the base version (undo "Omitir")', async () => {
    await handler.apply(
      USER,
      op({
        operation: SyncOperationType.UPDATE,
        payload: { skipped: false, swap_dish_id: 'mangu_salami' },
        baseVersion: 2,
      }),
      TX,
    );
    expect(repo.update).toHaveBeenCalledWith(
      TX,
      USER,
      ID,
      { skipped: false, swapDishId: 'mangu_salami' },
      2,
    );
  });

  it('a version race is STALE, never an exception', async () => {
    repo.update.mockResolvedValue(0);
    await expect(
      handler.apply(
        USER,
        op({
          operation: SyncOperationType.UPDATE,
          payload: { skipped: false, swap_dish_id: null },
          baseVersion: 1,
        }),
        TX,
      ),
    ).resolves.toEqual({ status: 'STALE' });
  });

  it('DELETE soft-deletes at the base version', async () => {
    await handler.apply(
      USER,
      op({ operation: SyncOperationType.DELETE, payload: {}, baseVersion: 2 }),
      TX,
    );
    expect(repo.softDelete).toHaveBeenCalledWith(TX, USER, ID, 2);
  });

  it('a CREATE that finds the same choice is already satisfied; a different one is not', async () => {
    const state = (await handler.getServerState(USER, ID, TX))!;
    expect(handler.isEquivalentCreate(state, op())).toBe(true);
    expect(
      handler.isEquivalentCreate(
        state,
        op({
          payload: {
            date: DAY,
            slot: 'LUNCH',
            skipped: false,
            swap_dish_id: null,
          },
        }),
      ),
    ).toBe(false);
    expect(
      handler.isEquivalentCreate(
        { ...state, snapshot: { ...state.snapshot, deleted_at: 'x' } },
        op(),
      ),
    ).toBe(false);
    expect(handler.isEquivalentCreate(state, op({ payload: {} }))).toBe(false);
  });

  it('pulls changed rows in the snake_case wire shape', async () => {
    repo.changedSince.mockResolvedValue([
      record({ swapDishId: 'mangu_salami', skipped: false }),
    ]);
    await expect(handler.pullChanges(USER, 10, 50)).resolves.toEqual([
      {
        entityType: 'meal_day_choices',
        entityId: ID,
        syncSeq: 77,
        deleted: false,
        data: {
          id: ID,
          user_id: USER,
          date: DAY,
          slot: 'LUNCH',
          skipped: false,
          swap_dish_id: 'mangu_salami',
          version: 2,
          created_at: '2026-12-05T14:05:01.000Z',
          updated_at: '2026-12-05T14:06:00.000Z',
          deleted_at: null,
        },
      },
    ]);
    expect(repo.changedSince).toHaveBeenCalledWith(USER, 10, 50);
  });

  it('reads the current owned row for conflict review', async () => {
    await expect(handler.readCurrentOwnedRow(USER, ID, TX)).resolves.toEqual(
      expect.objectContaining({ version: 2, deleted: false }),
    );
    repo.findOwned.mockResolvedValue(null);
    await expect(handler.readCurrentOwnedRow(USER, ID, TX)).resolves.toBeNull();
  });

  it('resolves CREATE, UPDATE and DELETE on the reviewed version', async () => {
    const base = { expectedServerVersion: 3, expectedDeleted: false };
    await handler.resolveConflictMutation(
      USER,
      ID,
      {
        ...base,
        operation: 'UPDATE',
        payload: { skipped: true, swap_dish_id: null },
      },
      TX,
    );
    expect(repo.resolve).toHaveBeenLastCalledWith(TX, USER, ID, {
      expectedVersion: 3,
      expectedDeleted: false,
      resolvedBy: USER,
      operation: 'UPDATE',
      data: { skipped: true, swapDishId: null },
    });
    await handler.resolveConflictMutation(
      USER,
      ID,
      {
        ...base,
        operation: 'CREATE',
        payload: {
          date: DAY,
          slot: 'LUNCH',
          skipped: true,
          swap_dish_id: null,
        },
      },
      TX,
    );
    expect(repo.resolve).toHaveBeenLastCalledWith(
      TX,
      USER,
      ID,
      expect.objectContaining({ operation: 'CREATE' }),
    );
    await handler.resolveConflictMutation(
      USER,
      ID,
      { ...base, operation: 'DELETE', payload: {} },
      TX,
    );
    expect(repo.resolve).toHaveBeenLastCalledWith(
      TX,
      USER,
      ID,
      expect.objectContaining({ operation: 'DELETE' }),
    );
  });

  it('a malformed resolution payload is a conflict-payload error, not a write', () => {
    expect(() =>
      handler.resolveConflictMutation(
        USER,
        ID,
        {
          expectedServerVersion: 3,
          expectedDeleted: false,
          operation: 'UPDATE',
          payload: { skipped: 'no' },
        },
        TX,
      ),
    ).toThrow('skipped');
    expect(repo.resolve).not.toHaveBeenCalled();
  });
});
