import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

import type { PrismaService } from '../src/modules/database/prisma.service';
import type { SyncTx } from '../src/modules/sync/domain/sync.types';
import { PrismaGoalRepository } from '../src/modules/users/infrastructure/prisma-goal.repository';

/**
 * BUG-064 (ADR-P054) — one live active goal per user.
 *
 * Same harness as the other migration-chain proofs: a throwaway database
 * replays every migration before this one, duplicates are seeded the way the
 * server held them, and only then is the migration applied. That proves it
 * closes the duplicates BEFORE the unique index is created, so a deploy on
 * real data cannot fail. The repository is then exercised on the migrated
 * database, through real transactions and the real index.
 *
 * Requires a live DB (api-ci e2e job / local disposable Postgres).
 */

const MIGRATION_DIR = join(__dirname, '..', 'prisma', 'migrations');
const SINGLE_ACTIVE_MIGRATION = '20261215180000_single_active_goal';

const OWNER = '99999999-9999-4999-8999-999999999999';
const OTHER = '99999999-9999-4999-8999-999999999998';
const OLDEST = '99999999-0000-4999-8999-000000000001';
const NEWEST = '99999999-0000-4999-8999-000000000002';
const MIDDLE = '99999999-0000-4999-8999-000000000003';
const DELETED = '99999999-0000-4999-8999-000000000004';
const OTHER_GOAL = '99999999-0000-4999-8999-000000000005';
const NEW_GOAL = '99999999-0000-4999-8999-000000000006';
const LATE_GOAL = '99999999-0000-4999-8999-000000000007';

interface GoalState {
  id: string;
  is_active: boolean;
  ended_at: Date | null;
  version: number;
  sync_seq: string;
  deleted_at: Date | null;
}

