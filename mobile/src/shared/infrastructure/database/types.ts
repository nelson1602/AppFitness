/**
 * Row types for the local SQLite database.
 * Mirrors `api/prisma/schema.prisma` (see .ai/16_SQLITE_SCHEMA_DESIGN.md).
 *
 * Conventions: UUIDs/timestamps/dates are TEXT (ISO-8601 UTC / YYYY-MM-DD),
 * booleans are 0 | 1, JSON columns are serialized strings, ciphertext is
 * Uint8Array (BLOB).
 */

export type SqlBool = 0 | 1;
export type SyncStatus = 'pending' | 'synced' | 'conflict';

export type Role = 'USER' | 'ADMIN';
export type Gender = 'MALE' | 'FEMALE' | 'OTHER' | 'UNDISCLOSED';
export type GoalType =
  | 'FAT_LOSS'
  | 'MUSCLE_GAIN'
  | 'RECOMPOSITION'
  | 'STRENGTH'
  | 'ENDURANCE'
  | 'GENERAL_HEALTH'
  | 'REHABILITATION'
  | 'MAINTENANCE';
export type FitnessLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type ActivityLevel = 'SEDENTARY' | 'LIGHT' | 'MODERATE' | 'ACTIVE' | 'VERY_ACTIVE';
/** ADR-P048 amendment 3: the unit water is read and typed in; it is stored in ml. */
export type WaterUnit = 'ML' | 'GLASS' | 'OZ';
/** ADR-P048 amendment 3: a quick button or an amount the person typed. */
export type WaterLogSource = 'QUICK' | 'MANUAL';
export type RestrictionType = 'INJURY' | 'CONDITION' | 'DOCTOR_RESTRICTION';
export type RestrictionSeverity = 'MILD' | 'MODERATE' | 'SEVERE';
/** ADR-P014 dietary exclusion: excludes by catalog avoid-tag or by food key. */
export type DietaryExclusionType = 'avoid_tag' | 'catalog_key';
/** ADR-P014 sensitivity/warning class: safety allergy vs wellness preference. */
export type DietaryPreferenceKind = 'allergy' | 'preference';
export type ExerciseCategory = 'STRENGTH' | 'CARDIO' | 'FLEXIBILITY' | 'BODYWEIGHT';
export type MealTypeName = 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK';
export type RecommendationPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type SyncOperationType = 'CREATE' | 'UPDATE' | 'DELETE';
export type SyncQueueStatus = 'PENDING' | 'IN_FLIGHT' | 'FAILED' | 'CONFLICT';
export type ConflictResolutionStatus =
  'PENDING' | 'RESOLVED_LOCAL_WINS' | 'RESOLVED_SERVER_WINS' | 'MERGED';

/**
 * The two resolutions ADR-P030 actually offers. `MERGED` is declared in
 * `ConflictResolutionStatus` but produced by nothing and never offered, so the
 * outbox columns exclude it (migration 006 CHECKs match this exactly).
 */
export type OfferedResolution = 'RESOLVED_LOCAL_WINS' | 'RESOLVED_SERVER_WINS';

/** Resolution-outbox lifecycle (ADR-P030 Decision 6). NULL before a choice. */
export type SettlementStatus = 'PENDING' | 'IN_FLIGHT' | 'FAILED' | 'SETTLED';

/** Columns shared by every synchronized user-data table. */
export interface SyncedRow {
  id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
  version: number;
  deleted_at: string | null;
  deleted_by: string | null;
  sync_status: SyncStatus;
}

/** Columns shared by pull-only global catalogs (no owner). */
export interface CatalogRow {
  id: string;
  created_at: string;
  updated_at: string;
  version: number;
  deleted_at: string | null;
  sync_status: SyncStatus;
}

// ─── Account ─────────────────────────────────────────────────────────────────

