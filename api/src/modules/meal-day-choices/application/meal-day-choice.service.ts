import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../../database/prisma.service';
import type { SyncTx } from '../../sync/domain/sync.types';
import {
  parseMealDayChoiceUpdate,
  requireCalendarDate,
  requireSlot,
} from '../domain/meal-day-choice-payload';
import { MealDayChoiceRepositoryPort } from '../domain/meal-day-choice.repository';
import {
  mealDayChoiceIdFor,
  type MealDayChoiceRecord,
} from '../domain/meal-day-choice.types';

/** The longest range one list request may span. */
const MAX_RANGE_DAYS = 366;

export interface PutMealDayChoiceCommand {
  skipped: boolean;
  swapDishId: string | null;
  /** The version last read; absent only when the meal has no choice yet. */
  version?: number;
}

/**
 * REST access to the person's meal day choices (FEATURE-032). The phone writes
 * through `/sync/push` (offline-first); these endpoints use the same
 * repository, the same deterministic id and the same version rules, so a REST
 * write bumps `sync_seq` and every phone pulls it. Validation reuses the sync
 * payload parsers, so both doors accept exactly the same values.
 */
@Injectable()
export class MealDayChoiceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly repo: MealDayChoiceRepositoryPort,
  ) {}

  async list(
    userId: string,
    from: string,
    to: string,
  ): Promise<MealDayChoiceRecord[]> {
    const start = parse(() => requireCalendarDate(from), 'from');
    const end = parse(() => requireCalendarDate(to), 'to');
    const days = (end.getTime() - start.getTime()) / 86_400_000;
    if (days < 0) throw new BadRequestException('from must not be after to');
    if (days >= MAX_RANGE_DAYS) {
      throw new BadRequestException(
        `a range spans at most ${MAX_RANGE_DAYS} days`,
      );
    }
    return this.repo.listActive(userId, start, end);
  }

  /**
   * Sets one meal's choice for one day: creates the row the first time, then
   * updates it at the version the caller read. A removed choice is restored.
   */
  async put(
    userId: string,
    date: string,
    slot: string,
    command: PutMealDayChoiceCommand,
  ): Promise<MealDayChoiceRecord> {
    const day = parse(() => requireCalendarDate(date), 'date');
    const meal = parse(() => requireSlot(slot), 'slot');
    const data = parse(
      () =>
        parseMealDayChoiceUpdate({
          skipped: command.skipped,
          swap_dish_id: command.swapDishId,
        }),
      'choice',
    );
    const id = mealDayChoiceIdFor(userId, date, meal);
    return this.prisma.$transaction(async (tx) => {
      const current = await this.repo.findOwned(tx, userId, id);
      let affected: number;
      if (!current) {
        if (command.version !== undefined) {
          throw new NotFoundException('Meal day choice not found');
        }
        affected = await this.repo.create(tx, userId, id, {
          date: day,
          slot: meal,
          ...data,
        });
      } else if (command.version === undefined) {
        throw new ConflictException({
          message: 'This meal already has a choice; send its version',
          currentVersion: current.version,
        });
      } else if (current.deletedAt !== null) {
        affected = await this.repo.resolve(tx, userId, id, {
          operation: 'UPDATE',
          data,
          expectedVersion: command.version,
          expectedDeleted: true,
          resolvedBy: userId,
        });
      } else {
        affected = await this.repo.update(
          tx,
          userId,
          id,
          data,
          command.version,
        );
      }
      if (affected === 0) await this.explainMiss(tx, userId, id);
      const record = await this.repo.findOwned(tx, userId, id);
      if (!record) throw new NotFoundException('Meal day choice not found');
      return record;
    });
  }

  async remove(
    userId: string,
    date: string,
    slot: string,
    expectedVersion: number,
  ): Promise<void> {
    parse(() => requireCalendarDate(date), 'date');
    const meal = parse(() => requireSlot(slot), 'slot');
    const id = mealDayChoiceIdFor(userId, date, meal);
    await this.prisma.$transaction(async (tx) => {
      const affected = await this.repo.softDelete(
        tx,
        userId,
        id,
        expectedVersion,
      );
      if (affected === 0) {
        const current = await this.repo.findOwned(tx, userId, id);
        if (!current || current.deletedAt !== null) {
          throw new NotFoundException('Meal day choice not found');
        }
        await this.explainMiss(tx, userId, id);
      }
    });
  }

  /** No row matched: missing is 404, moved on (or raced) is 409. */
  private async explainMiss(
    tx: SyncTx,
    userId: string,
    id: string,
  ): Promise<never> {
    const current = await this.repo.findOwned(tx, userId, id);
    if (!current) throw new NotFoundException('Meal day choice not found');
    throw new ConflictException({
      message: 'The meal day choice changed since you read it',
      currentVersion: current.version,
    });
  }
}

function parse<T>(run: () => T, field: string): T {
  try {
    return run();
  } catch (error) {
    throw new BadRequestException(
      error instanceof Error ? error.message : `Invalid ${field}`,
    );
  }
}
