-- ADR-P034 Amendment A item 13 (FEATURE-023): the backoffice paywall switch
-- and the first activation. Additive only; no existing row or trial changes.
--
-- paywall_enforcement: the explicit value staff set ('on' | 'off'). NULL means
-- "not set here": the API then follows PAYWALL_ENFORCEMENT, else off.
-- paywall_activated_at: the first time enforcement was effectively on. Set
-- once and never cleared, so turning the paywall off and on again never
-- restarts a trial. Accounts that existed before it start their trial there.

-- AlterTable
ALTER TABLE "app_config"
  ADD COLUMN "paywall_enforcement" VARCHAR(3),
  ADD COLUMN "paywall_activated_at" TIMESTAMPTZ(6);

ALTER TABLE "app_config"
  ADD CONSTRAINT "ck_app_config_paywall_enforcement"
  CHECK ("paywall_enforcement" IS NULL OR "paywall_enforcement" IN ('on', 'off'));