export interface LocalUserRow {
  id: string;
  email: string;
  username: string;
  role: Role;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

// ─── Profile & Goals ─────────────────────────────────────────────────────────

export interface UserProfileRow extends SyncedRow {
  birth_date: string | null;
  gender: Gender | null;
  height_cm: number | null;
  fitness_level: FitnessLevel;
  years_training: number;
  activity_level: ActivityLevel;
  occupation: string | null;
  sleep_hours_baseline: number | null;
  stress_level_baseline: number | null;
  equipment: string; // JSON array
  training_days_per_week: number;
  session_duration_mins: number;
  target_calories: number | null;
  target_protein_g: number | null;
  target_carbs_g: number | null;
  target_fat_g: number | null;
  /** v8.1 (migration 010): ISO 3166-1 alpha-2; 'DO' for every pre-existing row. */
  country: string;
  /** ADR-P048 amendment 3 (migration 012): daily water goal in ml; null = suggested. */
  water_goal_ml: number | null;
  /** ADR-P048 amendment 3 (migration 012): the unit water is read and typed in. */
  water_unit: WaterUnit;
}

export interface GoalRow extends SyncedRow {
  goal_type: GoalType;
  target_weight_kg: number | null;
  target_date: string | null;
  is_active: SqlBool;
  started_at: string;
  ended_at: string | null;
}

// ─── Medical ─────────────────────────────────────────────────────────────────

export interface MedicalEvaluationRow extends SyncedRow {
  evaluation_date: string;
  weight_kg: number | null;
  body_fat_pct: number | null;
  muscle_mass_kg: number | null;
  blood_pressure_systolic: number | null;
  blood_pressure_diastolic: number | null;
  resting_heart_rate: number | null;
  sleep_quality: number | null;
  stress_level: number | null;
  activity_level: ActivityLevel | null;
  doctor_notes_enc: Uint8Array | null;
  medical_conditions_enc: Uint8Array | null;
  medications_enc: Uint8Array | null;
  enc_key_id: string | null;
}

export interface MedicalRestrictionRow extends SyncedRow {
  type: RestrictionType;
  body_area: string | null;
  severity: RestrictionSeverity | null;
  notes_enc: Uint8Array | null;
  enc_key_id: string | null;
  is_active: SqlBool;
  effective_from: string | null;
  effective_until: string | null;
}

/**
 * ADR-P014 / FEATURE-006 Slice 1 — dietary preference/exclusion (nutrition
 * domain). One row per exclusion: either an `avoid_tag` or an explicit
 * `catalog_key` (exactly one, matching `exclusion_type`), classified by
 * `kind`. Optional encrypted free-text note (ADR-P006). Schema-only in this
 * slice — no repository/store/sync wiring yet.
 */
export interface DietaryPreferenceRow extends SyncedRow {
  exclusion_type: DietaryExclusionType;
  avoid_tag: string | null;
  catalog_key: string | null;
  kind: DietaryPreferenceKind;
  note_enc: Uint8Array | null;
  enc_key_id: string | null;
}

export interface HealthLogRow extends SyncedRow {
  date: string;
  sleep_hours: number | null;
  sleep_quality: number | null;
  energy_level: number | null;
  stress_level: number | null;
  resting_heart_rate: number | null;
  mood: number | null;
  readiness_score: number | null;
  notes: string | null;
}

// ─── Workout ─────────────────────────────────────────────────────────────────

export interface ExerciseRow extends CatalogRow {
  name: string;
  muscle_group: string;
  category: ExerciseCategory;
  instructions: string | null;
  created_by: string | null;
}

export interface RoutineRow extends SyncedRow {
  name: string;
  description: string | null;
}

export interface RoutineExerciseRow extends SyncedRow {
  routine_id: string;
  exercise_id: string;
  order_index: number;
  target_sets: number | null;
  target_reps: number | null;
  target_weight_kg: number | null;
}

export interface WorkoutLogRow extends SyncedRow {
  routine_id: string | null;
  name: string;
  notes: string | null;
  started_at: string;
  finished_at: string | null;
  /** ADR-P042 D5: the planned session this workout fulfils (nullable). */
  weekly_plan_id: string | null;
  plan_session_key: string | null;
  plan_date: string | null;
}

export interface WorkoutSetRow extends SyncedRow {
  workout_log_id: string;
  exercise_id: string;
  set_number: number;
  reps: number | null;
  weight_kg: number | null;
  rpe: number | null;
  completed: SqlBool;
  notes: string | null;
}

// ─── Nutrition ───────────────────────────────────────────────────────────────

export interface FoodRow extends CatalogRow {
  // ADR-P012 Slice 4A: catalog identity + normalized serving + per-serving
  // macros. `catalog_key`/`catalog_version` are null for future custom foods.
  catalog_key: string | null;
  food_revision: number;
  catalog_version: string | null;
  name: string;
  brand: string | null;
  serving_amount: number;
  serving_unit: string;
  grams_per_serving: number | null;
  calories_per_serving: number;
  protein_per_serving: number;
  carbs_per_serving: number;
  fat_per_serving: number;
  fiber_per_serving: number | null;
  created_by: string | null;
  is_verified: SqlBool;
}

export interface NutritionLogRow extends SyncedRow {
  date: string;
  notes: string | null;
}

export interface MealRow extends SyncedRow {
  nutrition_log_id: string;
  type: MealTypeName;
  order_index: number;
}

export interface MealItemRow extends SyncedRow {
  meal_id: string;
  food_id: string;
  // ADR-P012 Slice 4A: serving_count + immutable per-serving snapshot
  // (server-derived at log time; only serving_count is mutable).
  serving_count: number;
  food_name_snapshot: string;
  catalog_key_snapshot: string | null;
  food_revision_snapshot: number | null;
  catalog_version_snapshot: string | null;
  serving_amount_snapshot: number;
  serving_unit_snapshot: string;
  grams_per_serving_snapshot: number | null;
  calories_per_serving_snapshot: number;
  protein_per_serving_snapshot: number;
  carbs_per_serving_snapshot: number;
  fat_per_serving_snapshot: number;
  fiber_per_serving_snapshot: number | null;
  /** ADR-P042 D6: the planned slot a "Lo comí" item fulfils (nullable). */
  plan_id: string | null;
  plan_date: string | null;
  plan_slot: MealTypeName | null;
}

/** ADR-P042 — one saved weekly plan revision; JSON columns are TEXT. */
export interface WeeklyPlanRow extends SyncedRow {
  week_start: string;
  revision: number;
  effective_from: string;
  generation_trigger: 'FIRST_RUN' | 'WEEKLY' | 'CHANGE';
  load_step: number;
  inputs_fingerprint: string;
  rule_versions: string;
  plan: string;
  notes: string;
}

// ─── Water (ADR-P048 amendment 3, migration 012) ────────────────────────────

export interface WaterLogRow extends SyncedRow {
  /** User-local calendar date (YYYY-MM-DD). */
  date: string;
  ml: number;
  source: WaterLogSource;
  /** When the person logged it, ISO 8601. */
  logged_at: string;
}

// ─── Meal day choices (FEATURE-032, migration 013) ──────────────────────────

export interface MealDayChoiceRow extends SyncedRow {
  /** User-local calendar date (YYYY-MM-DD). */
  date: string;
  slot: MealTypeName;
  /** "Omitir": 1 closes the meal today, 0 leaves it open (SQLite boolean). */
  skipped: 0 | 1;
  /** "Cambia este plato": the dish shown instead of the plan's; null = the plan's. */
  swap_dish_id: string | null;
}

// ─── Progress ────────────────────────────────────────────────────────────────

export interface BodyWeightRow extends SyncedRow {
  weight_kg: number;
  date: string;
  notes: string | null;
}

export interface BodyMeasurementRow extends SyncedRow {
  date: string;
  body_fat_pct: number | null;
  muscle_mass_kg: number | null;
  waist_cm: number | null;
  hip_cm: number | null;
  chest_cm: number | null;
  left_arm_cm: number | null;
  right_arm_cm: number | null;
  neck_cm: number | null;
  notes: string | null;
}

export interface ProgressSnapshotRow extends SyncedRow {
  week_start: string;
  avg_weight_kg: number | null;
  total_volume_kg: number | null;
  avg_calories: number | null;
  workout_count: number;
  is_deload_week: SqlBool;
  // Deterministic engine rule version that produced this snapshot (ADR-P016 D2/D6/M2).
  rule_version: string;
}

// ─── Wellness ────────────────────────────────────────────────────────────────

/**
 * Wellness Safety Profile row (ADR-P017 W-1, migration 007).
 *
 * The wellness-owned evaluation flag/date plus self-declared limitations. The
 * domain contract and both closed token vocabularies live in
 * `features/wellness/domain/wellness-safety-profile.ts`; this is only the row
 * shape. No provider, result, clearance, diagnosis, condition, medication,
 * treatment, blood pressure, symptom, severity, dosage, supplement or
 * free-text column exists, and no medical table or column is reused.
 */
export interface WellnessSafetyProfileRow extends SyncedRow {
  /** 0/1 — whether the user reports a completed professional evaluation. */
  evaluation_completed: SqlBool;
  /** Calendar date YYYY-MM-DD, or null when no evaluation is reported. */
  evaluation_date: string | null;
  /**
   * JSON array of `WellnessAffectedArea` tokens; `[]`, never null. Migration
   * 007 validation triggers reject any element outside that vocabulary, so a
   * value here is always a contract token — but ordering and duplicates are
   * whatever the writer stored (normalization is W-2 work).
   */
  affected_areas: string;
  /** JSON array of `WellnessMovementToAvoid` tokens; `[]`, never null. */
  movements_to_avoid: string;
}

// ─── Coach / Engine ──────────────────────────────────────────────────────────

export interface RecommendationRow extends SyncedRow {
  type: string;
  priority: RecommendationPriority;
  title: string;
  body: string;
  rule_version: string;
  inputs: string; // JSON
  action_data: string; // JSON
  scientific_basis: string | null;
  confidence: number | null;
  is_read: SqlBool;
  is_applied: SqlBool;
  valid_until: string | null;
}

export interface CoachInsightRow extends SyncedRow {
  week_start: string;
  summary: string;
  insights: string; // JSON array
  adjustments: string; // JSON
  rule_version: string;
}

export interface NotificationRow extends SyncedRow {
  type: string;
  title: string;
  message: string;
  data: string; // JSON
  is_read: SqlBool;
}

// ─── Gamification ────────────────────────────────────────────────────────────

export interface AchievementRow extends CatalogRow {
  key: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  xp_reward: number;
}

export interface UserAchievementRow extends SyncedRow {
  achievement_id: string;
  unlocked_at: string;
  notified: SqlBool;
}

export interface UserStatsRow extends SyncedRow {
  xp: number;
  level: number;
  total_xp: number;
  current_streak: number;
  longest_streak: number;
  last_activity_date: string | null;
  workouts_logged: number;
  meals_logged: number;
  weights_logged: number;
  prs_set: number;
}

// ─── Sync infrastructure (local-only) ────────────────────────────────────────

export interface SyncQueueRow {
  op_id: string;
  /** Owner. NULL marks a row quarantined by migration 006 (ADR-P030 C-1). */
  user_id: string | null;
  entity_type: string;
  entity_id: string;
  operation: SyncOperationType;
  payload: string; // JSON row snapshot
  base_version: number;
  status: SyncQueueStatus;
  retry_count: number;
  next_retry_at: string | null;
  last_error: string | null;
  created_at: string;
  updated_at: string;
}

export interface SyncStateRow {
  /** Cursors are per user; never quarantined, so never NULL (migration 006). */
  user_id: string;
  entity_type: string;
  last_pulled_seq: number;
  last_pulled_at: string | null;
}

export interface SyncConflictRow {
  id: string;
  /** Owner. NULL marks a row quarantined by migration 006 (ADR-P030 C-1). */
  user_id: string | null;
  entity_type: string;
  entity_id: string;
  local_payload: string; // JSON
  server_payload: string; // JSON
  base_version: number;
  server_version: number;
  status: ConflictResolutionStatus;
  created_at: string;
  resolved_at: string | null;

