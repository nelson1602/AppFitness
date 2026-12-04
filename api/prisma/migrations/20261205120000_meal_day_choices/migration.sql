-- FEATURE-032 — "Omitir" and "Cambia este plato" synced to the account.
--
-- meal_day_choices: one row per person, day and meal with what the person
-- chose for that meal: skipped ("Omitir"; false = the meal is open again) and
-- swap_dish_id ("Cambia este plato"; NULL = the plan's dish). The id is a
-- UUIDv5 of user, day and meal, so every phone writes the same row; the unique
-- (user_id, date, slot) is the backstop. Synced like the other user-owned
-- entities (version, soft delete, sync_seq trigger) and erased with the
-- account (ON DELETE CASCADE). Additive: a new table, nothing else changes.

-- CreateTable
CREATE TABLE "meal_day_choices" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "date" DATE NOT NULL,
    "slot" TEXT NOT NULL,
    "skipped" BOOLEAN NOT NULL DEFAULT false,
    "swap_dish_id" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "deleted_at" TIMESTAMPTZ(6),
    "deleted_by" UUID,
    "sync_seq" BIGINT NOT NULL DEFAULT 0,

    CONSTRAINT "meal_day_choices_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "uq_meal_day_choices_user_date_slot" ON "meal_day_choices"("user_id", "date", "slot");

-- CreateIndex
CREATE INDEX "idx_meal_day_choices_user_syncseq" ON "meal_day_choices"("user_id", "sync_seq");

-- AddForeignKey
ALTER TABLE "meal_day_choices" ADD CONSTRAINT "fk_meal_day_choices_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "meal_day_choices"
  ADD CONSTRAINT "chk_meal_day_choices_version" CHECK ("version" >= 1),
  ADD CONSTRAINT "chk_meal_day_choices_slot" CHECK ("slot" IN ('BREAKFAST', 'LUNCH', 'SNACK', 'DINNER')),
  ADD CONSTRAINT "chk_meal_day_choices_swap_dish_id" CHECK ("swap_dish_id" IS NULL OR "swap_dish_id" ~ '^[a-z0-9_]{1,64}$');

-- Every synced table carries the shared sync_seq trigger (see
-- 20260716130000_dietary_preferences_sync_seq_trigger).
CREATE TRIGGER trg_meal_day_choices_sync_seq
  BEFORE INSERT OR UPDATE ON "meal_day_choices"
  FOR EACH ROW EXECUTE FUNCTION assign_sync_seq();
