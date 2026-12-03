import { randomUUID } from 'node:crypto';

import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../../database/prisma.service';
import {
  parseWaterLogCreate,
  parseWaterLogUpdate,
} from '../domain/water-log-payload';
import { WaterLogRepositoryPort } from '../domain/water-log.repository';
import type { WaterLogRecord, WaterLogSource } from '../domain/water-log.types';

/** The longest range one list request may span. */
const MAX_RANGE_DAYS = 366;

export interface CreateWaterLogCommand {
  id?: string;
  date: string;
  ml: number;
  source: WaterLogSource;
  loggedAt: string;
}

/**
 * REST access to the person's water logs (ADR-P048 amendment 3). The phone
 * writes through `/sync/push` (offline-first); these endpoints use the same
 * repository and the same version rules, so a REST write bumps `sync_seq`
 * and every phone pulls it. Validation reuses the sync payload parsers, so
 * both doors accept exactly the same values.
 */
@Injectable()
export class WaterLogService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly repo: WaterLogRepositoryPort,
  ) {}

  async list(
    userId: string,
    from: string,
    to: string,
  ): Promise<WaterLogRecord[]> {
    const start = parseDay(from, 'from');
    const end = parseDay(to, 'to');
    const days = (end.getTime() - start.getTime()) / 86_400_000;
    if (days < 0) throw new BadRequestException('from must not be after to');
    if (days >= MAX_RANGE_DAYS) {
      throw new BadRequestException(
        `a range spans at most ${MAX_RANGE_DAYS} days`,
      );
    }
    return this.repo.listActive(userId, start, end);
  }

  async create(
    userId: string,
    command: CreateWaterLogCommand,
  ): Promise<WaterLogRecord> {
    const data = parse(() =>
      parseWaterLogCreate({
        date: command.date,
        ml: command.ml,
        source: command.source,
        logged_at: command.loggedAt,
      }),
    );
    const id = command.id ?? randomUUID();
    return this.prisma.$transaction(async (tx) => {
      const created = await this.repo.create(tx, userId, id, data);
      const record = await this.repo.findOwned(tx, userId, id);
      // An id that already exists (or belongs to someone else) is never reused.
      if (created === 0 || !record) {
        throw new ConflictException('A water log with this id already exists');
      }
      return record;
    });
  }

  async update(
    userId: string,
    id: string,
    ml: number,
    expectedVersion: number,
  ): Promise<WaterLogRecord> {
    const data = parse(() => parseWaterLogUpdate({ ml }));
    return this.prisma.$transaction(async (tx) => {
      const affected = await this.repo.update(
        tx,
        userId,
        id,
        data,
        expectedVersion,
      );
      if (affected === 0) await this.explainMiss(tx, userId, id);
      const record = await this.repo.findOwned(tx, userId, id);
      if (!record) throw new NotFoundException('Water log not found');
      return record;
    });
  }

  async remove(
    userId: string,
    id: string,
    expectedVersion: number,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const affected = await this.repo.softDelete(
        tx,
        userId,
        id,
        expectedVersion,
      );
      if (affected === 0) await this.explainMiss(tx, userId, id);
    });
  }

  /** No row matched: missing (or another person's) is 404, moved on is 409. */
  private async explainMiss(
    tx: Parameters<WaterLogRepositoryPort['findOwned']>[0],
    userId: string,
    id: string,
  ): Promise<never> {
    const current = await this.repo.findOwned(tx, userId, id);
    if (!current || current.deletedAt !== null) {
      throw new NotFoundException('Water log not found');
    }
    throw new ConflictException({
      message: 'The water log changed since you read it',
      currentVersion: current.version,
    });
  }
}

function parseDay(value: string, field: string): Date {
  const d = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) {
    throw new BadRequestException(`${field} must be a valid calendar date`);
  }
  return d;
}

function parse<T>(run: () => T): T {
  try {
    return run();
  } catch (error) {
    throw new BadRequestException(
      error instanceof Error ? error.message : 'Invalid water log',
    );
  }
}
