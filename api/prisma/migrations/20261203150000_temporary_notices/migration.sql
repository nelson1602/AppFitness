ALTER TABLE "app_config"
  ADD COLUMN "maintenance_notice_id" UUID,
  ADD COLUMN "maintenance_expires_at" TIMESTAMPTZ(6);
ALTER TABLE "users" ADD COLUMN "acknowledged_notice_id" UUID;
UPDATE "app_config" SET "maintenance_notice_id" = gen_random_uuid()
WHERE "maintenance_enabled";
