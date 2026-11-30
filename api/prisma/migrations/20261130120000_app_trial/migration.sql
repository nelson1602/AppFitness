-- ADR-P034 Amendment A (FEATURE-023 S-F): the app trial's start, per account.
-- Additive. New accounts start their trial when they register (the default);
-- existing accounts count it from their creation date, so long-standing
-- accounts are past it (testers receive promotional Pro from the backoffice).

-- AlterTable
ALTER TABLE "users" ADD COLUMN "trial_started_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Backfill
UPDATE "users" SET "trial_started_at" = "created_at";