describe('Single active goal (e2e)', () => {
  jest.setTimeout(180_000);

  const migrations = readdirSync(MIGRATION_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  let admin: PrismaClient;
  let db: PrismaClient;
  let tempName: string;
  let before: GoalState[];

  const client = (url: string): PrismaClient =>
    new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  const sqlOf = (name: string): string =>
    readFileSync(join(MIGRATION_DIR, name, 'migration.sql'), 'utf8');
  const goals = (): Promise<GoalState[]> =>
    db.$queryRawUnsafe(
      `SELECT id::text, is_active, ended_at, version, sync_seq::text, deleted_at
         FROM goals ORDER BY id`,
    );
  const byId = (rows: GoalState[], id: string): GoalState => {
    const row = rows.find((r) => r.id === id);
    if (!row) throw new Error(`missing goal ${id}`);
    return row;
  };
  const goal = (id: string, user: string, startedAt: string, deleted = false) =>
    db.$executeRawUnsafe(
      `INSERT INTO goals (id, user_id, goal_type, is_active, started_at, updated_at, deleted_at)
       VALUES ('${id}'::uuid, '${user}'::uuid, 'ENDURANCE', true, '${startedAt}'::timestamptz,
               now(), ${deleted ? 'now()' : 'NULL'})`,
    );

  beforeAll(async () => {
    const configured = process.env.DATABASE_URL;
    if (!configured) {
      throw new Error('DATABASE_URL is required for this e2e suite');
    }
    tempName = `single_goal_chain_${Date.now()}`;
    admin = client(configured);
    await admin.$executeRawUnsafe(`DROP DATABASE IF EXISTS "${tempName}"`);
    await admin.$executeRawUnsafe(`CREATE DATABASE "${tempName}"`);

    const url = new URL(configured);
    url.pathname = `/${tempName}`;
    db = client(url.toString());

    for (const name of migrations) {
      if (name >= SINGLE_ACTIVE_MIGRATION) break;
      await db.$executeRawUnsafe(sqlOf(name));
    }

    for (const [id, email] of [
      [OWNER, 'chain@goal.test'],
      [OTHER, 'other@goal.test'],
    ]) {
      await db.$executeRawUnsafe(
        `INSERT INTO users (id, email, username, password_hash, updated_at)
         VALUES ('${id}'::uuid, '${email}', '${email.split('@')[0]}', 'x', now())`,
      );
    }
    // Three active goals for one user (the duplicates), a soft-deleted active
    // one, and another user's single active goal.
    await goal(OLDEST, OWNER, '2026-10-02T08:00:00Z');
    await goal(NEWEST, OWNER, '2026-10-20T08:00:00Z');
    await goal(MIDDLE, OWNER, '2026-10-10T08:00:00Z');
    await goal(DELETED, OWNER, '2026-12-20T00:00:00Z', true);
    await goal(OTHER_GOAL, OTHER, '2026-10-01T00:00:00Z');
    before = await goals();

    await db.$executeRawUnsafe(sqlOf(SINGLE_ACTIVE_MIGRATION));
  });

  afterAll(async () => {
    await db?.$disconnect();
    await admin?.$executeRawUnsafe(`DROP DATABASE IF EXISTS "${tempName}"`);
    await admin?.$disconnect();
  });

  it('closes the duplicates and keeps the newest active goal, deleting nothing', async () => {
    const after = await goals();
    expect(after).toHaveLength(before.length);

    expect(byId(after, NEWEST)).toMatchObject({
      is_active: true,
      ended_at: null,
    });
    expect(byId(after, NEWEST).version).toBe(byId(before, NEWEST).version);

    for (const id of [OLDEST, MIDDLE]) {
      const row = byId(after, id);
      expect(row.is_active).toBe(false);
      expect(row.ended_at?.toISOString()).toBe('2026-10-20T08:00:00.000Z');
      expect(row.version).toBe(byId(before, id).version + 1);
      // A new sync_seq, so every device pulls the close.
      expect(BigInt(row.sync_seq)).toBeGreaterThan(
        BigInt(byId(before, id).sync_seq),
      );
    }
    // Soft-deleted rows and other users are untouched.
    expect(byId(after, DELETED)).toEqual(byId(before, DELETED));
    expect(byId(after, OTHER_GOAL)).toEqual(byId(before, OTHER_GOAL));
  });

  it('then guards the rule: a second live active goal is rejected', async () => {
    await expect(
      goal(LATE_GOAL, OWNER, '2026-12-30T00:00:00Z'),
    ).rejects.toThrow(/uq_goals_user_one_active/);
  });

  it('a pushed newer goal closes the active one in the same transaction', async () => {
    const repo = new PrismaGoalRepository(db as unknown as PrismaService);
    const count = await db.$transaction((tx) =>
      repo.create(tx as unknown as SyncTx, OWNER, NEW_GOAL, {
        goalType: 'STRENGTH',
        startedAt: new Date('2026-12-31T10:00:00Z'),
      }),
    );

    expect(count).toBe(1);
    const after = await goals();
    expect(byId(after, NEW_GOAL).is_active).toBe(true);
    expect(byId(after, NEWEST)).toMatchObject({ is_active: false });
    expect(byId(after, NEWEST).ended_at?.toISOString()).toBe(
      '2026-12-31T10:00:00.000Z',
    );
  });

  it('a pushed older goal (offline device) is stored closed, and the newest stays active', async () => {
    const repo = new PrismaGoalRepository(db as unknown as PrismaService);
    await db.$transaction((tx) =>
      repo.create(tx as unknown as SyncTx, OWNER, LATE_GOAL, {
        goalType: 'FAT_LOSS',
        startedAt: new Date('2026-12-20T10:00:00Z'),
      }),
    );

    const after = await goals();
    expect(byId(after, LATE_GOAL)).toMatchObject({ is_active: false });
    expect(byId(after, LATE_GOAL).ended_at?.toISOString()).toBe(
      '2026-12-31T10:00:00.000Z',
    );
    expect(byId(after, NEW_GOAL).is_active).toBe(true);
  });
});
