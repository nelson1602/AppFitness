-- ADR-P048 amendment 3 — water synced to the account.
--
-- 1. water_logs: one row per drink the person logged, in ml. Synced like the
--    other user-owned entities (client UUID, version, soft delete, sync_seq
--    trigger), erased with the account (ON DELETE CASCADE). Water that Health
--    Connect recorded is never stored here: the phone adds it live, so a drink
--    is never counted twice.
-- 2. user_profiles.water_goal_ml (NULL = the suggested goal) and water_unit
--    (the unit the person reads and types in). Additive: existing rows read
--    NULL / 'GLASS' without a trigger firing, so sync_seq and version stay and
--    no device re-pulls a profile because of this migration.

-- CreateTable
CREATE TABLE "water_logs" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "date" DATE NOT NULL,
    "ml" INTEGER NOT NULL,
    "source" TEXT NOT NULL,
    "logged_at" TIMESTAMPTZ(6) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "deleted_at" TIMESTAMPTZ(6),
    "deleted_by" UUID,
    "sync_seq" BIGINT NOT NULL DEFAULT 0,

    CONSTRAINT "water_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_water_logs_user_date" ON "water_logs"("user_id", "date");

-- CreateIndex
CREATE INDEX "idx_water_logs_user_syncseq" ON "water_logs"("user_id", "sync_seq");

-- AddForeignKey
ALTER TABLE "water_logs" ADD CONSTRAINT "fk_water_logs_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "water_logs"
  ADD CONSTRAINT "chk_water_logs_version" CHECK ("version" >= 1),
  ADD CONSTRAINT "chk_water_logs_ml" CHECK ("ml" BETWEEN 1 AND 5000),
  ADD CONSTRAINT "chk_water_logs_source" CHECK ("source" IN ('QUICK', 'MANUAL'));

-- Every synced table carries the shared sync_seq trigger (see
-- 20260716130000_dietary_preferences_sync_seq_trigger).
CREATE TRIGGER trg_water_logs_sync_seq
  BEFORE INSERT OR UPDATE ON "water_logs"
  FOR EACH ROW EXECUTE FUNCTION assign_sync_seq();

-- AlterTable
ALTER TABLE "user_profiles"
  ADD COLUMN "water_goal_ml" INTEGER,
  ADD COLUMN "water_unit" TEXT NOT NULL DEFAULT 'GLASS';

ALTER TABLE "user_profiles"
  ADD CONSTRAINT "chk_user_profiles_water_goal_ml"
    CHECK ("water_goal_ml" IS NULL OR "water_goal_ml" BETWEEN 250 AND 6000),
  ADD CONSTRAINT "chk_user_profiles_water_unit"
    CHECK ("water_unit" IN ('ML', 'GLASS', 'OZ'));