  // ── Resolution outbox (ADR-P030 Decision 6) ────────────────────────────────
  // Pre-provisioned by migration 006 because a shipped migration is immutable.
  // DORMANT: slice C-4 owns every transition (T1 / T3 / T1'), the retry policy
  // and `listUnsettledConflicts`. No code in C-1 reads or writes these.

  /** The user's decision, recorded the instant it is made (T1). NULL until then. */
  chosen_resolution: OfferedResolution | null;
  /** When that decision was made (ISO-8601 UTC). */
  chosen_at: string | null;
  /** Outbox lifecycle. NULL before a choice exists; `status` stays authoritative. */
  settlement_status: SettlementStatus | null;
  /** Retry count for the settlement round trip; mirrors `sync_queue.retry_count`. */
  settlement_attempts: number;
  /** Backoff instant for the next settlement attempt (ISO-8601 UTC). */
  next_attempt_at: string | null;
  /** Last transport/server error text for the settlement attempt. */
  last_error: string | null;
  /** Last stable outcome code that blocked settlement (e.g. RESTORE_UNSUPPORTED). */
  last_failure_code: string | null;
  /** A choice the server refused, so the surface stops offering it (T1'). */
  blocked_resolution: OfferedResolution | null;
}

export interface AppMetadataRow {
  key: string;
  value: string;
}

export interface MigrationRow {
  version: number;
  name: string;
  applied_at: string;
}
