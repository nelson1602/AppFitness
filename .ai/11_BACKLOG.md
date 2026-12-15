# AppFitness Backlog Management

Version: 1.1
Status: Active
Last Updated: 2026-07-07

---

# Purpose

This document is the official backlog management system for AppFitness.

It is used to track:

* Features
* Bugs
* Technical debt
* Refactors
* Security tasks
* Performance improvements
* Documentation tasks
* Testing tasks
* Research items
* Future ideas

This file must remain organized, prioritized, and updated as the project evolves.

---

# Backlog Philosophy

The backlog exists to keep work visible, intentional, and prioritized.

No task should be implemented only because it seems interesting.

Every task must support:

* Product value
* User safety
* Data integrity
* Security
* Maintainability
* Performance
* Scalability
* Developer productivity

---

# Priority Levels

## P0 — Critical

Must be addressed immediately.

Examples:

* Data loss
* Security vulnerability
* Authentication failure
* Broken synchronization
* App crash on startup
* Production outage
* Health data corruption

---

## P1 — High

Important and should be addressed soon.

Examples:

* Core feature broken
* Offline mode unreliable
* iCoach calculation issue
* Major performance problem
* Important UX blocker
* Missing validation

---

## P2 — Medium

Important but not urgent.

Examples:

* UX improvements
* Refactoring
* Non-critical bugs
* Test coverage improvements
* Documentation improvements
* Performance tuning

---

## P3 — Low

Nice-to-have.

Examples:

* Visual polish
* Minor usability improvements
* Future enhancements
* Optional automation
* Internal tooling

---

# Task Status

Use the following statuses:

## Proposed

Idea or task not yet approved.

## Approved

Task accepted and ready for planning.

## In Progress

Currently being worked on.

## Blocked

Cannot proceed due to dependency or missing information.

## Review

Implementation completed and awaiting review.

## Done

Completed, tested, and documented.

## Rejected

Reviewed and intentionally not pursued.

---

# Task Template

Use this template for every backlog item.

```md
## [ID] Task Title

Status: Proposed  
Priority: P2  
Type: Feature | Bug | Refactor | Security | Performance | Testing | Documentation | Research  
Owner: Unassigned  
Created: YYYY-MM-DD  
Updated: YYYY-MM-DD  

### Description

Clear explanation of the task.

### Problem

What problem does this solve?

### Expected Outcome

What should be true when this task is complete?

### Scope

Included:

- Item 1
- Item 2

Excluded:

- Item 1
- Item 2

### Acceptance Criteria

- [ ] Criterion 1
- [ ] Criterion 2
- [ ] Criterion 3

### Technical Notes

Relevant technical information.

### Risks

- Risk 1
- Risk 2

### Dependencies

- Dependency 1
- Dependency 2

### Related Documents

- .ai/00_PROJECT.md
- .ai/01_ARCHITECTURE.md
```

---

# Migration Backlog

## [MIGRATION-001] Web MVP to Mobile Offline-First Migration

Status: Approved
Priority: P0
Type: Feature
Owner: Unassigned
Created: 2026-07-03
Updated: 2026-07-03

### Description

Migrate AppFitness from the current Vite + React + Express + SQLite web
MVP to the target React Native + Expo + NestJS + PostgreSQL offline-first
mobile architecture defined across `.ai/*`, per ADR-0013.

### Problem

The current MVP diverges from the documented target architecture across
platform, backend framework, database strategy, offline-first
synchronization, and the deterministic iCoach engine. This item tracks
the overarching migration initiative.

### Expected Outcome

The mobile app and NestJS/PostgreSQL backend reach functional parity
with the current MVP and satisfy ADR-0013's acceptance criteria, executed
incrementally without disrupting the existing MVP.

### Scope

Included:

- All 12 migration phases defined in `.ai/13_MIGRATION_ROADMAP.md`

Excluded:

- Detailed phase-level task tracking (tracked in the roadmap document,
  not duplicated here)
- Decommissioning of the existing MVP (requires separate explicit
  approval per ADR-0013)

### Acceptance Criteria

- [ ] All phases in `.ai/13_MIGRATION_ROADMAP.md` meet their exit criteria
- [ ] ADR-0013 acceptance criteria satisfied
- [ ] Existing MVP (`client/`, `server/`) remains untouched and
      operational throughout the migration

### Technical Notes

See `.ai/13_MIGRATION_ROADMAP.md` for phase-by-phase objectives,
dependencies, risks, validation commands, and exit criteria. Update
phase status in the roadmap document itself — do not duplicate phase
detail here.

### Risks

- Dual maintenance of the MVP and the new stack during the transition
- Sensitive medical data handling (Phase 8) requires ADR-P001 resolution
  first
- Password hashing migration (bcrypt to Argon2) requires a
  rehash-on-login strategy

### Dependencies

- ADR-0013 (Accepted)
- ADR-P001 (SQLite Encryption Strategy) — must resolve before Phase 4/8

### Related Documents

- .ai/12_DECISIONS.md (ADR-0013)
- .ai/13_MIGRATION_ROADMAP.md

---

# Feature Backlog

## [FEATURE-001] Mobile Architecture Foundation

Status: Proposed
Priority: P1
Type: Feature
Owner: Unassigned
Created: 2026-07-03
Updated: 2026-07-03

### Description

Define and implement the initial React Native + Expo architecture for AppFitness.

### Problem

The project needs a scalable mobile foundation before implementing advanced features.

### Expected Outcome

A production-ready mobile structure aligned with Clean Architecture, DDD, Feature-First organization, and offline-first principles.

### Acceptance Criteria

* [ ] Expo project structure validated
* [ ] Feature-first folder organization created
* [ ] TypeScript strict mode enabled
* [ ] Navigation strategy defined
* [ ] State management strategy confirmed
* [ ] SQLite access layer planned
* [ ] No business logic placed inside UI components

### Related Documents

* .ai/01_ARCHITECTURE.md
* .ai/06_MOBILE.md

---

## [FEATURE-002] Medical Evaluation Module

Status: Proposed
Priority: P1
Type: Feature
Owner: Unassigned
Created: 2026-07-03
Updated: 2026-07-03

### Description

Create the module where users enter doctor-provided physical and medical evaluation data.

### Expected Outcome

Users can safely store medical and physical metrics locally and prepare them for synchronization.

### Acceptance Criteria

* [ ] User can enter height, weight, body fat, muscle mass, blood pressure, injuries, restrictions, and doctor notes
* [ ] Sensitive data is stored securely
* [ ] Data is saved locally first
* [ ] Historical records are preserved
* [ ] Validation rules are enforced
* [ ] iCoach can consume evaluation data

### Related Documents

* .ai/04_DATABASE.md
* .ai/05_SECURITY.md
* .ai/07_ICOACH.md

---

## [FEATURE-003] Deterministic iCoach Engine

Status: Proposed
Priority: P1
Type: Feature
Owner: Unassigned
Created: 2026-07-03
Updated: 2026-07-03

### Description

Implement the deterministic local iCoach Engine.

### Expected Outcome

The app generates explainable recommendations based on deterministic TypeScript rules.

### Acceptance Criteria

* [ ] Engine runs offline
* [ ] Outputs are deterministic
* [ ] Recommendations are explainable
* [ ] Rules are versioned
* [ ] Historical recommendations are preserved
* [ ] Medical restrictions override performance goals
* [ ] Unit tests cover core rules

### Related Documents

* .ai/07_ICOACH.md
* .ai/09_TESTING.md

---

## [FEATURE-004] Offline Sync Queue

Status: Proposed
Priority: P1
Type: Feature
Owner: Unassigned
Created: 2026-07-03
Updated: 2026-07-03

### Description

Create the synchronization queue that stores local changes and sends them to the backend when connectivity is available.

### Expected Outcome

The app remains usable offline for up to 48 hours and synchronizes safely when online.

### Acceptance Criteria

* [ ] Local changes generate sync queue items
* [ ] Queue supports retries
* [ ] Queue is idempotent
* [ ] Failed sync attempts are tracked
* [ ] Conflicts are detected
* [ ] Critical health data is not overwritten automatically

### Related Documents

* .ai/04_DATABASE.md
* .ai/06_MOBILE.md

---

## [FEATURE-005] Product-Completion Continuation (Phases 13–20)

Status: Approved (planning)
Priority: P1
Type: Feature
Owner: Unassigned
Created: 2026-07-09
Updated: 2026-08-05

> **Phase 20 (Store-Submission Re-Gate) STARTED 2026-08-05.** Phases 13–17 are
> complete and E2E-verified (Progress Monitoring / ADR-P016 done, `mobile-e2e`
> run 31008855392 green on `d5fa45c`). **Slice 1 (docs-only re-gate audit)**
> refreshed `docs/RELEASE_READINESS.md`: in-repo engineering = COMPLETE; open
> gates are all owner/external (Sentry, legal sign-off, Play listing/Data
> Safety/privacy URL, Production env, rollback dry-run, production smoke, mobile
> production validation, submission approval). Phases 18/19 remain post-v1. See
> ADR-P016 and `13_MIGRATION_ROADMAP.md` "Phase 20".

### Description

Tracks the post-migration product-completion work identified by the
2026-07-09 re-audit: closing the gap between the Phase 0–12 foundation and
the full `00_PROJECT.md` §Product Scope. Phase-level detail lives in
`.ai/13_MIGRATION_ROADMAP.md` (Phases 13–20) and is not duplicated here.

### Problem

Profile/goal/medical layers are foundation-only (no entry UI) and
nutrition/workout/progress/habit/notification capabilities are unbuilt, so
the app is not yet meaningfully testable by real users (see
`docs/RELEASE_READINESS.md` verdict 2/4).

### Scope

Included (roadmap Phases 13–20): profile/goal entry UI (13), evaluation
entry UI (14), nutrition (15), workout (16), progress (17), habits (18),
notifications (19), store-submission re-gate (20). Boundaries:
internal-test = 13–14; commercial v1 = 13–17; post-v1 = 18–19.

### Relationship to existing items (no duplication)

- **FEATURE-002** (Medical Evaluation Module) — its UI delivery is roadmap
  Phase 14; the module foundation shipped in migration Phase 8.
- **FEATURE-003/004** (iCoach engine / sync queue) — complete; consumed by
  these phases, not re-done.
- **TEST-004** — the deferred E2E flows (login, evaluation-entry,
  offline-entry, plan-generation) are closed by Phases 13–14/15–16.
- **RELEASE-001** — store readiness; its external gates + Phase 20 re-gate
  remain the submission path.

### Acceptance Criteria

- [ ] Each of roadmap Phases 13–20 meets its own Exit Criteria.
- [ ] `docs/RELEASE_READINESS.md` product-completeness verdict reaches the
      v1 boundary (Phases 13–17) before store submission.

### Related Documents

- .ai/00_PROJECT.md (§Product Scope)
- .ai/13_MIGRATION_ROADMAP.md (Phases 13–20)
- docs/RELEASE_READINESS.md

---

## [FEATURE-006] Dietary Preferences, Allergies, and Food Exclusions

Status: **Approved — ADR-P014 Accepted (Option A, 2026-07-16 by project
owner); implementation AUTHORIZED but NOT STARTED.** Each slice below still
needs its own scoped owner authorization to land.
Priority: P2
Type: Feature

### Problem

Users need to indicate foods / food categories they cannot or will not eat.
The catalog already carries `avoidFor` tags and the meal generator already
excludes via `excludeAvoidTags`, but there is no user-facing model, UI,
persistence, or sync for dietary preferences or allergies, and clinical
medical restrictions do not map to nutrition avoid tags
(`restriction-map.ts` returns `[]` today). This is the "separate future
slice" deliberately carved out of the 2026-07-16 nutrition data-gap UX
correction.

### Decision gate — ACCEPTED

**ADR-P014 was Accepted (Option A) on 2026-07-16 by the project owner.** The
accepted design: a nutrition-domain `DietaryPreference` entity (avoid tags +
explicit catalogKey exclusions + per-item allergy vs preference `kind`),
synced offline-first, with allergies treated as health-sensitive (ADR-0011)
and preferences as wellness; meal plans stay deterministic and reflect
exclusions via `avoidFor` / `excludeAvoidTags` + a new catalogKey exclusion;
logging an excluded food warns but never hard-blocks. See ADR-P014 for the
full decision + acceptance resolution. **Implementation authorized, not
started.**

### Implementation slices (authorized; each needs its own scoped go-ahead)

- **Slice 1 — Schema + contract foundation — IMPLEMENTED 2026-07-16 (not yet
  committed at time of writing):** additive forward-only SQLite migration
  `003-dietary-preferences` + Postgres migration
  `20260716120000_add_dietary_preferences` creating a nutrition-domain
  `dietary_preferences` table (SYNCED-columns + `exclusion_type`
  avoid_tag/catalog_key, `avoid_tag`, `catalog_key`, `kind`
  allergy/preference, encrypted `note_enc`/`enc_key_id`, CHECK: exactly one
  target matching type); Prisma `DietaryPreference` model + `User` reverse
  relation; mobile `DietaryPreferenceRow` type + nutrition-domain
  `DietaryPreference` contract + pure `rowToDietaryPreference` mapper + test.
  **No behavior change: no repository/store/sync-applier, no backend sync
  handler/mapper/module wiring, no UI, no meal-plan/food-log use.** The
  mobile repository/store + sync-applier registration and the backend
  NestJS sync handler are intentionally deferred to **Slice 2**, where they
  are exercisable and testable end-to-end with a data producer/consumer.
- **Slice 2A — Repository/store + backend sync handler (NO UI) — IMPLEMENTED
  2026-07-16 (not yet committed at time of writing):** mobile
  `dietary-preference.repository` (create / listActive / soft-delete /
  applyServer / markConflict; encrypts the optional note, enqueues sync ops
  in-transaction, marked `sensitive`), `dietary-preference.service`
  (session-scoped) + `dietary-preference.store` (load/add/remove), and
  `dietary_preferences` sync-applier registration; backend
  payload/mapper/repository/`DietaryPreferenceSyncHandler` (ownership-scoped
  CREATE/UPDATE/DELETE, version/conflict via the pipeline, AES-256-GCM note
  encryption + conflict redaction, ADR-P006) registered in the nutrition
  module; plus a forward-only Postgres migration
  `20260716130000_dietary_preferences_sync_seq_trigger` attaching the
  `sync_seq` trigger the Slice 1 table was missing. Focused tests: mobile
  repo (create/list/soft-delete/enqueue + note-encryption safety), store
  orchestration, backend handler (ownership/version/CREATE-validation/
  UPDATE/DELETE/pull/redaction), sync registration via the module.
  **No UI, no meal-plan wiring, no food-log behavior.**
- **Slice 2B — Preference/allergy UI — IMPLEMENTED 2026-07-16 (not yet
  committed at time of writing):** session-guarded `/dietary-preferences`
  route + `DietaryPreferences` management screen binding to the Slice 2A store
  (`load`/`add`/`remove`) — view active exclusions, add an avoid-tag category
  exclusion (closed `AVOID_TAGS` vocabulary) or an explicit catalog-food
  exclusion (search/select over the committed canonical catalog), classify as
  allergy/sensitivity or preference/dislike (`kind`), optional encrypted note,
  and soft-delete/remove; plus a "Dietary preferences" dashboard entry point
  and user copy (personalizes meal planning, not emergency medical advice,
  saved locally first then synced, plan may not change until Slice 3). All
  persistence routes through the store → service → repository; the UI never
  touches SQLite. Focused tests: route guard (unknown/anonymous/authenticated),
  screen loading/empty/list states, add-avoidTag flow, add-explicit-food-
  exclusion flow, remove flow, dashboard navigation entry, and a no-direct-
  SQLite-access guard. **No meal-plan wiring, no food-log behavior.**
- **Slice 3 — Meal-plan integration + deterministic regeneration/explanations
  — IMPLEMENTED 2026-07-16 (not yet committed at time of writing):** the
  meal-plan service now loads the user's active dietary preferences and
  collapses them (via pure `toMealExclusions`) into deterministic, sorted,
  deduped avoid-tag + explicit-catalogKey exclusion sets. `MealPlanInput`
  gained `excludeCatalogKeys`; the pure generator removes any food whose
  catalog id is excluded (alongside the existing avoidFor-tag exclusion) from
  every selection pool, and the `MealPlan` output now carries
  `excludedCatalogKeys` plus a conditional exclusion clause in its rationale.
  `buildMealSeed` folds the sorted exclusion sets into the seed **only when
  present**, so changing exclusions deterministically re-seeds/regenerates the
  plan while a user with no preferences keeps their exact pre-Slice-3
  seed/plan. `NutritionPlanScreen` loads preferences (additive: on
  loading/error it still builds with no exclusions), gates the loading state
  on the preference store, and renders an "applied exclusions" explanation
  card with the non-medical disclaimer intact. Generator stays PURE (no
  Date.now/Math.random/network/storage). Focused tests: generator excludes
  avoidTag foods, generator excludes explicit catalogKey foods, deterministic
  for identical exclusions + changes when exclusions change, service
  `toMealExclusions`/seed/`selectMealPlan` preference application, ready state
  unchanged when no preferences exist, screen loads/applies preferences +
  safe loading/error states. **No schema/backend/sync-protocol changes; no
  food-log warning behavior (Slice 4).**
- **Slice 4 — Food-log warning behavior + E2E validation — IMPLEMENTED
  2026-07-16 (unit/component; E2E PENDING a build — not yet committed at time
  of writing):** a pure `matchFoodExclusion(food, preferences)` domain helper
  answers whether a catalog food touches an active exclusion (its `avoidFor`
  intersects an active avoid-tag, or its catalog key is explicitly excluded)
  and returns a safety-first severity (`allergy` when ANY matching preference
  is an allergy/sensitivity, else `preference`). `FoodLogAddForm` shows a
  **non-blocking** warning banner when the selected food matches — stronger
  allergy/sensitivity wording ("…not emergency medical advice") vs softer
  preference/dislike wording — and the user can STILL log the food (submit
  path unchanged). `FoodLogScreen` loads active preferences (advisory only:
  loading/error → no warning, never blocks the log) and passes them to the
  form. **Persistence is untouched:** no change to the logged meal-item
  snapshot/write, sync payloads, or repository/schema. Focused tests: matcher
  (avoidTag/catalogKey/severity/no-match), form (avoidTag warning, catalogKey
  warning, allergy copy, preference copy, still-loggable, no-warning-without-
  match, unchanged default behavior), screen (loads preferences, surfaces the
  warning). **E2E: VERIFIED GREEN** — the `food-log-exclusion-warning.yml`
  Maestro flow (wired into `mobile-e2e.yml` after `food-log.yml`, same onboard
  session) passed on-device on **2026-07-16** in workflow run
  [29535207942](https://github.com/nelson1602/AppFitness/actions/runs/29535207942)
  (workflow commit `e2646b1`) against EAS `e2e` APK build
  `59c5e892-69ca-4a1b-9c71-4a52ee5ef298` (built from commit `cf035fa`, which
  contains the Slice 4 warning UI). The flow adds a "Nuts" allergy, opens the
  food log, selects a nut food (Almonds), sees the allergy/sensitivity warning
  banner + non-medical disclaimer, and STILL logs the food (non-blocking
  confirmed). **No schema/backend/sync-protocol/catalog-sourcing/ADR-P013
  changes.**

### Acceptance Criteria

- [x] Owner accepts an ADR-P014 option before any implementation begins.
      (Option A accepted 2026-07-16.)
- [x] Allergy vs preference sensitivity split honored per ADR-0011.
      (Slice 2A: `kind` + AES-256-GCM note encryption + conflict redaction.)
- [x] Meal plans remain deterministic when exclusions change.
      (Slice 3: exclusions folded into the seed + pure generator; identical
      exclusions → deep-equal plan, changed exclusions → re-seeded plan.)
- [x] Logging an excluded food warns but never hard-blocks or silently drops.
      (Slice 4: `matchFoodExclusion` + non-blocking `FoodLogAddForm` banner;
      submit/persistence path unchanged. E2E flow pending a new e2e APK build.)
- [ ] Additive migrations only; existing users default to no exclusions.

### Related Documents

- .ai/12_DECISIONS.md — ADR-P014 (this decision gate), ADR-P012, ADR-0011
- mobile/src/features/nutrition/domain/food-catalog.ts / restriction-map.ts / application/meal-generator.ts

---

## [FEATURE-007] Workout Module (Phase 16)

Status: **ADR-P015 ACCEPTED (2026-07-17).** **Slice 1 audit COMPLETE
(2026-07-17, docs-only)** — schema clean, no migration needed; mapping = Option
C (hybrid bundled). **Slice 2 COMPLETE (2026-07-17, foundation only)** —
bundled `exercise-catalog@0.1.0` (built-in exercises + movement-pattern/
equipment/body-area attributes + pure `matchExerciseExclusion` matcher) under
`mobile/src/features/workout/`; no backend/repo/UI. **Slice 3 COMPLETE
(2026-07-17):** backend sync handlers for routines / routine_exercises /
workout_logs / workout_sets (`api/src/modules/workout/`), registered in the
sync pipeline; custom-exercise push deferred to Slice 3B. **Slice 4A COMPLETE
(2026-07-17):** mobile routines + workout_logs repository/service/store
(`mobile/src/features/workout/`), offline-first with sync enqueue + pull
appliers; no UI. **Exercise identity + seed slice COMPLETE (2026-07-17):**
built-in exercises now carry a precomputed stable UUIDv5 id
(`uuidv5(key:EXERCISE_REVISION)` under a shared `WORKOUT_UUID_NAMESPACE`,
ADR-P012-style), and are seeded into `exercises` idempotently on both sides —
mobile `seedBuiltInExercises`/`ensureBuiltInExerciseSeeded` (`INSERT OR IGNORE`,
never overwrites custom) and a backend `prisma/seed/seed-exercise-catalog.ts`
artifact (upsert insert-only) from `prisma/seed/exercise-catalog.json`.
Mobile (pure-JS) and backend (Node-crypto) derive byte-identical ids
(parity-tested). This unblocks the FK. **Slice 4B COMPLETE (2026-07-17):**
mobile routine_exercises + workout_sets repository/service/store
(`mobile/src/features/workout/`), offline-first (local-first writes,
client-UUIDs, soft-delete, version/`sync_status`, sync-queue enqueue for the
Slice 3 handlers, pull appliers), with the built-in exercise seeded in-transaction
before each FK write (`ensureBuiltInExerciseSeeded`) and non-built-in exercises
rejected (custom deferred to Slice 3B). No UI. **Slice 5 COMPLETE (2026-07-17):**
routine builder UI — a session-guarded `/routines` route + dashboard entry point
+ `RoutineBuilder` screen that lists/creates/soft-deletes routines and adds/
removes built-in exercises via the Slice 4A/4B store (UI never touches SQLite),
reading the deterministic iCoach `TrainingPlan` (from the dashboard store, never
recomputed) to surface a blocked/clearance notice and non-blocking
excluded-movement cautions. **Slice 6 COMPLETE (2026-07-17):** workout logging UI
— a session-guarded `/workout-log` route + dashboard entry point +
`WorkoutLogScreen` that starts ad-hoc/from-routine workouts, logs/edits/removes
sets against built-in exercises, and finishes/soft-deletes logs via the Slice
4A/4B store (UI never touches SQLite; local-first with per-row "pending sync"
hints and the same read-only `TrainingPlan` safety surface). **Slice 7 COMPLETE
(2026-07-20):** iCoach `TrainingPlan` integration — a shared, deterministic
read-only `toTrainingGuidance` view model (medical priority
`blocked > clearance > ready`, safe `unknown` fallback), a `useTrainingPlan` hook
over the dashboard store, and shared `TrainingPlanCard` / `ExerciseExclusionNote`
components consumed by both workout screens (guidance + blocked/clearance states +
non-blocking excluded-movement warnings; never recomputed or overridden). **Slice
3B COMPLETE (2026-07-21):** custom user-owned exercise push — Option 1 (owner-scoped
`exercises.name` uniqueness) accepted; one forward-only, data-safe migration
(`20260721120000_workout_custom_exercise_name_scope`: drop global `uq_exercises_name`;
add per-owner `uq_exercises_created_by_name`, partial `uq_exercises_global_name`
where `created_by IS NULL`, and `idx_exercises_created_by_syncseq`). Backend
`ExerciseSyncHandler` (`entityType "exercises"`, owner-scoped by `created_by`,
built-in/cross-user mutation rejected, `instructions` redacted in conflicts);
mobile custom-exercise repository/service/store/applier + enqueue, per-owner
duplicate validation, soft-delete via `deleted_at` only; child `routine_exercises`/
`workout_sets` now accept owned custom ids (built-in seeded or owned custom
verified; unknown id fails safely with `DEPENDENCY_NOT_READY` retry preserved for
not-yet-synced customs). No UI (a custom-exercise builder UI is a separate future
slice); no `deleted_by` added; ADR-P013/nutrition untouched. **E2E remains Slice
8.** **Slice 9 COMPLETE (2026-07-21):** custom-exercise UI — dedicated
session-guarded `/exercises` Exercise library, dashboard entry point, inline
quick-create from routine/workout pickers, grouped Built-in/My exercises lists,
edit/delete of user-owned custom exercises, owner-scoped duplicate-name UX,
pending/conflict hints, non-medical iCoach-neutral caution, and
`"(removed exercise)"` fallback for deleted/missing customs. No schema/backend
sync/dependency/ADR-P013/nutrition change; Maestro/E2E deferred to a future
slice. Each remaining item needs its own explicit authorization.

**Slice 1 findings (2026-07-17).** Read-only audit of the dormant workout
tables on both sides:
- **Postgres:** all five tables (`exercises`/`routines`/`routine_exercises`/
  `workout_logs`/`workout_sets`) are in the init-migration `assign_sync_seq()`
  trigger loop — each already has its `trg_<t>_sync_seq` trigger + version
  CHECK. **No missing trigger; no forward-only migration required.**
- **Mobile SQLite:** all five present in `001-initial.ts` (`exercises` =
  `CATALOG_COLS`; others = `SYNCED_COLS`) with entity + dirty indexes and
  matching row types; `order_index`↔`order` divergence documented.
- **Consistent** with the nutrition/medical/profile pattern (mobile
  `sync_status` ↔ Postgres `sync_seq` trigger). **D1 resolved: dormant tables
  sufficient as-is.**
- **Movement-pattern mapping = Option C (hybrid):** built-in exercises carry a
  versioned in-repo bundled mapping (attributes + contraindication →
  `excludedMovements`); custom exercises neutral/unmapped (no medical
  authority). **No `exercises` columns added; Option A deferred as a future
  additive-only fallback.** No Slice 1B needed.
See ADR-P015 "Slice 1 Audit Resolution (2026-07-17)" in `.ai/12_DECISIONS.md`.

### Summary
Exercise catalog + user routines + workout logging, offline-first, consuming
the deterministic iCoach `TrainingPlan` (no recompute, no medical override).
See **ADR-P015 — Workout Module (Phase 16)** in `.ai/12_DECISIONS.md` for the
full gate (audit findings, decisions D1–D5, slice plan, acceptance criteria).

### Audit findings (planning gate)
- **Dormant tables already exist and are sync-shaped:** `exercises` (global +
  custom), `routines`, `routine_exercises`, `workout_logs`, `workout_sets` —
  all with client-UUIDs, denormalized `userId`, `version`/`deletedAt`/
  `syncSeq`, `[userId, syncSeq]` indexes (nutrition sync pattern).
- **iCoach `TrainingPlan`** already emits `{ blocked, requiresMedicalClearance,
  intensity, rpeCap, daysPerWeek, excludedMovements[] }` deterministically, with
  absolute medical priority — the module consumes it, never recomputes it.
- **Gap:** `exercises` has only `muscleGroup` + `category`; no
  `movementPattern`/`equipment`/`bodyArea`/contraindication field to map onto
  `excludedMovements`. Resolve in Slice 1 (schema columns vs bundled mapping).
- **Sync-seq triggers** on the 5 workout tables must be audited (a dormant
  table was found without its trigger during nutrition Slice 2A).

### Slice plan (each its own authorization)
1. Schema audit + ADR (triggers + movement-pattern mapping decision) — **DONE 2026-07-17** (docs-only; no migration; Option C).
2. Exercise catalog strategy + built-in catalog (+ custom exercises) — **DONE
   2026-07-17 (foundation; no backend/repo/UI)**: bundled `exercise-catalog@0.1.0`
   (`mobile/src/features/workout/`) — 17 authored built-in exercises with
   movement patterns / equipment / body areas, a pure `matchExerciseExclusion`
   matcher (built-in → excluded/allowed by `TrainingPlan.excludedMovements`;
   custom/unmapped → neutral, never auto-excluded), and an integrity test
   cross-checking every movement pattern against the iCoach engine vocabulary.
   No schema/migration/sync/UI change.
3. Backend sync handlers (routines / routine_exercises / workout_logs /
   workout_sets) — **DONE 2026-07-17**: `api/src/modules/workout/` with four
   `EntitySyncHandler`s (ownership-scoped, client-UUID, soft-delete,
   pipeline-enforced version/conflict, FK-ordered `DEPENDENCY_NOT_READY` for
   missing routine/workout_log/exercise parents), one `WorkoutRepositoryPort`
   (Prisma impl), payload validators, mappers (wellness `notes` redacted from
   conflict snapshots), and module registration in `app.module`. Global/
   built-in exercises are reference data (device-read, not user-write synced).
   **Custom user-owned exercise push is deferred to Slice 3B** (schema supports
   `createdBy`, but the global-vs-custom write boundary + `name` uniqueness +
   built-in seed warrant their own slice); routine_exercises/workout_sets treat
   the exercise reference as pre-existing (missing → retryable). No schema/
   migration/UI change.
4. Mobile repository/store foundation (no UI). **Slice 4A DONE 2026-07-17**:
   routines + workout_logs mobile repository/service/store
   (`mobile/src/features/workout/`) — local-first writes, client-UUIDs,
   soft-delete, version/`sync_status`, sync-queue enqueue for the Slice 3
   handlers, pull appliers (`routines`/`workout_logs`), and workout_logs'
   optional `routine_id` validated against a locally-present routine. No UI.
   **routine_exercises + workout_sets deferred** — blocked by the
   `exercise_id → exercises(id)` FK: the Slice 2 built-in catalog is code-only
   with no seeded stable exercise ids. Resolved by the exercise identity + seed
   slice below.
4b. **Built-in-exercise identity + seed — DONE 2026-07-17.** Precomputed stable
   UUIDv5 id per built-in (`uuidv5(key:1)` under a shared
   `WORKOUT_UUID_NAMESPACE`, ADR-P012-style; no runtime derivation), seeded into
   `exercises` on mobile (`seedBuiltInExercises`/`ensureBuiltInExerciseSeeded`,
   `INSERT OR IGNORE`) and backend (`seed-exercise-catalog.ts` upsert insert-only
   from `exercise-catalog.json`). Idempotent, never overwrites custom
   exercises; mobile/backend id parity is test-verified. No schema/migration
   change. Unblocks routine_exercises/workout_sets.
4c. Mobile routine_exercises + workout_sets repository/store foundation (no UI).
   **Slice 4B DONE 2026-07-17**: `workout-exercises.repository.ts` (list/add/
   update/soft-delete for both entities + pull appliers), service use cases, and
   `useWorkoutStore` orchestration (`mobile/src/features/workout/`) — local-first
   writes, client-UUIDs, soft-delete, version/`sync_status`, enqueue in the same
   transaction for the Slice 3 `routine_exercises`/`workout_sets` handlers, and
   parent-dependency validation (routine / workout_log must be locally present →
   otherwise error). The `exercise_id → exercises(id)` FK is honored by seeding
   the built-in exercise in-transaction before the child insert
   (`ensureBuiltInExerciseSeeded`, `INSERT OR IGNORE`); non-built-in exercise ids
   are rejected (custom-exercise support deferred to Slice 3B). No schema/
   migration/UI change.
5. Routine builder UI. **DONE 2026-07-17**: session-guarded `/routines` route
   (`src/app/routines.tsx`) + a dashboard "Workout routines" entry point +
   `RoutineBuilder` screen (`mobile/src/features/workout/presentation/`) that
   lists / creates / soft-deletes routines, views a routine's exercises, and
   adds/removes built-in exercises — all via the Slice 4A/4B store (UI never
   touches SQLite). Exercise selection uses the Slice 2 built-in catalog; the
   deterministic iCoach `TrainingPlan` is READ from the dashboard store (never
   recomputed) to show a blocked/clearance notice and a non-blocking
   excluded-movement caution via `matchExerciseExclusion`. Reorder/edit-name and
   custom exercises are not exposed (deferred). No backend/schema/migration/sync
   change. **Workout logging UI stays Slice 6.**
6. Workout logging UI. **DONE 2026-07-17**: session-guarded `/workout-log` route
   (`src/app/workout-log.tsx`) + a dashboard "Log a workout" entry point +
   `WorkoutLogScreen` (`mobile/src/features/workout/presentation/`) that starts an
   ad-hoc workout (or from an existing routine), views open/recent logs, and
   adds/edits (reps + completion)/removes sets against built-in exercises, and
   finishes/soft-deletes logs — all via the Slice 4A/4B store (UI never touches
   SQLite; rows show a local `syncStatus` "pending sync" hint). Exercise
   selection uses the Slice 2 built-in catalog (unchanged); the deterministic
   iCoach `TrainingPlan` is READ from the dashboard store (never recomputed) to
   show a blocked/clearance notice and non-blocking excluded-movement cautions.
   Custom exercises stay deferred (Slice 3B). No backend/schema/migration/sync/
   dependency/catalog change. **E2E + TrainingPlan polish stay Slices 7–8.**
7. iCoach `TrainingPlan` integration (guidance + blocked/clearance states).
   **DONE 2026-07-20**: shared, read-only consumption of the deterministic
   `TrainingPlan` across the workout UI. New `domain/training-guidance.ts`
   (`toTrainingGuidance` — pure, deterministic view model encoding medical
   priority `blocked > clearance > ready`, with a safe `unknown` fallback when no
   plan is loaded), `application/use-training-plan.ts` (reads the plan the
   dashboard store already assembled; never recomputes), and presentation
   `TrainingPlanCard` (blocked/clearance banners + non-blocking intensity /
   RPE-cap / days-per-week / movements-to-avoid guidance) + `ExerciseExclusionNote`
   (Slice 2 `matchExerciseExclusion` → non-blocking per-exercise caution). The
   Slice 5/6 screens now consume these shared pieces (behavior preserved).
   Medical restrictions are never overridden or reinterpreted; offline-first is
   unchanged. No backend/schema/sync/dependency/catalog change.
8. E2E validation (Maestro, wired into `mobile-e2e.yml`). **AUTHORED 2026-07-20
   (awaiting a fresh e2e APK before it can run):** `mobile/.maestro/
   workout-training-plan.yml` — reuses the persisted `onboard` session and, on
   device, adds a knee restriction (deterministic `BODY_AREA_EXCLUSIONS.knee`),
   opens the routine builder, asserts the read-only `TrainingPlan` guidance card
   + the non-blocking excluded-movement caution on "Back squat" (`deep_squat`),
   builds a routine from the built-in catalog, then starts a workout, logs a set,
   confirms it is saved + pending, and finishes it. Wired into `mobile-e2e.yml`
   after `medical-management.yml`. **Requires a fresh EAS `e2e` APK built from
   the Slice 5–7 workout-UI commits** — the current published e2e APK predates
   the workout module (no `/routines` or `/workout-log`) and would fail; the APK
   build + e2e dispatch are NOT triggered pending explicit authorization. No
   app source / schema / backend / dependency / catalog change (flow YAML +
   workflow wiring only).
9. Custom-exercise UI. **DONE 2026-07-21:** expose Slice 3B's
   user-owned custom exercise sync through a dedicated `/exercises` library and
   inline quick-create from workout pickers. Keep custom exercises neutral for
   iCoach restrictions, preserve local-first writes/pending sync, and defer E2E
   to a separate slice.
10. Custom-exercise E2E validation (Maestro). **CLOUD-VERIFIED GREEN 2026-08-03:**
    `mobile/.maestro/workout-custom-exercise.yml` runs after
    `workout-training-plan.yml` on the persisted onboard session. It exercises
    Dashboard → Exercise library, create/edit of a user-owned custom exercise,
    use from both routine-builder and workout-log pickers, non-medical
    iCoach-neutral copy, soft-delete with active-routine warning, and the
    accepted `"(removed exercise)"` fallback. Wired into `mobile-e2e.yml`. The PR
    also carries two E2E-surfaced product fixes — `AppButton` 44×44 minimum touch
    target and `FormField` opt-in `selectTextOnFocus` (used by
    `CustomExerciseForm`) — plus an SDK 57 package alignment
    (`package.json`/lock) that restored the Expo doctor + bundle-export CI gate.
    No schema / backend / nutrition / catalog / ADR-P013 change.
    **CLOUD verification GREEN (2026-08-03):** GitHub `mobile-e2e` run
    `30821179350` (PR head `52fdaf1`) passed the full chain
    `registration → onboarding-loop → medical-management → workout-training-plan
    → workout-custom-exercise`. It downloaded the latest finished EAS `e2e` APK
    — build `b31e7c6d-1e26-4d82-8253-15f828ed4883`, built from commit `52fdaf1`
    (== PR head) — and ran it on the CI Android emulator against a disposable
    Postgres + live NestJS API. The `workout-custom-exercise.yml` flow completed
    all six sections (library create/edit, routine + workout-log picker use,
    active-routine delete warning `.*Used in 1 routine.*`, and the
    `"(removed exercise)"` fallback), with zero FAILED steps across the suite.
    This supersedes the earlier LOCAL-only run (2026-07-22). **PR #8 remains
    unmerged** pending owner review/merge.

### Privacy stance
Workout data = **wellness** (synced, not encrypted). Injury/restriction/medical
data stays owned by the medical domain (ADR-0011); the module consumes only the
derived, redaction-safe `TrainingPlan`.

### Acceptance criteria
- [x] Owner accepts ADR-P015 (slice plan + D1–D5) before any implementation.
      (Accepted 2026-07-17; implementation authorized but not started — Slice 1 next.)
- [x] Slice 1 audit resolves schema sufficiency (dormant-as-is vs additive migration).
      (2026-07-17: dormant-as-is — both sides clean, Postgres triggers present,
      no migration; movement-pattern mapping = Option C hybrid bundled.)
- [ ] Workout entities sync offline-first; medical restrictions never overridden.
- [x] Deterministic `TrainingPlan` reflected (never recomputed) in the workout UI.
      (Slice 7, 2026-07-20: read-only `toTrainingGuidance` + `useTrainingPlan` +
      `TrainingPlanCard`/`ExerciseExclusionNote` across both workout screens.)

### Related Documents
- .ai/12_DECISIONS.md — ADR-P015 (this gate), iCoach training engine, ADR-0006/0011
- .ai/13_MIGRATION_ROADMAP.md — Phase 16 — Workout Module
- api/prisma/schema.prisma — dormant `exercises`/`routines`/`routine_exercises`/`workout_logs`/`workout_sets`
- mobile/src/features/icoach/domain/training.ts — `planTraining` / `TrainingPlan`

---

## [FEATURE-008] Progress Monitoring (Phase 17)

**Status:** ADR-P016 **ACCEPTED** (2026-08-03, as drafted with D1–D6 = Option A).
Implementation authorized but not started; **next authorized step is Slice 1
(audit) only** — every later slice needs its own scoped authorization. No
code/schema/package change has landed.
**Priority:** commercial v1 (follows Phase 16).

### Description
Body metrics over time, weekly progress snapshots, and trend/dashboard views —
offline-first and deterministic. Reuses the dormant, already-provisioned
`body_weights`/`body_measurements`/`progress_snapshots` tables (both stores,
`SYNCED_COLS`) and mirrors the Phase 16 feature/sync architecture. See ADR-P016
for full context, decisions D1–D6, and architecture references.

### Proposed slices (each separately authorized)
1. Schema/sync audit + resolve D1–D6 (no code). **DONE 2026-08-03 (read-only
   audit):** tables + sync envelope present both stores; backend triggers/indexes
   cover all three. Gaps found: **M1** — mobile `progress_snapshots` lacks a
   `sync_status` dirty index (needed for D2 push); **M2** — `progress_snapshots`
   has no `rule_version` column (D2/D6). `period_type` not needed for weekly v1.
   Local-date columns sufficient but the deterministic derivation rule is pending
   (before Slice 4). D4 workout/nutrition sources are deterministic for v1. No
   code changed. See ADR-P016 "Slice 1 audit resolution" + "M2 micro-decision
   gate" (**M2 ACCEPTED 2026-08-03 = Option A: additive `rule_version`, v1
   uniqueness `user + week_start + rule_version`, `period_type` deferred**).

   **Schema activation (M1 + M2, additive) — IMPLEMENTED 2026-08-04 (schema
   foundation only; pending validation/commit).** Precedes the sync-handler work
   in item 2 below. Backend Prisma migration adds `progress_snapshots.rule_version`
   (NOT NULL) + replaces the unique with `uq_progress_snapshots_user_week_rule
   (user_id, week_start, rule_version)`; mobile forward-only migration
   `004-progress-schema-activation` adds `idx_progress_snapshots_dirty` (M1) and
   rebuilds `progress_snapshots` for `rule_version` + the 3-column unique (M2),
   guarded by a non-empty preflight; `ProgressSnapshotRow` updated; deterministic
   local-date rule documented (device-local date; `week_start` = ISO-Monday in
   user-local tz). No repository/store/handler/UI/engine/E2E; no `period_type`.
   See ADR-P016 "Slice 2 — additive schema activation".
2. Backend sync handlers (`BodyWeight`, `BodyMeasurement`; `ProgressSnapshot` per D2) + `ProgressModule`. **Slice 3a DONE 2026-08-04 (backend only; pending validation/commit): `body_weights` + `body_measurements` handlers + `ProgressModule` + `app.module` wiring; owner-scoped, wellness (no encryption/audit), notes redacted, duplicate-date CREATE → apply failure; no schema/migration change. `ProgressSnapshot` deferred to Slice 4. Mobile = Slice 3b (separate).** See ADR-P016 "Slice 3a".
3. Mobile `progress` feature — repositories, store, pull/push appliers (local-first + pending sync). **Slice 3b DONE 2026-08-04 (mobile only; pending validation/commit): `mobile/src/features/progress/` (domain/repository/store/sync-appliers/index) for `body_weights` + `body_measurements`, wired at `app/_layout.tsx`; local-first write+enqueue in one transaction, payloads match Slice 3a, pull appliers + conflict marking, same-date check-then-edit helpers. No UI/charts/iCoach/E2E; no `progress_snapshots`; no backend/schema/package change (coverage config unchanged per workout precedent).** See ADR-P016 "Slice 3b".
4. Deterministic weekly-rollup engine (iCoach domain) — volume/calorie/weight/deload; rule-version bump; tests at thresholds. **Slice 4a DONE 2026-08-04 (pure engine only; pending validation/commit): `icoach/domain/progress-analysis.ts` `computeWeeklyProgressSnapshots` + `isoWeekStart`; ISO-Monday weeks; avg weight/calories, total volume, workout count, `is_deload_week` (<0.6× mean of prior 3 nonzero weeks, ≥3 history else false); `ENGINE_RULE_VERSION` → `icoach-rules@1.1.0`; pure/deterministic; feed-not-override. No persistence/backend/mobile-repo/UI/E2E. Slice 4b = backend ProgressSnapshot sync; Slice 4c = mobile repo/applier/store + gathering.** **Slice 4b DONE 2026-08-04 (backend only; pending validation/commit): `ProgressSnapshotSyncHandler` + repo/mapper/payload for `progress_snapshots` in the existing `progress` module (registered in `onModuleInit`); validate-not-recompute (D2), client id honored, owner-scoped, duplicate (user, week_start, rule_version) → apply failure, numeric-only (no redaction/audit). No schema/migration/app.module/mobile/package change.** **Slice 4c DONE 2026-08-04 (mobile only; pending validation/commit): `mobile/src/features/progress/` snapshot runtime — `ProgressSnapshot` type/mapper/`toSqlBool`; repo `upsertProgressSnapshot` keyed by `(user_id, week_start, rule_version)` with STABLE id (UPDATE-in-place vs new-UUID CREATE), one-transaction write+enqueue, wire payload matching Slice 4b exactly, `listProgressSnapshots`/`applyServerProgressSnapshot`/`markProgressSnapshotConflict`, third pull applier registered; gathering service reads body weights + workout logs/sets (completed-set volume) + nutrition daily totals via public APIs, device-tz workout date, runs pure 4a engine + upserts; store `loadSnapshots`/`recomputeSnapshots`. Authorized read-only exports: workout `listRecentWorkoutLogs`/`listWorkoutSets`, nutrition `listDailyCalorieTotals`. No backend/schema/migration/UI/E2E/package change; coverage config unchanged.** See ADR-P016 "Slice 4a"/"Slice 4b"/"Slice 4c".
5. UI — progress entry + trend charts (lightweight/native) + dashboard trend card. **Split into 5a/5b. Slice 5a DONE 2026-08-04 (mobile only; pending validation/commit): `/progress` route (session-guarded) + `ProgressScreen` (binds only to `useProgressStore`); `BodyWeightForm` (date/weightKg/notes) + `BodyMeasurementForm` (waist required; hip/chest/body-fat optional) via RHF + Zod + shared `FormField`; explicit "Update weekly insights" recompute button + auto-recompute after a successful body-weight add; dashboard "Progress" nav button; `ProgressScreen` exported. No charts/visualization (deferred 5b), no dashboard progress card, no backend/schema/migration/package/iCoach-engine/E2E change; coverage config unchanged.** **Slice 5b DONE 2026-08-04 (mobile only; pending validation/commit): in-house `TrendBars` (View/Text only, D3 — min-normalized bars + always-on text summary [latest/range/direction+delta] + per-bar a11y labels, max==min/empty guards, text-first single/empty fallback); body-weight + weekly-volume trends wired into `ProgressScreen` (no avg-calories chart — shown numerically); `WeeklySnapshotSummary` (latest snapshot metrics + earlier weeks, deload flag as Yes/No text, nulls as "—"); `ProgressSummaryCard` on the dashboard (reads public store, loads on mount, pressable → /progress). Only `ProgressScreen`/`ProgressSummaryCard` exported. No chart lib/svg, no backend/schema/migration/package/iCoach-engine/E2E change; coverage config unchanged.** See ADR-P016 "Slice 5a"/"Slice 5b". Slice 6 = Maestro E2E.
6. Maestro E2E wired into `mobile-e2e.yml` (manual dispatch, ADR-P007/P008). **Slice 6 DONE 2026-08-04 (E2E + workflow wiring + docs only; pending validation/commit): `mobile/.maestro/progress-monitoring.yml` — onboard session, dashboard `dashboard-progress-card` → record weight 83 (auto-recompute) → assert Latest + `1 reading: 83 kg` → record waist 82 → `progress-recompute` → assert `weekly-snapshot-summary` + Week of/Total volume/Workouts/Deload week (text) → back, card shows 83 kg. Wired into `mobile-e2e.yml` after `workout-custom-exercise.yml`; `on:` stays `workflow_dispatch` only. No app/backend/schema/package change (all testIDs shipped in 5a/5b). Cloud green requires a fresh EAS `e2e` APK ≥ Slice 5b — not built/dispatched here (operator prerequisite).** **Phase 17 complete.** See ADR-P016 "Slice 6".

### Open decisions (owner) — see ADR-P016
- **D1 (KEY):** body-metric source of truth — activate wellness `body_weights`/`body_measurements` vs reuse medical `medical_evaluations` (adapter precedent); wellness-vs-medical privacy classification. **ACCEPTED 2026-08-03 = Option A (activate wellness tables as Progress source of truth; keep `medical_evaluations` medical-only); see ADR-P016 "D1 decision gate". ADR-P016 overall remains Proposed pending D2–D6.**
- **D2:** snapshot computation — on-device deterministic (proposed) vs server-computed rollup. **ACCEPTED 2026-08-03 = Option A (on-device deterministic, synced offline-first; backend validates shape/version but does not recompute in v1; hybrid deferred); see ADR-P016 "D2 decision gate". ADR-P016 overall remains Proposed pending D3–D6.**
- **D3:** charting approach (lightweight/native vs new dependency). **ACCEPTED 2026-08-03 = Option A (lightweight in-house/native primitives with accessible summaries; no new charting dependency in v1; advanced charting needs a separate ADR); see ADR-P016 "D3 decision gate". ADR-P016 overall remains Proposed pending D4–D6.**
- **D4:** v1 trend metric scope. **ACCEPTED 2026-08-03 = Option A (focused set — body-weight/waist trends + weekly snapshot summary primary; body-fat/other measurements + workout/nutrition adherence optional when deterministic local data exists; medical-trend/diagnostic/predictive/ML excluded); see ADR-P016 "D4 decision gate". ADR-P016 overall remains Proposed pending D5–D6.** **D5:** iCoach interaction (feed, never override). **ACCEPTED 2026-08-03 = Option A (feed-not-override deterministic, rule-versioned signals; never recomputes TrainingPlan/nutrition/medical; medical authority preserved; v1 read-only until a plan-affecting rule is separately authorized); see ADR-P016 "D5 decision gate". ADR-P016 overall remains Proposed pending D6.** **D6:** duplicate-date conflict semantics. **ACCEPTED 2026-08-03 = Option A (per-user local-date uniqueness; edit same-day record not silent duplicate; cross-device conflicts become explicit sync_conflicts, never silent overwrite; user-local-date boundaries; deterministic regenerable snapshots keyed by period+rule version; backend validates not recomputes; local-date/offset representation resolved in Slice 1 audit); see ADR-P016 "D6 decision gate".** **All D1–D6 accepted; ADR-P016 overall remains Proposed pending a separate explicit full-acceptance step.**

### Acceptance criteria
- [x] Owner accepts ADR-P016 (slice plan + D1–D6) before any implementation.
      (Accepted 2026-08-03; implementation authorized but not started — Slice 1 audit next.)
- [ ] Users see progress trends from their own data; offline-first; medical restrictions/data never overridden or reclassified without decision.
- [ ] Snapshots are deterministic (identical inputs → identical outputs); tests meet thresholds.

### Related Documents
- .ai/12_DECISIONS.md — ADR-P016 (this gate)
- .ai/13_MIGRATION_ROADMAP.md — Phase 17 — Progress Monitoring
- api/prisma/schema.prisma — dormant `body_weights`/`body_measurements`/`progress_snapshots`; `MedicalEvaluation` overlap
- mobile/src/features/dashboard/application/icoach-adapter.ts — current weight/body-fat read from `medical_evaluations`

---

## [FEATURE-009] Public-v1 Wellness Rebaseline and Bilingual Product Completion

Status: In Progress (Slices 0–3B-1, 4A–4C and W-0 … W-4E implemented; the
complete deterministic workout routine is shipped and the **exhaustive
bilingual surface audit is complete** — `.ai/21_BILINGUAL_SURFACE_AUDIT.md`,
2026-09-15 — and the bilingual **quality** review is complete —
`.ai/22_BILINGUAL_QUALITY_REVIEW.md`, 2026-09-16, which discharges its §Handoff
and records `OBS-BQR-1 … OBS-BQR-6`; W-5 and the fresh release
candidate remain)
Priority: P0
Type: Feature
Owner: Product / Architecture
Created: 2026-08-10
Updated: 2026-09-21

### Description

Rebaseline AppFitness for a public fitness, nutrition, progress, and wellness
launch under ADR-P017. Preserve the implemented medical domain as dormant,
protected architecture while removing it from the public-v1 experience and
iCoach composition. Complete Spanish/English localization, the goal-oriented
meal experience, and deterministic workout-routine generation before a new
store-submission re-gate.

### Problem

The current validated build still exposes medical evaluation/doctor-oriented
concepts, generates user-facing copy directly in English, and surfaces only
training guidance rather than a complete iCoach-generated routine. Publishing
that build would contradict the owner's clarified product intent.

### Scope

1. Documentation/ADR product contract.
2. Spanish/English localization foundation and language-neutral domain output.
3. Reversible public-v1 medical decoupling plus a self-entered physical-
   assessment contract. **MOBILE IMPLEMENTED 2026-08-10 (pending commit/review):**
   dashboard/iCoach now read weight and body-fat only from the wellness Progress
   repositories; weight gaps route to `/progress`; medical route adapters,
   dashboard actions and **mobile** composition-root sync registration are
   removed from public v1. *(Scope correction 2026-09-08: this line previously
   read as covering the whole product. The **API** was not decoupled — `AppModule`
   still imported `MedicalModule`, so `/medical/evaluations`, `/medical/restrictions`
   and `medical_*` sync stayed reachable for any authenticated user. See
   **Slice 0** below.)* Medical
   feature code, schema, migrations, encrypted fields, tests, and retained data
   remain intact. Public E2E onboarding/workout paths use wellness data only.
   **Slice 3B-1 IMPLEMENTED 2026-08-11 (pending commit/review):** optional
   muscle mass now extends the wellness `body_measurements` flow end-to-end
   (additive schemas, offline sync, bilingual entry and trend) without reading
   the dormant medical field or changing iCoach calculations. Structured
   self-declared physical limitations remain separately deferred.
   **Slice 0 IMPLEMENTED 2026-09-08:** `MedicalModule` is no longer
   imported by the API composition root, so `MedicalController` is not mounted
   (all five routes `404`) and neither medical sync handler is registered — push
   is rejected `ENTITY_NOT_SUPPORTED` and pull cannot emit the types. Every
   medical source file, test, table, historical migration, encrypted row,
   protection and the account-deletion cascade are preserved. The retained code
   stays technically available, but **public reactivation is prohibited** without
   a new accepted ADR, owner authorization, legal/privacy/consent/security
   review and complete release validation (ADR-P017 Decision 9) — it is not a
   one-line change anyone may make. The owner clarification and the W-0…W-5
   Wellness Safety Profile slice plan are recorded in ADR-P017. **W-1 and W-2
   are shipped** — the contract, its PostgreSQL/SQLite storage and the
   offline-first read/write plus two-way synchronization are on `main` — and
   **W-3 (onboarding recommendation and capture UI) shipped** in PR #143,
   merged as `8cb9271d5b685e8835a84eca2d9cf0552855f8fc`, so a user can now
   record limitations. **W-4 (deterministic iCoach consumption) is implemented
   and merged**: its contract is **ADR-P031**, authored by **W-4A** and
   **Accepted 2026-09-10** with all four owner decisions settled — conflict
   policy **C-B**, version policy **V-2**
   (`PROGRESS_SNAPSHOT_RULE_VERSION` frozen at `icoach-rules@1.1.0`), consumption
   limited to **explicitly declared movements**, and W-4C + W-4D delivered as one
   atomic activation PR. **W-4B shipped** the analyzer, the engine seam and the
   V-2 version separation dormant (PR **#145**, `b0d8dd9`, merged `201b824`),
   and **W-4C + W-4D shipped together** as the atomic activation (PR **#146**,
   `89b7db0`, merged `bd71092`): declared movements now filter the assessment
   and the generated routine from the same list. **W-4E is this documentation
   closure.** This item previously read "The
   Wellness Safety Profile itself is **not** implemented", which stopped being
   true at W-1, and then read that W-4 was unimplemented, which stopped being
   true at `bd71092`. **W-5 (supplements) stays optional and does NOT block
   public v1** — it is the one W-slice ADR-P017 made optional, no other slice or
   acceptance criterion depends on it, and declining it entirely is a valid
   outcome. If it is ever taken up it needs its own accepted ADR and qualified
   legal/domain review, and is educational and food-first only, with **no dosage
   of any kind**, no product or brand recommendation, and a mandatory deferral to
   a qualified professional on any uncertainty, limitation, allergy, health
   concern or medication question. Tracked as **FEATURE-013**.
4. Breakfast/lunch/dinner/optional-snack nutrition experience completion.
   **Slice 4A IMPLEMENTED 2026-08-11 (pending commit/review):** the existing
   deterministic 15-day meal-plan surface now presents its route, meals,
   portions, macro/target summaries, preference exclusions, baseline gaps,
   errors, disclaimer, and accessibility text in English or Spanish. Locale
   changes presentation only; the selected plan, rule output, stable catalog
   identifiers, offline behavior, and calculations are unchanged.
   **Slice 4B IMPLEMENTED 2026-08-11 (pending commit/review):** all 300 stable
   catalog IDs have an authored Spanish presentation name with canonical-English
   fallback. Meal plans, food-log search/selection and logged entries, and
   specific-food preference selection use the locale label. Spanish search is
   accent-insensitive and still accepts English names; writes/sync continue to
   carry the same catalog IDs and canonical immutable snapshots.
   **Slice 4C IMPLEMENTED 2026-08-11 (pending commit/review):** nutrition
   targets, dietary exclusions, food-log status/content, add-food controls,
   serving accessibility, warnings, empty/loading/error states, and safe
   wellness disclaimers now resolve through the shared English/Spanish
   localization boundary. Goal explanations are assembled from structured
   iCoach output at presentation time. The outdated message claiming dietary
   preferences were not yet connected to meal planning was removed. No target,
   macro, preference, catalog, persistence, sync, or iCoach behavior changed.
5. Complete deterministic workout-routine generator.
6. Bilingual accessibility, unit/integration/E2E, physical-device, privacy,
   legal, Data Safety, and release revalidation.

### Non-Goals

- Delete medical tables, migrations, encrypted fields, tests, or historical ADRs.
- Migrate or destroy retained medical data in the documentation slice.
- Present fitness guidance as diagnosis, treatment, medical clearance, or
  professional medical/dietary advice.
- Start Google Play submission before the rebaseline passes its own release gate.

### Acceptance Criteria

- [x] Public navigation/onboarding/dashboard do not expose or request excluded
      medical inputs.
- [x] The public **API** exposes no medical route and registers no medical sync
      handler — `MedicalModule` is not imported by the composition root, so no
      `/medical` route is mounted and neither medical sync handler is
      registered (ADR-P017 **Slice 0 / W-0**).
- [x] A wellness-owned Wellness Safety Profile replaces the retired medical
      inputs (evaluation-completed flag + date, self-declared limitations),
      per the ADR-P017 W-1…W-4 slice plan. **W-1 is implemented: the
      contract and its PostgreSQL/SQLite storage exist** —
      `wellness_safety_profiles` with the evaluation flag/date and the two
      closed token vocabularies **enforced in both databases** (PostgreSQL
      array containment; SQLite `json_each` validation triggers), at most one
      live profile per user, a user-scoped dirty-row index, fail-closed
      constraints and no free-text or clinical column. **W-2 is implemented
      too**: an owner-scoped offline-first repository (get, save/upsert,
      soft-delete) whose local write and sync-queue enqueue commit in one
      transaction, deterministic normalization and strict flag/date +
      real-calendar validation on both sides, the singleton aggregate id
      (`id === userId`) so two offline devices converge on one sync identity,
      and one registered `wellness_safety_profiles` entity on each side
      reached only through the existing /sync endpoints. Every read, write,
      delete, dirty-row scan, push and pull carries the authenticated
      `user_id`, and the pull applier verifies the pulled row's owner instead
      of trusting it — proven by cross-user isolation tests. **W-3 is
      implemented too**: a session-guarded `/wellness-safety-profile` route, a
      dashboard card that **recommends** a professional physical evaluation
      without requiring one, a persistent dashboard entry for viewing and
      editing later, and a capture form that asks only whether an evaluation
      was completed, its date when it was, and the two closed token
      vocabularies as multi-selects over authored EN/ES labels — **109** keys
      with exact parity, **no free-text input of any kind**, six canonical
      states including a report-only Conflict and the localized
      Web-unavailable treatment, and write confirmations that are exhaustive
      over the synchronization state, so a parked conflict can never render
      "up to date". Removal is confirmed and describes what W-2 actually does
      — the details leave the **active profile** while a removal record stays
      on the device and synchronizes; account deletion remains the
      whole-account erasure path (ADR-P011). Copy
      never describes the user as safe, cleared, approved or medically fit,
      and an empty selection is stated to be a declaration of no limitations
      rather than a clearance. W-3 merged as `8cb9271`. **W-4 is implemented
      too, and the criterion is closed.** **W-4A** froze the consumption
      contract as ADR-P031 (Accepted 2026-09-10) — a dedicated wellness input
      type; `movementsToAvoid` as the **only** computation-authoritative field,
      with `affectedAreas` stored and displayed but producing **zero** automatic
      exclusions; no severity or workload inference; fail-closed handling of
      undecodable data as the canonical Error state; the pending-edit rule; the
      selected **C-B** unsettled-conflict projection; and the **V-2**
      rule-version bumps. An
      automatic area → movement mapping was drafted and **retracted**: it is not
      repository-provable and had been narrowed to preserve routine coverage, so
      it now needs a separate ADR revision plus qualified exercise-domain review.
      ADR-P031 also fixed the delivery sequence: **no merged commit may make
      wellness consumption user-reachable unless the assessment and routine
      generation both honour the same exclusions, with complete EN/ES copy,
      Error handling and privacy guards** — so activation was one atomic slice.
      **W-4B** (PR #145, `b0d8dd9`, merged `201b824`) shipped the pure analyzer,
      the optional `EngineInput.wellness` seam, the `decodeConflictSnapshot`
      projection and the V-2 version split **dormant** — no caller, no
      user-visible change. **W-4C + W-4D** (PR #146, `89b7db0`, merged
      `bd71092`) activated consumption atomically: an owner-scoped read with
      three outcomes (`absent` / `available` / `unavailable`); the C-B union of
      **active** local and server movement declarations from relevant `PENDING`
      conflicts, with valid tombstones contributing nothing and `local_payload`
      never read; `wellness` passed to the engine only from `available`; the
      assessment’s own `TrainingPlan.excludedMovements` passed into routine
      selection instead of `[]`, so both filter on the identical sorted list;
      `WORKOUT_ROUTINE_RULE_VERSION` → `icoach-workout-rules@1.1.0`; and
      canonical **Error** treatments for unreadable wellness data, a refused
      declaration and `INSUFFICIENT_CATALOG_COVERAGE`, with **7** new EN/ES keys
      (**904** each, full parity). Declared areas and both evaluation fields
      remain computationally inert, an absent declaration produces the ordinary
      unrestricted plan, a pending local edit applies immediately offline, and
      no exclusion is ever silently reintroduced. Consumption performs **no**
      write, sync operation, enqueue, audit entry, log or crash report, and
      renders no raw token, count, date, missing pattern or conflict payload.
      **W-4E** is the documentation closure delivering this reconciliation.
      **Still open, deliberately:** the manual screen-reader / keyboard /
      large-text pass (UX-4C); the `features/wellness/domain`
      `collectCoverageFrom` decision; and **W-5 supplements**, which need their
      own ADR and qualified legal/domain review. *(BUG-012 conflict
      **resolution** was listed here as open; ADR-P030 C-3 … C-7 have since all
      shipped and **BUG-012 is Done** as of 2026-09-15.)*
- [x] Public-v1 iCoach does not read the dormant medical domain.
- [x] Dormant medical data remains protected and account deletion remains valid.
- [ ] Spanish and English cover all user-facing/accessibility/error content.
- [x] iCoach supplies goal-oriented meal suggestions and a complete deterministic
      workout routine. **Verified 2026-09-15 against `.ai/07_ICOACH.md`**, in
      code on `main`, without modifying the generator. Reachable at
      `/routines` (session-guarded, linked from the dashboard) →
      `RoutineBuilder` → `GeneratedWorkoutPlan`. The routine carries a **weekly
      schedule** with training days, **active-recovery and full-rest days**;
      **exercise selection** per session; **sets**; **repetitions** (min–max) or
      **duration** in seconds; **rest** in seconds; a target RPE; and
      **equipment-compatible substitutions** filtered to the equipment actually
      available. **Progression** is explicit — `WorkoutProgressionRule` with
      `DOUBLE_PROGRESSION`, `REPETITION_PROGRESSION` and
      `DURATION_PROGRESSION` strategies and a required-successful-sessions
      threshold. **Goal adaptation** runs through goal-keyed repetition profiles.
      **Declared-movement exclusions** filter candidates on the user's own
      `movementsToAvoid` (ADR-P031 W-4D). Output is **deterministic and
      versioned** — `WORKOUT_ROUTINE_RULE_VERSION` plus a contract version, with
      no randomness, clock or network in the generator (asserted by
      *"is deterministic, versioned, and language-neutral"*). It is
      **offline-available**, being a pure function over locally stored data, and
      **localized**: the domain emits stable explanation ids and exercise keys,
      translated only at the presentation boundary.
- [ ] Existing offline-first, sync, security, deletion, and monitoring guarantees
      remain green.
- [ ] A fresh production candidate passes bilingual E2E, physical-device
      validation, privacy/legal review, and store-readiness re-gating.

> **Phase 21 legal-draft technical refresh (2026-09-29).** The five
> `docs/legal/*` artifacts are reconciled to the implemented public-v1
> wellness product at evidence commit `42f6fc9`: medical dormancy, the
> Wellness Safety Profile and deterministic movement exclusions, conflict
> resolution, transactional recovery/verification email, current monitoring,
> deletion, and the interim Web boundary. This closes only the stale factual
> baseline. Every artifact remains **DRAFT**; qualified legal review,
> jurisdiction/controller/retention decisions, live store-form reconciliation,
> privacy-mailbox receipt and publication approval remain open.
>
> **Legal-approval handoff (2026-09-29).**
> `docs/legal/LEGAL_APPROVAL_HANDOFF.md` converts those placeholders into 12
> owner facts, 15 counsel decisions, seven required deliverables and explicit
> acceptance evidence. `docs/legal/STORE_PRIVACY_SUBMISSION_MATRIX.md` maps the
> implemented data flows to provisional Apple/Google form families without
> claiming final policy classifications. The review also records a previously
> missing launch gate: Google requires an external Web resource where a user can
> request account and associated-data deletion even when in-app deletion is
> already complete. `https://account.appfitnessrd.com/delete-account` returned
> HTTP 200 and rendered the deletion surface on 2026-09-29, so the resource is
> not absent; its complete signed-out journey, discoverability and live-policy
> compliance remain unverified. Legal approval and store readiness remain open.

### Related Documents

- `.ai/00_PROJECT.md`
- `.ai/07_ICOACH.md`
- `.ai/08_UI_UX.md`
- `.ai/12_DECISIONS.md` (ADR-P017)
- `.ai/13_MIGRATION_ROADMAP.md` (Phase 21)
- `docs/RELEASE_READINESS.md`

---

## [FEATURE-010] V1 Visual Design Foundation and Design-System Evolution (UX Stream)

Status: In Progress
Priority: P1
Type: Feature
Owner: Product / Design / Architecture
Created: 2026-08-24
Updated: 2026-09-28

> **UX-5 COMPLETE 2026-09-28 — all seven REDUCED-family inputs migrated**
> (Nutrition 2 of 2, `.ai/08_UI_UX.md` v1.16; Workout 5 of 5, v1.17). No
> REDUCED-family input remains. This advances one step of FEATURE-010. It does
> **not** complete FEATURE-010. `FormField` migration, required/invalid
> exposure, UX-4C and the accessibility release-review gates remain open.

> **ADR-P022 ADDENDUM A ACCEPTED 2026-09-16 — Accessible colour foundation
> (UX-1C-4). The light-theme contrast blockers are CLOSED.** Four light token
> values corrected (`primary #0F62B8`, `warning #8F5500`, `accent #007A79`,
> `success #187737`); **no dark value changed**, no role added or renamed.
> Five foreground and boundary defects corrected: the selected chip in **4** files
> (`onSurface` on `primary`, **1.42:1 dark** → `onPrimary`, 6.95:1), the
> placeholder role at **6** sites (`outline` as text → `onSurfaceVariant`), the
> `destructive` button label (`onPrimary` → `onError` — a semantic fix; both
> pass), and **a new, more severe defect**: `AppButton`'s `secondary` and
> `text` labels produced **no theme colour at all**, rendering React Native's
> default black at **1.13–1.42:1 on the dark theme's grounds**, across 16
> `text` usages and every `secondary` button. A fifth defect was found in the
> self-review: `FoodLogAddForm`'s food-result `Pressable` was bounded by
> `divider` alone (**1.27:1 / 1.29:1**) — the exact case `.ai/08_UI_UX.md`
> already named as requiring `outline`. The audit also found **two
> light-theme token failures no revision had measured** — `success` and
> `warning` on `background` — and **rejected the documented `warning`
> candidate `#A05F00`**, which fails at 4.486:1 on `surfaceVariant` because the
> candidate table measured `#FFFFFF` only.
> **A deterministic contrast gate and source-level usage guards now enforce all
> of it**, with a negative control proving the gate is not vacuous.
> **Still blocked, explicitly:** accent emphasis on a primary action, in **both**
> themes — Decision 5a needs an accent foreground/background *pairing*, there is
> **no `onAccent` role**, and none was introduced. **UX-1C-3 / `FormSelect`
> remains blocked** on required / invalid / group accessibility. **ADR-P027 is
> not reopened** — one clause of its rationale is corrected; hub-and-spoke is
> retained and tabs stay deferred.
> **ADR-P022 ADDENDUM B ACCEPTED 2026-09-21 — bounded dark Card hierarchy
> (UX-1C-5).** The only production elevation-token consumer now uses the
> existing `surfaceVariant` fill with `elevations.level0` in dark mode; its light
> `surface` + `level1` treatment is unchanged. This is one shipped mapping, not
> the complete levels 2–5 ramp. No token, role, dependency, component API or
> accessibility behaviour changed.
>
> **FEATURE-010 remains In Progress. No accessibility outcome is claimed:**
> UX-4C is open and unrun, all five accessibility release-review gates stay
> open, and the new Card mapping still needs final-candidate visual confirmation
> on native. The existing gate-6 captures predate this mapping.

> **ADR-P022 ACCEPTED 2026-08-24** — visual direction `Confident Clarity`,
> mobile-first V1, explicit Web non-parity, wellness-not-medical visual posture,
> strict energy-accent rules (with `primary`/`onPrimary` reserved as the canonical
> filled-CTA pair), non-colour redundancy, Inter as target typeface,
> Material Symbols confirmed as the V1 icon vocabulary with its cross-platform
> React Native delivery mechanism unresolved and separately gated (no package,
> asset format, dependency, or per-platform mapping selected), low-shadow
> surfaces with a dark
> surface-tint target, functional-motion-only with reduced-motion equivalence,
> and no photography/exercise-illustration pipeline for V1.
> **UX-1B1 is COMPLETE — merged through PR #90 at merge SHA
> `2692e5896af6b099e2f7cce6c934407d504340ef`. UX-1B2A is COMPLETE — merged through
> PR #91 at merge SHA `6316f7826ea9fe9825ad5b484f5283fa38ddd1a1`. UX-1B2B is
> COMPLETE — merged through PR #92 at merge SHA
> `19cea4b0569e527481aaed9b4755b132072ed66a`. UX-1B2C is COMPLETE — merged
> through PR #93 at merge SHA
> `7f2f53adfd0e58c9342ab872f2884d97b75305aa`. UX-1B2D is COMPLETE — merged
> through PR #94 at merge SHA
> `ed77aef0d2c04fc6af60fb0163c80e6bf0a4372e`. UX-1C-1 is COMPLETE — merged
> through PR #96 at merge SHA
> `24b08e8d5b71ee3e3e1bdcbb654a408f35d0bfcd`. UX-1C-2A is COMPLETE — merged
> through PR #97 at merge SHA
> `84a211518a2c6235203797062da5f7507b015044`. Every later rung remains Proposed
> or blocked and needs its own scoped authorization.**
>
> **ADR-P023 ACCEPTED 2026-08-25 — Platform-Honest Input Accessibility
> Staging.** Pre-implementation verification established that on
> `react-native@0.86.2` / `react-native-web@0.21.2` / `expo@57.0.13` there is
> **no supported, typed mechanism** for programmatic **required** or **invalid**
> state on native iOS and Android; programmatic **disabled** is available on every
> platform and remains required. The objective is **preserved, not retired**: the
> gap is recorded as an open accessibility risk and a **V1 release-review gate**.
> UX-1C-1 may build the safe `AppTextInput` foundation and is an explicitly
> **staged partial implementation** — never contract-complete. No mechanism,
> dependency, copy, token, or stack upgrade is selected, planned, or authorized.
>
> **ADR-P024 ACCEPTED 2026-08-26 — Validation Error Announcement Staging.** The
> announcement evaluation ADR-P023 Decision 7 required is complete, and it
> **relocated the blocker**. `FormField` renders
> `borderColor: error ? error : outline`, while the shipped `AppTextInput` renders
> `outline` unconditionally and publishes **no `invalid`, no `required`, no
> `style`** — so migrating it today would **silently delete the error border**
> across the **7** consumer files (no spec asserts it). Restoring it would need a
> border-only `invalid` prop, the partial API **ADR-P023 Decision 5 forbids**, or
> a complete one whose programmatic half does not exist on native. UX-1C-2 is
> therefore split: **2B-a (announcement only) is AUTHORIZED** — typed
> `aria-live="polite"` on the existing localized error `AppText`, **Android and
> Web only**, iOS unmet — and **2B-b (`FormField` migration) is BLOCKED** pending
> a separate owner decision/ADR or a supported upstream capability.
> **`aria-live` is not an unblocker.** No `AccessibilityInfo` imperative
> announcement, `assertive` policy, new copy, duplicated message,
> `invalid`/`required` prop, field↔message association claim, input migration, or
> error-border change is authorized. A Jest assertion proves prop presence only,
> never a TalkBack or browser-AT announcement.
>
> **ADR-P025 ACCEPTED 2026-08-26 — FormField Primitive Migration Deferred from
> V1.** UX-1C-2B-a is **COMPLETE** (PR #99, merge SHA
> `95c81622f4c932bf6d2ffdb2f4dde791d5effb1a`). **UX-1C-2B-b is DEFERRED FROM V1
> and remains BLOCKED** — both are true and **neither is "complete"**. The
> shipped raw-`TextInput` `FormField` is **kept for V1**, preserving its error
> border, React Hook Form contract, frozen `field-*` hooks and accessible-label
> query paths, and the merged `aria-live="polite"` request. A **visual-only error
> prop on `AppTextInput` is rejected for V1** because it would deliver no
> user-visible launch benefit, close no accessibility gate, and exist only to
> enable an internal refactor. **ADR-P023 and ADR-P024 are preserved unchanged in
> meaning**, Decision 5 included. **All five accessibility release-review gates
> remain open** — programmatic invalid, programmatic required, field↔message
> association, iOS announcement, and manual VoiceOver/TalkBack/browser-AT
> verification. This is **deliberate V1 scope control, not abandonment of
> accessibility**: nothing regresses, and the obstruction is an upstream platform
> gap. Revisit only on a supported typed upstream capability, an approved
> localized accessible-copy strategy, or a relevant stack upgrade — none planned
> or authorized. No code, test, copy, dependency, or token change is authorized.

### Description

Establish the V1 visual foundation and evolve the design system from an unstyled
Material Design 3 skeleton into a specified, testable, bilingual, accessible
design language — then implement it progressively, feature by feature, without a
broad UI rewrite.

Phase-level detail lives in `.ai/08_UI_UX.md` (the specification) and
`.ai/12_DECISIONS.md` (ADR-P022, the decision) and is not duplicated here.

### Problem

ADR-0010 selected Material Design 3 and recorded its own accepted negative — it
"requires customization to avoid generic appearance" — but that customization was
never decided. Verified at `origin/main` `9dbe22588326530ee88ba575a86e1b5f99ad4504`:
the token modules are complete in shape yet largely unexercised (`secondary`,
`tertiary`, and `primaryContainer` have zero consumers); there are zero icons,
zero images, zero animations, zero haptics, and zero font loading anywhere in
`mobile/src`; the three motion duration tokens have zero consumers;
`typography.ts` states in its own header that Inter is not bundled; elevation is
shadow-only and therefore invisible on dark surfaces; and the light-theme palette
fails WCAG 2.2 AA in **five pairs across four semantic roles** — `warning` on
`surface` (4.24:1), `primary` on `surface` (3.53:1), `onPrimary` on `primary`
(3.53:1), `primary` on `surfaceVariant` (3.12:1), and `accent` on `surface`
(2.998:1).

**The contrast half of this problem statement is RESOLVED (ADR-P022 Addendum A,
2026-09-16)** — and the count of five was itself incomplete: the full audit found
**seven** light-theme token failures across **five** roles, plus four
foreground-pairing defects. Icons, images, animations, haptics, font loading, the
unused motion tokens and dark elevation are **unchanged and still open**.

Without a recorded direction and specification, component work would invent its
own contract implicitly, and the accessibility failures would ship unexamined.

### Expected Outcome

A named, owner-approved visual direction with enforceable rules; a design system
specification precise enough to test against; shared components built to that
specification; and every feature surface migrated to it incrementally, with
bilingual and accessibility verification at each step.

### Scope

Included:

- Visual direction decision and design-system specification (documentation)
- State-pattern and component contracts (documentation)
- Shared component implementation against frozen contracts
- Low-fidelity flows and high-fidelity specifications
- An authentication / onboarding / dashboard pilot
- Progressive per-feature migration to the new components

Excluded:

- Web feature parity (ADR-P018 / ADR-P019 remain in force; no parity authorized)
- Any change to the dormant medical domain (ADR-P017)
- Backend, schema, sync, CI, EAS, Railway, or deployment work
- Reopening Progress localization, Progress Web degradation, Slice 2B4, or H-1A
- A new charting dependency (ADR-P016 D3 stands)
- Photography or per-exercise illustration assets

### Implementation ladder (each rung separately authorized)

1. **UX-1B1 — Visual foundation documentation. Status: COMPLETE (merged 2026-08-24
   via PR #90, merge SHA `2692e5896af6b099e2f7cce6c934407d504340ef`).** ADR-P022
   appended to `.ai/12_DECISIONS.md`; `.ai/08_UI_UX.md` evolved to v1.2 with the
   `Confident Clarity` identity, semantic role usage, the energy-accent
   allowed/forbidden matrix, non-colour redundancy, light/dark surface hierarchy,
   a reproducible WCAG 2.2 AA contrast audit of the shipped palette with honest
   pass/fail, typography hierarchy plus the Inter delivery target and tabular
   figures for metrics, Spanish/English length and reflow safety, spacing and
   radius usage with content-measure and density principles, elevation behaviour
   per theme, motion semantics with reduced-motion equivalence, the Material
   Symbols icon visual contract with its delivery mechanism deferred, the imagery
   policy, accessibility verification
   expectations, and explicit SHIPPED / TARGET / PROPOSED labelling. Documentation
   only — no code, dependency, asset, or token value changed.
2. **UX-1B2 — State and component contracts. Split into three documentation
   slices after the UX-1B2 scoping audit showed the full set was too broad for one
   slice.** Documentation only throughout; each sub-slice needs its own scoped
   authorization.

   - **UX-1B2A — Canonical state contracts. Status: COMPLETE (merged 2026-08-24
     via PR #91, merge SHA `6316f7826ea9fe9825ad5b484f5283fa38ddd1a1`).**
     `.ai/08_UI_UX.md` → v1.3: exactly **eight** canonical states (loading, empty,
     data-gap, error, offline, pending sync, conflict, Web unavailable) with cause,
     data trustworthiness, user action, recovery path, semantic tone, confusion
     boundaries, and native/Web applicability; plus exactly **six** component
     contracts — `StateView`, `LoadingState`, `EmptyState`, `ErrorState`,
     `WebUnavailableNotice`, `SyncStatusHint`. `StateView` is a layout primitive
     only: no `kind`, tone mapping, store value, localization key, router
     destination, retry semantics, or business behaviour. Includes reconciliation
     **notes** for the shipped `SyncStatusBanner` (unchanged, remains the
     surface/aggregate component) and the two shipped data-gap components (shared
     semantics recorded; no third component invented, no migration chosen).
     **`WebUnavailableNotice` consolidates layout and structural guarantees only —
     it preserves all 11 feature-specific EN/ES `webUnavailable` title/body pairs
     plus `progress.webUnavailableCard`, carries no default or generic copy, and
     has no retry or action prop at all (ADR-P019 §5).** Success-confirmation and
     permission-denied are named as future flow needs with insufficient current
     evidence; **no placeholder API or anatomy is defined for either**.
   - **UX-1B2B — Form/input contracts. Status: COMPLETE (merged 2026-08-25 via
     PR #92, merge SHA `19cea4b0569e527481aaed9b4755b132072ed66a`).**
     `.ai/08_UI_UX.md`
     → v1.4: exactly **three** contracts — `AppTextInput`, `FormField`,
     `FormSelect` — frozen against a reproducible shipped-evidence snapshot (7
     files / 11 raw `TextInput`; 7 files / 40 `FormField` usages; 5 files / 8
     `FormSelect` usages; 2 style families; 3 radio-role and 4 selected-state-only
     choice surfaces; 6 Zod schema modules + 4 schema specs; 20 EN / 20 ES
     validation keys; 18 EN /
     18 ES placeholder keys; 19 label-query spec files; 10 hook-coupled spec
     files; **9 of 12 Maestro flows** coupled to input ids; 1 password field with
     no visibility affordance).
     `AppTextInput` is the text-control primitive with **discriminated** controlled
     and uncontrolled commit-on-end shapes — it owns no visible label, helper
     text, validation message, schema, RHF controller, store, or navigation.
     `FormField` remains the RHF adapter, keeps `Controller`, composes
     `AppTextInput` rather than being replaced by it, and preserves `Control<T>` /
     `FieldPath<T>` assignability, label ownership, `field-${name}`, the
     accessibility-label query path, and all 11 `selectTextOnFocus` call sites.
     `FormSelect` reconciles the shipped pressable radio-chip pattern and records
     **both shipped selection models — required, and optional beginning with no
     selection** (`ProfileForm.gender`, `EvaluationForm.activityLevel`,
     `RestrictionForm.severity` are each `.optional()`, initialise to `undefined`,
     and map `undefined → null`); no clear/deselect action, synthetic "None"
     option, placeholder UI, or modal picker is inferred. Option-level disabled is
     a TARGET, recorded honestly as **not implemented in the current shared option
     type**. FULL is the canonical style family; **migrating the seven REDUCED-family
     raw inputs is UX-5**, per-feature authorized.
     Also records the minimum implementable **non-colour redundancy** behaviour
     (1 px default border, thicker focus border, invalid = border + adjacent copy
     + programmatic exposure, required = indicator + programmatic exposure,
     disabled = prevented interaction + programmatic exposure + a non-colour-only
     visible treatment, selected chip = programmatic state + geometric
     distinction, with the exact selected border role marked **BLOCKED** rather
     than invented), and the **validation-copy boundary**: `FormField` /
     `FormSelect` render `fieldState.error.message` as shipped, but localization
     is today a **call-site** guarantee — three schema modules accept injected
     messages and one an injected required-message, all retaining English
     fallbacks, while the **two dormant medical schemas hardcode English with no
     injection mechanism** (out of scope under ADR-P017, to be resolved before
     those surfaces are activated). Raw store/repository exceptions are never
     rendered as validation copy. Documentation only — no component, migration,
     token, or localization change.
   - **UX-1B2C — Existing primitive reconciliation. Status: COMPLETE (merged
     2026-08-25 via PR #93, merge SHA
     `7f2f53adfd0e58c9342ab872f2884d97b75305aa`).**
     `.ai/08_UI_UX.md` → v1.5: exactly **five** contracts — `Screen`, `Card`,
     `AppText`, `AppButton`, `Banner` — plus the **ten-state applicability
     matrix** with exactly **50** classified cells (REQUIRED 10 / COMPOSED 8 /
     NOT APPLICABLE 32 / DEFERRED-BLOCKED 0). `Screen` and `Card` are confirmed
     **passive structural primitives**: every product state is **composed as a
     child** and **no state prop is added to either**. The frozen UX-1B2A
     components cover their accepted **loading / empty / error / Web-unavailable**
     semantics; **success remains feature-owned composition today** (commonly the
     shipped `Banner tone="success"`), because **success-confirmation remains
     deferred and undefined** — UX-1B2A records it as a future flow need with
     insufficient evidence and no API or anatomy, and UX-1B2C introduces none. `AppText` and `Banner` keep **semantic tones, not
     behavioural states** — their Error/Success cells are NOT APPLICABLE while
     `error`/`success` remain SHIPPED tones. `AppButton` is the only primitive
     with genuine interaction states and is documented with **exactly four**
     shipped variants (`primary`, `secondary`, `text`, `destructive`), with
     loading and disabled as props; no Error/Success/Selected button variant is
     introduced or implied. Narrow correction notes were added to the legacy
     `# Component States` and `# Buttons` sections, which list aspirational
     primitives, states, and variants (Tertiary, Outlined, Loading, Disabled) that
     the shipped code does not have. Documentation only — no component, token,
     localization, dependency, or asset change.

     **Open gaps recorded by UX-1B2C (not fixed here):**
     - `AppButton` **focus**: no focus treatment exists; a visible, non-colour
       indicator is a TARGET with a platform-validated mechanism.
     - `AppButton` **hover**: no hover handling exists; a hover affordance is a
       TARGET on hover-capable **Web** only, not a native requirement.
     - `AppButton` **loading accessibility**: when the accessible name is derived
       from visible children, replacing the label with the spinner removes that
       default name; an explicitly supplied caller `accessibilityLabel` survives
       through `PressableProps`. The component supplies no default preserved name
       and no programmatic busy outcome (`accessibilityState.busy` has zero
       occurrences).
     - `AppText` **dynamic type**: `allowFontScaling` is **default-on but
       currently overridable**, because the remaining `TextProps` are spread after
       the explicit prop. **Zero consumers disable it.** Preventing silent opt-out
       is a TARGET whose API mechanism belongs to UX-1C.
     - `AppText` **tone completeness**: caller `style` can override the semantic
       tone colour, and that is used deliberately where a needed semantic
       foreground role is missing. No new tone and no hardcoded colour is
       approved.
     - `Card` **grouping semantics**: `accessibilityLabel` pass-through is proven
       by spec, but equivalent screen-reader grouping is not proven on every
       platform; `Card` must not become an accessibility element by default.

   - **UX-1B2D — Input-contract reconciliation with the verified platform
     limitation. Status: In Progress (documentation / decision only).**
     `.ai/08_UI_UX.md` → v1.6, decided by **ADR-P023**. Pre-implementation
     verification of the resolved stack — `react-native@0.86.2`,
     `react-native-web@0.21.2`, `expo@57.0.13` — established the capability
     matrix: programmatic **disabled** is expressible on iOS, Android, and Web
     (`accessibilityState={{ disabled }}` plus `editable={false}`), while
     programmatic **required** and **invalid** have **no supported typed
     mechanism on native**. `react-native-web` forwards `aria-invalid` /
     `aria-required`, which is a Web runtime capability and **not**
     cross-platform. The slice amends only the clauses the limitation makes
     unachievable (§Non-colour redundancy, §1 `AppTextInput`, §2 `FormField`,
     §3 `FormSelect`), adds the capability matrix and a mandatory
     prop-presence-versus-announcement rule to §Verification expectations, and
     records the gap as owner-gated decision 10 and a release-review gate.
     **Fabricated support is rejected outright:** no `any`, unsafe cast,
     suppression comment, module augmentation of an unimplemented API, private
     native API, unsupported ARIA injection, `.web.tsx` input variant,
     `accessibilityValue.text`, or accessible-name suffix. **No mechanism is
     selected**, and no dependency, token, copy, or stack upgrade is planned or
     authorized. Documentation only — no component, token, localization,
     dependency, or asset change, and **no runtime implementation is completed by
     this slice**.

3. **UX-1C — Shared component implementation. Status: Proposed — remains
   Proposed until UX-1B2D is merged.** Build against the frozen UX-1B2A/B/C
   contracts **as amended by UX-1B2D**, starting with the text-input primitive
   that would retire the raw `TextInput` usages currently spread across 7 files
   (11 `<TextInput` occurrences, 10 of them outside the shared `FormField`). Must
   preserve every existing `accessibilityLabel` query path and the `input-*` /
   `field-*` testIDs that route specs and Maestro flows depend on. Sequenced as
   three code slices, each separately authorized:

   1. **UX-1C-1 — `AppTextInput` safe foundation.** Both the **controlled** and
      the **uncontrolled commit-on-end** models (both mandatory per ADR-P023,
      with a type-level guarantee that mixed or partial pairs are inexpressible),
      component tests for each, the barrel export, **`disabled` support**
      (programmatically exposed and interaction-prevented), and migration of
      **only** `mobile/src/app/sign-in.tsx` and
      `mobile/src/app/delete-account.tsx`. It publishes **no `required` or
      `invalid` public API**, because either would be a no-op on native or only
      partially truthful. This is a **staged partial implementation** and must
      never be described as completing the `AppTextInput` contract.
      **Status: COMPLETE** (PR #96, merge SHA
      `24b08e8d5b71ee3e3e1bdcbb654a408f35d0bfcd`).
   2. **UX-1C-2A — `FoodLogAddForm` migration. Status: COMPLETE** (PR #97, merge
      SHA `84a211518a2c6235203797062da5f7507b015044`). One file; the raw
      `TextInput` replaced by `AppTextInput` with localization, `food-search-input`,
      controlled query updates, selection clearing, and every nutrition workflow
      preserved. The form has **no field validation**, so it needed no invalid or
      required state and **narrowed no accessibility gate**.
   3. **UX-1C-2B-a — announcement only. Status: COMPLETE** (PR #99, merge SHA
      `95c81622f4c932bf6d2ffdb2f4dde791d5effb1a`), authorized by **ADR-P024**.
      Added typed `aria-live="polite"` to the **existing**
      localized error `AppText` that `FormField` already renders, reaching it
      through `AppText`'s existing `TextProps` surface. **Android and Web only —
      iOS announcement remains unmet.** `FormField` keeps its raw `TextInput` and
      its error border unchanged. Forbidden: `AccessibilityInfo` imperative
      announcement, `assertive` policy, new EN/ES copy, a duplicated message, any
      `invalid`/`required` prop, any field↔message association claim, any input
      migration, and any error-border change. A Jest assertion proves prop
      presence only.
   4. **UX-1C-2B-b — `FormField` → `AppTextInput` migration. Status: DEFERRED
      FROM V1 (ADR-P025) and still BLOCKED.** Both are true; **neither is
      "complete"**. `FormField` renders
      `borderColor: error ? error : outline`; the shipped `AppTextInput` renders
      `outline` unconditionally and publishes no `invalid`/`required`/`style`, so
      migration would **silently delete the error border** across its **7**
      consumer files — no spec asserts that border. **ADR-P025 keeps the shipped
      raw-`TextInput` `FormField` for V1**, preserving its error border, RHF
      contract, frozen hooks, and the merged `aria-live="polite"` request, and
      **rejects a visual-only error prop for V1** because it would deliver no
      user-visible launch benefit, close no accessibility gate, and serve only an
      internal refactor. Consequence: **two input style families persist through
      V1** and `AppTextInput` stays a staged partial implementation.
      **`aria-live` is not an unblocker.** Revisit only on a supported typed
      upstream capability, an approved localized accessible-copy strategy, or a
      relevant stack upgrade.
   5. **UX-1C-3 — `FormSelect`. Still BLOCKED — for one reason now, not two.**
      Its **selected-chip contrast blocker is CLEARED** (ADR-P022 Addendum A,
      2026-09-16): the chip pairs `primary` with `onPrimary` and measures
      **6.07:1 light / 6.95:1 dark**, and `FormSelect` gained its first
      component spec, covering the selected foreground, the non-colour
      redundancy signals and the radio roles. It **remains blocked** by the
      unresolved required / invalid / group accessibility outcomes — neither
      UX-1B2D, ADR-P024, ADR-P025 nor Addendum A unblocks those.
   6. **UX-1C-4 — Accessible colour foundation. COMPLETE** (ADR-P022
      Addendum A, 2026-09-16). Four light token values, five foreground and
      boundary corrections (two of them previously unrecorded dark-theme
      defects), a
      deterministic both-theme contrast gate with a negative control,
      source-level usage guards, and targeted component regressions.
      Documentation reconciled across ADR-P022, `.ai/08_UI_UX.md` v1.10, this
      entry, `.ai/20_PROGRESS_NONVISUAL.md` and `docs/RELEASE_READINESS.md`.
      **Claims computed WCAG contrast only** — no assistive-technology,
      large-text, dark-mode or on-device visual verification — and it advances
      neither UX-4C nor FEATURE-010's completion.
   7. **UX-5 — all seven REDUCED-family inputs**, including migration of the
      existing uncontrolled workout consumer (the per-set reps editor in
      `WorkoutLogScreen.tsx`). Per-feature authorization, behaviour-visible
      because those inputs gain a 48px floor and a type token. **Confirmed
      unaffected by the error-border blocker** — in `DietaryPreferences.tsx`,
      `RoutineBuilder.tsx` and `WorkoutLogScreen.tsx` the `error` references are
      screen-level messages, not input borders — so **`FormField` is the only
      remaining consumer with an error border**. **COMPLETE 2026-09-28: 7 of
      7** — the Nutrition slice migrated both `DietaryPreferences.tsx` inputs,
      and the Workout slice migrated `RoutineBuilder.tsx` ×1 and
      `WorkoutLogScreen.tsx` ×4, including the uncontrolled per-set reps editor.
4. **UX-2 — Low-fidelity product flows. Status: DELIVERED 2026-08-28 —
   `.ai/17_PRODUCT_FLOWS.md` v1.0.** Onboarding, authentication including
   verification and recovery surfaces, navigation and information architecture,
   workout logging inner loop, nutrition logging, progress. Text specification
   in `.ai/`; no design tooling, no runtime change.
   Every flow is tagged **SHIPPED / TARGET / PROPOSED** against `origin/main`
   `4c319e94`. Boundary facts worth carrying forward: **onboarding does not
   exist** (no surface on `main` — first-run is a dashboard of Data-gap states);
   **password recovery is TARGET**, living in PR #102, not on `main`; **email
   verification is PROPOSED** with no implementation anywhere; navigation is
   **hub-and-spoke, not tabs**. The specification reuses the eight ADR-P022
   canonical states rather than defining new ones, and records accessibility as
   **intent only** — ADR-P023/P024 outcomes stay unverified pending the manual
   VoiceOver / TalkBack / browser-AT pass, which remains unscheduled. It also
   records a live defect: `EvaluationHistory` is imported by no route and pushes
   to the non-existent `/evaluation-edit`.
   Two blocking decisions are handed to UX-3: onboarding **advisory vs
   blocking**, and **hub-and-spoke vs tabs**.
5. **UX-3 — High-fidelity specifications. Status: Proposed.** Per-screen
   blueprints, state matrices, EN/ES copy decks, accessibility annotations,
   motion specifications.
   **UX-3A is DECIDED (ADR-P027, Accepted 2026-08-28)** — the two blocking
   decisions UX-2 handed forward are resolved: onboarding is **advisory**
   (a dashboard checklist reusing existing Data-gap routing, **no onboarding
   routes**), and V1 **keeps hub-and-spoke** with a direct `/food-log` shortcut
   approved for UX-4A. **Bottom tabs are deferred, not unavailable** — they need
   no new dependency (`expo-router@57` vendors bottom-tabs), but activating the
   Selected-navigation `accent` role would land V1 on an unresolved **2.998:1**
   AA failure. **That last clause no longer holds** — the light `accent` is
   `#007A79` at 5.17:1 since ADR-P022 Addendum A (2026-09-16). **ADR-P027 is
   not reopened:** hub-and-spoke is retained, bottom tabs stay deferred, and no
   revisit trigger fires. This is an evidence correction to supporting
   rationale, exactly as the UX-3D F-2 correction was.
   `.ai/17_PRODUCT_FLOWS.md` v1.1 reconciles Flow 1 and Flow 3.
   ADR-P027 changed **no runtime**; the checklist and the shortcut are approved
   in principle and remain **PROPOSED until implemented**.
   Remaining UX-3 specification slices, in order:
   - **UX-3B — Per-screen state matrices. DELIVERED as a documentation
     candidate** (`.ai/18_SCREEN_STATE_MATRICES.md` v1.1, audited against
     `origin/main` `fb02097593ff9a2735f54620d6350d880cf3a030`). Binds **ten
     state-bearing surfaces — seven feature screens plus three independently
     stateful embedded surfaces** — to their exact subset of the eight ADR-P022
     canonical states, each with trigger, source state, rendered treatment, exit
     condition, platform scope and code/test/localization evidence. The route
     session gate is documented as a **cross-cutting pre-screen phase** and is
     **not** counted, because it enters none of the eight. Food Log's sync banner
     and item chips are treatments inside the Food Log matrix, not a separate
     surface. **Changed no runtime.**
     - **Status taxonomy:** SHIPPED · SHIPPED — non-conformant · PROPOSED
       (applicable but unimplemented, always with a named backlog owner) · n/a
       (genuinely not applicable, always justified). `n/a` is never used for a
       gap. **Seven** PROPOSED treatments and **one** non-conformant treatment
       were recorded, every one with a named owner — BUG-008 ×1, BUG-009 ×1,
       BUG-011 ×5, BUG-007 ×1. **BUG-007 and BUG-008 have since shipped**,
       leaving **six** PROPOSED and **no** non-conformant treatments in
       `.ai/18_SCREEN_STATE_MATRICES.md` v1.5.
     - **Eight findings, C-1 … C-8.** Four were documentation contradictions and
       are **reconciled** in this change (C-1, C-2, C-6, C-7); four are runtime
       defects and remain open as **BUG-007** … **BUG-010**. None needs a new
       ADR: each violates a rule ADR-P022's state model already fixes.
     - **C-6 resolved by owner direction.** Counting the complete dashboard
       composition consistently — including the embedded treatments already
       counted for its sync states — the dashboard reaches **seven of eight**;
       Empty is the only absent state. A narrow factual correction was applied to
       **ADR-P027** Decision 3 (six → seven, Data-gap added to its enumeration)
       and to `.ai/17_PRODUCT_FLOWS.md` §Flow 3 and §Flow 4. This is an
       **evidence correction to supporting rationale, not a change to ADR-P027's
       navigation decision** — hub-and-spoke is still retained, tabs are still
       deferred, and no revisit trigger is affected.
     - **C-7 reconciled.** `.ai/06_MOBILE.md` v1.1 replaces the obsolete
       "Loading / Empty / Offline / Success / Failure / Permission denied" list
       with the requirement that each screen handle its **applicable subset** of
       the eight canonical states, pointing at `.ai/08_UI_UX.md` and the
       matrices. No new state was created, and no screen must implement all
       eight.
     - **C-1 and C-2 reconciled as documentation, not closed as behaviour.**
       `.ai/17_PRODUCT_FLOWS.md` v1.2 removes the Offline claim from Flow 5 and
       the Offline + Pending-sync claims from Flow 7. The **coverage gaps** they
       exposed are separate and remain open as **BUG-011**. The Offline half is
       *not* a coverage gap: no authoritative connectivity signal is exposed to
       those surfaces at this commit, so there is nothing for them to render —
       recorded as justified `n/a`, describing what they currently receive.
     - **BUG-011** and **BUG-012** were opened by this audit for the two
       state-model gaps that are missing behaviour rather than wrong behaviour.
   - **UX-3C — EN/ES copy decks. DELIVERED as a documentation candidate**
     (`.ai/19_COPY_DECKS.md` v1.0, audited against `origin/main`
     `a24b4b69f477028cbc5022186773486b4f2f1a14`). Ratifies the exact shipped
     state copy across Dashboard, Workout Log, Nutrition and Progress; defines
     **33 PROPOSED keys** split among BUG-007/008/009/010/011 and UX-4A/4B;
     specifies the advisory first-run checklist and direct Food Log shortcut;
     and preserves exact status boundaries. It adds **no runtime or catalogue
     key**, invents no conflict-resolution flow, leaves progress-chart
     equivalence to UX-3D, defers recovery until PR #102 merges, and leaves
     verification copy behind ADR-P026 Vertical 2 authorization.
   - **UX-3D — Progress-chart non-visual equivalent. SHIPPED** — specification
     delivered as `.ai/20_PROGRESS_NONVISUAL.md` (audited against `origin/main`
     `d41efc69df4a48c0b0fb4f4ca2ad8884c6e648b7`), then implemented in two
     passes: **R-1/R-2 by BUG-013** on 2026-09-04 (PR #133) and **R-3…R-14** on
     2026-09-07 against `b5deac00dc89d2bf31dfec17aba83c0a748180ac`. The
     specification is now **v1.1**, reconciled to the shipped code. The audit
     below describes the document as delivered; the implementation record
     follows it. Audits
     what the three trend charts and the weekly snapshot summary communicate
     visually, then specifies the non-visual equivalent: grouping, reading and
     focus order, per-point labels, units, period type, window honesty, dynamic
     updates, maximum Spanish text scale and native/Web expectation. As a
     document it added **no runtime, catalogue key, test, asset or dependency**,
     and created no ADR.
     - A **partial equivalent is already SHIPPED** — `TrendBars` always renders a
       latest / range / direction summary and a per-bar accessibility label. UX-3D
       closes four gaps rather than starting from nothing: ordering, count and
       window, period type, and series identity at point level.
     - **No unsafe nested accessibility.** Per the React Native accessibility
       documentation, an accessible `View` groups its children and stops them
       being separately selectable, and nested accessibility elements are not
       reliably reachable on iOS. The specification therefore marks no
       container accessible when it owns independently traversable descendants.
       Individual bars remain separate leaves; each metric row is one intentional
       accessible leaf combining only its own label/value text. Meaning is also
       carried by document order plus visible text. **R-12** guards this boundary.
     - **`WeeklySnapshotSummary` needs no separate alternative rendering** — it is
       text-first, with the deload flag as text and nulls as an em dash — but it
       is **not semantically complete**: a `null` metric must announce localized
       "not recorded" rather than "dash", the newest-first earlier-weeks order
       must be stated, and the metric rows must be individually accessible.
     - **Window truncation is a sighted-user problem too**, so the shown-count
       descriptor and the truncation notice are **visible** text, not an
       accessibility-only affordance.
     - **Seven keys**, worded in `.ai/19_COPY_DECKS.md` §Progress — five for the
       trend series, two for the weekly summary. Proposed and absent from both
       696-key catalogues when audited; **shipped 2026-09-07** at exactly those
       values, EN/ES parity preserved. `progress.weekly.weekOf` and
       `progress.weekly.earlierWeeks` are reused rather than duplicated. Three
       keys from an earlier draft were **dropped** once the no-nesting rule
       removed the wrappers they would have named, rather than being kept as dead
       copy.
     - **F-1 → BUG-013. Fixed 2026-09-04.** The per-bar accessible label exposed
       a raw `YYYY-MM-DD` — the only unlocalized date on the Progress surface,
       and one only assistive-technology users reach. Point labels are now
       localized, and weekly-volume points carry the `weekOf` prefix.
     - **Implementation — R-3…R-14, 2026-09-07.** Extends the two existing
       presentational components, corrects two wrapper labels on the screen, and
       adds the seven catalogue keys; **no new component, prop, dependency,
       route, state, calculation or platform branch**. `TrendBars` gains a
       visible series descriptor (title, shown count with one/many grammar,
       oldest → newest order), a conditional visible window notice, a
       series-title prefix on every per-bar label and a text latest marker.
       `WeeklySnapshotSummary` gains accessible metric-row leaves whose two
       `Text` children are explicitly `accessible={false}` (React Native `Text`
       is an accessibility element by default), the localized `notRecorded`
       announced value where `—` is still shown, and the `newestFirst` suffix on
       the earlier-weeks heading.
       - **`ProgressScreen.tsx` did change**, correcting an earlier revision of
         this entry that claimed it needed none. Its date formatting and
         `weekOf` prefix are untouched — BUG-013 already resolves those — but the
         **Trends and Weekly `Card` wrappers each carried an
         `accessibilityLabel`**, and a labelled ancestor is a named accessibility
         element competing with the bars and metric rows beneath it for the
         accessible name. Both labels are removed; each `Card` already renders
         that exact string as a visible title, so nothing is lost. The **Latest**
         card keeps its label (it wraps no traversable leaf) and the shared
         `Card` primitive is unchanged (it never sets `accessible`; this is a
         call-site correction, not a design-system change).
       - **Two specified props did not ship**, recorded in
         `.ai/20_PROGRESS_NONVISUAL.md` §Prop reconciliation. `totalCount` would
         have had to equal `data.length`, which `TrendBars` already holds because
         it owns the windowing — a second source of truth whose only possible
         divergence is a dishonest notice. `period` would have duplicated or
         relocated the `weekOf` prefix that BUG-013 already resolves at the
         mapping site. Both behaviours (**R-2**, **R-6**) are unchanged and
         asserted.
       - **Coverage:** all fourteen requirements, in **EN and ES**, across the
         three specs (27 + 21 + 40 = 88 tests). Reverting all three
         implementation files while keeping the specs fails **39** assertions, so
         none passes vacuously; restoring either `Card` wrapper label, or
         dropping the explicit `accessible={false}` from the metric-row
         children, each fails on its own. **R-12** now walks every ancestor of
         every leaf and requires both `accessible !== true` and
         `accessibilityLabel === undefined`. The existing point-label assertions
         were made stricter, never weakened.
       - **No accessibility outcome is claimed.** Structure is what a component
         test can verify; announcement, traversal order, intelligibility and
         large-text results stay **unverified** until **UX-4C**, which remains
         open and unrun. The `accent` question (F-2 / ADR-P022) is untouched,
         and no live region or imperative announcement was introduced — the
         codebase still has **zero** of each.
     - **F-2 — the `accent` role is in use.** `theme.colors.accent` has exactly
       one consumer, `TrendBars.tsx:113` (the latest bar). **ADR-P027**'s
       consequence bullet said it "remains unused"; that clause is corrected.
       Its conclusion is unchanged — ADR-P022's accent question stays open — and
       **no new ADR is required**, because that decision gate already exists.
     - **Platform.** The component contract is platform-neutral — no
       `Platform.OS` branch — while the public V1 product path is native-only,
       because Web terminates at Web unavailable (ADR-P019). Browser AT is `n/a`
       for the product path; that is a reachability statement, not a claim that
       the equivalent works on Web.
     - **Equivalent ≠ outcome.** No VoiceOver, TalkBack, browser-AT, visual or
       large-text result is claimed; all remain unverified until **UX-4C**. The
       no-nesting rule reduces a documented risk; it does not prove the safe
       pattern works.
6. **UX-4 — Authentication / onboarding / dashboard pilot. Status: Proposed.**
   First applied surfaces. **Note:** ADR-P027 defers the tab shell, so the
   selected-navigation accent role still has nowhere to live in V1 — that
   sentence in earlier revisions of this list anticipated tabs that are now
   deferred. Slices, in order, none implemented:
   - **UX-4A — `/food-log` dashboard shortcut. SHIPPED** (PR #110, merged
     `5643303a7d173690fba5921e4c97c737288e5f00`). Reduces the daily food-logging
     loop from three pushes to one and returns the product to its own documented
     three-level limit. Touched `DashboardScreen.tsx`, its spec and the EN/ES
     resources — 4 files, +28/−0. Additive: the targets → plan → food-log chain
     is preserved.
   - **UX-4B — First-run checklist card. SHIPPED.** Implements the advisory
     onboarding shape decided by **ADR-P027 Decision 1**, reusing `resolveGapFix`
     and the existing gap sets. **No new route, no persistence, no dismissal
     control** — ADR-P027 leaves dismissal semantics undecided, so none is
     invented.
     - `OnboardingChecklistCard` becomes the **Data-gap treatment on the
       first-run branch** (`status === 'empty'`), where the assessment cannot
       compute yet. The `status === 'ready'` branch keeps `DataGapCard`
       unchanged, so a partially-configured account with an assessment still
       gets the detailed per-gap list.
     - The five gap ids group into the **three copy-level steps** UX-3C
       specified, without changing any routing. `default-sex` stays out: it has
       no entry screen in `resolveGapFix`, so it is not a step a user can
       complete.
     - **Only outstanding steps render a row**; completion is carried by the
       text line "{completed} of {total} complete". This keeps the slice inside
       UX-3C's approved 7 keys and invents no status word, at the cost of the
       list shrinking as it is completed. A per-step "done"/"to do" tag would
       need 2 new keys and is a UX-3C decision, not a UX-4B one.
     - The 7 `dashboard.onboarding.*` keys move **PROPOSED → SHIPPED**;
       catalogues go 698 → **705 / 705**, parity preserved.
   - **UX-4B-1 — Native and mobile identity. Done (2026-10-06).**
     Implements **ADR-P028** (Accepted 2026-08-31) slice **5a**: display name →
     `AppFitnessRD`, `expo.android.package` → and a new
     `expo.ios.bundleIdentifier` → `com.appfitnessrd.mobile`. Preserves the
     `appfitness` slug and scheme, the EAS owner and project ID, and every
     repository, Railway, database and internal name.
     - **What it blocks, precisely:** Expo documents that EAS CLI *"will prompt
       you to specify"* a missing `ios.bundleIdentifier` at first build
       (<https://docs.expo.dev/build-reference/build-configuration/>), so it is
       wrong to say no iOS build is possible. What is missing is a
       **predeclared, owner-approved iOS identity in the app config** — without
       it a UX-4C artifact is not deterministic, reviewable or traceable to a
       decision.
     - **Validation is non-mutating.** Confirm the identifiers through a resolved
       Expo-config read; **do not run a build to reconfirm documented prompt
       behaviour.** Credential, app-registration and build creation remain
       separately authorized and are out of this slice.
     - **Implementation inventory correction (2026-10-06):** the accepted
       38/32/2 inventory described the 2026-08-31 tree. At implementation the
       same surface class had grown to **56 production-copy sites** (27 EN +
       27 ES values and 2 headline literals), **30 directly dependent assertion
       literals across 14 spec files**, and **27 Maestro flows** carrying the
       Android app id, 5 of which also asserted the old visible brand. All moved
       together. `theme-capture.mjs` moved to the new app id too. A new source
       guard pins the name, both native ids, the preserved slug/scheme/owner/EAS
       project, both catalogues, the two direct headings and every Maestro app
       id. No infrastructure rename or historical rewrite was made.
     - **Existing internal Android installs must be uninstalled and reinstalled**;
       device-local SQLite and SecureStore data will not migrate. Acceptable
       pre-publication only.
     - **External gates, not assumed:** identifier availability on Google Play and
       Apple, developer-account enrolment, and trademark clearance for
       `AppFitnessRD` must each be checked by a human against the live consoles
       before the first store registration or upload.
   - **UX-4B-2 — Legal draft branding. Implemented 2026-09-04.** ADR-P028 slice
     **5b**: updated **every current product-name reference** in the five
     `docs/legal/` drafts (Privacy Policy, Terms of Use,
     Health Disclaimer, Play Data Safety, Data Inventory) — titles **and** body
     prose, not the titles alone: **10 occurrences** across the five files, the
     real count at implementation time. **Legal meaning, DRAFT status, dates,
     `[PLACEHOLDER]` effective dates, the privacy contact address and all
     non-brand wording are preserved verbatim** — every changed line is a brand
     rename and nothing else. The drafts now carry the commercial name a store
     reviewer reads. **This clears the branding blocker only**: the drafts remain
     **DRAFT**, legal review is **not** claimed, and store readiness is
     **unchanged** — see the release gates.
   - **UX-4B-3 — Branded email copy. Implemented and merged through PR #102**
     (merge commit `724a18e7`). It gated enabling or sending recovery email;
     that gate is satisfied. ADR-P028 slice **5c**:
     reconcile the password-recovery email copy carried by **PR #102**. The brand
     surfaces are exactly the **EN/ES subjects, bodies and sign-offs** — the
     pre-rename text was *"The AppFitness team"* / *"El equipo de AppFitness"*.
     - **Correction (2026-08-31): the sender is not a brand surface.** An earlier
       revision of this entry and of ADR-P028 slice 5c listed the
       `MAIL_FROM_ADDRESS` display name. **That surface does not exist.**
       Verified read-only against PR #102 at `aea1778`:
       `MAIL_FROM_ADDRESS` is **one bare mailbox**; `parseFromAddress` throws
       *"Expected a single bare address"* for anything else; `api/DEPLOYMENT.md`
       records "Display names and lists are rejected"; a negative test asserts
       the rejection; and `api/.env.example` defines no `MAIL_` variables.
       **Display names and recipient lists are rejected by design**, and no slice
       may add one without separately authorizing a change to that contract.
     - **Implementation:** commit `aea1778` on
       `codex/auth-password-recovery-v1` — 6 files, +12/−12, every changed line a
       brand-token-only substitution. **Merged to `main` in PR #102's merge
       commit `724a18e7`**, where the branded EN/ES subjects, bodies and
       sign-offs are present.
     - **Sequencing, as delivered:** a follow-up commit on PR #102's existing
       branch, before that PR was merged, so branded copy never reaches `main`
       under the old name.
     - **Binding deadline — met:** the branded copy reached `main` in
       `724a18e7`, so this slice no longer gates anything. This records the copy
       only and asserts nothing about mail configuration, delivery or release
       readiness.
     - This correction changes no sender configuration, mail delivery, Postmark,
       DNS, recovery behaviour or security control. ADR-P028 inspected PR #102
       read-only and modified nothing in it.
   - **UX-4B-4 — API Swagger branding. Implemented 2026-09-04.** ADR-P028 slice
     **5d**: updated **both** current public branding occurrences in
     `api/src/config/api-docs.config.ts` — `.setTitle('AppFitnessRD API')` and
     the `.setDescription(...)` text. The re-check the previous entry called for
     was performed: `api-docs.config.spec.ts` still stubs `setTitle`/
     `setDescription` as zero-argument methods that assert nothing, and no other
     spec or e2e test references either string, so **no test assertion needed
     changing**. **No API behaviour and no hosted-doc exposure change** — the
     `isApiDocsEnabled` gate is untouched, and both Railway tiers still run with
     the flag unset, so the renamed title is not served anywhere today.
     **Dormant surfaces are excluded** from every slice above: the `client/` Web
     SPA (9 files) and `server/` email service are legacy migration sources that
     no CI job builds. Renaming them would edit dead code; their branding belongs
     to any future revival.
   - **UX-4C — Manual AT verification pass.** VoiceOver, TalkBack and browser-AT,
     recorded per surface. **Until this runs, no accessibility outcome anywhere
     in the UX stream may be reported as satisfied** (ADR-P023 / ADR-P024).
     **The repository identity blocker UX-4B-1 is closed.** UX-4C still needs a
     build carrying that identity and the manual iOS/VoiceOver, Android/TalkBack
     and browser-AT passes; no accessibility outcome is claimed by the rename.
     **Status: PARTIAL.** The non-Apple half ran on 2026-10-08; see
     *UX-4C non-Apple campaign (2026-10-08)* below. A browser screen-reader
     pass (NVDA 2026.2 + Chrome, EN/ES, sign-in and password recovery only)
     ran on 2026-10-14, 10-15, 10-16 and 10-19; see *UX-4C browser-AT campaign*
     below. **VoiceOver/iOS is NOT RUN**, and no other browser or screen reader
     has run, so UX-4C stays open and no gate closes. *(Status audited against
     `main` `27e3157` on 2026-10-19.)*

**UX-4C non-Apple campaign (2026-10-08) — PARTIAL.**
Setup:
- Android 15 emulator (`google_apis`, x86_64) with the locally built debug APK
  and a disposable local API and database. No external service was used.
- Real TalkBack, its speech read from TalkBack's own verbose log, and keyboard
  focus read from the accessibility tree.
- JS from the ADR-P033 icon candidate (`main` `5fe1d15` + the AppIcon pilot).
  Every defect below was reproduced against an unchanged `5fe1d15` bundle.
- Web: the static Web export in headless Chrome, keys sent through Chrome's own
  input pipeline.

**Run:**
- **TalkBack (EN, plus an ES subset):**
  - sign-in and the create-account toggle; dashboard and onboarding checklist;
  - nutrition, nutrition plan, food log and dietary preferences;
  - routines, workout log and exercises; progress;
  - sync conflicts (empty state) and subscription (provider disabled);
  - profile, goal, and evaluation and limitations;
  - account deletion, without typing the phrase.
- **Keyboard:** Tab and Shift+Tab order, Enter activation, and the system Back
  shortcut on the same screens.
- **Large text:** 1.5x and 2.0x for the dashboard, goal and account deletion,
  light and dark, EN and ES.
- **Web:** Tab and Shift+Tab, focus visibility, Enter and Space activation, and
  error states on `/forgot-password`, `/reset-password` (with and without a
  token) and `/verify-email` (with and without a token).

**Observed, not a claim of conformance:**
- **Names, roles and states.** TalkBack announces explicit labels with their
  roles and states:
  - *Button*, *Radio button* with *selected*, *Check box* with *checked*/*not
    checked*, and *Edit box*;
  - Spanish labels are localized (TalkBack's role words stay in its own system
    language);
  - no icon ligature word is spoken.
- **Keyboard order** is logical on every screen tested. Controls below the fold
  are reached by scrolling into view. A disabled button is skipped.
- **Back.** The native header back button is **not** in the Tab order. The
  system keyboard Back shortcut (Meta+Backspace) navigates back.
- **Large text.** No clipping, overlap, unreachable control or lost content at
  1.5x or 2.0x on the screens captured. The native header title does not grow
  with the font scale.
- **Destructive confirmation.** *Delete my account* stays disabled until the
  phrase is typed. *Cancel* and the confirmation field are labelled.
- **Web focus.** Every focus stop on the three portals shows a visible focus
  indicator and matches `:focus-visible`. Tab order is logical and there is no
  keyboard trap. Enter and Space activate buttons. An empty submit keeps focus
  on the button and writes the error into a polite live region.
- **Defects:** BUG-033, BUG-034, BUG-035 (all **pre-existing**). One minor
  naming observation: the *Create a local account* / *Use existing account*
  toggle is named *Switch authentication mode*, which does not contain its
  visible text.
- **Follow-up, same day (owner-authorized):**
  - **BUG-034 Done:** Android announces inline field errors and error
    Banners.
  - **BUG-033 partially fixed:** `FormField` only; `AppTextInput` sites stay
    open. **Completed 2026-10-09** (owner Option B): Done for Android input
    naming across `FormField` and every direct `AppTextInput`.
  - **BUG-036 Done:** the toggle is now named by its visible text.
  - **BUG-037 recorded:** the sign-in focus jump. **Done on Android on
    2026-10-12 (owner Option A); see §BUG-037.**
  - **BUG-035 Done on Web on 2026-10-09 (owner Option 1); see §BUG-035.**

**Not run, and not claimed:**
- VoiceOver and every iOS announcement.
- A browser screen reader: NVDA is not installed, and Windows Narrator's speech
  could not be captured.
- Programmatic invalid, programmatic required and field-to-error association.
  The Web DOM confirms that none is exposed today (ADR-P023).
- **All five accessibility release-review gates stay open.**

**UX-4C browser-AT campaign (2026-10-14 to 2026-10-19, Runs 1–4) — PARTIAL.**
Setup:
- NVDA 2026.2 (portable) with Chrome Incognito, using an isolated profile.
  Speech was read from NVDA's Speech Viewer, and keys were real Windows input.
- Run 1 on `main` `527c302`; Runs 2–4 exercised the BUG-038 and BUG-039 fix
  candidates (see §BUG-038 and §BUG-039). Served on Web by Metro. A local
  mock auth API was used (Railway Development does not allow the
  `localhost:8083` origin). Synthetic data only.
- English and Spanish, covering sign-in and password recovery.

**Run 1 (2026-10-14, `527c302`), observed:**
- Field and button names and roles are correct, and the auth-mode toggle is
  named by its text.
- The busy Sign-in button is announced *"busy"*, keeps focus, and sends one
  request.
- On recovery success, focus moves to *Back to sign in*. Non-error Banners are
  not announced.
- **Defects:**
  - **BUG-038:** no Web error was announced, neither the sign-in error
    Banner nor the recovery inline error.
  - **BUG-039:** the language radios are always read *"not checked"*.

**Run 2 (2026-10-15, BUG-038 Option 2):** all six owner checks passed in EN
and ES, but the mounted-Banner transition gate then **failed** in EN (a Banner
mounted as a non-error never announced a later error). Option 2 was rejected.

**Run 3 (2026-10-16, owner-authorized BUG-038 design):** all six owner checks
and the mounted-Banner transition gate pass in EN and ES. See §BUG-038.

**Run 4 (2026-10-19, BUG-039 candidate, `/sign-in` language radios):** checked
state, Space and Enter activation, focus and single announcements pass in EN
and ES. See §BUG-039.

**Observed, not fixed:** the recovery screen's header back link is read
*"Iniciar sesión, back"* in Spanish, which mixes in an English *"back"*.

**Not run, and not claimed:** VoiceOver/iOS, any other browser or screen reader,
error paths other than sign-in and recovery, and programmatic invalid, required
or field-to-error association. **All five accessibility release-review gates
stay open.**

7. **UX-5 — Progressive feature migration. Status: Done (7 of 7 REDUCED
   inputs, 2026-09-28).** One feature per slice, behaviour preserved, with
   bilingual, dark-theme and large-text device verification per slice. No
   assistive-technology outcome is claimed.
   - **Nutrition slice — Done (2026-09-28).** Both `DietaryPreferences.tsx`
     inputs (food search, optional note) render through `AppTextInput`; closes
     **BUG-027**. See §BUG-027 and `.ai/08_UI_UX.md` v1.16.
   - **Workout slice — Done (2026-09-28).** `routine-name`, `workout-name`,
     `set-reps-input` and `set-weight-input` use the controlled model. The
     per-set reps editor `set-reps-${set.id}` uses the uncontrolled
     commit-on-end model and still commits once, on end editing. The paired
     new-set inputs stay side by side at equal width while both placeholders
     fit, and stack otherwise (owner-approved Option A). This fixed a
     Spanish 2.0× clip of "Repeticiones" that the migration had introduced.
     `AppTextInput`'s API, shared tokens and copy are unchanged, and the
     catalogues stay at 1068 / 1068.
     - **Regression coverage:**
       - `RoutineBuilder.spec.tsx`: 7 tests.
       - `WorkoutLogScreen.spec.tsx`: 22 tests. They cover frozen hooks and
         names in EN and ES, placeholders, numeric keyboards, controlled
         round-trips, create/start/add success and failure, the
         FULL-family floor, fill, type and focus, paired side-by-side and
         stacked layouts, the reps editor's compact wrapper, and
         `defaultValue` with no live change handler and exactly one commit
         on end editing.
       - `shared/presentation/ux5-inputs.source.spec.ts`: a guard bounded
         to the three UX-5 files, with a negative control.
     - **Negative checks:**
       - Reverting any one of the five migrations fails 4–6 focused tests.
       - Forcing the pair side by side fails 2.
     - **Emulator gate:** 12 combinations and 60 captures pass (see
       `.ai/08_UI_UX.md` v1.17). Found there, and left out of scope:
       **BUG-029**.

### Acceptance Criteria

- [x] Owner approves a named visual direction before any visual code is written.
      (`Confident Clarity` accepted 2026-08-24 via ADR-P022.)
- [x] The visual foundation is recorded with reproducible contrast evidence and
      honest pass/fail verdicts. (UX-1B1, `.ai/08_UI_UX.md` v1.2.)
- [ ] Component and state contracts are frozen before component code is written.
- [ ] Shared components satisfy their contracts, including contrast in both
      themes and non-colour redundancy for selected/success/warning/error.
- [x] The five light-theme AA failing pairs across four roles (`primary` on
      `surface` and on `surfaceVariant`, `onPrimary` on `primary`, `warning`,
      `accent`) are resolved by an authorized token-value decision, or recorded as
      accepted exceptions with the exemption cited.
      (**ADR-P022 Addendum A, 2026-09-16** — resolved by token-value change,
      together with the two further failures the audit found (`success` and
      `warning` on `background`) and the five pairing/boundary defects. Every remaining
      exempt pairing cites its WCAG exception. Continuously re-measured by
      `mobile/src/shared/theme/contrast.spec.ts`. **This criterion covers
      computed contrast only** — it is not an accessibility outcome and does not
      advance UX-4C.)
- [ ] Inter delivery, the Material Symbols cross-platform delivery mechanism
      (including reconciling the `.ai/02_TECH_STACK.md` icon entry and an
      ADR/technology update if the choice falls outside the approved stack),
      motion adoption, and the dark surface-tint ramp each land under their own
      authorization.
- [ ] Programmatic **required** and **invalid** exposure on native iOS and
      Android is either resolved by a supported mechanism or consciously accepted
      as an exception at the **V1 accessibility release-review gate** (ADR-P023).
      Programmatic **disabled** exposure is implemented and tested on every
      platform.
- [ ] No accessibility outcome is reported as satisfied on the strength of a unit
      or component test alone; announced states are confirmed by manual VoiceOver,
      TalkBack, and browser-AT verification, recorded per surface.
- [ ] Every migrated surface is verified in Spanish and English, in light and
      dark, at default and large text scale.
- [ ] No feature loses behaviour, offline-first guarantees, or its
      "unavailable on Web" state during migration.

### Technical Notes

`Confident Clarity` extends ADR-0010; it does not supersede it. The energy accent
is carried by the existing `accent` semantic role, so no new colour role is
introduced. The accent is bounded by **meaning** — achievements, positive progress
deltas, the primary action, selected navigation — and is forbidden on neutral
information, ordinary containers, warnings, and errors.

**`primary` versus `accent` (ADR-P022 Decision 5a).** `primary` / `onPrimary` is
the canonical pair for a filled primary CTA; `accent` never replaces it, and must
never become a CTA background or label. Accent on a primary action is subordinate,
non-exclusive emphasis only, and the CTA must remain recognizable without it.
**There is no shipped `onAccent` role and none is introduced here.**

~~The accent is currently **unusable in the light theme**~~ — **RESOLVED
2026-09-16 (ADR-P022 Addendum A).** The light `accent` is `#007A79`, measuring
5.17:1 on `surface`, 4.94:1 on `background` and 4.57:1 on `surfaceVariant` —
text AA on every ground, not merely the 3:1 non-text bar. **UX-1C may now ship an
accent-bearing surface in light mode** for achievements, positive progress deltas
and selected navigation.

**Accent emphasis on a primary action is STILL blocked, in both themes.**
Decision 5a required an approved accent *value* **and** an approved accent
foreground/background *pairing*. Only the value is approved: there is **no
shipped `onAccent` role**, the addendum neither introduced nor approved one, and
adding a colour role was outside its authority. The block stays symmetric so the
semantic rule is identical across themes.

**UX-1B2A light-theme blockers — CLOSED 2026-09-16 (ADR-P022 Addendum A).** The
four bullets below are the historical record; all four pairs now pass —
`onPrimary` on `primary` 6.07:1, `primary` on `surfaceVariant` 5.36:1,
`primary` on `surface` 6.07:1, `warning` on `surfaceVariant` 5.35:1. **The
sequencing consequence is lifted:** an action-bearing state form is no longer
blocked *by contrast* in the light theme. It may still be blocked by the
input-accessibility gates, and **nothing may be declared AA-complete on computed
contrast alone — UX-4C is open and unrun.**

Four of the five recorded failing pairs land directly on the state surfaces
UX-1B2A specifies (detail in `.ai/08_UI_UX.md` §Impact on the canonical state
UI):

- `EmptyState`'s creation action and `ErrorState`'s retry are **blocked from AA
  completion** — a filled primary action fails AA in the light theme, and a
  text-style action fails too, so there is no in-palette escape.
- `WebUnavailableNotice` inherits an **existing** failure: the shipped `Banner`
  info tone renders its title in a role/size combination that fails AA in the
  light theme, on all 12 surfaces that use it today.
- `SyncStatusHint`'s **conflict** variant uses the warning role, also a recorded
  light-theme failure. Its pending variant is unblocked.
- The accent is **not used by any UX-1B2A contract**, so the accent block does not
  gate this work.

Consequence for UX-1C (**historical — that decision has since been taken**): the
copy-only state forms may proceed; no action-bearing state form may be declared
AA-complete in the light theme until the owner-gated token-value decision in the
acceptance criteria above is taken. It landed on 2026-09-16, so the **contrast**
half of this constraint is discharged; the input-accessibility gates and the
unrun UX-4C pass are untouched.

**UX-1B2B usage-level contrast findings — OPEN, tracked separately from the five.**
The five failing pairs above are the **original owner-gated token set** (five
light-theme pairs across four foreground roles). The UX-1B2B audit found **three
additional failing role/background pairings** that are **usage errors, not
token-value defects** — two light-theme placeholder pairings and one dark-theme
selected-chip pairing. They must not be folded into the count of five. Detail in
`.ai/08_UI_UX.md` §Usage-level contrast findings.

1. **Selected-chip foreground misuse.** Four shipped choice surfaces (the shared
   `FormSelect` plus three feature choice rows) fill with `primary` but render the
   label through the default text tone, resolving to `onSurface`: **4.84:1 in
   light (passes) but 1.42:1 in dark (fails)**. Pairing `primary` with `onPrimary`
   — as the language selector and `AppButton` already do — fixes dark (6.95:1) but
   lands on the already-recorded light failure (3.53:1). **Therefore the selected
   `FormSelect` state cannot be declared AA-complete in both themes until the
   existing owner-gated `primary`/`onPrimary` decision resolves.** No alternative
   fill or new token is chosen.
2. **Placeholder role misuse.** `outline` as placeholder **text** fails in light —
   3.96:1 on `surfaceVariant` and 4.49:1 on `surface` (WCAG ratios are not rounded
   upward). `outline` stays valid for non-text borders at 3:1. `onSurfaceVariant`
   is the canonical placeholder-text role and passes at 8.23:1. Six of eight
   shipped placeholder sites use `outline`.

**No code is fixed by UX-1B2B**; both findings are documentation-only records.

> **FIXED IN CODE 2026-09-16 (ADR-P022 Addendum A Decision 2).** All four
> selected-chip sites now use `onPrimary` (dark 1.42 → **6.95:1**; light
> **6.07:1** after the token change), and all six placeholder sites now use
> `onSurfaceVariant` (**9.33:1** on `surface`). `outline` is unchanged on every
> border. Both are enforced by
> `mobile/src/shared/theme/color-usage.source.spec.ts` plus targeted component
> regressions, so neither can return silently.

**UX-1B2C additional usage-level contrast findings — OPEN.** The primitive audit
measured every tone/ground pairing the five shipped primitives actually produce
and found **exactly three more** light-theme pairings, all on grounds not
previously measured. Detail in `.ai/08_UI_UX.md` §Usage-level contrast findings
(UX-1B2C).

1. **`primary` on `background` — 3.38:1.** Lands on the `AppButton` `text`
   variant when it sits directly on a `Screen` ground (16 shipped `text` usages).
2. **`warning` on `surfaceVariant` — 3.74:1.** Lands on the `Banner` `warning`
   title (9 usages).
3. **`success` on `surfaceVariant` — 4.04:1.** Lands on the `Banner` `success`
   title (2 usages).

**Corrected running totals:** **five** original owner-gated token pairs, plus
**six** additional usage-level pairings (three from UX-1B2B and three from
UX-1B2C).

**Counting correction:** the `Banner` `info` title (`primary` on `surfaceVariant`,
3.12:1) is an **application of one of the original five owner-gated pairs**, not
an additional usage finding, and must **not** be counted twice.

Also recorded: `success` on `surface` remains a narrow pass at 4.58:1, which does
**not** imply it passes on `surfaceVariant`; all relevant dark-theme text pairings
pass across all five primitives; `AppButton` disabled composites (1.99:1 light /
3.35:1 dark) are **WCAG-exempt for inactive controls but remain a usability
concern**; the weak `Card` boundary is **exempt only while decorative** and needs
reassessment if it becomes semantically necessary or interactive. **No candidate
token, replacement pairing, or runtime remedy is approved, and no code or token
value is changed.**

**UX-1B2D native input-accessibility limitation — OPEN, and a V1
release-review gate.** Separate from every contrast item above; this one is a
**platform capability gap**, not a token or pairing question. Verified read-only
before any runtime code, against the versions `mobile/package-lock.json` resolves:
`react-native@0.86.2`, `react-native-web@0.21.2`, `expo@57.0.13`.

- **Disabled — available.** `accessibilityState={{ disabled }}` plus
  `editable={false}` works on iOS, Android, and Web. Not deferred; remains
  required and tested.
- **Required and invalid — unavailable on native.** React Native's
  `AccessibilityState` declares only `disabled`, `selected`, `checked`, `busy`,
  `expanded`; there is no typed `invalid`/`required` prop and no
  error-message-association prop. `react-native-web` forwards `aria-invalid` and
  `aria-required` to the DOM — a **Web runtime** capability that **does not exist
  on native** and must never be described as cross-platform.
- **Consequence.** `AppTextInput` is **not contract-complete** after UX-1C-1;
  `FormField`'s required/invalid outcomes **cannot be declared complete**; and
  `FormSelect` outcomes (e) and (f) stay unsatisfied. Screen-reader users on iOS
  and Android receive the visible required indicator and the adjacent error
  message, **not** field state — and adjacent visible text does **not** prove
  announcement.
- **Gate.** This is an explicit **accessibility release-review gate before V1
  store submission**, consistent with `.ai/09_TESTING.md` (accessibility is a
  release requirement; error announcement is a per-screen check). It must be
  resolved or consciously accepted at that gate.
- **Re-evaluation trigger:** a supported upstream API, an approved
  accessible-copy strategy with authorized EN/ES keys, or a stack upgrade.
  **None is planned or authorized.** Decided by **ADR-P023**; detail in
  `.ai/08_UI_UX.md` §Verified platform capability matrix (UX-1B2D).

**`FormField` error-border migration blocker — OPEN (ADR-P024).** Distinct from
the limitation above: this one blocks a **refactor**, not an outcome.
`form/FormField.tsx` renders `borderColor: error ? error : outline`, while the
shipped `app-text-input.tsx` renders `outline` unconditionally and publishes no
`invalid`, `required`, or `style`. Migrating `FormField` would therefore delete a
live visual signal across its **7** consumer files, and — because **no spec
asserts that border** — the regression would pass CI silently. Restoring it needs
either a border-only `invalid` prop (the partial API **ADR-P023 Decision 5**
forbids) or a complete one whose programmatic half does not exist on native.
**UX-1C-2B-a (announcement only) is COMPLETE** (PR #99). **UX-1C-2B-b is
DEFERRED FROM V1 by ADR-P025 and remains blocked** — both, and neither is
"complete". ADR-P025 keeps the shipped raw-`TextInput` `FormField` for V1 and
**rejects a visual-only error prop for V1** (no user-visible launch benefit,
closes no gate, serves only an internal refactor). Re-evaluation trigger: a
supported typed upstream capability, an approved localized accessible-copy
strategy, or a relevant stack upgrade — none planned or authorized.
**`aria-live` is not an unblocker** — it announces a message, exposes no invalid
state, and restores no border. Confirmed alongside this: the seven
REDUCED-family inputs have **no** error border, so `FormField` is the only
blocked consumer.

**Accepted V1 consequence (ADR-P025).** Two input style families persist through
V1 — the FULL family in `AppTextInput` (`sign-in`, `delete-account`,
`FoodLogAddForm`) and the raw-`TextInput` `FormField` with its **40 usages across
7 consumer files**. The FULL-family consolidation is therefore incomplete,
`AppTextInput` remains a **staged partial implementation**, and its focused-border
and disabled behaviours do not reach `FormField`'s consumers in V1. This is
**deliberate scope control, not abandonment of accessibility**: nothing
regresses, and all five gates stay open at the same severity.

Coverage note for later rungs: `mobile/package.json` includes neither
`src/features/workout` nor `src/features/progress` in `collectCoverageFrom` or
`coverageThreshold`, and no EN/ES key-parity spec exists. Both are worth closing
before UX-5 touches those surfaces.

### Risks

- Distinctiveness depends on typographic and numeric craft plus one
  data-visualization signature; executed weakly, the result still looks like
  default MD3.
- Accent creep — the accent spreading beyond its four permitted meanings — would
  collapse the direction. Mitigated by the allowed/forbidden matrix and the
  frequency rule.
- Resolving the light-theme contrast failures shifts the app's visual tone
  slightly; the change must be taken deliberately rather than absorbed silently.
- UX-1C touches `sign-in.tsx`, whose spec asserts exact localized error copy for
  five distinct authentication reasons; a careless refactor breaks it.
- **Native required/invalid accessibility gap (ADR-P023).** Screen-reader users on
  iOS and Android cannot perceive these as field state on the installed stack.
  The risk is that a green Jest suite is mistaken for compliance: a property
  assertion proves the property, never the announcement. Mitigated by the
  prop-presence-versus-announcement rule in `.ai/08_UI_UX.md` §Verification
  expectations, by forbidding any fabricated mechanism, by labelling UX-1C-1 a
  staged partial implementation, and by the V1 release-review gate. **Not** closed
  by this documentation slice.
- Maestro flows are `workflow_dispatch`-only and need an operator-built EAS `e2e`
  APK, so UI restructuring must be batched to limit APK builds.
- The font slice and the Material Symbols delivery slice both add bundle size,
  and delivery may add a dependency, bundled assets, or both; each needs a
  measured budget.
- Icon delivery has no obviously correct route: `@expo/vector-icons` is
  documented by Expo as deprecated / not recommended and does not provide
  Material Symbols; the already-installed `expo-symbols` maps to SF Symbols on
  iOS and Material Symbols on Android/Web, so it is not one identical family
  everywhere; `@expo/ui`'s `Icon` (with `@expo/material-symbols`) is documented
  as not rendering on Web. The slice may therefore have to choose between
  identical Material Symbols everywhere and platform-native equivalents behind a
  shared semantic mapping — and may surface an `.ai/02_TECH_STACK.md`
  contradiction requiring an ADR/technology update.

### Dependencies

- ADR-0010 (Accepted) — Material Design 3 base, extended by ADR-P022
- ADR-P017 (Accepted) — public-v1 wellness scope; medical domain stays dormant
- ADR-P018 / ADR-P019 (Accepted) — Web storage and local-data dormancy; no parity
- ADR-P016 D3 (Accepted) — no new charting dependency in v1
- ADR-P022 (Accepted) — this stream's decision
- ADR-P023 (Accepted) — platform-honest input accessibility staging; gates the
  UX-1C-1/2/3 sequence and adds the V1 accessibility release-review gate
- ADR-P024 (Accepted) — validation error announcement staging; authorizes
  UX-1C-2B-a (announcement only) and records UX-1C-2B-b as blocked by the
  `FormField` error border
- ADR-P025 (Accepted) — `FormField` primitive migration deferred from V1; keeps
  the shipped raw-`TextInput` `FormField`, rejects a visual-only error prop for
  V1, and keeps all five accessibility release-review gates open
- Owner authorization for each rung from UX-1B2 onward

### Related Documents

- `.ai/00_PROJECT.md`
- `.ai/02_TECH_STACK.md`
- `.ai/06_MOBILE.md`
- `.ai/08_UI_UX.md` (v1.2 — the visual foundation)
- `.ai/12_DECISIONS.md` (ADR-P022; ADR-0010; ADR-P016 D3; ADR-P017; ADR-P018;
  ADR-P019)
- `mobile/src/shared/theme/` — the shipped token values this stream evolves

---

## [FEATURE-011] V1 Transactional Email, Password Recovery, and Email Verification

Status: **Done** — Vertical 1 (mail foundation + password recovery)
shipped and **Production-validated 2026-09-02**; Vertical 2 (email
verification) built end to end (V2-A/C/D) and **Production-validated
2026-09-04 (V2-E, both halves)**. Deep-link completion (Universal / App Links,
native rebuild) is tracked separately and is **not** claimed by this feature.
Priority: P1
Type: Feature
Owner: Product / Security / Architecture
Created: 2026-08-27
Updated: 2026-09-04

> **Vertical 1 delivered.** PR #102 merged as `724a18e7`. The mail foundation,
> reset-token model, `forgot-password` / `reset-password` endpoints, mobile
> routes and EN/ES copy are on `main`. Production validation on 2026-09-02
> exercised a real delivery with tracking disabled: a fresh authorized link
> changed the password, the URL fragment was scrubbed, replay was rejected with
> the generic invalid/expired response, and sign-in with the new password
> succeeded. A link opened more than five hours after delivery expired
> **correctly** against the 30-minute contract — conformant, not a defect.
> Evidence is summarized in `docs/RELEASE_READINESS.md`; no token, credential,
> address, message identifier or raw link is recorded anywhere.
>
> **Vertical 2 has no runtime; its UX is frozen and its schema is defined.**
> **V2-A (2026-09-03, this slice) is schema only** — the nullable
> `User.emailVerifiedAt` column, the `email_verification_tokens` table with its
> hash-only unique constraint and a partial unique index admitting **one open
> row per user** — predicate `consumed_at IS NULL AND invalidated_at IS NULL`,
> which deliberately **omits expiry**, so an expired row still occupies the
> slot — and the two `EMAIL_VERIFICATION_*` `AuditAction` values, across two
> additive forward-only migrations. **V2-C obligation:** issuance must
> opportunistically invalidate or delete the user's previous open row,
> **including an expired one**, before inserting a replacement; the index is a
> database backstop, not a substitute for that sequencing. **V2-A itself added
> no reader or writer** — no endpoint, route, mail template, token issuance or
> redemption, soft-gate reminder or `auth.verify.*` key — so that slice changed
> no user-visible behaviour. (V2-C has since added the backend readers and
> writers; the user-facing surface is still V2-D.) Legacy
> accounts are `emailVerifiedAt = NULL` **by construction** — the column is
> nullable with no default and the migration performs no `UPDATE`. **V2-B
> (2026-09-02) is documentation only** and delivered the frozen specification:
> 23 EN/ES keys and the state mapping in `.ai/19_COPY_DECKS.md` §Email
> verification, the flow and handoff boundaries in `.ai/17_PRODUCT_FLOWS.md`
> §2.4, and the two proposed surfaces in `.ai/18_SCREEN_STATE_MATRICES.md`
> §Proposed surfaces. Deep-link completion (Universal / App Links) also remains
> open and is **not** claimed by this vertical.
>
> **Four owner decisions were ruled on 2026-09-02** and are recorded in all three
> documents: the reminder persists until verified but is dismissible for the
> current session — **in-memory only, tied to the authenticated session, cleared
> on sign-out, session loss or app restart, never persisted to SQLite or the
> server**; account creation completes first and the **delivery outcome never
> alters, rolls back or changes the registration response**; links use
> `https://account.appfitnessrd.com/verify-email#token=…`; and V1 uses per-user
> opportunistic token cleanup with **no scheduler**, with global scheduled
> purging tracked as post-V1 hardening.
>
> **Three corrections applied 2026-09-03**, each removing an unsupported claim
> from the candidate. (a) The reminder body no longer says verification "keeps
> your account recoverable" — **password recovery is shipped and works on an
> unverified address**, so that was false. It now states that verification
> confirms ownership of the address and enables future email updates. (b) The
> landing's `requestNewLink` action is replaced by **`auth.verify.goToSignIn`**:
> the Web-first landing is **session-agnostic** — it may open with or without an
> authenticated session, so it **cannot rely on one** — and it holds **no email
> address**, so it cannot resend. **Resend lives only on the authenticated
> dashboard reminder.** V2-B adds no email input and no anonymous resend form.
> (c) `auth.verify.continue` is frozen to navigate to the dashboard when a
> session exists and to sign-in otherwise — **redeeming a token creates no
> session**. The family remains **23 unique keys**.
>
> **Reconciled further 2026-09-03.** An earlier revision over-corrected, stating
> the landing "has no session" and that "every path routes through sign-in".
> Both were absolutes the surface cannot guarantee. **Failure-state navigation is
> now conditional**: with a session the landing shows `auth.verify.continue` and
> goes to the dashboard, where the reminder resends; without one it shows
> `auth.verify.goToSignIn` and goes to sign-in, and the dashboard reminder
> resends afterward. **Both keys are retained.** The two failure bodies were
> reworded to be truthful in either state — "Request another from your account"
> and "return to your account to request another" — naming *where* resend lives
> without asserting the reader's session state.
>
> **Remaining sequence:** **V2-A** schema → **V2-C** backend (this slice) →
> **V2-D** mobile/Web → **V2-E** Development-first validation, then a separately
> authorized Production gate (ADR-P026 Decision 17). **Both V2-E halves passed
> on 2026-09-04, in that order; the sequence is complete.**
>
> **V2-D (2026-09-03) delivered the user-facing surface, and no delivery.**
> One Expo Router `/verify-email` route shared by native and Web: it captures
> the token from the URL **fragment** after hydration (`useSyncExternalStore`,
> so the prerendered Web build does not mismatch), **scrubs it out of the
> visible URL and history** with the same bounded re-assert loop
> `/reset-password` uses, redeems it, and renders the frozen loading /
> success / invalid / incomplete / request-failed states. **Redeeming creates
> no session**, so `Continue` goes to the dashboard only when one already
> exists and to sign-in otherwise — on success and failure alike. The landing
> never resends: it holds no address.
>
> The dashboard gains an **advisory reminder** shown only while
> `emailVerifiedAt` is null, with resend (no email field) and a dismissal that
> is **in memory for the current authenticated session only** — reset on
> sign-out, session loss and app restart, never written to SQLite or the
> server. The soft gate is untouched: an unverified user keeps full core
> access, and the reminder blocks nothing.
>
> All **23** `auth.verify.*` keys are imported in **EN and ES with exact
> parity**, `AuthUser` carries `emailVerifiedAt`, and the local user is
> refreshed after a successful verification so the reminder disappears without
> a sign-out.
>
> **Nothing was delivered by V2-D itself.** At the time of that slice
> `MAIL_VERIFICATION_BASE_URL` was unset everywhere, so no verification email
> was sent and no user reached the landing from a real link. **V2-E** — DNS and
> CORS for the account hosts, then Development-first sandbox
> validation — followed; **both halves passed on 2026-09-04** and are
> recorded below. **Production now attempts verification delivery for
> registrations**; a successful delivery reaches the Web portal, while a mail
> failure remains **non-blocking** and resend remains available.
>
> **V2-C (2026-09-03) delivered the backend, and nothing user-facing.**
> Automatic issuance at registration (best-effort; a mail failure never alters
> or rolls back the registration response), the **authenticated**
> `POST /auth/resend-verification` (same generic `202` for every accepted
> request; `400`/`401`/`429`/`503` at the boundaries), the **public**
> `POST /auth/verify-email` (204, single-use, generic 400 on every failure,
> and it **creates no session**), the EN/ES mail template, 24-hour tokens with
> SHA-256-only storage, per-IP throttles (5/60 min resend, 10/15 min verify)
> plus a 5/60 min per-account ceiling, both `EMAIL_VERIFICATION_*` audit
> actions, and Sentry scrubbing for the verification surface.
> `GET /auth/me` now returns `emailVerifiedAt` so V2-D can render the
> reminder. Issuance invalidates **every open row including an expired one**
> before inserting, satisfying the V2-A index contract.
>
> **Two V2-C decisions worth recording.**
> (a) **Resend is authenticated.** ADR-P026 Decision 8 grouped
> `resend-verification` with `forgot-password` as an address-taking,
> enumeration-resistant endpoint, but V2-B later froze resend to the
> **authenticated dashboard reminder** with **no email input and no anonymous
> form**. V2-C follows V2-B: the endpoint takes no address and acts on the
> caller's own account, which removes the enumeration surface at the source
> rather than masking it, and still satisfies Decision 8's identical-response
> and rate-limit requirements. An address in the body is rejected.
> (b) **`MAIL_VERIFICATION_BASE_URL` is optional, not required.** Making it
> mandatory whenever `MAIL_PROVIDER=postmark` would have stopped every
> already-deployed environment from booting. Unset ⇒ verification mail is
> unavailable: registration issues nothing, resend answers a uniform 503, and
> **redemption still works** so any token already issued stays usable. Set but
> malformed still throws at boot — an operator who set it meant it to work.
>
> **ADR-P029 (Accepted and implemented, 2026-09-04) — idempotent verification
> replay.** Before it, a
> verified user could be shown "This link is no longer valid": the
> emailed message keeps its fragment permanently, so reopening the original
> link — or a browser handoff that preserves the original URL, or a reload that
> beats the client fragment scrub — replays a spent token and receives the
> generic `400` while `emailVerifiedAt` is already set. (After the scrub, an
> ordinary reload carries no token and shows the incomplete-link state instead.) ADR-P029 returns the same empty
> `204` for a replay of the token that successfully verified an active
> account, bounded by its original 24-hour expiry, with no second mutation, no
> session and no duplicate audit row. **The ADR merged as PR #128 (`4dc8bea9`)
> and its server implementation as PR #129 (`5b09f5ae`) — no migration**, since
> the predicate reads only existing columns. A follow-up on PR #129 closed one
> contract gap: a first claim whose owner was **already verified beforehand**
> verifies nothing, so it now rejects with the generic `400` before any user
> update, sibling invalidation or success audit, leaving the original
> `emailVerifiedAt` untouched. The client realm-slot experiment remains **not**
> approved and **not** required. Password-reset replay is unchanged.
>
> **The V2-E prerequisite is met.** Both account hostnames **resolve**: DNS
> and the CORS entries are in place (owner/infra). The second-variable
> question was already **resolved**: V2-C added `MAIL_VERIFICATION_BASE_URL`
> alongside `MAIL_PUBLIC_BASE_URL`, so verification and recovery are served from
> different hosts and fail independently. Both variables are now set in both
> environments, each pointing at that environment's own account host.
>
> **V2-E Development half — PASSED 2026-09-04.** Validated against the
> **Development** environment only, with a **synthetic account**. *(At the time
> of this half, Development still used `account.appfitnessrd.com`; that host was
> subsequently handed to Production and Development moved to
> `account-dev.appfitnessrd.com` — see the Production half below.)*
>
> - `https://account.appfitnessrd.com/verify-email` returned **200**, and
>   Development CORS allowed **exactly** `https://account.appfitnessrd.com`.
> - Development `MAIL_VERIFICATION_BASE_URL` was set to that HTTPS origin, and
>   Development deployment `6faf550d…` reached **SUCCESS** on merge `5b09f5ae`.
> - **Postmark delivered the Spanish transactional verification email** with
>   **open and link tracking disabled** and the token **exclusively in the URL
>   fragment** — never in the path, the query string or the visible body.
> - The **first opening in an isolated browser** rendered the **success** state,
>   contacted **only the Development API**, and **scrubbed the fragment** from
>   the URL and history.
> - **Reopening the original link in a fresh browser realm** received the empty
>   **204** and rendered **success again** — no invalid state, **no
>   `Set-Cookie`, no cookies and no session**. This is ADR-P029 behaving as
>   specified against a real mailbox, not a test double.
> - Authenticated `GET /auth/me` then showed `emailVerifiedAt` populated.
> - The synthetic account was **deleted**, and a subsequent login returned
>   **401**.
>
> **V2-E Production half — PASSED 2026-09-04.** Separately authorized, run
> after the Development half, with a **synthetic Production account**. Each
> environment ended the gate on its **own** account portal, served by its own
> Cloudflare Worker version from its own single-environment bundle:
>
> - **Development portal** `https://account-dev.appfitnessrd.com`, Worker
>   version `e4e4308d-a655-4f16-9de4-40819195a394`, serving the
>   **Development-only** bundle. Development Railway deployment
>   `7ceecdec-9d53-4a3c-80bc-da5b95bf0f09` succeeded after moving
>   `MAIL_VERIFICATION_BASE_URL` and CORS to that Development hostname.
> - **Production portal** `https://account.appfitnessrd.com`, Worker version
>   `bcc9ed68-e25d-406d-8618-f1618108bd0e`, serving the **Production-only**
>   bundle. Production Railway deployment
>   `bd236717-410d-43ec-8dfa-635c3ab01972` succeeded after enabling
>   `MAIL_VERIFICATION_BASE_URL` and adding the **exact** Account origin to
>   CORS **while preserving Recovery**.
> - **Both `/health` endpoints returned HTTP 200.** The allow-lists are
>   **disjoint**: Production accepts only its Account and Recovery origins and
>   **rejects the Development Account origin**; Development accepts its
>   Account-Dev origin and **rejects the Production Account origin**. What this
>   verifies is that **each browser portal is prevented by CORS from calling the
>   other environment's API**. Cross-environment token redemption was **not**
>   tested and is **not** claimed here.
> - A **real synthetic Production registration** delivered the **Spanish**
>   transactional verification email with **open and link tracking disabled**
>   and the token **exclusively in the URL fragment**.
> - The **first opening** returned the empty **204**, rendered **success**,
>   contacted **only the Production API**, **scrubbed the fragment**, and
>   created **no cookie and no session**.
> - **Reopening the original link in a fresh browser realm** again returned the
>   empty **204** and rendered **success**, contacting only the Production API,
>   scrubbing the fragment, and creating **no cookie and no session**. Database
>   state was **not** compared before and after the replay, so **no
>   no-mutation claim rests on this gate**: that invariant is established by
>   **ADR-P029 and its automated tests**, not by this external validation.
> - Authenticated `GET /auth/me` confirmed `emailVerifiedAt`.
> - The synthetic account was **deleted**, and a subsequent login returned
>   **401**.
>
> **What this gate does not close.** **Universal / App Links** and the
> **native rebuild** remain open — an emailed link still opens the Web portal,
> not the app. The **store**, **accessibility (UX-4C)**, **legal sign-off** and
> **backup/PITR** gates are untouched and remain open on their own terms.
>
> No address, credential, token, raw link, Postmark message or request
> identifier, or secret is recorded here or anywhere in this repository.

> **ADR-P026 ACCEPTED 2026-08-27 — V1 Transactional Email, Password Recovery,
> and Email Verification.** Both capabilities are **V1 launch requirements**.
> **Postmark** is the approved provider, consumed over its **REST API** through a
> provider-agnostic **`MailTransport` port** — **no vendor SDK**. **Resend** is an
> evaluated **fallback only** and needs its own decision before use. The ADR
> authorizes **no provider account, paid plan, DNS record, or secret**, and **no
> code, migration, route, template, or UI**. Delivery is two cohesive verticals,
> each separately authorized, both requiring **Development-first
> provider-sandbox validation before Production**. No email is ever sent from CI.

### Description

Add password recovery and email verification to the shipped auth module, on a
provider-agnostic transactional-email foundation that a later reports or
notifications capability can reuse without transport changes.

Decision detail lives in `.ai/12_DECISIONS.md` (ADR-P026) and is not duplicated
here.

### Problem

Audited at `origin/main` `f1e7214ee25136c7938b32005a4bff5c90a1ee19`:

- **No email capability exists** — no mail dependency in `api/package.json`, and
  no mailer, SMTP client, or email vendor referenced anywhere under `api/`.
- **No recovery path.** A forgotten password permanently orphans the account, and
  `docs/legal/PRIVACY_POLICY.md` still carries a placeholder privacy contact, so
  there is no support channel either.
- **No verification state.** `User` has no `emailVerified`/`emailVerifiedAt`;
  `UserStatus` is `ACTIVE | SUSPENDED | PENDING_DELETION`; no verification or
  reset token model; no verify/resend/forgot/reset endpoint; no mobile route; and
  none of the 20 `auth.*` localization keys covers either flow.
- **No deep-link completion.** `app.json` declares `scheme: appfitness` but no
  `intentFilters` and no `associatedDomains`, and `expo-linking` is unused in
  `mobile/src`.

### Scope — two cohesive verticals

1. **Vertical 1 — Mail foundation + password recovery (end to end).**
   `MailTransport` port, `FakeMailTransport`, EN/ES templates, reset-token
   migration, `forgot-password` / `reset-password` endpoints, mobile routes and
   copy. Reset tokens: 32-byte `randomBytes` base64url, **SHA-256 stored**,
   `@unique`, **single-use**, **30-minute TTL**; a successful reset **revokes
   every refresh token** for that user.
2. **Vertical 2 — Email verification (end to end).** `emailVerifiedAt` column and
   verification-token migration, `resend-verification` / `verify-email`
   endpoints, persistent soft-gate reminder, legacy backfill. Verification
   tokens: same storage design, **single-use**, **24-hour TTL**.

New issuance **invalidates prior active tokens** of that family.
`forgot-password` **always returns the same `202`** whether or not the address
exists. `resend-verification` is **authenticated with no address field**
(ADR-P026 §Clarifications, 2026-09-03), so it has no existence branch at all:
every *accepted* request gets the same generic `202`, with `400`/`401`/`429`/
`503` at the boundaries. Both are rate limited **per IP and per account** —
resend's account limit keying on the **authenticated user ID**. **Raw tokens and email bodies are
never logged**; the `AuditAction` enum and `sentry-scrub.ts` are extended during
implementation.

### Out of scope

Email-address change flows · marketing email · scheduled or digest reports ·
preference centres · queues and schedulers, **including Redis and BullMQ** (both
remain approved-but-unbuilt) · roadmap Phase 19 notifications, which stays
post-v1.

### Policy

Existing accounts are backfilled `emailVerifiedAt = NULL` as legacy-unverified
and are **never locked out**; **no `PENDING_VERIFICATION` is added to
`UserStatus`**. New and unverified users keep **core access** with a persistent
reminder. Verification becomes **mandatory before any future email report or
account-notification feature**.

### Acceptance Criteria

- [ ] `MailTransport` port with `FakeMailTransport` bound in all unit and e2e
      tests; **no real email sent from CI**, asserted
- [ ] Reset tokens: 32-byte base64url, SHA-256-only storage, `@unique`,
      single-use, 30-minute TTL
- [ ] Verification tokens: same storage design, single-use, 24-hour TTL
- [ ] New issuance invalidates prior active tokens of the same family
- [ ] Successful password reset revokes every `RefreshToken` for the user
- [ ] `forgot-password` returns an identical `202` regardless of account
      existence, rate limited per IP **and** per account
- [ ] `resend-verification` is authenticated with **no email field** and returns
      the same generic `202` for every accepted request (dispatched, already
      verified, mail failure, ceiling no-op); `400`/`401`/`429`/`503` at the
      boundaries; per-account limit keyed by **authenticated user ID**
- [ ] No raw token or email body in any log, audit row, or Sentry event;
      `sentry-scrub.ts` extended and specs green
- [ ] Existing accounts remain able to sign in with `emailVerifiedAt = NULL`
- [ ] Owned sending subdomain with **SPF, DKIM and DMARC** verified before any
      Development-live send
- [ ] Development provider-sandbox validation passes **before** Production
- [x] Privacy-contact placeholder replaced in
      `docs/legal/PRIVACY_POLICY.md`; receipt by that mailbox remains an
      owner release gate and is not claimed
- [ ] EN/ES templates and UX states reviewed in both locales
- [ ] Every frozen `input-*` / `field-*` hook and accessibility-label query path
      still resolves

### Risks

- **External prerequisites outside the repository**: an owned domain, DNS
  records, a Postmark account and a paid plan (~$15/month at entry). None is
  authorized by ADR-P026.
- **Universal / App Links need a native rebuild** — not OTA-eligible.
- **Token cleanup without a job runner** must be an in-process schedule or lazy
  deletion; introducing BullMQ/Redis is a separate decision.
- **Enumeration and mailbombing** are the principal abuse vectors; per-account
  limits are required, not just per-IP.

### Dependencies

- ADR-P026 (Accepted) — this feature's decision
- ADR-P020 (Accepted) — rate-limiting posture the new endpoints adopt
- ADR-P011 (Accepted) — account deletion remains immediate and irreversible
- ADR-P018 / ADR-P019 (Accepted) — Web stays constrained; the Web fallback is a
  link-landing surface only
- TECHDEBT-001 — closed in intent by ADR-P026's explicit strategy decision
- Owner authorization for each vertical

### Related Documents

- `.ai/12_DECISIONS.md` (ADR-P026)
- `.ai/02_TECH_STACK.md` (§Backend — Transactional Email)
- `.ai/05_SECURITY.md`
- `docs/RELEASE_READINESS.md`
- `docs/legal/PRIVACY_POLICY.md`

---

## [RISK-002] `qs` Query-String Advisories Are on the Live Request Path

Status: **Open — awaiting owner authorization to remediate.**
Priority: **P2**
Type: Risk (dependency advisory, runtime-reachable)
Owner: Eng / Security (owner approval required to upgrade)
Created: 2026-09-21
Updated: 2026-09-21

### Description

The 2026-09-21 dependency-audit refresh (`docs/DEPENDENCY_AUDIT.md`, release-queue
item 9) found 18 HIGH advisories that had accumulated untriaged since 2026-08-05.
Seventeen are unreachable — Metro and Expo build tooling on mobile, and on the API
the Prisma CLI chain, `multer` (no multipart route exists in `api/src`) and
`js-yaml` behind the `API_DOCS_ENABLED` gate.

**`qs` is the exception.** It is MODERATE rather than HIGH, which is why it is
easy to overlook, but it is the one finding that is genuinely on a live path:

    @nestjs/platform-express@11.1.28 → express@5.2.1 → qs@6.15.3

`qs` parses the query string of **every** request the API serves. Two advisories
apply:

- **GHSA-x5fp-wj9c-mxmx** — array-limit bypass via bracket-key comma parsing.
- **GHSA-4mjr-xmp4-gh2g** — denial of service via attacker-controlled `isBuffer`.

### Why it is P2 rather than P1

Neither advisory is critical, the CI gate (`--audit-level=critical`) is
correctly unaffected, and the API sits behind the rate limiting and brute-force
protection added in Phase 21. It is not an active incident. It is recorded at P2
because it is the only reachable one, and because leaving it unfixed is now a
recorded decision rather than an oversight.

**Current state (2026-10-20, base `main` `948d123`).** A separate **critical**
advisory was found in the same chain: `proxy-addr` 2.0.7 via
`@nestjs/platform-express` 11.1.28 → `express` 5.2.1 (GHSA-jqcg-44mw-7w3h,
published 2026-10-05, patched in 2.0.8). It made the critical-only gate exit 1.
It is remediated by a lockfile-only update to `proxy-addr` 2.0.8, with no
`package.json` or other package change; the API is back to 0 critical and the
gate exits 0. Its reachability is low but not zero (the API sets no
`trust proxy`). See `docs/DEPENDENCY_AUDIT.md` *Refresh 2026-10-20*. The `qs`
assessment above is unchanged, and remediating `qs` still awaits owner
authorization.

### Why it is not already fixed

`docs/DEPENDENCY_AUDIT.md` states that the register records findings and **does
not authorize `npm audit fix`**; upgrades need explicit owner approval. That
policy was followed here.

### What makes this one actionable

Unlike the eighteen HIGHs, `qs` reports `fixAvailable: true` — **not**
semver-major. Clearing the HIGHs at source would mean NestJS 11 → 12, Prisma →
6.19.3 and an Expo SDK bump; those are framework decisions with their own
regression surfaces, and the Expo one would invalidate the gate-E1 evidence
captured on the current SDK. `qs` needs none of that.

### Recommended action

Authorize a narrow, lockfile-only `npm audit fix --omit=dev` scoped to `qs` in
`api/`, then re-run `api-ci` and reconcile the register. No `package.json`
change, no framework upgrade.

### Related Documents

- `docs/DEPENDENCY_AUDIT.md` — §Refresh 2026-09-21
- `docs/RELEASE_READINESS.md` — release-queue item 9
- `.github/workflows/api-ci.yml` — the critical-only audit gate

---

## [RISK-001] Cross-Package Test Fixtures Were Excluded by CI Path Filters

Status: **Done** (2026-09-15 — fixed in this change; see Resolution)
Priority: **P2**
Type: Risk (CI coverage gap)
Owner: Architecture / CI
Created: 2026-09-15
Updated: 2026-09-15

### Description

`mobile/src/features/sync-conflicts/presentation/conflict-catalogue.spec.ts`
reads **`.ai/19_COPY_DECKS.md`** at run time as a test fixture:

    const DECK = `${__dirname}/../../../../../.ai/19_COPY_DECKS.md`;

It asserts that the shipped `sync.conflicts.*` catalogue matches **exactly** the
rows that deck tabulates. Editing the deck can therefore fail the mobile suite.

**But `mobile-ci` is path-filtered on `mobile/**`.** A commit that changes only
`.ai/**` makes the mobile quality job a **no-op that still reports `pass`** —
"No mobile/** changes in this event — skipping mobile quality checks."

So a documentation-only edit to that deck can break `main` while every required
check is green.

### Evidence

Found while validating the 2026-09-15 documentation re-gate. That change edited
`.ai/19_COPY_DECKS.md`; PR CI reported all checks green **having executed no
mobile test at all** (job log: `No-op (mobile unchanged)`). The suite was proven
green only by running it locally — **194 suites / 2598 tests** — which is not a
guarantee the next author will repeat.

### Impact

Low likelihood, moderate consequence: it needs someone to edit one specific
documentation file, but the failure lands on `main` with a green PR behind it.
No user-facing or security impact.

### Options (none applied here — this entry records the risk only)

1. Add `.ai/19_COPY_DECKS.md` (or `.ai/**`) to the `mobile-ci` path filter. Simplest;
   costs a full mobile run on unrelated documentation edits.
2. Narrow the filter to the specific fixture files tests actually read.
3. Move the fixture into `mobile/` and have the deck be generated from it, so the
   test's input lives beside the test.
4. Accept it and rely on the author running the suite.

**Deliberately not fixed in the re-gate that found it:** changing a workflow
path filter is a CI configuration change, and that pass was documentation-only.
It is fixed here instead.

### Resolution (2026-09-15)

A follow-up audit found the gap was **wider than the one edge that exposed it**.
Three tests read a fixture from outside their own package, and **each direction
was unprotected**:

| # | Fixture (changing this…) | Consumer test (…can break this) | Consumer workflow |
|---|---|---|---|
| 1 | `.ai/19_COPY_DECKS.md` | `mobile/src/features/sync-conflicts/presentation/conflict-catalogue.spec.ts` | `mobile-ci` |
| 2 | `api/prisma/migrations/20260908120000_add_wellness_safety_profiles/migration.sql` | `mobile/src/features/wellness/domain/wellness-safety-profile.spec.ts` | `mobile-ci` |
| 3 | `mobile/src/features/workout/infrastructure/exercise-catalog.data.ts` | `api/src/modules/workout/domain/exercise-identity.spec.ts` | `api-ci` |

Edge 3 is the mirror image of the one originally reported: an **API** suite
reads a **mobile** source file to pin catalogue identity parity, so a
mobile-only commit could break API tests behind a green `api-ci` no-op.

**Fix.** Each detector's `grep -qE` alternation gained the exact paths it was
missing — nothing else. The change is two `if` lines plus explanatory comments.

**Deliberately preserved**, and verified unchanged in the diff: the required
status contexts (jobs still always run, so a no-op still reports `SUCCESS`
rather than leaving a required check unreported); the fail-safe branch that
forces a full run when the base commit is unavailable; genuine no-op behaviour
for unrelated documentation; and every audit job and threshold. Neither
workflow was broadened to "run on any repository change", and no dependency was
added.

**Proof.** Two mechanical harnesses, both reading the shipped workflow files
rather than a copy of the patterns:

- *Selection* — the exact `grep -qE` pattern is extracted from each YAML and run
  against 16 candidate paths: the three edges select their consumer, ordinary
  in-package changes are unaffected, five unrelated documentation paths stay a
  no-op in **both** workflows, and four near-miss paths (a `.bak` copy of the
  deck, a deck under another directory, a different migration, a sibling of the
  mobile fixture) do **not** over-select, proving the end anchors are real.
- *Execution* — the detector's shell script is extracted from each YAML, its
  GitHub expressions substituted, and **run** against a throwaway git
  repository: unrelated doc gives false; each fixture gives true in its
  consumer only; and an **empty** base and a **bogus** SHA each give true in
  both workflows, confirming fail-safe is intact.

Both packages were validated: mobile `tsc` / lint / **194 suites, 2598 tests**;
api typecheck / lint / **43 suites, 606 tests**.

*(Aside, recorded because it nearly shipped: the first attempt at this very
documentation edit corrupted this file. Its replacement text contained a
literal `$` immediately before a backtick, and JavaScript's string
`replace()` treats that sequence as "insert everything before the match",
splicing 2608 lines back in. It was caught by `git diff --check` and an anchor
count, and the file was restored from `HEAD` rather than patched over.)*

### Related Documents

- `.github/workflows/mobile-ci.yml`
- `.github/workflows/api-ci.yml`
- `.ai/19_COPY_DECKS.md`
- `docs/RELEASE_READINESS.md`

---

## [OBS-T1] Disabled Filled Buttons Fall Below 4.5:1 in Both Themes

Status: **Done** (2026-09-17)
Priority: **P3**
Type: Observation (visual legibility)
Owner: Design / Architecture
Created: 2026-09-16
Updated: 2026-09-16

Found by the Stage 2 gate 6 per-surface light/dark verification
(`.ai/23_THEME_SURFACE_VERIFICATION.md`, finding T-1).

`AppButton` renders its disabled state as `opacity: 0.56` across the whole
control, so the fill **and** the label both composite toward the page ground.
Measured label-vs-fill contrast:

| Button | Enabled | Disabled |
|---|---|---|
| Primary, light | 6.07:1 | **2.52:1** |
| Primary, dark | 6.95:1 | **3.35:1** |
| Destructive, light | 6.46:1 | **2.89:1** |
| Destructive, dark | 7.72:1 | **3.75:1** |

Observed on `/delete-account`, `/dietary-preferences` and `/routines`.

**Not a conformance failure.** WCAG 2.2 §1.4.3 exempts inactive controls, and
`contrast.spec.ts` is right to pass: it measures the declared **enabled**
pairings (`onPrimary` on `primary`, `onError` on `error`), which clear the
threshold comfortably. The disabled appearance is produced at render time by an
opacity composite, not by a token pair, so no token-level gate can see it.

**Recorded correction.** This initially looked dark-specific, because a dark
label on a mid-tone fill over a dark ground reads as muddy. Computing the
composite showed the opposite — **light is worse at every measurement**. The
visual impression was wrong; the arithmetic settled it.

**Options, none applied:** give the disabled state its own token pair rather
than a blanket opacity; reduce the opacity applied to the label only; or accept
it as an exempt state and record that decision. Any of these is a design
decision, not a defect fix.

### Related Documents

- `.ai/23_THEME_SURFACE_VERIFICATION.md`
- `mobile/src/shared/presentation/app-button.tsx`
- `mobile/src/shared/theme/contrast.spec.ts`

**Reconfirmed 2026-09-17** by the gate 6 pass-2 captures (`routines-rows`,
`dietary-preferences-rows`), including the direction: the light capture is the
harder of the two to read. No new measurement; no change of severity.

---

## [BUG-038] Web Error Messages Are Not Announced by a Browser Screen Reader

Status: **Done on Web — merged 2026-10-16 as PR #218 (merge `397136a`;
owner-authorized Banner design after Option 2 was rejected). NVDA + Chrome
verified in EN and ES, including mounted-Banner transitions. Android and iOS
unchanged.**
Priority: **P2**
Type: Bug (accessibility — announcements)
Owner: Mobile
Created: 2026-10-14

**Observed** with NVDA 2026.2 + Chrome on `main` `527c302`. The sign-in 401
error Banner and the recovery inline error were never announced. They were
visible, and could be read in browse mode.

**Cause.** `react-native-web` maps `aria-live`, but each node was inserted
already holding its text, and NVDA does not announce such an insertion. A
harness control on the same page proved that an existing region whose content
changes is announced. This is the Web twin of BUG-034.

**Fix (Web only):**
- **`FormField` and `AuthTextField`:** an always-mounted, initially empty,
  zero-height `aria-live="polite"` error text.
- **`Banner`:** every Web Banner, whatever its tone, mounts one empty,
  zero-size `aria-live="polite"` announcement text and records the root's
  first `onLayout`. After it, `tone="error"` writes the complete plain-text
  *"title. body"* into that existing node, and the visible title and body
  carry `aria-hidden`, so browse mode meets the error once. Other tones clear
  the node and expose their visible content. The Web root is not a live region.
  A body of several text pieces (for example `{name} {t('…')}`) is flattened
  whole; a body holding an element is never hidden, and only the title is
  announced.
- **Rejected (2026-10-14):** the same node with the visible text left exposed.
  It was announced once, but browse mode then read the error twice.
- **Rejected (2026-10-15, Option 2):** the title and body `aria-hidden` until
  the root's first `onLayout`, inside a root `aria-live`. react-native-web never
  fires a newly attached `onLayout` on a mounted Banner whose size is unchanged,
  so an error that followed a non-error tone stayed hidden and silent.

**Evidence** (Speech Viewer, real NVDA + Chrome, EN and ES, synthetic data):
1. **Invalid-credentials Banner:** announced once (*"Sign-in failed That email
   or password is incorrect. Please try again."* / *"Error de inicio de sesión
   El correo o la contraseña no son correctos. Inténtalo de nuevo."*). Five
   more seconds with no keys: silent.
2. **Browse-mode Up arrow:** reads the Banner's title and body once each.
3. **Loading:** *"busy"*, then *"Sign in button focused busy"*. Enter and Space
   while busy add no request: the mock logged exactly one `POST /auth/login`
   per language. After the failure, focus stays on Sign in.
4. **Recovery empty submit:** *"Enter the email address for your account."* /
   *"Introduce el correo de tu cuenta."* is announced once. A second empty
   submit is silent.
5. **Success Banner:** not announced automatically (only the focus move to
   *Back to sign in* is spoken). Browse mode reads it once.
6. **Initial state:** nothing is announced on the initial sign-in or recovery
   state, and nothing repeats while the message is unchanged.

**Transition evidence** (2026-10-16, one mounted harness Banner whose DOM node
was marked and confirmed unchanged at every step; state changed by script, reads
with real keys; EN and ES):
- **Non-error → error:** the error is announced once as *"title. body"*;
  nothing more with no keys; browse mode reads it once.
- **Error → non-error → error again:** the non-error is silent and readable
  once in browse mode; the returning error is announced once and read once.
- **Error A → error B:** B is announced once and read once.
- **Identical error re-render:** silent.
- **Error → success:** silent, and readable once in browse mode.
- The root never carried `aria-live`. While an error showed, the visible title
  and body were `aria-hidden`; while a non-error showed, nothing was.

Regression tests in `banner.spec.tsx`, `FormField.spec.tsx` and
`auth-text-field.spec.tsx` fail against `527c302` and pass with the fix.
`banner.spec.tsx` also covers mounted-Banner transitions and compound bodies;
its transition test fails when the first layout is recorded only for errors
(the Option 2 flaw).
Decision record: ADR-P024 *Correction (2026-10-16, BUG-038)*. UI/UX:
`.ai/08_UI_UX.md` v1.23.

**Not claimed:** error Banners on other screens (they share the component, but
were not heard individually), other browsers or screen readers, VoiceOver/iOS,
and compound or element bodies heard through a screen reader (covered by tests
only). UX-4C stays **PARTIAL**.

---

## [BUG-039] Web Language Radios Are Read "Not Checked" and Ignore Space

Status: **Done on Web — delivered by PR #220. NVDA + Chrome verified in EN and
ES on `/sign-in` (2026-10-19). Android and iOS unchanged. The `FormSelect` and
`FoodLogAddForm` radio groups remain an open follow-up (see *Not claimed*).**
Priority: **P2**
Type: Bug (accessibility — state and keyboard)
Owner: Mobile
Created: 2026-10-14

**Observed** with NVDA 2026.2 + Chrome on `main` `527c302` (UX-4C Run 1):
every `LanguageSelector` radio was read *"not checked"*, including the
selected one. On 2026-10-16, on the fix candidate's first NVDA run, Space on an
unselected radio selected nothing.

**Cause.**
- `react-native-web@0.21.2` does not read `accessibilityState`, so
  `selected` never reached the DOM, and no `aria-checked` was emitted.
- Its `PressResponder` activates a Pressable with Space only for the `button`
  role. Enter activates any role. A headless Chrome probe of unchanged `main`
  `397136a`, with real CDP key events, confirmed it: Space on an unselected
  radio changed nothing, and Enter selected it with focus kept.

**Fix (Web only; `language-selector.tsx`):**
- Each radio also carries `aria-checked={selected}` on Web. Android and iOS keep
  `accessibilityState.selected` alone, because React Native would merge
  `aria-checked` into its native state.
- A Web-only `onKeyDown` handles Space (and the legacy `Spacebar`) only. It
  prevents the default, ignores key repeat and a selection still saving, and
  calls the existing selection handler. Enter keeps its existing activation.
  react-native-web's own key handler ignores Space on a radio, so a selection
  is not triggered twice.
- Roles, labels, styling, copy, selection behaviour and the component API are
  unchanged. No dependency was added.

**Evidence** (2026-10-19, Speech Viewer, real NVDA 2026.2 + Chrome Incognito
with an isolated profile, `/sign-in`, no account data, EN and ES):
1. **Checked state:** on entry, *"Language: Device language radio button
   focused checked 1 of 3"* / *"Idioma: Idioma del dispositivo radio button
   focused checked 1 of 3"*. The other two were read *"not checked"*, for
   example *"Language: Spanish radio button not checked 2 of 3"*.
2. **Space** on each unselected radio (Spanish, English, Device language)
   selected it. NVDA announced the change once (*"checked"*, preceded by the
   radio's new name when the selection switched the UI language), and NVDA+Tab
   then read it *"focused checked"*.
3. **Enter** on an unselected radio (Device language, then Spanish) selected
   it, with the same single announcement.
4. **State moved correctly:** after each selection exactly one radio had
   `aria-checked="true"`, and the previously selected one was read *"not
   checked"*.
5. **Focus** stayed on the activated radio after every Space and Enter.
6. **No duplicates:** each control was read with one name, one role, one state
   and its position.

Regression tests in `language-selector.spec.tsx` cover the checked state in EN
and ES, Space, Enter, key repeat, a selection still saving, and unchanged
Android and iOS behaviour. Removing `aria-checked`, the Space handler, its
default prevention, its repeat or saving guard, or its Web gate each makes at
least one test fail.

**Not claimed:** TalkBack/Android and VoiceOver/iOS (native behaviour is not
inferred from this Web evidence), and other browsers or screen readers. The
other Web radio groups, `FormSelect` and `FoodLogAddForm`, were neither
changed nor heard. They use the same `accessibilityRole="radio"` pattern, so
they probably share both causes; this needs its own follow-up. UX-4C stays
**PARTIAL**.

---

## [BUG-040] Web `FormSelect` and `FoodLogAddForm` Radios Lack Checked State and Space Activation

Status: **Open — Deferred behind ADR-P019 (latent; no reachable production Web
journey).**
Priority: **P3** (latent)
Type: Bug (accessibility — state and keyboard)
Owner: Mobile
Created: 2026-10-19

**Scope.** The two remaining production `accessibilityRole="radio"` groups:
the shared `FormSelect` option chips, and the `FoodLogAddForm` meal-type chips.
An inventory of `main` `8fb854c` found exactly three production radio sites;
the third, `LanguageSelector`, was fixed by BUG-039.

**Observed on unchanged `main` `8fb854c`.** Both components were mounted in a
temporary local route (removed afterwards) and probed in headless Chrome with
real keyboard events, outside the production routes:
- **No Web checked state:** neither `aria-checked` nor `aria-selected`
  reached the DOM for any option, so `accessibilityState.selected` is not
  exposed on Web.
- **Space does not select:** Space on an unselected option left the value
  unchanged in both groups.
- **Enter works:** Enter on an unselected option selected it.
- **Focus works:** focus stayed on the activated option.

**Cause.** The same as BUG-039. `react-native-web@0.21.2` does not read
`accessibilityState`. Its `PressResponder` activates a Pressable with Space
only for the `button` role, and Enter for any role.

**Why it is latent.** Every production host of these components is
unavailable on Web under ADR-P019, because the Web database adapter always
rejects:
- `ProfileForm`, `GoalForm`, `WellnessSafetyProfileScreen` and
  `ExerciseLibrary` (which hosts `CustomExerciseForm`) render their "unavailable
  on Web" state instead of the form.
- `FoodLogScreen` does the same for `FoodLogAddForm`.
- `EvaluationForm` and `RestrictionForm` belong to the dormant medical domain
  and have no route.

No production Web user can reach either radio group today.

**Not collected.** No NVDA or other screen-reader evidence was collected; no
assistive-technology outcome is claimed.

**Deferred.**
- The implementation, and the required amendment to the frozen `FormSelect`
  contract (`.ai/08_UI_UX.md` §3, which currently specifies no Web-specific
  variant), are deferred.
- They resume when ADR-P019 is lifted, or when either component gains a
  reachable Web host. At that point the fix, its tests and real-route NVDA
  verification in EN and ES are required.
- A development candidate following the BUG-039 approach was written and
  unit-tested, then preserved as a patch outside the repository and reverted.
  That patch is development evidence only; it is **not** delivered code and
  is not part of the codebase.

**Related, not audited.** `accessibilityRole="button"` toggles carrying
`selected` (`DietaryPreferences`, `NutritionPlanScreen`, `WorkoutLogScreen`)
and the `accessibilityRole="checkbox"` chips in
`wellness-token-group` may share the same `accessibilityState` gap on Web. They
remain an unaudited follow-up risk.

---

## [BUG-041] Web Header Back Link Has an English "back" in Its Accessible Name

Status: **Open — Deferred pending a supported navigation API or an approved
app-owned Web-header design.**
Priority: **P3**
Type: Bug (accessibility — localized accessible name)
Owner: Mobile
Created: 2026-10-19

**Observed.** UX-4C Run 1 (NVDA 2026.2 + Chrome, 2026-10-14) read the header
back link on `/forgot-password`, reached from `/sign-in`, as *"Iniciar sesión,
back"* in Spanish. On 2026-10-19, unchanged `main` `10d6a60` reproduced it in
headless Chrome after the app's own navigation from `/sign-in`:
- **EN:** an icon-only `<a role="link" href="/sign-in" aria-label="Sign in,
  back">`.
- **ES:** the same element with `aria-label="Iniciar sesión, back"`.
- Chrome's accessibility tree takes the link's name from that `aria-label`.

**Root cause.**
- `expo-router@57.0.13` vendors React Navigation. Its Web stack header renders
  the vendored `HeaderBackButton` with `label` set to the previous screen's
  title.
- `HeaderBackButton` then builds its default accessible name in English:
  `` `${label}, back` ``, or `"Go back"` when there is no label.
- The localized part (*"Iniciar sesión"*) is the app's own screen title. The
  English *"back"* comes from the framework.
- Chrome and NVDA only consume this application-provided label; they are not
  its source.
- The native stack that Expo Router's default `Stack` uses exposes no option
  to override this label, and `HeaderBackButton` is not a public export of
  `expo-router`.

**Upstream status (2026-10-19).** React Navigation's JavaScript `stack`
navigator has had a `headerBackAccessibilityLabel` option since 2020:
- added for
  [react-navigation/react-navigation#9016](https://github.com/react-navigation/react-navigation/issues/9016)
  (closed as completed);
- related issue
  [#7050](https://github.com/react-navigation/react-navigation/issues/7050) was
  closed when `HeaderBackButton` gained an `accessibilityLabel` prop.

Expo's documentation offers that JavaScript stack as the `expo-router/js-stack`
entry point, which can be swapped in for the native stack, at the cost of the
native iOS navigation views' performance. No upstream issue or fix was found
during this audit that adds an equivalent option to the native stack this app
uses.

**Scope.**
- **Verified:** only `/sign-in` → `/forgot-password`, in EN and ES.
- **Inferred, not verified:** other Web stack headers reached by in-app
  navigation probably carry the same English suffix (or *"Go back"*), because
  they use the same header.
- **Unaffected:** the localized in-page control on the recovery screen, *"Back
  to sign in"* / *"Volver a iniciar sesión"*, has a correct name and remains
  available.

**Not done.** No NVDA correction run was made, and no code changed.

**Rejected for now:**
- a private deep import of the vendored `HeaderBackButton`;
- adding a navigation dependency without an ADR;
- duplicating or re-implementing the framework header.

**Reopen when** either:
- Expo Router or React Navigation exposes a supported option for the
  native-stack back-button label; or
- the owner authorizes an app-owned Web navigation-header contract and its
  localized copy (for example, through an ADR adopting `expo-router/js-stack`
  on Web, or an app-owned header).

**Acceptance criteria for the future fix** (NVDA + Chrome, EN and ES):
- the header back link's accessible name is fully localized, with no English
  *"back"* or *"Go back"* in Spanish;
- Enter on it navigates back to the previous screen;
- going back sends no request;
- focus behaves as before the change;
- no duplicate name is announced.

UX-4C stays **PARTIAL**.

---

## [BUG-043] Concurrent Token Refresh Signs the Person Out

Status: Fixed in v8 Block 2 (client); server hardening open
Priority: P1
Type: Bug
Owner: Engineering
Created: 2026-10-27
Updated: 2026-10-27

### Description

Found during the Block 2 emulator review against the local API. Several callers can hit a 401 at the same moment at launch (the first-run gate's pull, the dashboard and food-log syncs), and each called `refreshTokens()` with the same refresh token.

1. The server minted four sibling tokens from one parent in the same second.
2. The next replay of a revoked sibling tripped reuse detection.
3. Reuse detection revoked the whole family, and the device was signed out mid-wizard.

Evidence: `refresh_tokens` rows for the review account, with four children created at 03:41:44 UTC and the family revoked at 03:46:02 UTC; two `AUTH_FAILURE` audit rows at 03:46:02.

### Fix

`refreshTokens()` is single-flight per refresh token, and `restoreSession()` is single-flight. Every `useSession` consumer that mounts while the status is `unknown` asked for its own restore, and at launch three mount together (the route plus both access gates), each presenting the same stored token. Regression tests in `session-manager.spec.ts`: "shares one rotation between concurrent callers" and "presents the stored refresh token once for concurrent callers". Both fail without the fix. The restore path dates to the baseline; v8 Blocks 1 and 2 each added a launch-time consumer, which made it likely.

### Remaining

The server still accepts the same refresh token concurrently and issues siblings before the parent is marked revoked. Making rotation atomic (revoke-if-not-revoked in the same statement) would stop other clients, or two devices sharing a token, from tripping the same family revocation. This needs its own change and tests.

### Acceptance Criteria

- [x] Concurrent `refreshTokens()` calls send one request and all receive the rotated session
- [x] Concurrent `restoreSession()` calls present the stored refresh token once
- [ ] Server rotation is atomic under concurrent use of the same refresh token

---

## [RISK-003] v8 Injury Values May Count as Health Information for the Privacy Policy and Play Data Safety

Status: Open (owner handling the policy with counsel)
Priority: P1
Type: Risk
Owner: Project owner / Legal
Created: 2026-11-02
Updated: 2026-11-02

### Description

v8 Block 5 data check, reported only, no legal text changed. ADR-P040 D5 stores three named injuries as tokens in `wellness_safety_profiles.affected_areas`: `muscle_tear` (Desgarre muscular), `shin_splints` (Periostitis tibial) and `plantar_fasciitis` (Fascitis plantar).

- The published policy (effective 2026-10-26) only lists "zonas del cuerpo o movimientos" and says the app does not ask about diagnosed health conditions.
- The Data Safety row in `docs/legal/PLAY_DATA_SAFETY.md` describes affected areas only.
- Named injuries most likely fall under Play's "Health info" type.
- The `WellnessSafetyProfile` schema comment ("no named condition") no longer matches ADR-P040 D5.

Smaller gap: saved weekly plans and plan-vs-done history are kept until account deletion. Section 2 of the policy does not list them.

Done meanwhile: the Salud step's hints no longer name conditions (rotator cuff, hernia discal, tendinitis, esguince, codo de tenista). Only body areas and pain remain.

### Acceptance Criteria

- [ ] Counsel decides how the policy describes injuries and saved plans
- [ ] Play Console Data Safety reconciled ("Health info" decision recorded)
- [ ] `PLAY_DATA_SAFETY.md` and the schema comment match the decision

---

## [FEATURE-020] Block D: Health Connect, Read-Only and On-Device (ADR-P048)

Status: In PR (codex/blockd-health-connect), pending owner review
Priority: P1
Type: Feature
Owner: Engineering
Created: 2026-11-17
Updated: 2026-11-17

### Description

The minimum smartwatch integration for Play review (owner decisions, 2026-11-17): Android Health Connect, read-only and foreground-only, four types (steps, active calories, exercise sessions, hydration), everything on the phone. The watch's exercise sessions reduce the carry-over's added cardio (`carry-over@1.1.0`), and the water from the watch shows against a goal the person sets in Perfil. Behind `EXPO_PUBLIC_HEALTH_CONNECT` (on for internal, off in production).

- [x] `react-native-health-connect@4.1.3` pinned; local plugin: minSdk 26, exactly four READ permissions, rationale intent → `/health-connect`
- [x] Rationale screen (es/en, privacy policy), denied and no-Health-Connect paths unchanged
- [x] Inicio watch card and Perfil panel replace "Próximamente"; local water goal, no default
- [x] `watch-activity@1.0.0` and `carry-over@1.1.0` C9 with tests
- [x] `dist/blockD/`: Play Console data-type texts, Data safety draft, privacy-policy section for counsel
- [ ] Owner: Play Console Health Connect declaration and Data safety answers
- [ ] Counsel: the privacy-policy "Health Connect" section, then publish the site
- [ ] Owner: turn the flag on in `production` after Play approves the declaration
- [ ] Device check on a phone with a real watch (sessions, hydration) after the internal release

---

## [FEATURE-023] Hard Paywall: One-Month Trial, Then Read-Only (ADR-P034 Amendment A)

Status: In progress — ADR-P034 Amendment A accepted; S-A to S-E approved (owner, 2026-11-30); S-A on codex/paywall-s-a
Priority: P1
Type: Feature
Owner: Engineering
Created: 2026-11-30
Updated: 2026-11-30

### Description

After the trial there is no free tier. Without `appfitness_pro`, nothing writes and nothing recalculates. Saved data stays visible with an "Activar Pro" call to action. Builds on FEATURE-012 S-4, which already gates every queued write on the phone and every product mutation on the server (402).

### Gaps found (audit of origin/main 5f37eff)

1. A new week in read-only tries to save a plan revision, the write is refused, and the plan shows an error (`weekly-plan.service.ts:192`, `weekly-plan.store.ts:125`).
2. Read-only empties the nutrition plan even when a week is saved (`use-nutrition-plan-view.ts:90`). Inicio drops the routine the same way (`use-home-data.ts:126`).
3. Rebalance, carry-over and the real-time week still recompute for each new day (`use-today-rebalance.ts:43`, `use-carry-over.ts:44`, `use-realtime-week.ts:38`).
4. Health Connect reads have no gate (`health-connect.store.ts:129`, foreground refresh `:237`, `AccountSettingsSection.tsx:157`). Its totals are held in memory only, so there is no "last synced" to show.
5. Reminders still prompt logging (`notifications.ts` `buildNotifications`, called from `use-home-data.ts:175`).
6. Write controls outside a write boundary stay enabled and fail when pressed: meal "Registrar"/"Omitir" on Nutrición (`meal-plan-day.tsx`; "Omitir" writes `app_metadata` with no gate, `skipped-meals.repository.ts:29`), quick weight on Progreso (`ProgressTab.tsx:64`), plan regeneration (`PlanChangePrompt.tsx:83`), the evaluation route (`app/evaluation.tsx`), water goal and source (`HealthConnectSettings.tsx:45`, `HealthSourcePicker.tsx:43`).
7. The paywall loads one monthly package only (`purchases.port.ts` `loadMonthlyOffer`, adapter `revenuecat-purchases.adapter.ts:113`).
8. No data export.
9. The API scope test only scans `*.controller.ts`, so `admin/presentation/admin.controllers.ts` is invisible to it.
10. Activation: `REVENUECAT_PROVIDER=disabled` on both Railway environments, and no public RevenueCat key in the build profiles, so today's builds are unregulated.

### Slices (each with tests, after approval)

- [x] S-A Frozen read-only clock (provider expiry, else first seen read-only per account); the saved week shows on Nutrición, Plan alimentario, Entrenamientos, Plan completo and Inicio; no new revision or regeneration; rebalance, carry-over, activity bonus, moves and Coach changes not recalculated; "Activar Pro" on every product screen; today's weight and the evaluation locked; mobile route scope test (codex/paywall-s-a)
- [x] S-B Health Connect gate plus a last-synced snapshot; notifications rule version with the single "Activa Pro" item (no Health Connect call in read-only, per-account snapshot with "Última sincronización", `notifications@1.2.0`; codex/paywall-s-b, stacked on the owner-access branch, not on the held S-G)
- [ ] S-C Paywall with monthly + annual (annual highlighted, saving from store prices, trial only when eligible)
- [ ] S-D Data export in Perfil (share sheet, no new dependency)
- [ ] S-E Maestro `subscription-expired-readonly.yml` on the emulator; API scope test widened
- [x] S-F App trial (owner decision 1; order S-F, S-G, S-B, S-C, S-D, S-E approved 2026-11-30): `users.trial_started_at` (migration `20261130120000_app_trial`, existing accounts = creation date); the paid-write authorization accepts an active trial; `GET /subscriptions/status` reports `trial`; the app combines the store entitlement with the server trial (cached per account for offline use, never read-only while the trial is unknown); the day-20 dismissible prompt and the Inicio days-left banner; the frozen instant is the later of the trial end and the store expiry (codex/paywall-s-f)
- [x] S-O Owner access (ADR-P034 Amendment A item 11, owner request 2026-11-30, before S-G): `PRO_ALLOWLIST_EMAILS` on Railway (never hardcoded) gives listed accounts permanent access in the paid-write authorization and `GET /subscriptions/status` (`state: ACTIVE`, `source: owner`); the app treats them as active (cached offline), with no trial banner or prompt and an "Acceso Pro permanente" card instead of the paywall (codex/paywall-owner-access)
- [x] S-W The payments switch (ADR-P034 Amendment A item 12, owner decision 2026-12-02): `PAYWALL_ENFORCEMENT=off|on` on Railway, default off; the 402 guard and `GET /subscriptions/status` (`enforced`) follow it, and so does the app (unregulated while off, the RevenueCat SDK never started, cached device-wide for offline). The root layout no longer starts the purchase runtime (codex/paywall-s-b)
- [x] Owner, before turning the switch on: decide the trial start for existing accounts. Decided 2026-12-02: existing accounts start their trial at the first activation (ADR-P034 Amendment A item 13)
- [x] S-T Backoffice paywall toggle and trial transition (ADR-P034 Amendment A item 13, owner slice 1): `app_config.paywall_enforcement` + `paywall_activated_at` (migration `20261202120000_paywall_toggle`); backoffice > `PAYWALL_ENFORCEMENT` > off; first activation recorded once; trial = later of own start and first activation; Configuración → Cobros under `config.manage`, audited; never effective while `REVENUECAT_PROVIDER=disabled` (resolves off with a boot warning, backoffice 409 `PAYWALL_STORES_DISABLED`, no activation recorded; Codex review fix) (codex/paywall-backoffice-toggle)
- [ ] Owner, at rollout: turn the paywall on from the backoffice only with a build that carries the RevenueCat key (otherwise read-only accounts see "suscripciones no disponibles")
- [ ] S-G Build-time check: a release build without a valid public RevenueCat key fails
- [ ] Owner, consoles: RevenueCat annual product in offering `default`; Play base plans each with a 10-day free trial for new customers; App Store group with the same introductory offer
- [ ] Owner: promotional Pro for existing testers from the backoffice before activation (decision 2)
- [x] Owner decisions (2026-11-30): app-granted 30-day trial with the day-20 prompt and a 10-day store trial; testers get promotional Pro; the export excludes medical free text
- [ ] Activation gate (separate, not in this feature): Railway provider secrets, build key, FEATURE-012 S-5/S-6 evidence and counsel (ADR-P034 D12)

---

## [FEATURE-021] Real Dominican Foods With Sourced Macros (ADR-P013 Batch)

Status: Open
Priority: P1 (high, owner 2026-11-27)
Type: Feature
Owner: Engineering / Nutrition
Created: 2026-11-27
Updated: 2026-11-27

### Description

Common Dominican foods have no bundled catalogue entry, so searching them in Spanish finds only English FDC/OFF products (found by BUG-057). The BUG-057 aliases never point at a near-miss, so these need real foods: an ADR-P013 batch with sourced per-100 g macros, an English and a Spanish name, and the catalogue integrity checks.

- [ ] Mangú
- [ ] Plátano maduro
- [ ] Salami
- [ ] Queso de freír
- [ ] Moro
- [ ] Sancocho
- [ ] Pan de agua
- [ ] Concón
- [ ] Once mangú is added: repoint the `mangu` alias (`food-aliases.es.ts`) from `food.plantain_boiled` to it, and update the BUG-057 tests
- [ ] Server catalogue seed carries the new revisions (`db:seed:catalog`)

---

## [FEATURE-026] "Pregúntale al Coach": Guided Questions (Pro, ADR-P053)

Status: In progress — feat/ask-coach (not pushed)
Priority: P1 (owner 2026-12-01)
Type: Feature
Owner: Mobile
Created: 2026-12-01
Updated: 2026-12-01

### Description

Guided Coach questions with no free text and no language model. Each answer comes from a versioned deterministic rule over today's plan and log, says why ("¿Por qué?" shows the rule), and offers one action that applies it. It is Pro: in read-only the questions are visible but disabled, with one "Activar Pro".

### Acceptance Criteria

- [x] Slice 1: "¿Qué como con las kcal que me quedan?" (`coach-ask-remaining@1.0.0`) and "Me salté una comida o un entreno" (`coach-ask-skip@1.0.0`), the `/ask-coach` screen, the Inicio entry, es/en.
- [x] Slice 2: "Cambia este plato" (`coach-ask-swap@1.0.0`): an equivalent swap, then the rebalance; phone-only per account and day; "Cambiar plato" on today's open meals in Nutrición.
- [ ] Slice 3: "Me duele X hoy", behind a feature flag kept off until a qualified professional approves the red-flag list.
- [ ] Slice 4 (after #293): "¿Por qué cambió mi plan?".

### Related Documents

ADR-P053, ADR-P034, ADR-P040, ADR-P042, ADR-P031

---

## [FEATURE-025] Sunday Coach Report (Weekly Report, Pro, ADR-P052)

Status: In progress — slices 1 and 2 on feat/weekly-report (not pushed); slice 3 waits for #289
Priority: P1 (owner 2026-12-01)
Type: Feature
Owner: Mobile
Created: 2026-12-01
Updated: 2026-12-01

### Description

A deterministic weekly report built from local data (rule `weekly-report@1.0.0`, no language model). It covers meal adherence by slot, workouts done against planned, weight against the goal, average calories against the target, and what the Coach adjusted, each with a plain reason and its rule under "¿Por qué?". It opens on Sunday, and past weeks keep a frozen local copy. It is Pro under ADR-P034 Amendment A: past reports stay readable in read-only.

### Acceptance Criteria

- [x] Slice 1:
  - rule and tests;
  - SQLite migration 011 (snapshots, never rewritten);
  - report screen;
  - "Semanas anteriores" opens the reports (owner decision 1);
  - es/en copy;
  - read-only behaviour.
- [x] Slice 2: Inicio card "Tu reporte semanal está listo", shown from Sunday until opened or until Tuesday ends; in read-only, one "Activar Pro" on Sunday.
- [ ] Slice 3 (after #289): Sunday reminder through ADR-P050, off by default, 18:00, quiet hours respected, opening the report.
- [ ] Later (new rule version): list meal rebalance, carry-over, the R2 bonus and R4 lightening from a local journal (ADR-P052 item 7).

### Related Documents

ADR-P052, ADR-P042, ADR-P034, ADR-P050, `docs/design/README.md`

---

## [FEATURE-024] Local Reminders for Meals and Training (Pro) + OTA Updates

Status: In progress
Priority: P1 (owner 2026-11-30)
Type: Feature
Owner: Mobile
Created: 2026-11-30
Updated: 2026-11-30

### Description

Local notifications at each meal of the plan and on training days, with a "Ya comí" action that also shows on Wear OS and Apple Watch (ADR-P050, `reminders@1.0.0`). Pro only (ADR-P034 Amendment A). In the same build, `expo-updates` for over-the-air JavaScript updates (ADR-P051). Branch `feat/local-reminders`, separate from the paywall stack.

- [x] ADR-P050 and ADR-P051; `expo-notifications` and `expo-updates`; updates URL, `runtimeVersion` policy `appVersion`, a channel per EAS profile
- [x] `reminders@1.0.0` planner (closed slots, trained days, quiet hours, access end; daylight saving) and the rebuild-only scheduler
- [x] Notifier (channel "Recordatorios", private on the lock screen, "Ya comí" opens the food log with the meal preselected, never `localOnly`)
- [x] Perfil → Recordatorios: switches, times, quiet hours, the permission flow (denied → "Abrir ajustes"), read-only notice
- [ ] Device evidence: Android 13+ permission dialog, a delivered reminder, "Ya comí" opening the log (emulator); watch mirroring on the owner's real devices
- [ ] New EAS build (native modules); first EAS Update only after a build with `expo-updates` exists
- [x] Once FEATURE-023 S-F is on main: cap the window at the app trial's end too (`trialAccessEndsAt`, codex/paywall-s-b)
- [ ] Release checklist: raise `expo.version` on any native change (ADR-P051 item 3); Play Data Safety review for the update check

---

## [FEATURE-034] Weigh-in, Evaluation and Water Reminders

Status: Done on feat/health-reminders (JavaScript only, EAS Update)
Priority: P1
Type: Feature
Owner: Mobile
Created: 2026-12-15
Updated: 2026-12-15

### Description

Local reminders to weigh in every 15 days and redo the physical evaluation every 60, from the synced dates, plus a 15:00 water reminder when under half of a goal the person set. An Inicio card shows the due weigh-in and evaluation. See ADR-P050 Amendment 1.

### Acceptance Criteria

- [x] `health-reminders@1.0.0`: weigh-in +15 d and evaluation +60 d at 09:00 (overdue → next 09:00); water 15:00 under 50 % of an own goal, hours since the latest drink (or since 00:00 with none in 24 h), unit-aware copy.
- [x] Rebuilt on every weigh-in, evaluation, drink, Health Connect hydration and finished sync, reading the synced SQLite rows.
- [x] Two switches in Recordatorios, on by default (existing accounts too, unless turned off); Inicio asks for the notification permission once when missing; same Pro and quiet-hours rules.
- [x] `notifications@1.3.0` (15 / 60 days) and the Inicio "Pendiente para ti" card.
- [ ] Device check: a scheduled weigh-in and water reminder fire on the emulator; a log reschedules them.

---

## [TASK] Chat-Style Coach Notifications (Next EAS Build)

Status: Open — native change, waits for the next EAS build (do not trigger one for this alone)
Priority: P3
Type: Task
Owner: Mobile
Created: 2026-12-15
Updated: 2026-12-15

### Description

The owner wants the Coach reminders (water first) to look like a messaging app: Android `MessagingStyle` with the Coach as the sender and its avatar. `expo-notifications` cannot build `MessagingStyle` or set a per-notification large icon, so this needs a native module or config plugin and an EAS build. Until then they are plain notifications titled "Coach" (ADR-P050 Amendment 1 item 6).

### Acceptance Criteria

- [ ] An ADR for the native module (approved stack) before any code.
- [ ] Water, weigh-in and evaluation reminders show as Coach messages on Android; iOS keeps the plain style or uses a communication notification if approved.
- [ ] Ships in the next scheduled EAS build, with `expo.version` raised (ADR-P051 item 3).

---

## [BUG-063] A Pulled Weigh-In Could Silently Delete a Newer Local One

Status: Fixed on fix/body-weight-pull-same-date
Priority: P1
Type: Bug
Owner: Mobile
Created: 2026-12-15
Updated: 2026-12-15

### Description

Weigh-ins are one per user and date on the phone and on the server (`UNIQUE(user_id, date)`). When two devices log the same day, the server keeps the first and refuses the other's CREATE. On the next pull, `applyServerBodyWeight` ran `INSERT OR REPLACE`, which deleted the local row of that date (another id) with no conflict and no trace, even when it was the newer weigh-in. Found while checking the owner's report after the BUG-062 OTA; the owner's account was not hit by it.

### Acceptance Criteria

- [x] Latest `updated_at` wins. A newer local weigh-in keeps its values under the server's id, stays pending, and its queued write becomes one UPDATE of the server row (base = the pulled version).
- [x] A newer server weigh-in replaces the older local one, and the local row's queued ops (which the server can never accept) are dropped.
- [x] An older server tombstone never erases a newer live local weigh-in.
- [x] Pulls for other dates are unchanged. Real-SQLite test `body-weight-pull.integration.spec.ts` (3 of its 4 cases failed before the fix).
- [x] Regression for BUG-062: real-SQLite test of Perfil → "Actualizar evaluación" (weight + goal), then Inicio's reload (`assessment-live.integration.spec.ts`).
- [ ] Follow-up, not in this fix: the server can hold two active goals for one account (an older one never closed). The phone shows the newest; the server should keep one.

---

## [BUG-062] "Tu evaluación de hoy" Kept an Older Weight After a New Weigh-In

Status: Fixed on feat/assessment-latest-weight
Priority: P1
Type: Bug
Owner: Mobile
Created: 2026-12-15
Updated: 2026-12-15

### Description

The iCoach assessment behind "Tu evaluación de hoy" (BMI, its category and the macro targets) already reads the latest weigh-in, but it only re-ran when Inicio regained focus. A weigh-in pulled by a sync (the server is the system of record) or saved while Inicio stayed mounted left the card on the weight it had assessed before, such as the onboarding weight. A sync also left the Progress store's weigh-ins stale, so the header weight lagged.

### Acceptance Criteria

- [x] A new latest weigh-in (local or synced) re-runs the assessment when it assessed another weight; BMI and its category (e.g. overweight → normal) and the targets follow.
- [x] A successful sync re-reads the weigh-ins once.
- [x] No loop and no extra work when the weight did not change; nothing runs while signed out.
- [x] Deterministic test: 82 kg → OVERWEIGHT, 76 kg → NORMAL for 178 cm.
- [x] No API or data-model change; the saved week still asks "¿Actualizar tu plan?" before changing (ADR-P040 v10-A R6).

---

## [BUG-064] The Server Could Hold Two Active Goals for One User

Status: Fixed on fix/single-active-goal
Priority: P1
Type: Bug
Owner: API + Mobile
Created: 2026-12-15
Updated: 2026-12-15

### Description

The server never enforced one active goal per user: an active goal CREATE was stored whatever else was active. The phone also closed only its newest active goal when a new one was set, so a duplicate that reached it never closed. Found on a Dev account while checking BUG-063. See ADR-P054.

### Acceptance Criteria

- [x] A goal pushed as active closes the user's other active goals in the same transaction; an older one (offline device) is stored closed instead. A STALE write closes nothing.
- [x] Conflict resolutions that keep or restore an active goal follow the same rule.
- [x] Migration closes existing duplicates (newest kept, nothing deleted, version + sync_seq bumped) BEFORE creating the unique index `uq_goals_user_one_active`.
- [x] Mobile: setting a goal closes every active goal on the phone.
- [x] Tests: repository unit tests; `test/single-active-goal.e2e-spec.ts` on real Postgres (migration chain with seeded duplicates, index guard, newer and older pushes); mobile goal repository spec.

---

## [BUG-061] Perfil Shows Raw Package Ids as the Health Connect Source

Status: Fixed on codex/hc-source-friendly-name (not pushed)
Priority: P2
Type: Bug
Owner: Mobile
Created: 2026-12-02
Updated: 2026-12-02

### Description

Perfil → "Reloj y Health Connect" showed raw package ids as "Fuente de datos" and in the option pills, for example `com.android.healthconnect.phone.jf82649…` for the phone's own data. Only five apps had readable names. See ADR-P048 Amendment 2.

### Acceptance Criteria

- [x] The phone's own data reads "Teléfono (Health Connect)" / "Phone (Health Connect)", matched by prefix.
- [x] Known apps: Samsung Health, Google Fit, Huawei Health, Honor, Fitbit, Garmin Connect, Mi Fitness, Zepp, Zepp Life, WHOOP.
- [x] Any other app reads "Otra app (Health Connect)" / "Other app (Health Connect)"; two such apps are numbered.
- [x] Package names appear only under the collapsed "Detalles técnicos" / "Technical details".
- [x] Which origin is read (`health-source@1.0.0`) is unchanged.

### Related Documents

ADR-P048 (Amendments 1 and 2)

---

## [TASK] Health Connect Source: the App's Own Name from Android (Native)

Status: Open — needs an ADR first (owner chose Option A for BUG-061)
Priority: P3
Type: Task
Owner: Mobile
Created: 2026-12-02
Updated: 2026-12-02

### Description

An app not in BUG-061's list reads "Otra app (Health Connect)". It could show its real name from `PackageManager.getApplicationLabel`. No installed library offers this: react-native-health-connect 4.1.3, expo-application and expo-device were checked. It needs:

1. a local Expo native module (`mobile/modules/app-label`, Kotlin), the repo's first;
2. a config plugin adding a manifest `<queries>` entry for the Health Connect rationale intent (`androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE`). Android 11+ package visibility hides other apps' labels without it. Not `QUERY_ALL_PACKAGES`, which Google Play restricts;
3. a native build (new versionCode) and a device check.

### Acceptance Criteria

- [ ] ADR (ADR-P048 amendment or a new ADR) accepted for the native module and the manifest entry.
- [ ] Unknown apps show the label Android returns. "Otra app (Health Connect)" remains only when the label can't be read (or on Web/iOS).
- [ ] The package name still appears only under "Detalles técnicos".

---

## [BUG-059] Food Search Shows English USDA Names in Spanish

Status: Fixed on codex/bug059-spanish-food-names (not pushed)
Priority: P1
Type: Bug
Owner: Mobile / Backend
Created: 2026-12-01
Updated: 2026-12-01

### Description

With the app in Spanish, searching "maduro" listed USDA's English names first ("Maduros sweet plantain chips", "Plantain, raw"). BUG-057 added search aliases only; no displayed name changed. See ADR-P045 Amendment BUG-059.

### Acceptance Criteria

- [x] In Spanish, USDA foods read in Spanish in search results, saved foods and logged items (`food-names-es@1.0.0`, all or nothing); in English nothing changes.
- [x] The stored name stays the USDA description, the server's snapshot (ADR-P012).
- [x] Results run in this order: shared catalogue and own foods, Spanish Open Food Facts, other Open Food Facts, generic USDA, branded USDA. This applies on the server before the limit and on the phone.
- [x] Branded USDA products wait behind "Ver más productos (N)" unless they are all there is or the search names their brand.
- [x] The design README no longer says Open Food Facts is unused (ADR-P045 reinstated it).
- [ ] Grow the word tables in reviewed batches as new untranslated names show up (each wording change is a new rule version).

### Related Documents

ADR-P045 (Amendment BUG-059), ADR-P012, BUG-057

---

## [BUG-060] The Rebalance Puts About 1,050 kcal on Merienda When Cena Is Skipped

Status: Fixed on codex/bug060-rebalance-meal-cap
Priority: P1
Type: Bug
Owner: Mobile
Created: 2026-12-01
Updated: 2026-12-01

### Description

Found on the emulator: with breakfast and lunch eaten and dinner skipped, the only pending meal (merienda) was scaled to about 1,050 kcal, because the rebalance had no ceiling per meal. See ADR-P040 Addendum BUG-060 (`meal-rebalance@1.4.0`).

### Acceptance Criteria

- [x] A pending meal scaled up gets at most the lower of 1.5 × its planned kcal and its share of the day's target (merienda 20 %, others 40 %), never less than planned.
- [x] What a meal can't take goes to the other pending meals today, under their own ceilings.
- [x] What none can take is not planned today. Nutrición says so, and the existing carry-over may add it back.
- [x] Scaling down and every other rebalance rule are unchanged.
- [ ] Once #296 merges: the Coach's skip preview shows the same "no caben hoy" line (it uses this rule).

### Notes

- **Nutrición "Omitir" below the safe minimum (owner item 3):** on main, Nutrición offers "Omitir" only once the day is covered (eaten ≥ target), so skipping there can never take the day below the safe minimum and a warning could not show. Only the Coach's skip (#296) can, and it already refuses "Omitir" then. No code; reported to the owner.

---

## [TASK] "Siguiente comida" Should Use the Reminder Meal Times

Status: Open — waits for #289 (local reminders)
Priority: P3
Type: Task
Owner: Mobile
Created: 2026-12-01
Updated: 2026-12-01

### Description

"Pregúntale al Coach" (#296) picks the next open meal by meal order (desayuno, almuerzo, merienda, cena). At 1 pm it still answered for desayuno when desayuno wasn't logged. It should use the person's reminder meal times from #289 (default 07:30, 12:30, 16:00, 19:30, editable), picking the open meal whose time is closest ahead, else the latest one passed.

### Acceptance Criteria

- [ ] The next open meal follows the reminder meal times, in both "¿Qué como con las kcal que me quedan?" and the skip preview.
- [ ] Without reminder settings, the defaults apply.

---

## [BUG-058] Biometric Sign-In Failure on Android (Cannot Reproduce)

Status: Cannot reproduce — diagnosis kept for matching if it returns; hardening implemented on codex/bug058-biometric-hardening (not yet pushed)
Priority: P2
Type: Bug
Owner: Engineering
Created: 2026-11-30
Updated: 2026-11-30

### Description

The owner reported a biometric sign-in failure on a physical Android phone (installed build; first build affected unknown). On 2026-11-30 it did not reproduce: biometric sign-in worked and no message showed. The exact symptom and on-screen text were not captured.

- **History:** all biometric code arrived in #233 (6a60d6f, versionCode 10, ADR-P036). Since then #259 changed sign-out and account deletion (both already removed biometrics) and #274 added the maintenance banner to sign-in. expo-secure-store 57.0.4 and expo-local-authentication 57.0.3 are unchanged since #233. No later commit is a regression candidate.
- **Logging:** `logError` does nothing in release builds, so the app records nothing. expo-secure-store's native `Log.w` lines do reach logcat.

### Diagnosis (code review of origin/main 5f37eff)

1. **Key invalidation.** The unlock key needs a biometric on every use and is invalidated when a fingerprint is added or removed or the screen lock changes. expo-secure-store returns `null` on `KeyPermanentlyInvalidatedException`, which the app treats as invalidated: biometrics reset and the "Inicia sesión con tu contraseña" banner shows (ADR-P036 A4, as designed). **Gap:** every other Android error counts as a cancel (`biometric-vault.ts`, iOS-only special case). An OEM that reports invalidation differently, or a fingerprint lockout, makes the button seem to do nothing until five taps reset it.
2. **`requireAuthentication`.** Writes and reads are correct. Unlinking leaves the Android keystore key, but relinking replaces it (library retry). Not a cause.
3. **Cleared by refresh or sign-out.** Any 401 on refresh clears the session and biometrics (`finishRestore`, `rotateSession`). The refresh token lives 7 days on Production (`JWT_REFRESH_EXPIRES_IN=7d`), so a linked phone unopened for 7+ days accepts the fingerprint, then asks for the password. A refresh reply lost on a weak network leads to reuse revocation and the same result. A password sign-in on the locked screen, sign-out and password reset also remove biometrics (by design).
4. **Startup read failure.** `restoreOnce` reads the link marker and sealed-session presence together; both readers turn any error into "absent". One failed read looks like a half state, and `forgetBiometrics` permanently deletes biometrics without a message. The plaintext session was deleted at linking, so the person lands on the password form with no banner and Perfil reads "Desactivado".
5. **Separate defect:** `refreshUser` writes the session with `saveSession` (plaintext) even while biometrics are linked. The next locked launch deletes it, so nothing breaks, but the session sits unencrypted until then.

### Symptom table (match a future report here)

| What the person sees | Likely cause |
|---|---|
| Fingerprint accepted, then "Inicia sesión con tu contraseña" | Refresh 401 (#3): app unopened 7+ days, or a lost refresh reply |
| That banner at once, with no fingerprint prompt | Key invalidated (#1): fingerprints or screen lock changed |
| "Entrar con huella digital" seems to do nothing, or keeps asking | An Android error counted as a cancel (#1 gap or lockout) |
| No fingerprint button, no banner, Perfil switch "Desactivado" | Silent wipe at startup (#4), or an earlier password sign-in (#3) |
| Banner, but no fingerprint button | The fingerprint is not BIOMETRIC_STRONG, so `canUseBiometricAuthentication()` is false |

**If it returns:** note the row, and whether the app went 7+ days unopened, fingerprints or screen lock changed, or a password sign-in happened. Then capture `adb logcat -c`, reproduce, `adb logcat -d -s ExpoSecureStore:* BiometricPrompt:* BiometricService:* KeyStore:*`. "permanently invalidated" or "Removing entry" lines confirm #1; none points to #3 or #4.

### Hardening (ADR-P036 Amendment C, approved by the owner 2026-11-30)

- [x] `refreshUser` persists through `persistSession` (sealed while linked)
- [x] A failed SecureStore read at startup keeps biometrics instead of wiping them
- [x] Five failures or an OS lockout (Android and iOS) show the password form and keep biometrics; only "Lockout permanent", "permanently invalidated" and "No biometrics enrolled" turn them off
- [x] Regression tests: vault error classes, three-way reads, launch rows, pause and lockout, unlink on lockout, sealed `refreshUser`, sign-in screen notice
- [x] A password sign-in on the locked screen keeps biometrics (owner option 1, Amendment C5): the old sealed session stays, the new session lives in memory only, and the next launch locks again
- [ ] Device check in the next tester build: a lockout shows the password form; after a password sign-in, the next launch still offers the fingerprint and opens

---

## [BUG-057] Food Search Finds Dominican Words Only in English

Status: Fixed in PR (codex/bug057-dominican-search-aliases), pending owner review
Priority: P1
Type: Bug
Owner: Engineering
Created: 2026-11-27
Updated: 2026-11-27

### Description

With the app in Spanish, searching "Mangú" returned "Mangu mashed plantains, mangu" (GOYA), and the logged item read "Plantain, cooked with butter or margarine" (owner, 2026-11-27).

- **Cause:** the phone's bundled search matches only text inside a food's English or Spanish name, and no bundled food has "mangu" in its name (the plan's mangú dishes are built from `food.plantain_boiled`). Only the server answered, with FDC/OFF products, and FDC names stay in English (ADR-P045 §3).

### Fix (ADR-P045 Amendment BUG-057)

- **Aliases:** a reviewed table of Dominican words → bundled foods: mangú, habichuela(s), habichuelas negras/blancas, gandul(es), guineo, lechosa, chinola, molondrón, auyama, ají, ají morrón.
- **Ranking:** a name or alias equal to the query comes first. Search only: stored and shown names never change, so "mangú" logs "Plátano verde hervido".
- **Scope:** mobile only; the server term table is unchanged.

- [x] Tests: alias guard (folded keys, bundled targets), mangú in ES/EN however typed, partial typing, whole-word query, most specific alias first, unchanged searches without an alias
- [ ] Device check (skipped before the PR by the owner, 2026-11-27; verify in the next tester build): "mangú" in the log form shows Plátano verde hervido first
- [ ] Known limit: an FDC item picked from the server list still shows and logs its English name
- [ ] After the release: the owner searches "mangú" and sees the Spanish food first

---

## [BUG-056] Logging a Different Meal Does Not Close the Planned Meal

Status: Fixed (PR #277, merged 2026-11-27)
Priority: P1
Type: Bug
Owner: Engineering
Created: 2026-11-27
Updated: 2026-11-27

### Description

Logging a food other than the plan's under a meal (e.g. Desayuno) left that meal pending (owner, 2026-11-27). The rebalance kept a portion for a meal already eaten, and the card still offered "Lo comí".

- **Cause:** a meal counted as done only when a plan-linked item existed (`meal_items.plan_slot`, written only by "Lo comí", ADR-P042 item 6). A food logged from the log form has no plan link, so it counted toward the day's calories (v10-B B1) but never closed its meal (v10-B B2).

### Fix (ADR-P040 Addendum BUG-056, `meal-rebalance@1.3.0`)

- **Rule:** food logged under a meal outside the plan shows it as "Registrado" and closes it; the pending meals rebalance to what is left of today's goal.
- **Last meal:** the existing carry-over (v11-B) carries the day to the next days, with its caps, completeness check and safe minimum; no same-day message.
- **Adherence:** unchanged; "Registrado" is not on-plan.
- **Undo:** deleting the food reopens the meal and the rebalance reruns.
- **Scope:** every saved day of the current week; no schema change.

- [x] Regression tests: first meal, middle meal, last meal → carry-over, delete → undo; status precedence; adherence excludes off-plan slots
- [x] Device check on the emulator with the local stack (2026-11-27, e2e APK from this branch): a different Desayuno shows "Registrado" and the pending meals rebalance; deleting it restores "Lo comí" and the plan
- [ ] Known limit (accepted by the owner, 2026-11-27): earlier days of the week show what the weekly plan last loaded; a log or delete on an earlier date updates on the next plan load (or at once while the food log is open on that date)
- [ ] After the release: the owner logs a different Desayuno and sees "Registrado"

---

## [BUG-055] The Evaluation Date Conflict Offers No Choice and Never Clears

Status: Fixed in PR (codex/bug055-evaluation-conflict), pending owner review
Priority: P1
Type: Bug
Owner: Engineering
Created: 2026-11-17
Updated: 2026-11-17

### Description

On the owner's phone, the last pending conflict was the medical evaluation: the date differed between the device and the account. Perfil → "Revisar cambios" showed both dates with no choice buttons and no "Intentar ahora" (owner, 2026-11-17).

- **Cause:** the phone no longer held the queued change that caused the conflict. ADR-P030 §Decision 9 therefore classes it as remote-origin and offers neither choice, so nothing on the device could clear it, and it kept the "Conflictos pendientes" badge on.
- **Ruled out in code and tests:** the evaluation type is fully supported (presenter allow-list, applier, record label); the payload is not stored encrypted; the server snapshot uses only allowed fields; the card renders whatever choices the review offers.
- **Server conflict:** the API holds it as PENDING (wellness CREATE CONFLICT, 2026-11-12).

### Fix (owner decision; ADR-P030 amendment, evaluation date only)

- **Rule:** the account value is authoritative for the evaluation date.
- **Which conflicts:** an evaluation conflict that differs only in the date settles to the account value automatically after the next successful sync, through the ordinary resolve endpoint and local settlement. No choice is asked, and the conflict and badge clear.
- **Notice:** one neutral, one-time notice in Perfil: "Usamos la fecha de evaluación guardada en tu cuenta".
- **Later edits:** a later edit by the person is an ordinary UPDATE and syncs as the device's date.
- **Not changed:** other entities, and evaluation conflicts that also differ in another field.

- [x] Regression tests: (a) auto-resolve to the account value, including the owner's remote-origin state and a stale comparison; (b) a later manual edit syncs as device-wins; scope guard
- [ ] After the release: the owner's evaluation conflict clears on the first sync, and the notice shows once

---

## [BUG-054] "Sincronizar ahora" Does Nothing While Failed Changes Wait Out Their Backoff

Status: Merged (#262, edcd7f2); the owner's 21 sets wait for the next release
Priority: P1
Type: Bug
Owner: Engineering
Created: 2026-11-17
Updated: 2026-11-17

### Description

After BUG-053 was deployed (2026-11-17 12:33Z), the phone's 32 stuck "Serie" changes dropped to 21, and "Sincronizar ahora" did not move the rest.

- **Evidence (1e78, read-only):**
  - All four of the owner's workout logs are on the server (CREATE and UPDATE APPLIED, 2026-11-11 to 11-16). The 11 sets that arrived all belong to the 11-16 log; the 11-11 and 11-12 logs have 0.
  - There was one push after the deploy (12:35:58Z, 5.1 KB, about 11 ops). The two later syncs, at 12:36:04 and 12:39:42, pulled and pushed nothing.
  - So the parents are on the server, and the 21 were never sent.
- **Cause:** a "Sincronizar ahora" tap runs the same `runSync` as automatic sync, and `peekReady` skips FAILED ops until their `next_retry_at`.
  - The backoff doubles from 30 s per failure, up to the 1-hour cap (reached at the 7th).
  - The sets from 11-11 and 11-12 had failed `DEPENDENCY_NOT_READY` on every attempt since then, so they sat at the cap. The 11-16 sets had fewer failures and came out of backoff first.
  - An edit queued behind a FAILED CREATE is held by the BUG-029 barrier as PENDING with no `last_error`, so Perfil shows it as "En espera" with no reason.
  - Nothing was dropped or rejected, and nothing was out of order.
- **Badge:** "Conflictos pendientes 32" was two numbers in one row. The title says "Conflictos pendientes" whenever any conflict is open; 1e78 holds two for the owner, a meal item UPDATE and a health profile CREATE, both from 2026-11-12. The number is `pending + inFlight + failed` (`AccountSettingsSection.tsx`), so it counted unsynced changes, not conflicts.
- **Other testers:** of the 15 other accounts on 1e78, none has a workout log or workout op, and none has an open conflict. The exercise catalogue was empty from the server's creation (first migration 2026-07-07) until 2026-11-17, so every set logged on any build before then was affected. Only the owner had logged sets.

### Fix

- A tap on "Sincronizar ahora" (Perfil and the food log) passes `retryFailedNow`. The run calls `releaseBackoff`, which moves `next_retry_at` to now for that user's FAILED ops only. Payload, `retry_count`, `last_error` and FIFO order are kept; PENDING, IN_FLIGHT and CONFLICT rows, other users' rows and the barriers are unchanged.
- The release happens once per tap. An op that fails again gets a new backoff from `markFailed`, so the push cannot loop. A tap during an automatic run waits for it and then runs its own.
- Automatic syncs keep the backoff.

- [x] Integration regression test, with real SQLite and a fake server: a set stuck at the 1-hour cap is not pushed by an automatic run; a tap pushes it and the edit behind it; a second deferral backs off again; other users are untouched; a tap during an automatic run is kept.
- [ ] After the release: the owner's 21 sets reach the server on the first tap
- [ ] Follow-up, needs a decision: Perfil's sync row could show the conflict count next to the conflict title, so its number never counts something else.

---

## [BUG-053] Workout Sets Stuck as "Sin conexión": the Server Exercise Catalogue Was Never Seeded

Status: Merged (#261, 85ae310); 11 of 32 sets reached the server after the deploy, the other 21 are BUG-054
Priority: P1
Type: Bug
Owner: Engineering
Created: 2026-11-17
Updated: 2026-11-17

### Description

On the v13 internal build (first seen on v11), Perfil listed 32 "Serie" changes as "Sin conexión; lo intentaremos de nuevo · intento 10" while the phone was online and 1e78 `/health` returned 200.

- **Server:** the `exercises` table on 1e78 is empty. A read-only query on 2026-11-17 found 0 rows and none of the app's 37 built-in exercise ids. `seed-exercise-catalog.ts` existed but was run by hand only; the release step `db:deploy` seeds the food catalogue only (the same gap as BUG-046 for foods). Every `workout_sets` CREATE passes payload parsing and then fails `assertExerciseReady` with the retryable `DEPENDENCY_NOT_READY` inside a 201 push response. The Railway HTTP logs show no 4xx or 5xx on `/sync/*`.
- **Client:** the worker stores that code as `last_error`, and `unsyncedReasonKey` maps every code that is not `http_*` to the connection reason.
- **Not the cause:** the expo-sqlite 57.0.5 window, its downgrade, and the S1 changes. The payloads parse on the server, and the missing row is server reference data.

### Fix

- `db:deploy` also runs the compiled exercise seed (`db:seed:exercises`; insert-only, idempotent). CI's release step checks that the first run inserts the whole catalogue and the second inserts nothing.
- Perfil names `DEPENDENCY_NOT_READY` as "El servidor aún no tiene algo que necesita" instead of "Sin conexión".
- No phone-side repair is needed. The ops are retryable, the server stores nothing against their op ids, and the backoff is capped at one hour with no retry limit, so the queued sets apply on their next retry after the deploy.

- [x] Regression test: `DEPENDENCY_NOT_READY` is never shown as "no connection"
- [x] CI release step proves the exercise seed runs and is idempotent
- [x] After the deploy: both services seeded 37 exercises (owner, 2026-11-17); 11 of the 32 sets reached the server on the next sync, the other 21 waited out their backoff (BUG-054)
- [x] "Conflictos pendientes 32": two open conflicts plus 32 unsynced changes in one row (see BUG-054)

---

## [BUG-052] expo-sqlite 57.0.5 Ships Its Native Library for arm64-v8a Only: 32-bit and x86 Devices Hang at "Cargando contenido"

Status: Fixed in PR #256 (codex/expo-sqlite-57-0-4-pin) by pinning 57.0.4, owner decision 2026-11-13; closes on merge. The pin is removed under TECHDEBT-006.
Priority: P0
Type: Bug
Owner: Engineering
Created: 2026-11-13
Updated: 2026-11-13

### Description

PR #255 moved `expo-sqlite` from 57.0.4 to 57.0.5, the `sdk-57` tag published 2026-11-12. Since then every Android build started and stayed on "Cargando contenido" on the x86_64 emulator. The session refresh succeeded, and the database file was never opened.

### Cause

Expo publishes expo-sqlite with a prebuilt AAR (`node_modules/expo-sqlite/local-maven-repo/…/expo.modules.sqlite-57.0.5.aar`), and Gradle links that AAR instead of compiling the module. The 57.0.5 AAR contains `jni/arm64-v8a/libexpo-sqlite.so` and nothing for the other ABIs. The file matches its published SHA-256, so the download is not corrupt.

| | 57.0.4 AAR | 57.0.5 AAR |
|---|---|---|
| Size | 3.8 MB | 1.1 MB |
| `libexpo-sqlite.so` | arm64-v8a, armeabi-v7a, x86, x86_64 | arm64-v8a only |

The source change between the two versions is small (a statement reset after `SQLITE_BUSY` in `SQLiteModule.kt`) and is not the cause.

### Evidence

- x86_64 APKs built from main `a76f7b8` and from v11-B `88ebe34` with 57.0.5 contain no `lib/x86_64/libexpo-sqlite.so`. The same main built with 57.0.4 contains it and starts ("Hola, …").
- Logcat on the emulator: `nativeloader: Load libexpo-sqlite.so … dlopen failed: library "libexpo-sqlite.so" not found`.
- The owner confirmed the AAR contents independently.
- An earlier reading blamed a non-checkpointed WAL on the existing data, or a `node_modules` mismatch. The library is missing whatever the data, so a fresh install hangs the same way.

### Impact

- **Who hangs:** every device whose ABI is not arm64-v8a, that is 32-bit Android phones (armeabi-v7a), x86 and x86_64 devices, and emulators. They wait forever at "Cargando contenido", because the open never settles (TECHDEBT-005).
- **Who is fine:** arm64-v8a phones run normally.
- **Store builds:** they include all four ABIs (`reactNativeArchitectures`), so a versionCode 12 AAB built on 57.0.5 would ship the hang to 32-bit phones. versionCode 11 shipped 57.0.4 and is not affected.
- **Detection:** nothing in CI noticed. Type-check, Jest, expo-doctor and the JS export never look inside the AAR.

### Fix

- `expo-sqlite` pinned to exactly `57.0.4` (package.json + lockfile). It is also listed in `expo.install.exclude`, so `expo install --fix` / expo-doctor do not move it back to 57.0.5. This is temporary: drop it once Expo publishes a fixed version (TECHDEBT-006). JSON allows no comments, so this entry is the comment.
- CI guard `npm run verify:native-abis` (`mobile/scripts/check-native-abis.js`, `mobile-ci` → `export` job) fails if the expo-sqlite prebuilt AAR lacks `libexpo-sqlite.so` for any of arm64-v8a, armeabi-v7a, x86, x86_64. It is tested by `native-abis.spec.ts`, including an arm64-only archive shaped like 57.0.5.
- Nothing has been reported to Expo. Posting on Expo's GitHub needs the owner's OK.

### Acceptance Criteria

- [x] Root cause found and confirmed on device (logcat) and in the published AAR
- [x] Pin + exclude; CI guard with unit tests
- [x] x86_64 emulator APK from this PR (`e399d78`) contains `libexpo-sqlite.so` and starts on the existing data without clearing it (`dist/v11-review/sqlite-pin/`)

### Related Documents

- .ai/11_BACKLOG.md (TECHDEBT-005, TECHDEBT-006)
- .ai/02_TECH_STACK.md (Expo SQLite)

---

## [BUG-050] The Rebalance Planned Above the Target and Labelled Meals With Nothing Logged

Status: Fixed in PR #254 (codex/v11-rebalance-cap), scope approved by the owner 2026-11-13; closes on merge
Priority: P1
Type: Bug
Owner: Engineering
Created: 2026-11-12
Updated: 2026-11-12

### Description

Found in the versionCode 11 smoke test (shot 09, target 2.711):
- **Nothing logged:** the four pending meals planned 739 + 865 + 433 + 740 = 2.777 and all read "Ajustada por el iCoach".
- **After Galleta de Soda (403):** they planned 2.356 for the 2.308 left (day 2.759).

Causes in `meal-rebalance@1.0.0`:
1. Scaled servings were rounded to the nearest quarter. The saved plans use 0.1 steps, so a food could grow by up to 25 %: casabe 0.8 → 1.0.
2. The ±5 % tolerance kept a plan up to 5 % over what was left.
3. A lighter-dish swap could exceed its budget by 1.25 × with nobody paying for it.
4. A week generated for 2.430 and kept until Monday after the evaluation raised the target was "rebalanced" with nothing logged.

### Fix

ADR-P040 Addendum v11-A, `meal-rebalance@1.1.0`:
- quarter steps rounded down, then given back by largest remainder within each meal's budget;
- tolerance only under what is left;
- swaps paid for by the other pending meals;
- today's plan fitted to today's target with no label, which appears only after something is logged or skipped today.

- [x] Tests with the exact owner numbers (`meal-rebalance.cap.spec.ts`): 2.655 ≤ 2.711 unlabelled; 2.237 ≤ 2.308 after the galleta.
- [x] A deterministic sweep of more than 1.000 cases, swaps included.
- [x] UI specs: no label with nothing logged; "antes" quotes today's plan; "Lo comí" logs the fitted portions.
- [x] Device screenshots, dark and light: `dist/v11-review/rebalance-cap/`.

---

## [BUG-051] Light Mode: the Selected Idioma / Unidades Option Did Not Look Selected

Status: Fixed in PR #254 (codex/v11-rebalance-cap), scope approved by the owner 2026-11-13; closes on merge
Priority: P2
Type: Bug
Owner: Engineering
Created: 2026-11-12
Updated: 2026-11-12

### Description

In light mode, the selected option in Perfil → Cuenta y ajustes (Idioma, Unidades) and in the Evaluación → Medidas unit toggle was a white pill with a white border on the light glass card. Only its blue label marked it. Dark mode shows a solid white pill.

### Fix

New roles `choiceSelectedFill` / `onChoiceSelected` (`08_UI_UX.md` v1.28):
- **Dark:** unchanged.
- **Light:** the inverse (`#0A57C2` pill, white label, 2 px border).

Contrast is gated in `contrast.spec.ts`. Style tests cover both themes in `language-selector.spec.tsx` and `unit-preference.spec.tsx`.

---

## [DATA-001] A Food Shows as "Galleta de Soda field" (Lowercase Brand Glued to the Name)

Status: Fixed in PR #257 (codex/v11-carryover-units), pending owner review. Display rule, and (review 2026-11-16, decision 2 "persist from now on") the brand is now kept on the phone; snapshots unchanged
Priority: P3
Type: Data quality
Owner: Engineering
Created: 2026-11-12
Updated: 2026-11-13

### Resolution (v11-B item c, owner rule 2026-11-13)

`shownFoodName` / `loggedFoodName` (`nutrition/application/food-display.service.ts`), display only:
- A name matching a bundled food (accents, case and spacing aside) shows its catalogue name.
- Otherwise the name is sentence-cased, and a brand repeated at its end moves into parentheses: "Galleta de Soda field" (brand Field) → **"Galleta de soda (Field)"**.
- Used in search results (the separate "· Field" caption is then dropped), the food log, the plan's "fuera del plan" rows and the iCoach sentence.
- Logged items read the brand from their local `foods` row. `food_name_snapshot` is never rewritten.
- **Review 2026-11-16 (decision 2 is "persist from now on", not display only):** a saved food keeps its brand (from the chosen search result); a row kept earlier without one gets it from a later search or from a pull (`food_brand` on `meal_items`, API additive). Saved and logged branded foods read "Name (Brand)"; without a brand, sentence case only.

### Description

In the v10 and v11 device runs, the first search result for "galleta" read **"Galleta de Soda field"** (100 g · 403 kcal). Logged items keep it as `food_name_snapshot`.
- The name is not in the bundled catalogue or the server seed.
- It is an **Open Food Facts product already saved on the server** (v10 Block B). The v11-A local device run shows it as "Galleta de Soda field · 100 g · 403 kcal · **Field** · Guardado".
- The brand (Field) is already shown separately, so the lowercase "field" is part of the product name as the source gives it, not something the app appends.

### To do

- Check the saved food's source record for its `product_name` and brand fields.
- Decide on a display rule, for example brand shown separately or title-cased.
- Already-logged snapshots keep their name (historical data is never rewritten).

---

## [DATA-002] "Chicharron De Cerdo" Has No Spanish Catalogue Name, So Its Accent Is Not Restored

Status: Open (owner decision needed)
Priority: P3
Type: Data quality
Owner: Engineering
Created: 2026-11-13
Updated: 2026-11-13

### Description

The owner's v11-B rule shows the Spanish catalogue name when one exists, and sentence case otherwise. The bundled catalogue (`food-catalog.es.ts`, 300+ names) has no chicharrón entry, and the server seed has none either. The API's `external-food.ts` only translates *chicharron* → *pork rinds* for searching. So "Chicharron De Cerdo" now reads **"Chicharron de cerdo"**: sentence case, without the accent.

### Options

- Add a sourced catalogue food for chicharrón de cerdo. This goes through ADR-P013 sourcing, with FDC data for pork skins.
- Or add a display-only list of Spanish names for common DO foods with no catalogue entry, which needs the owner's approval for the list.

---

## [TASK-v11B-1] Carry-Over: Count the Previous Week's Extra-Cardio Bonus

Status: Open
Priority: P3
Type: Task
Owner: Engineering
Created: 2026-11-13
Updated: 2026-11-13

### Description

`carry-over@1.0.0` (ADR-P040 Addendum v11-B) compares a past day with its target including that day's extra-cardio bonus (R2). The realtime week only knows the current ISO week's extra activities. So on a Monday or Tuesday, a day from the previous week is compared with base + carry-over, without its bonus. Someone who did extra cardio last Sunday and ate the bonus could read as over.

### To do

Compute R2 for the 7-day lookback window from the workout logs, not just the current week, and add a test that crosses the week boundary.

---

## [TASK-v11B-2] Food Add Form: Local Matches and the Chosen Food Still Show the Raw Name

Status: Fixed in PR #257 (review 2026-11-16): the add form uses `loggedFoodName` with the kept brand; specs in `FoodLogAddForm.remote.spec.tsx`
Priority: P3
Type: Task
Owner: Engineering
Created: 2026-11-13
Updated: 2026-11-13

### Description

Found in the v11-B device evidence (`dist/v11-review/carryover-units/`, shots 30 and 21). `shownFoodName` / `loggedFoodName` cover the remote results, the food log, the plan extras and the iCoach sentence. In `FoodLogAddForm`, two places still show the stored name:
- the local matches ("Galleta de Soda field");
- the chosen food's header ("Leche Contensada Nestlé").

The food log shows the same rows as "Galleta de soda field" and "Leche contensada nestlé".

### To do

Use `loggedFoodName` for both, with a spec. Display only; nothing stored changes.

---

## [TASK-v11B-3] The Alcohol Note Cannot Fire: No Catalogue Food Has the `alcohol` Tag

Status: Resolved in PR #257 (review 2026-11-16) by removing the dead branch: the catalogue has no alcoholic drink to tag (tagging would need sourced new catalogue foods, ADR-P013). `off-plan`, its banner and copy are gone; ADR-P040 v11-B records it
Priority: P3
Type: Task
Owner: Engineering
Created: 2026-11-13
Updated: 2026-11-13

### Description

`off-plan@1.1.0` shows the alcohol note when a food logged yesterday or today has `avoidFor: ['alcohol']` in the catalogue. `food-catalog.data.ts` tags no food with `alcohol`, and remote or custom foods carry no avoid tags. So the softened note ("Registraste alcohol: hoy conviene un entrenamiento suave.") cannot appear on a device. Found while capturing the v11-B evidence.

### To do

Owner decision: add catalogue drinks tagged `alcohol` (beer, wine, rum, with sourced values per ADR-P013), or retire the note.

---

## [TASK-v11B-4] Inicio Says "Rest Day" While Entrenamientos Shows the Moved Session Today

Status: Fixed in PR #257 (review 2026-11-16): `buildHomeSummary` applies the R3 moves; specs in `home-summary.spec.ts`
Priority: P3
Type: Task
Owner: Engineering
Created: 2026-11-13
Updated: 2026-11-13

### Description

Seen in the v11-B evidence on Saturday 2026-11-14 (shots 08 and 10). Friday's session was not done, so Entrenamientos shows it moved to Saturday ("Sábado · creado por iCoach"). Inicio's iCoach line still reads "Hoy es día de descanso activo…". This predates v11-B: it comes from the v10-A move overlay versus the coach card.

### To do

Have the coach card use the same moved-session view as Entrenamientos, with a spec.

---

## [BUG-049] Local Writes Waited for "Sincronizar ahora": Nothing Synced Them Automatically

Status: Fixed in PR #253 (codex/v10-rebalance-units, review fix-1), pending owner review
Priority: P1
Type: Bug
Owner: Engineering
Created: 2026-11-11
Updated: 2026-11-11

### Description

Found in the PR #253 review (shot 08 read "Sincronizar ahora · 20 cambios locales pendientes"). The API was up, so this was not an outage. In the device queue, all 20 ops were `PENDING` with `retry_count 0` and no `last_error`, so no push had ever been tried. The last pull was at 17:39:00Z. The first op was queued at 17:41:08Z and the last at 18:45:36Z: 3× "Lo comí", the galleta, deleting it, and logging it again.

Cause: `runSync` is invoked explicitly only (`sync-worker.ts`: "no background scheduling yet"). Its callers are the evaluation gate, and the two "Sincronizar ahora" buttons (Perfil, Registro de alimentos). Writes only enqueue. Relaunching the app refreshed the token but did not push. The documented V1 behavior (`18_SCREEN_STATE_MATRICES.md`, "set only by an explicit `syncNow()`") matches.

Drain proof: one tap on "Sincronizar ahora" → 2× `POST /sync/push 201` → queue 0, server meal_items for 2026-11-11 = 2.849 kcal (galleta v2 deleted + new galleta live), 0 `sync_conflicts`, local "Omitir" state kept (`dist/v10-review/rebalance/fix-1/`).

### Fix (owner-directed in the #253 review)

- `features/dashboard/application/auto-sync.ts`: a scheduler that runs sync only while the app is in the foreground and signed in. It runs:
  - **at start**: once, when the signed-in tab shell opens;
  - **in the foreground**: on every return to the foreground (AppState);
  - **after a save**: 2 s after the last local write (`onEnqueued` from `sync-queue.ts`), so a burst of taps makes one run;
  - **on a retry**: right after the earliest failed op's backoff ends (`next_retry_at`, 30 s doubling per retry). If there is no backoff to wait for, every 30 s while ops stay pending after an offline or server-error run.
- **Device finding while proving it:** at first the retry only ran every 30 s after a failed run. On the device, an offline save went FAILED with a 60 s backoff. The 30 s retry pulled fine but could not push yet, called the run a success, and stopped. The retry now lands on the backoff (`earliestRetryAt` in `sync-queue.ts`). A ready-but-held op never makes it spin.
- **Network regain:** there is no connectivity listener, because NetInfo is not in the approved stack and would need an ADR. The foreground retry covers it.
- **No retry when the person must act:** a session or subscription problem is not retried.
- `auto-sync-runner.ts` runs through the same `syncNow` as "Sincronizar ahora" (dashboard, plus the food log when it is loaded) in one tick, so both share one standing `runSync` (BUG-030). Perfil's count updates with it.
- Mounted by `useAutoSync` in `(tabs)/_layout.tsx`. Not on Web (no local database, ADR-P019).
- "Sincronizar ahora" stays as the manual path.

- [x] Scheduler tests (`auto-sync.spec.ts`: start, debounce, offline retry until drained, no retry when blocked, never in background, save during a run, dispose). Runner mapping (`auto-sync-runner.spec.ts`). Enqueue notifies on insert and on fold (`sync-queue.coalesce.spec.ts`, `sync-events.spec.ts`).
- [x] Device proof (local e2e build of f132471, no tap anywhere). The `dist/v10-review/rebalance/fix-1/` INDEX has the timings.
  - **Save:** push 6 s after logging, then Perfil shows 0 pending.
  - **Start:** a stuck FAILED op was pushed 3 s after launch.
  - **Network regain:** an offline edit was pushed right after its 60 s backoff.
  - **Foreground:** a sync ran 0.3 s after returning to the app.
  - **Result:** 0 `sync_conflicts`.

---

## [BUG-048] A Second Edit Before Sync Conflicts With the First

Status: Fixed in PR #252 (codex/bug048-queued-base-version), pending owner review
Priority: P1
Type: Bug
Owner: Engineering
Created: 2026-11-11
Updated: 2026-11-11

### Description

Found while proving BUG-047 (PR #251) on the local stack. Four servings taps on one food-log entry (Chicharrón, 1 → 1,25 → 1 → 1,25 → 1) queued four UPDATEs, all with base version 1. The first applied (server v2); the other three became sync conflicts.

Cause: every repository bases an edit on the local row's `version`, which only changes on pull (`food-log.repository.ts:247` and the same pattern in every repository that queues UPDATE or DELETE). Any second edit to an entity before its first edit syncs carried a stale base version: offline, after a 402, or while retries back off.

### Fix (mobile, one place: `enqueue` in `sync-queue.ts`)

- **UPDATE after a queued UPDATE** (PENDING or FAILED, not on the wire): the new change is merged into it.
  - Last value wins; fields only the earlier edit set stay.
  - The earlier op keeps its op id, base version and queue position.
  - Sensitive payloads stay encrypted.
- **Anything else after a queued op** (an UPDATE in flight, a CREATE, or a DELETE): the new op is based on the version that op will produce (CREATE → 1, edit → base + 1).
- **Race.** The merge is a conditional write (only while the row is still PENDING/FAILED). If the worker claimed the row meanwhile, the change is queued as its own chained op. The worker now re-reads claimed rows, so a merge made before the claim is always the one sent.
- **Barrier.** `peekReady` holds an UPDATE/DELETE while an earlier UPDATE/DELETE for the same entity is PENDING, IN_FLIGHT or FAILED, so a chained op never overtakes the one it depends on (extends the BUG-029 CREATE barrier).
- **Parked ops** (CONFLICT, ACTION_REQUIRED) are left alone.
- **Entity types covered** (every one that queues UPDATE or DELETE):
  - meal_items, dietary_preferences, goals, user_profiles;
  - body_weights, body_measurements, progress_snapshots, wellness_safety_profiles;
  - exercises, routines, routine_exercises, workout_logs, workout_sets;
  - medical_evaluations, medical_restrictions.

  weekly_plans and meals queue only CREATE.

- [x] 4 quick stepper taps offline → 1 op → 0 conflicts; edit while a push is in flight → chained, 0 conflicts (`sync-queue.coalesce.spec.ts`)
- [x] Device proof on the local stack (local e2e build of 9ea8783): 4 stepper taps offline → 1 queued op (base 1) → `POST /sync/push 207B ops=1 201` → server serving_count 1, version 2, 0 sync_conflicts (`dist/v10-review/bug-048/`)

---

## [BUG-047] 402 Shown as "Check Your Connection"; Sync Push Over the 100 kB Body Limit

Status: Fixed in PR #251 (codex/fix-402-413), pending owner review
Priority: P1
Type: Bug
Owner: Engineering
Created: 2026-11-11
Updated: 2026-11-11

### Description

The owner's device report on versionCode 10 against Development (lucid-flexibility, REVENUECAT_PROVIDER=revenuecat):

- **402 shown as a connection error.** `POST /foods/import` answered 402 SUBSCRIPTION_REQUIRED, and the app said "Revisa tu conexión". `/foods/custom` had the same copy. Sync push already kept its rows queued on a 402, but its status line gave no way to Suscripción.
- **413 on sync push.** `POST /sync/push` answered 413 PayloadTooLargeError: the API's JSON limit is 100 kB, and up to 50 queued operations went in one request. A 413 (or any 5xx) was also reported as "Sin conexión".

### Fix (mobile only; the server limit is unchanged)

- **402.** `SubscriptionRequiredNotice` ("Necesitas una suscripción activa para guardar esto" plus "Ver suscripción" to `/subscription`) is shown:
  - in Perfil's sync row;
  - in the food log's sync banner;
  - when saving a food from the internet;
  - when creating a food;
  - for conflict settlement.
  Queued changes stay PENDING; nothing is dropped.
- **Sync push.** `push-batching.ts` splits the queue into requests under 90 KB and at most 50 operations, sent one after another in queue order. A 413 halves the request. A single operation still too large stays queued with backoff and the reason "Es demasiado grande para enviarlo".
- **Server errors are never "offline".** A new `server-error` sync outcome covers push, pull and conflict settlement. The food save errors and the "Verifica tu correo" check now tell offline apart from a server answer.

- [x] Unit tests: batching under 90 KB / 50 ops, 413 halving, a single oversized op kept, 402 mid-queue returns the unsent rows to PENDING, 5xx is `server-error`, and every UI state
- [x] Device proof on the local stack with REVENUECAT_PROVIDER=revenuecat (EAS e2e build c52a6a7f): 402 notices in Perfil, the food log and food save; server error vs offline; a 106.7 KB queue sent as 71,442 B + 35,244 B with no 413 (`dist/v10-review/fix-402-413/`). Development (lucid-flexibility) has RevenueCat disabled, so it cannot return 402.

---

## [BUG-046] Foods Logged While the Server Catalogue Was Empty Stay Stuck

Status: Fixed in PR (codex/v9-catalog-requeue), pending owner review
Priority: P1
Type: Bug
Owner: Engineering
Created: 2026-11-03
Updated: 2026-11-03

### Description

The first deploy with the deploy-time catalog seed (#245, e7382b6) logged "Seeded catalog: 314 revisions processed, 314 newly inserted" on both Railway services: the server food catalogue had been empty. Every food logged before that was rejected by the meal-item sync handler with CATALOG_REVISION_UNSUPPORTED (non-retryable). The device parks such an operation in CONFLICT with no automatic retry and flags the meal item `conflict` ("Sync needs attention"), and the server records the rejection against the op id and replays it for the same id. So those foods never sync, even now that the catalogue exists.

Not the cause of the five evaluation records investigated in v8.1 (profile, weight, goal, health profile, weekly plan): no handler for those reads the food catalogue.

### Fix

`nutrition/infrastructure/catalog-rejection-requeue.ts`, a one-time pre-push hook per user (app_metadata key `v9.catalog-rejection-requeue.v1`): every queued CATALOG_REVISION_UNSUPPORTED rejection goes back to PENDING under a new op id, retry state cleared, meal item back to `pending`; payload and FIFO position kept. No API change.

- [x] A food rejected by an empty catalogue reaches the server after the update, under a new op id
- [x] The repair runs once

---

## [BUG-045] "Today" Does Not Roll Over While the App Stays Open

Status: Fixed in v8 Block 3 (PR #242)
Priority: P2
Type: Bug
Owner: Engineering
Created: 2026-10-27
Updated: 2026-10-27

### Description

Found on the emulator while moving its clock for the "+1 día" review screenshot. The app was open on Monday and the clock was moved to Wednesday. Bringing the app to the foreground, switching tabs and pulling to refresh all left the header on "lunes, 19 de octubre", and the Workouts tab offered no start for Wednesday's session. Only signing in again, which reloads the data, moved "today" forward.

A person who keeps the app open past midnight sees yesterday's date and plan until something reloads the data.

### Acceptance Criteria

### Fix

`shared/application/local-day.ts` keeps the local day in a small store, checked when the app returns to the foreground and by a timer set for just past the next local midnight. A new day re-renders the header and `useHomeData`, and `registerDayRollover` reloads the food log on the new date, the stores behind `loadHomeData` (the weekly plan included) and the dashboard. The food log also used the UTC date as "today" (it turned at 20:00 in the Dominican Republic); it now uses the local day.

- [x] Returning to the foreground on a new local day reloads the day-bound data (header date, today's session and meals, the week when Monday passes)
- [x] A regression test covers the day change while the app stays mounted

---

## [BUG-044] Logged Foods Never Reach the Server (Parent Meals Are Never Synced)

Status: Fixed in PR (stacked on #240), pending owner review — found 2026-10-27 in the v8 Block 2 emulator review; predates v8
Priority: P1
Type: Bug
Owner: Engineering (fix); Project owner (scheduling)
Created: 2026-10-27
Updated: 2026-10-27

### Description

ADR-P012 specifies three nutrition sync entities: `nutrition_logs`, `meals` and `meal_items`. Only the `meal_items` handler exists on the server, and the app never enqueues its `nutrition_logs` or `meals` rows. `ensureNutritionLog`/`ensureMeal` insert them locally as `pending` with no queue entry.

The server's `meal_items` CREATE requires the parent meal, so every logged food fails with the retryable `DEPENDENCY_NOT_READY` and retries forever. Food logs are therefore device-only. On the local review database, `meal_items` and `meals` are empty for every account; `main` has the same code.

Consequences:
- A reinstall or a second device loses every food log.
- v8's "Lo comí" links and the meal half of weekly adherence (ADR-P042) are device-only for the same reason. The weekly plans themselves, workout links, profile, goal, wellness and preferences do sync (verified 2026-10-27).

### Expected Outcome

Logged foods, with their plan links, sync like every other user-owned row.

### Acceptance Criteria

- [x] Server `EntitySyncHandler`s for `nutrition_logs` and `meals` (ownership, version/conflict, pull by `sync_seq`)
- [x] The app enqueues the parent CREATEs in the same transaction as the first item, in causal order
- [x] Mobile appliers for both parents; existing local rows are repaired and queued by a one-time pre-push repair (SQLite migrations cannot compute the deterministic ids), recorded in `app_metadata`
- [x] Regression tests: API e2e (parent chain, out-of-order parents, second-device CREATE, isolation, pull, deletion cascade) and a mobile SQLite integration test (new food, legacy repair, one-shot, second device, pull merge)
- [x] On-device proof (2026-10-27, local API): an account holding 209 stuck foods over 29 days was repaired on its first sync; the server received 29 days, 81 meals and 209 foods, all APPLIED, with no duplicate day or slot. A breakfast logged afterwards with "Lo comí" went out as one meal CREATE followed by its foods.

---

## [BUG-042] Android Sign-in Shows "Unexpected" Instead of "No Connection" When the API Is Unreachable

Status: Needs Triage
Priority: P3
Type: Bug
Owner: Unassigned
Created: 2026-10-22
Updated: 2026-10-22

### Description

Observed during redesign Phase 1 visual validation (PR #231), with no API listening on `EXPO_PUBLIC_API_URL`:

- **Android emulator (Expo Go):** a sign-in attempt showed the `unexpected` banner ("Something went wrong — We couldn't finish signing you in on this device").
- **Web:** the same attempt showed the correct `connectivity` banner ("No connection").

The sign-in error mapping and the session code are unchanged in PR #231. That makes this most likely pre-existing or environmental, but it is not proven. A possible cause is local state in Expo Go, since the device log earlier showed `auth.loadSession.legacyRejected`.

### Acceptance Criteria

* [ ] Reproduced, or ruled out, on a release build with the API unreachable
* [ ] If real: the failing layer is identified and a regression test asserts the `connectivity` reason on Android

### Related Documents

* mobile/src/app/sign-in.tsx (ERROR_COPY)
* mobile/src/features/authentication/

---

## [BUG-037] Sign-In Submit Moves Focus to the Email Field

Status: **Done on Android (2026-10-12, owner Option A) — a loading Android
`AppButton` keeps keyboard and TalkBack focus; TalkBack-verified in EN and ES.
iOS and VoiceOver are unchanged and not tested.**
Priority: **P3**
Type: Bug (accessibility — focus management)
Owner: Mobile
Created: 2026-10-08

**Observed** on Android with keyboard focus and real TalkBack, on unchanged
`main` `5fe1d15` and after the BUG-034 fix. Submitting sign-in moves
keyboard and TalkBack focus from *Sign in* to the Email field, and TalkBack
speaks *"Editing. <address>. Edit box"* before the error. Since BUG-034 the
error message is still announced, queued politely after that speech.
**Likely cause** (not verified): the busy button gives up focus.

**Root cause (verified 2026-10-12 on `c4d9544`):**
- React Native 0.86.3 maps `accessibilityState.disabled` to
  `View.setEnabled(false)` (`BaseViewManager.setViewState`).
- Android moves focus off a focused view that becomes disabled, to the first
  focusable view — the Email field.
- The jump happens when loading **starts**, not on failure.
- A temporary control that kept the button enabled kept focus. One that kept
  it disabled but left its label in place (no spinner) still jumped.

**Two candidates were reverted:**
- **Android joins Web Option 1** (enabled, handlers withheld). A touch that
  began while loading and lifted after loading ended completed with the restored
  `onPress`: a **second request**. Pressability completes a press with the
  handlers current at release.
- **The same plus `pointerEvents="none"` while loading.** The straddle sent one
  request, but TalkBack **touch exploration could not find the busy button**.
  A control without the touch gate found *"Iniciar sesión, busy. Button"*.

**Owner decision (2026-10-12, Option A):** keep the Android button enabled,
focused and busy while loading, and refuse any press sequence that **began**
while loading — with an internal ref, no `pointerEvents`, timers, microtasks,
focus restoration or dependency.

**Fix (`AppButton` only):**
- **Android, loading and not otherwise disabled:** `disabled` and
  `accessibilityState.disabled` are `false`, and `busy` is `true`. The caller's
  callbacks pass through guards:
  - `onPressIn` records whether the touch began while loading;
  - a sequence that began while loading calls no caller callback, even when the
    finger lifts after loading ends;
  - any activation while loading is refused.
- **The marker** is recomputed at every touch's `onPressIn`, and is not cleared
  in `onPressOut`. React Native 0.86.3 calls `onPressOut` after `onPress` for a
  press shorter than 130 ms, and before it otherwise.
- **Keyboard and TalkBack activation** reach `onPress` through a click with no
  `onPressIn` and no touches. The marker is consulted only for a touch release,
  so a cancelled blocked touch cannot block them.
- **`onLongPress`, `onPress` and `onPressOut`** are passed only when the caller
  has them, because Pressability cancels the press after a long press whenever
  `onLongPress` is set.
- **Unchanged:** Web (BUG-035 Option 1), iOS loading (genuinely disabled),
  explicit and paid-write disabling (genuinely disabled on every platform), the
  spinner, the 0.56 opacity, the derived name and every caller's code.

**Device evidence** (`appfitness-c7-b`, Android 15, real TalkBack; a fresh
debug build of `c4d9544` native config, JavaScript served from the candidate;
a local API behind a proxy that delays POSTs by 4–6 s and counts requests):

| Check | EN | ES |
|---|---|---|
| Idle TalkBack double-tap submits | 1 request | 1 request |
| Busy button found by touch exploration | *"Sign in, busy. Button"* (×2) | *"Iniciar sesión, busy. Button"* (×2, two runs) |
| Double-tap ×2 on the busy button | Clicks on "…, busy"; no request | Same |
| Enter ×3 (TalkBack on) | Clicks 2–3 on "…, busy"; **1 request**; error spoken once; no field announced | Same |
| Keyboard focus before / during / after (TalkBack off) | *Sign in* → *Sign in, busy* → *Sign in* | *Iniciar sesión* → *Iniciar sesión, busy* → *Iniciar sesión* |
| Touch begun during loading, lifted after it cleared | **1 request**; fields, focus, route and scroll unchanged | Same |
| Next fresh idle tap | 1 request | 1 request |
| Recovery (*Send reset link* / *Enviar enlace*): straddle and Enter ×3 | 1 request each; busy clicks inert; error once | Same |
| Verification (*Send verification email* / *Enviar correo de verificación*): straddle and Enter ×3 | 1 request each; no scroll; reminder kept; error once | Same |
| Explicitly disabled (*Eliminar cuenta permanentemente*, unconfirmed) | — | *"… Button. disabled"*; double-tap: no click, no request |
| Paid-write disabled (*Guardar perfil*, read-only access) | — | *"… Button. disabled"*; double-tap: no click, no request |
| BUG-033 names (sign-in fields, `FormField` birth date and height) | Each label once | Each label once |

- **The state word is English in both languages:** TalkBack's state word comes
  from the device language (English), so it reads *busy* and *disabled* in the
  Spanish UI as well.
- **When the error is spoken:** during the touch-exploration runs, the polite
  error was sometimes cut off by the tester's own explore taps. Without
  touches it was spoken once in every run.

**Web (headless Chrome, candidate static export; EN and ES):**
- Enter twice: focus stays on the button with `aria-busy="true"`; 1 request.
- A second click while loading: 1 request.
- Mouse down on the busy button and up after loading clears: no extra request.
  A fresh click afterwards is the control, and it sends one.
- The same straddle on unchanged `main` also sent no extra request, so Web
  needed no change.

**Tests (`app-button.spec.tsx`, 42):**
- **Android:** enabled, focusable, accessible, busy, named, no `pointerEvents`,
  0.56 opacity.
- **Android:** every caller callback inert while loading, through the host's
  real Pressability click and responder paths.
- **Straddles:** a quick tap, a 200 ms press, a long hold with and without
  `onLongPress`; each is followed by a working idle press.
- **Cancelled blocked touch:** does not block the next click or touch.
- **Idle callback order:** identical to iOS for four press shapes.
- **Genuinely disabled:** explicit and paid-write disabling on Web, iOS and
  Android.
- **Unchanged platforms:** iOS loading genuinely disabled; Web unchanged.

**Mutation proofs** (each caught):

| Mutation | Tests failing |
|---|---|
| `onPress` ignores the marker | 3 |
| Marker never set | 6 |
| Marker cleared in `onPressOut` | 2 |
| Activation allowed while loading | 1 |
| Marker consulted for clicks too | 2 |
| Long-press guard always passed | 1 |
| Android loading disabled again | 7 |
| Guard applied to iOS | 4 |
| `onPressIn` unguarded | 6 |
| `onPressOut` unguarded | 6 |
| Long-press guard ignores the marker | 1 |

**Not claimed:**
- VoiceOver or any iOS outcome;
- browser screen-reader speech for `aria-busy`;
- programmatic invalid/required or field-to-error association;
- the remaining loading-button call sites as individually walked device
  paths (they share the primitive and its regressions).

---

## [BUG-036] Authentication-Mode Button Is Named "Switch Authentication Mode"

Status: **Done — named by its visible text; regression-tested and
TalkBack-verified in EN and ES (2026-10-08).**
Priority: **P3** (WCAG 2.5.3 label in name)
Type: Bug (accessibility — accessible name)
Owner: Mobile
Created: 2026-10-08

**Observed** (UX-4C): the sign-in toggle showed *Create a local account* /
*Use existing account* but was named *Switch authentication mode*
(*Cambiar modo de autenticación*). That name does not contain the visible
text.

**Fix.** `app/sign-in.tsx` no longer passes an explicit
`accessibilityLabel`. `AppButton`'s existing derived-label contract names
the button from its string child. The now-unused `auth.switchMode` key is
removed from EN and ES, so the catalogues hold **1142** keys each.

**Evidence:**
- **TalkBack:** *"Create a local account. Button"* / *"Use existing account.
  Button"* (EN), and *Crear una cuenta local* / *Usar una cuenta existente*
  (ES).
- **Tests:** `sign-in-route.spec.tsx` (both modes, plus a negative control
  for the old name) and `sign-in-localization.spec.tsx` (ES). Against the
  old code, these fail.

---

## [BUG-035] Web Portals Drop Keyboard Focus to the Page After Enter or a Failed Submit

Status: **Done on Web (2026-10-09, owner Option 1) — keyboard focus no longer
falls to the page on the sign-in and recovery screens; real-browser verified in
EN and ES. Browser screen-reader speech is not tested.**
Priority: **P3**
Type: Bug (Web — keyboard focus management)
Owner: Mobile / Web
Created: 2026-10-08

**Observed** (UX-4C Web campaign, headless Chrome on the static Web export;
identical on unchanged `main` `5fe1d15`):
- On `/reset-password` with a token, pressing **Enter** in a password field
  submits nothing and shows no message, and focus moves to the page body.
- On `/forgot-password`, submitting a request that fails moves focus to the
  page body. The error itself is written to a polite live region.
- An empty submit is fine: focus stays on the button.

A keyboard user loses their place and must Tab from the start of the page.
**Likely cause** (not verified): React Native Web blurs a single-line input on
Enter when it has no submit handler, and a button disabled while busy gives up
focus. **Fixing it needs a decision** on Enter-to-submit and focus return,
which the shared input contract does not define.

**Root cause (verified 2026-10-09)** in react-native-web 0.21:
- **Enter blurs the field.** A single-line `TextInput` blurs on Enter
  (`blurOnSubmit` defaults to true) and submits only when `onSubmitEditing`
  is set.
- **A busy button loses focus.** A button-role `Pressable` renders as a
  `<button>`. Any disabled state adds the native `disabled` attribute, which
  removes it from focus, so a busy `AppButton` dropped focus to the page.
- **No way to stay focusable and disabled.** `aria-disabled` cannot be set
  without that attribute, and `accessibilityState` is not mapped to the DOM.

**A first candidate was reverted.** It kept the busy button disabled and added
`tabIndex`, but focus still reached the page body.

**Owner decision (2026-10-09, Option 1):**
- While loading, a Web `AppButton` keeps focus and is inert: its press
  handlers are withheld.
- It exposes `aria-busy="true"`, **not** `disabled`/`aria-disabled`.
- Explicit and paid-write disabling stay genuinely disabled.
- Native and the visual loading treatment are unchanged.

**Fix:**
- **`AppButton`:** the Web loading behaviour above, plus a typed `ref` prop
  (React 19 ref-as-prop) on the underlying `Pressable`.
- **`AppTextInput`:** Web-only `onWebSubmit`, wired to `onSubmitEditing`
  with `blurOnSubmit={false}`. It is ignored on iOS and Android.
- **`AuthTextField`:** forwards `onWebSubmit`.
- **Recovery screens** (`forgot-password`, `reset-password`):
  - Enter submits from every field;
  - an in-flight ref prevents a second request;
  - on success, a Web-only effect focuses the next action through a ref:
    *Back to sign in* / *Go to sign in*.
- **`sign-in`:**
  - Enter submits from every field;
  - a Web-only in-flight ref prevents a second request;
  - native keeps the ADR-P030 double-tap model unchanged.
- **Not used:** DOM queries, timers, private APIs, global focus management,
  new copy, keys or dependencies. Banner focus is unchanged.

**Real-browser evidence** (headless Chrome on the static Web export, focus read
from `document.activeElement`):
- **Setup:** a local mock recovery API with an 1.8 s delay and a request
  counter.
- **Languages:** identical in EN and ES.

| Journey | Result |
|---|---|
| Sign-in Tab/Shift+Tab | Email → Password → Sign in → Create a local account → *Forgot your password?* → language options; visible focus throughout |
| Sign-in Enter (twice), failure | Focus stays in the field; **1 request** |
| Sign-in button (Enter, then Enter/Space/click while loading), failure | Button keeps focus with `aria-busy="true"`, no `disabled`/`aria-disabled`; **1 request**; focus stays on the button after failure |
| Forgot Tab/Shift+Tab | Logical and symmetric; no trap |
| Forgot empty Enter | Focus stays in the field; no request |
| Forgot Enter (twice), failure | Focus stays in the field; **1 request** |
| Forgot button (Enter or Space), failure | Button keeps focus through loading and after; retries inert; **1 request** |
| Forgot success (Enter or button) | Focus moves to *Back to sign in* |
| Reset Tab/Shift+Tab | Logical and symmetric |
| Reset validation (too short, mismatch) via Enter | Focus stays in the originating field; no request |
| Reset Enter failure from either field | That field keeps focus; one request per attempt |
| Reset button (Space, then Enter/click while loading), failure | Button keeps focus; **1 request** |
| Reset success via Enter | Focus moves to *Go to sign in* |

The page body is reached only by tabbing past the last control to the browser,
as before.

**Tests:**
- **`app-button.spec.tsx`:**
  - Web loading is enabled, busy and inert, through the real Pressability
    click path;
  - explicit, paid-write and native loading stay disabled;
  - the ref reaches the `Pressable` host.
- **`app-text-input.spec.tsx`, `auth-text-field.spec.tsx`:**
  - Web Enter submits without blurring;
  - controlled and commit-on-end models are intact;
  - native ignores the prop.
- **New `forgot-password-web-focus`, `reset-password-web-focus` and
  `sign-in-web-submit` specs:**
  - Enter validation;
  - one request for repeated Enter or presses;
  - failure without a focus move;
  - success focus target in EN and ES;
  - native negative controls.

**Mutation proofs** (each caught by the new tests):

| Mutation | Tests failing |
|---|---|
| Loading press handler not withheld | 1 |
| Web loading disabled again | 4 |
| Enter blurs again | 5 |
| In-flight guards removed | 4 |
| Success focus removed | 4 |
| Success focus not Web-gated | 7 |

**Not claimed:**
- what a browser screen reader says for `aria-busy` (NOT RUN);
- VoiceOver, programmatic invalid/required, or field-to-error association;
- focus after a successful *sign-in*, which navigates to another route.

**BUG-037 stays separate and open.** *(Current state, audited 2026-10-19:
BUG-037 has since been closed on Android by PR #217, merged 2026-10-14; see
§BUG-037.)*

---

## [BUG-034] TalkBack Does Not Announce Error Banners or Field Errors (ADR-P024 Premise Unmet on Device)

Status: **Done on Android — inline field errors and error Banners are
announced once, politely, without moving focus; TalkBack-verified and
regression-tested (2026-10-08). iOS is unchanged.**
Priority: **P2** (errors are silent for TalkBack users)
Type: Bug (accessibility — Android announcements)
Owner: Mobile
Created: 2026-10-08

**Observed** (UX-4C, real TalkBack on Android 15, speech read from TalkBack's
verbose log; identical on unchanged `main` `5fe1d15`):
- **Sign-in with a wrong password:** the error `Banner` (*Sign-in failed*)
  appears, but TalkBack speaks nothing for it. Every content-change event it
  receives reports `nodeLiveRegion=0`.
- **Goal form, target weight 0:** the `FormField` error *Must be greater
  than 0* appears and is not spoken.
- **Sign-in also moves focus:** keyboard focus jumps to the Email field on
  submit, so the error is not where the user is. This is now tracked as
  **BUG-037** and is not part of this fix.

ADR-P024 and its BUG-025 extension rely on `aria-live="polite"` being
announced on Android. On device, an error that **appears** is not announced.

**Root cause** (verified in React Native 0.86.3 and on device):
1. `View` normalizes `aria-live` to `accessibilityLiveRegion`, but `Text`
   does not. The `aria-live` on the `FormField` and `AuthTextField` message
   text is therefore inert on Android.
2. `BaseViewManager` consumes `accessibilityLiveRegion`, but Android
   announces only when an **attached** live region's content changes. A view
   that mounts already holding its text (the error `Banner`) is silent.
3. A live region on an RN `ViewGroup` composed **no speech** in TalkBack
   (`ttsOutput={}`), even with its message in a child text.
4. Fabric flattens an unstyled `View` whose only prop is a live region, so
   no native view exists to announce.

**Fix** (ADR-P024 *Correction (2026-10-08)*, declarative only):
- **Inline field errors** (`FormField`, `AuthTextField`): on Android, an
  always-mounted, initially empty, zero-height error text with
  `accessibilityLiveRegion="polite"`; the message is written into it.
- **Error `Banner`:** on Android every `Banner` carries one persistent,
  zero-size, absolutely positioned announcement text with
  `accessibilityLiveRegion="polite"`.
  - It stays empty until the root's first `onLayout`. After that it holds
    *"title. body"* (or the title alone) while the tone is `error`, and is
    empty otherwise.
  - The visible title and body render synchronously and are not live
    regions.
  - The node is outside layout and `gap`, and is not visible to the user.
- **Web:** keeps `aria-live` exactly as before.
- No imperative or global announcer was added.

**Evidence** (real TalkBack, Android 15, EN; speech from TalkBack's log):
- **Goal form:** target weight 0 → *"Must be greater than 0"* once. Typing
  0 → once; typing 700 → *"Too large"* once.
- **Silences:** clearing an error, a clean form render, and the dashboard's
  info and warning Banners say nothing.
- **Wrong password:** *"That email or password is incorrect. Please try
  again."* once, queued after the pre-existing focus speech (BUG-037).
- **Forgot password, empty submit:** *"Enter the email address for your
  account."* once.
- **Banner rerenders without remounting** (a temporary on-device harness,
  deleted before review), each announced exactly once:
  - info → warning → success: silent;
  - success → error: *"Sign-in failed. Error A body."*;
  - error → info: silent; info → error: announced again;
  - error A → error B: *"Something went wrong. Error B body."*;
  - an ES text change while the error stays active: *"Algo salió mal.
    Cuerpo del error B."*;
  - a same-props rerender and unmounting: silent.
- **Layout and focus:**
  - **No layout change.** The announcement node has no layout effect: the
    card heights match `main`'s markup except for a 1 px pixel-rounding
    difference that follows card position, not the node.
  - **No first-frame flicker**, because the visible text is synchronous.
  - **No extra focus stop.** The node never appears in the accessibility
    tree that TalkBack navigates, and `Text` is not keyboard-focusable.
- **Spanish:**
  - *"Introduce el correo de tu cuenta."* once (inline error).
  - *"Error de inicio de sesión. El correo o la contraseña no son correctos.
    Inténtalo de nuevo."* once (a Banner mounted with its message).
- **Web DOM** is unchanged against `main`.
- **Tests:**
  - `FormField.spec.tsx`, `auth-text-field.spec.tsx`: both commits, a single
    live node, and Web/iOS negative controls.
  - `banner.spec.tsx`: synchronous visible text, every rerender transition
    on the same node, and Web/iOS negative controls.

  They fail against the old code.

**Not claimed:** iOS announcement, browser-AT, and the other gates.

---

## [BUG-033] TalkBack Reads a Field's Value or Placeholder Instead of Its Label

Status: **Done for Android input naming (2026-10-09, owner Option B) — the
shared `FormField` and `AppTextInput` implementations name every production
caller by its label exactly once. Representative paths are TalkBack-verified
in EN/ES; callers not individually walked are covered by the shared primitive
and regressions. No VoiceOver, browser-AT, required/invalid or field-to-error
outcome is claimed.**
Priority: **P2** (fields lose their accessible name)
Type: Bug (accessibility — Android input naming)
Owner: Mobile
Created: 2026-10-08

**Observed** (UX-4C, real TalkBack on Android 15; identical on unchanged
`main` `5fe1d15`). The accessibility tree carries the correct
`accessibilityLabel` (for example *Weight (kg)*), but TalkBack speaks:
- **the placeholder when the field is empty and has one:** *"e.g. 80.5. Edit
  box"* (progress weight), *"YYYY-MM-DD. Edit box"* (goal target date), *"e.g.
  Morning session"*, *"e.g. legs"*, *"p. ej., 80.5"* (ES);
- **the value when the field is filled:** *"Editing. 5. Edit box"* for *Target
  weight (kg)*;
- **the label only when the field is empty and has no placeholder:** *"Editing.
  Height (cm). Edit box"*.

It affects `FormField` and `AppTextInput` alike. A TalkBack user hears the
example or the value, not what the field is for. **Changing how the name is
exposed would touch the frozen `FormField`/`AppTextInput` contract**
(ADR-P023/ADR-P025: frozen label queries, no name suffixes), so **no fix was
made**.

**Owner decision and fix (2026-10-08).** A bounded `FormField` amendment with
no new public prop:
- **On Android**, the visible label text gets a `nativeID` (from `useId`), and
  the input points at it with `accessibilityLabelledBy`.
- **Kept as the Web/iOS fallback:** `accessibilityLabel`.
- **Web and iOS are unchanged.** On Web, `aria-labelledby` would override the
  working `aria-label`.
- **Unchanged:** required and invalid semantics, layout, and validation.

**TalkBack evidence** (Android 15):
- *"Editing. e.g. 80.5. Edit box for Weight (kg) \*"*
- *"Editing. 5. Edit box for Target weight (kg)"*
- *"Editing. 5. Edit box for Peso objetivo (kg)"* (ES)

The label, value and role are announced, and the label is the programmatic
name. **TalkBack still reads an empty field's placeholder in its text slot**
(Android's hint behaviour), and the visible required marker is read as part
of the label.

**Tests:** `FormField.spec.tsx`:
- Android linkage, with a distinct id per field;
- the name equals the visible label;
- the placeholder is not a name;
- iOS/Web negative controls.

These fail against the old code.

**Remaining (as of 2026-10-08, closed 2026-10-09 below):** `AppTextInput`
used directly (workout, exercises, routines, dietary preferences, food log,
`AuthTextField`, sign-in) still named the field by its placeholder or value.

**Regression found in the 2026-10-08 fix (2026-10-09).** On an empty field with
**no placeholder**, TalkBack reads `accessibilityLabel` as the field's text and
then appends the linked label, so the label was spoken **twice**: *"Editing.
Height (cm). Edit box for Height (cm) \*"*. It affected live empty
no-placeholder `FormField`s (Goal target weight and eight Profile fields); the
medical forms are dormant. The 2026-10-08 device pass had covered only
placeholder and filled fields. A first `AppTextInput` candidate that kept
`accessibilityLabel` showed the same duplicate (*"Editing. Email. Edit box for
Email"*), so it was reverted.

**Owner decision (2026-10-09, Option B).** No new public prop, copy, key or
layout:
- **`FormField`:** on Android the input links its visible label and does
  **not** pass `accessibilityLabel`.
- **`AppTextInput`:** on Android it renders a zero-size, absolutely
  positioned text whose content **exactly equals** `accessibilityLabel`
  (`useId` `nativeID`). The input links it and does **not** pass
  `accessibilityLabel`.
- **Web and iOS are unchanged:** `accessibilityLabel` on the native node, and
  no link or helper.
- **Preserved:** the public `accessibilityLabel` prop (required), frozen
  exact-label queries, `testID`s, both control models, commit-on-end, focus
  styling and paid-write disabling. The Maestro flows select inputs by `id`,
  not by label.
- **Structural coverage through the shared primitive:**
  - all eleven direct `AppTextInput` call sites: sign-in, `AuthTextField`,
    account deletion, dietary search and note, food-log search, routine name,
    workout name, new-set reps/weight, and the per-set reps editor;
  - every `FormField`.

  Each name is the caller's existing `accessibilityLabel`, never a
  placeholder, value or card title.

**Representative TalkBack evidence** (Android 15, label spoken once in every
tested state; not every caller below was individually walked):

| State | EN | ES |
|---|---|---|
| `FormField` empty, no placeholder | *"Editing. Edit box for Height (cm) \*"* | *"Editing. Edit box for Estatura (cm) \*"* |
| `FormField` empty, placeholder | *"Editing. YYYY-MM-DD. Edit box for Birth date \*"* | *"Editing. AAAA-MM-DD. Edit box for Fecha de nacimiento \*"* |
| `FormField` filled | *"Editing. 5. Edit box for Target weight (kg)"* | *"Editing. 5. Edit box for Peso objetivo (kg)"* |
| `AppTextInput` empty, placeholder | *"Editing. Search foods (e.g. chicken, oats). Edit box for Search foods"* | *"Editing. Buscar alimentos (p. ej., pollo, avena). Edit box for Buscar alimentos"* |
| `AppTextInput` filled, placeholder | *"Editing. Legs. Edit box. e.g. Push day for Routine name"* | *"Editing. Piernas. Edit box. p. ej., Día de empuje for Nombre de la rutina"* |
| `AppTextInput` empty, no placeholder | *"Editing. Edit box for Email"* (sign-in and `AuthTextField`) | *"Editing. Edit box for Correo electrónico"* |
| `AppTextInput` filled, no placeholder | *"Editing. <address>. Edit box for Email"* | *"Editing. <address>. Edit box for Correo electrónico"* |

- **Focus and layout:** keyboard stops are unchanged (sign-in still has 8,
  in the same order), and input bounds are unchanged against `main`.
- **The hidden helper never appears** in the accessibility tree that TalkBack
  navigates.
- **Remaining TalkBack wording:**
  - An empty password field adds TalkBack's own word *"password"*.
  - An empty field's placeholder is still read in the text slot.
  - The visible required marker is read as part of the label.

**Tests:**
- **`app-text-input.spec.tsx`:**
  - four Android states for the controlled model, plus the commit-on-end
    model;
  - no `accessibilityLabel` on the Android node;
  - an exact-text, zero-size helper;
  - distinct ids;
  - iOS/Web negative controls.
- **`FormField.spec.tsx`:**
  - empty with and without a placeholder, and filled;
  - required marker unchanged;
  - placeholder and value are never names;
  - distinct ids;
  - iOS/Web controls.
- **Mutation proofs:** restoring `accessibilityLabel` on the Android node
  fails 9 tests, and removing the link fails 10.

---

## [BUG-032] Restore Reports "No Active Subscription" While the Screen Still Says Active

Status: **Done — inactive restore replaces stale access and restores the
ordinary offer; regression-tested and device-rechecked (2026-10-06).**
Priority: **P3** (contradictory copy on one screen; access stays fail-closed)
Type: Bug (subscriptions — Subscription screen state after restore)
Owner: Mobile / Subscriptions
Created: 2026-10-05
Updated: 2026-10-06

**Observed** on Railway Development with the Test Store, account A, after its
second Test Store cycle had expired:
- **Before restore:** the device still reported *AppFitness Pro is active*,
  from a stale SDK state.
- **After *Restore purchases*:** the screen showed *No active subscription
  found* together with *AppFitness Pro is active*.
- **Other surfaces were correct:** the dashboard switched to read-only at once,
  and reopening the Subscription screen showed the ordinary offer.
- **No access impact:** the server mirror was already inactive and rejected
  paid writes with 402.

**Root cause.** The inactive branch of `subscription.store.ts::restore()`
published only `operation: null` and the `nothingToRestore` notice. It did not
replace the earlier access snapshot. When that snapshot was active, the screen
therefore rendered a truthful inactive-restore notice beside a stale active
card.

**Fix.** An inactive restore now publishes the returned inactive access,
retains an offer already loaded for the current session or loads the current
offer, and leaves the one-off `nothingToRestore` notice. The active-restore
path is unchanged. Offer-load failure never revives the active card, and both
the restore result and any later offer result remain guarded by the captured
session owner. No copy, route, dependency, API, schema, native configuration or
provider configuration changed.

**Regression evidence.** Six store cases cover the stale-active branch,
offer-load success/failure, no duplicate offer read, active restore, account
switch before the offer read and account switch while it is in flight. The
screen-level test drives the real store and proves that the inactive notice and
ordinary offer render while the active copy and card do not. Reverting the
state replacement makes the regression fail.

**Device re-check (2026-10-06).** The Test Store account was already about
70 minutes past expiry, so the SDK had refreshed before the run and the exact
stale-active precondition did not reproduce. The reachable inactive-restore
journey nevertheless passed: immediately after *Restore purchases* the screen
showed *No active subscription found* and the ordinary offer, rendered no
active card or active wording, stayed correct after reopening, and account
switches remained isolated. The Development mirror was inactive and real paid
writes returned 402. Thus the exact stale-state branch is regression proof,
not claimed device proof.

**Separate observation.** Immediately after one cold launch, RevenueCat's
cached access briefly projected active before the fresh read settled. The
server remained authoritative and rejected paid writes with 402. This is not
claimed fixed by BUG-032 and remains part of S-5's provider-cache evidence.

---

## [BUG-031] An Active Subscriber Is Shown as Read-Only After Sign-In or Cold Launch

Status: **Done — root cause reproduced by a failing regression test, fixed by
listener order, device-verified on the Test Store (2026-10-05).**
Priority: **P1** (failed closed, but blocked a paying user's writes)
Type: Bug (subscriptions — entitlement-access projection)
Owner: Mobile Architecture / Subscriptions
Created: 2026-10-05
Updated: 2026-10-05

**Observed** on a local Android debug build against the RevenueCat Test Store
(`docs/SUBSCRIPTION_S5_EVIDENCE.md`, T1 run record):
- **Sign-in:** an account with an active entitlement signed in again. The
  dashboard kept *AppFitness is in read-only mode* for at least 82 seconds.
- **Cold launch:** after a force-stop and relaunch, the same account showed
  read-only within about 26 seconds, and it stayed there for at least the
  73 seconds observed.
- **Contradiction:** in both cases, opening the Subscription screen showed
  *AppFitness Pro is active*, and the banner cleared on returning to the
  dashboard.
- **No log line:** nothing was logged during the stale state.
- **Contrast:** a purchase or restore inside the session publishes the active
  state at once.

**Root cause (reproduced before the fix).** Session listeners run in
registration order, because `session-manager.ts` keeps them in a `Set`.
1. `subscription-store.ts` called `bindStoreToSession(reset + load)` when the
   module was evaluated. The root layout imports the feature barrel, so this
   ran *before* `initializeSubscriptionPurchases()` started
   `SubscriptionPurchases` and registered its own session listener.
2. On a sign-in or restored session, the store's listener therefore called
   `load()` while the runtime still held the previous `desiredUserId`.
3. `runForCurrentSession` rejected synchronously with
   `SubscriptionSessionChangedError`, and `runLoad` settled the projection
   `read-only` without logging.
4. Opening `/subscription` loaded again after the identity had aligned, which
   cleared the state.

`subscription-store.spec.ts` reproduced it against the unchanged code: the
store settled as `status: 'error'` with `issue: 'sessionChanged'`, made
**0 provider reads**, and left access `read-only`.

**Fix (lifecycle order only).**
- The store's synchronous `reset()` stays bound at module scope, so A → B
  isolation is unchanged.
- The per-session `load()` is now bound inside
  `initializeSubscriptionAccessEnforcement()`. That runs after the
  availability read has started the purchase runtime, so it always runs after
  the runtime's identity listener.
- No timer, polling, screen reload, public reset, UI copy, API, dependency or
  native change.

**Regression tests** (`mobile/src/features/subscriptions/subscription-store.spec.ts`)
load the real store, purchase runtime and entitlement projection in their
production import order. They prove that:
- an active subscriber becomes writable after sign-in, and after a cold-start
  session restoration, passing through `checking` first;
- a session that already exists at start-up is read;
- an account without an entitlement stays read-only;
- account A's held result is never published after a switch to B;
- initialization is idempotent, with one adapter and one access read per
  session change.

Three of these failed before the fix, and all pass after it.

**Device verification (2026-10-05).** The existing debug APK was used, with
Metro serving the fixed JS (confirmed in the served bundle);
`REVENUECAT_PROVIDER=disabled`. Account R was given an active Test Store
trial.
- **Sign-in:** after signing out and back in, R's dashboard was writable from
  +3 s to +55 s, with no read-only or checking notice, without opening
  Subscription.
- **Cold launch:** after a force-stop and relaunch, it showed *Checking your
  access* at +18 s, then was writable from +26 s to +76 s, with the Progress
  inputs enabled.
- **Subscription:** still reported *AppFitness Pro is active*.
- **Inactive accounts stayed read-only:** the expired account P (cold launch,
  +16 s to +81 s) and account Q, which never purchased (+11 s to +31 s).
- **Account switch:** switching back from Q, R was writable again without
  opening Subscription.

**Safety.** Before the fix, access never widened; the error was always in the
fail-closed direction. Queued writes were preserved, and server state was
untouched.

---

## [BUG-030] An Abandoned IN_FLIGHT Sync Operation Is Never Retried

Status: **Done — per-user sync boundary plus abandoned-`IN_FLIGHT` recovery;
regression, real-SQLite integration and API idempotency gates green
(2026-09-28).**
Priority: **P2**
Type: Bug (sync — a stranded operation blocks its entity forever)
Owner: Mobile Architecture / Sync
Created: 2026-09-28
Updated: 2026-09-28

**Defect.** The push loop marks each batch `IN_FLIGHT` before sending it. An
op leaves that state only when the device handles its result. Two cases left it
stranded:
- The app died mid-push.
- A response omitted the op: the worker skips a result it never received.

`peekReady` never selects `IN_FLIGHT`, and nothing returned such a row to the
queue. So the op was never retried, and `hasPendingOpFor` kept its entity out of
every pull. With BUG-029's barrier, an abandoned CREATE also held every later
edit to its entity indefinitely. Recovery was not safe until now either: two
`runSync` calls for one user could overlap (the dashboard and food-log stores
both call it), so an `IN_FLIGHT` row might have belonged to a live run.

**Fix (owner-authorized contract).**

1. **One run per user.** `runSync` keeps a per-user map of the standing run in
   the JS process. A same-user caller that arrives while a run is standing
   shares it: same promise, same report, no second push. Its own later writes go
   out in the next run. Different users never share an entry. The entry is
   released when the run settles, including on failure.
2. **Recovery at the boundary.** Once a run holds that boundary,
   `recoverAbandonedInFlight(userId)` returns the user's `IN_FLIGHT` rows to
   `PENDING`, so they are eligible immediately, in their original FIFO order.
   - It is one owner-scoped `UPDATE`.
   - It keeps `op_id`, the payload (the encrypted envelope byte-for-byte),
     `base_version`, `retry_count`, `next_retry_at` and `last_error`.
   - It creates no replacement op and charges no retry.
   - PENDING, FAILED, CONFLICT and action-required rows are untouched, and so
     are other users' rows.
   - The number recovered is reported as `SyncReport.recovered`.
3. **Replay is safe.** It reuses the op id, so an op the server had already
   applied comes back `APPLIED`, `duplicate: true`, and is not applied twice
   (ADR-P012 op-id idempotency).
4. **Barrier preserved.** A recovered CREATE still holds its entity's later
   UPDATE and DELETE until it is applied (BUG-029).

No schema, migration, API, wire-contract or dependency change. No new ADR: a
dated implementation note under ADR-P012 records this as delivery of ADR-0006's
retry and idempotency guarantees. ADR-0006, ADR-P012 and ADR-P030 were audited,
and none contradicts the contract.

**Follow-up (2026-09-28, AI Bridge review): an incomplete push response is a
failed exchange.** The first delivery (PR #197) recovered and replayed an op
that a response had omitted. The values converged, but the local row's
`sync_status` stayed `pending`:
1. The same run went on to pull.
2. It skipped the still-outstanding entity, but advanced the cursor past the
   server's new version.
3. The replayed duplicate bumped no server sequence, so the row was never
   re-pulled.

Now, when a batch response leaves any op unanswered, the push loop handles the
answered ops normally, leaves the unanswered ones `IN_FLIGHT`, and ends the run
as `offline` before pulling. No cursor moves. The next run recovers and replays
the ops, then pulls from the unchanged cursor, and the row converges fully. This
matches how the worker already treats a push that throws. No schema, wire or
pull-contract change: the pull loop and its cursor semantics are untouched.
Removing this early return fails the 2 new convergence tests.

**Regression coverage.** `sync-worker.recovery.integration.spec.ts` has 16
tests. They run on real SQLite from the real migrations, with the real
`runSync`, queue, workout repositories and appliers, against an in-memory server
that follows the API's per-op rules, including op-id idempotency.

- **Recovery:**
  - Abandoned CREATE, UPDATE and DELETE become PENDING, with every other column
    unchanged. A prior retry count and error survive.
  - Recovered ops are immediately eligible, in FIFO order.
  - Another user's `IN_FLIGHT` row is untouched.
  - PENDING, FAILED, CONFLICT and action-required rows are byte-identical before
    and after.
  - A sensitive payload keeps its envelope and decodes identically.
- **Boundary:**
  - Concurrent same-user calls share one promise and one transport execution.
  - A finished run lets a fresh one start.
  - A failed run releases the boundary.
  - Two users run concurrently against separate queues and servers.
- **Journeys:**
  - A recovered CREATE is pushed first; the UPDATE behind it stays held, then
    applies.
  - A recovered CREATE deferred again keeps holding the UPDATE; its retry is
    charged once, for the server's answer.
  - After a crash that followed the server applying the batch, the same op ids
    are replayed as duplicates. The entity is mutated once per op.
  - An op stranded by an incomplete response stays queued and protected, and is
    pushed once per run with no spinning. The run ends as `offline` without
    pulling. With no further server-side edit, the next run replays it as a
    duplicate. The queue drains, and the local row converges on the server:
    values, version and `sync_status = 'synced'`.
  - The answered ops of an incomplete batch are still handled normally.
  - A recovered DELETE deletes on both sides.
  - With nothing abandoned, there is no extra work.

Removing the recovery call fails 6 of these tests. Removing the shared-run check
fails the one-transport-execution test. The BUG-029 barrier suites and all other
sync suites pass unchanged. The API's op-id idempotency was re-verified against a
throwaway local PostgreSQL: the unit test "a replayed opId returns the recorded
outcome without re-applying" passes, and the full e2e suite passes, 14 suites and
225 tests. That includes "applies one concurrent opId exactly once and returns its
standing outcome" and "replays one operation idempotently".

**Residual risks (recorded, not changed).**
- **Shared runs.** A caller that joins a standing run receives that run's report.
  A write it made after the run's last queue read goes out in the next run.
- **Signed-out runs.** A run that returns `unauthenticated` before pushing does
  not recover anything. The rows stay protected and are recovered on the next
  authenticated run.
- **One JS process only.** The boundary covers this process. Nothing in the app
  runs a second one, such as a background task.

### Related Documents

- `mobile/src/shared/infrastructure/sync/sync-worker.ts`, `sync-queue.ts` and
  `sync-worker.recovery.integration.spec.ts`
- `.ai/12_DECISIONS.md` ADR-P012 §Idempotency / retries (implementation note),
  ADR-0006
- §BUG-029

---

## [BUG-029] An Edit Queued Behind a Deferred CREATE Is Dropped, Then Overwritten by Pull

Status: **Done — a queued CREATE is now a causal barrier; regression,
real-SQLite integration and on-device gates green (2026-09-28).**
Previous status: Open — found during the UX-5 Workout emulator gate.
Priority: **P2**
Type: Bug (sync — silent loss of a local edit)
Owner: Mobile Architecture / Sync
Created: 2026-09-28
Updated: 2026-09-28

**Observed (Android 15 emulator, disposable account, tmpfs Postgres and local
API, branch `codex/ux5-workout-input-migration` on `main` `e72cf1d`).**

1. A set was logged with reps 10 and weight 62.5, and then its reps were edited
   to 12. Locally the row became reps 12, version 2, `pending`. The queue held
   a `workout_sets` CREATE (reps 10) and one UPDATE (reps 12).
2. On "Sync now", the server rejected the CREATE as `DEPENDENCY_NOT_READY`,
   because the disposable database had no built-in exercise catalog seeded. The
   worker kept it for retry, as designed.
3. The UPDATE in the same batch came back `REJECTED` / `NOT_FOUND`, because the
   server had no such set yet. This was confirmed by pushing an equivalent
   UPDATE for an unsynced set id straight to `/sync/push`. `sync-worker.ts`
   treats every non-retryable rejection with `removeRejected`, so the UPDATE
   was **deleted from the queue**.
4. After the catalog was seeded, the next sync applied the CREATE with reps 10.
   The pull then found no pending op for the entity (`hasPendingOpFor`) and
   overwrote the local row with the server copy: **reps 10, version 1,
   `synced`**. The user's committed edit to 12 was lost. The only trace was a
   development-build LogBox warning, "[sync.push] operation rejected:
   workout_sets/…". Nothing appears in the product UI.

**Why it matters.** A value the user saved is replaced without any conflict or
notice. The explicit no-silent-overwrite rules (`.ai/04_DATABASE.md`,
CLAUDE.md) are written for medical data, and workout data is not medical, but
the same worker path serves every synchronized entity type. The trigger is any dependent UPDATE (or DELETE) pushed while
its own CREATE is deferred. In production the built-in catalog is seeded, so the
reproduction above depends on that gap. A deferred parent (for example a custom
exercise or a routine that has not synced yet) is a plausible real trigger,
**but this has not been demonstrated**.

**Not caused by UX-5.** The Workout slice changes presentation only. The reps
editor still commits once, on end editing, through the unchanged
`onEditReps → updateWorkoutSet(id, { reps })` path. The sync worker, queue,
appliers and API are untouched.

**Options considered.** Treating a `NOT_FOUND` whose CREATE is still queued as
retryable; holding later ops until the CREATE is applied; folding UPDATEs into
a still-queued CREATE payload.

**Fix (owner-authorized; the second option).** A queued CREATE is a causal
barrier. `peekReady` (`mobile/src/shared/infrastructure/sync/sync-queue.ts`) no
longer selects an UPDATE or DELETE while an earlier CREATE for the same
`user_id`, `entity_type` and `entity_id` is still in the queue, in any retained
status: PENDING, IN_FLIGHT, FAILED (in or out of backoff), or CONFLICT
(including action-required).
- The CREATE keeps its ordinary readiness and backoff.
- Once it is applied and removed, the held ops become eligible in FIFO order.
- Other entities are never held back, and held ops take no batch slots.
- A terminally rejected CREATE, or one removed by conflict resolution, releases
  the held ops to their own server outcome.

It is one added `NOT EXISTS` predicate in the selection query. No payload
merging. `NOT_FOUND` stays terminal. No change to conflict resolution,
encryption, backoff, owner scoping, schema, migrations, wire contract, API or
dependencies. No new ADR: this delivers the push causal order ADR-P012 already
promised, and a dated implementation note records it there.

**Regression coverage.**

- `sync-queue.barrier.spec.ts`: 17 tests on real SQLite built from the real
  migrations. They cover:
  - UPDATE and DELETE held behind a CREATE, then released in FIFO order;
  - a CREATE in FAILED/backoff, IN_FLIGHT, CONFLICT or action-required never
    lets a later op escape;
  - the CREATE keeps its own backoff;
  - pull protection holds while the op is held;
  - independent entities are not blocked, and held ops take no batch slots;
  - scoping by entity type and by user;
  - only ops queued *after* the CREATE are held;
  - release on terminal rejection and on `removeParkedOperation`;
  - a held sensitive payload stays encrypted and decodes unchanged.
- `sync-worker.barrier.integration.spec.ts`: 7 end-to-end tests of the real
  `runSync`, the real queue, the real workout repositories and appliers, and
  real SQLite, against an in-memory server that follows the API's per-op rules.
  They cover:
  - only the CREATE is pushed while it is deferred;
  - no busy loop: one batch, and a rerun inside the backoff pushes nothing;
  - the CREATE applies, then the UPDATE, and server and device both keep 12;
  - after a lost response, a pulled server copy is skipped until the held ops
    ship;
  - DELETE behind a CREATE;
  - an independent entity is unaffected;
  - an ordinary `NOT_FOUND` not behind a CREATE is still dropped.
- Removing the barrier predicate fails 15 of the 24 new tests. The existing
  sync, conflict-resolution, isolation and settlement suites pass unchanged.

**On-device journey (Android 15 emulator, Expo Go, disposable account, local
API, and a throwaway PostgreSQL 18 cluster in a scratch directory, deleted
afterwards).** The database started with **no exercise catalog**, as in the
original report.

1. A workout was started, a set logged at 10 × 62.5 kg, and its reps edited to 12.
2. First sync:
   - The CREATE came back `DEPENDENCY_NOT_READY` (FAILED, retry 1).
   - The UPDATE stayed PENDING with retry 0: it was never pushed.
   - The server held the workout but no set and no op for it.
   - The device row kept 12 / v2 / pending.
3. A second sync inside the backoff pushed nothing and changed nothing.
4. After the catalog was seeded and the 60 s backoff elapsed, the server
   recorded the CREATE APPLIED, then the UPDATE APPLIED 95 ms later.
   - Server: reps 12, 62.5 kg, v2.
   - Device: 12 / 62.5 / v2 / synced, with an empty queue.

**Residual risk (pre-existing, not changed).** No code resets a queue row left
`IN_FLIGHT` by a process that dies mid-push. Such a CREATE was already never
retried. Its held follow-ups now also stay queued instead of being pushed and
dropped. The edit is preserved, but the entity does not sync until that row is
recovered. **Resolved by BUG-030 (2026-09-28):** abandoned `IN_FLIGHT` rows are
now recovered when the next run starts.

### Related Documents

- `mobile/src/shared/infrastructure/sync/sync-worker.ts` (push `REJECTED`
  branch, pull `hasPendingOpFor` guard)
- `api/src/modules/sync/application/sync.service.ts`
- `api/src/modules/workout/infrastructure/workout-set-sync.handler.ts`

---

## [BUG-028] Nutrition-Plan Numbers Split From Their Units

Status: **Done — values joined to units; regression and full validation green (2026-09-25).**
Previous status: In Progress.
Priority: **P3**
Type: Bug (text wrapping — value separated from its unit)
Owner: Mobile Architecture
Created: 2026-09-25
Updated: 2026-09-25

**Observed (Android 15 emulator, `main` `1e0c8d7`, A6 audit).** On
`/nutrition-plan`, a line break could fall between a number and its unit, for
example "Carbohidratos 36 ⏎ g" and "Carbohidratos 67,5 ⏎ g". It happened in
Spanish even at 1.0× and more often at larger text. The plan joined each value
and unit with a plain space. That breaks the rule in `.ai/08_UI_UX.md`
§Dynamic-type safety: "Numbers must not be allowed to overflow their unit or
their label."

**Fix.** A shared `formatQuantity(value, unit, language)` in
`shared/localization/format.ts` returns `formatNumber(value, language)`, a
no-break space (U+00A0) and the unit. The nutrition plan uses it for every
value–unit pair: serving amounts ("1,5 taza"), kcal and grams in each food
line, meal totals, day totals against targets, and the day target summary.
Numbers, units, calculations, copy keys and accessibility labels are
unchanged. The source uses the explicit `\u00A0` escape, not an invisible
character.

**Regression coverage.**

- `format.spec.ts`: English and Spanish values are joined to "g", "kcal",
  "taza" and "cup" with U+00A0. The number part is identical to `formatNumber`,
  options included, and the unit is passed through.
- `NutritionPlanScreen.spec.tsx`: reading the raw rendered text (no whitespace
  normalizer), every food line, meal total, day total and target summary joins
  value and unit with U+00A0 in English and Spanish. No breakable value–unit
  space remains, and no accessibility label contains U+00A0.
- The existing whitespace-normalized assertions still pass unchanged, so the
  text still reads the same.
- Reverting the separator to a plain space fails 10 tests.

**Not changed (not shown to fail).** Other nutrition surfaces also join values
and units with a plain space: the nutrition-targets screen and the dashboard
assessment card. They can adopt `formatQuantity` if a failure is observed.

### Related Documents

- `.ai/08_UI_UX.md` §Dynamic-type safety
- `mobile/src/shared/localization/format.ts`,
  `mobile/src/features/nutrition/presentation/NutritionPlanScreen.tsx` and
  their specs

---

## [BUG-027] The Dietary-Note Placeholder Is Clipped at Large Text

Status: **Done — closed by the UX-5 Nutrition slice; regression and emulator
gates green (2026-09-28).**
Previous status: Open — linked to UX-5; not scheduled.
Priority: **P3**
Type: Bug (large text — clipped hint that carries privacy information)
Owner: Mobile Architecture / Product Design
Created: 2026-09-25
Updated: 2026-09-28

**Observed (Android 15 emulator, audit of `main` `1e0c8d7`).** On
`/dietary-preferences`, the optional-note field's placeholder reads "Optional
note (encrypted on your device)" / "Nota opcional (cifrada en tu dispositivo)".
At 1.5× and 2.0×, in both languages, the placeholder wraps to two lines but the
field stays one line tall (48.0 dp at 1.5×, 53.3–53.7 dp at 2.0×), so the second
line — the encryption notice — is cut off. At 1.0× and 1.3× it fits.

**Why it matters.** The encryption notice exists **only** in the placeholder;
the field's accessibility label is just "Optional note". Important, lasting
information should not live only in a placeholder: it is cut off at large
text, and it disappears as soon as the user types.

**Scope.** The field is one of the seven REDUCED-family raw inputs
(`DietaryPreferences.tsx`, `.ai/08_UI_UX.md` §Input style-family
reconciliation), whose migration is **UX-5** work. The final copy treatment
(for example, a persistent label or helper text) is **not chosen here** and
needs a copy decision.

**Fix (owner-authorized UX-5 Nutrition slice, 2026-09-28).**

- Both raw `TextInput`s in `DietaryPreferences.tsx` — food search and the
  optional note — now render through `AppTextInput`'s existing controlled model.
  They gain the FULL-family 48 dp floor, fill, body type token, focus border and
  placeholder role. Test IDs (`dp-food-search`, `dp-note`), accessible names,
  values, handlers and business logic are unchanged. Changing the query still
  clears the selected food. `AppTextInput`'s API is unchanged.
- **Copy decision:** the placeholder becomes "Optional note" / "Nota opcional".
  A persistent helper caption, "Encrypted on your device." / "Cifrada en tu
  dispositivo." (`nutrition.preferences.noteHelper`, `AppText` caption, muted),
  sits directly below the field. It stays visible before, during and after
  typing. Catalogues: 1068 keys each, parity exact.
- **Claim verified before it was kept.** `createDietaryPreference` encrypts the
  note with AES-256-GCM (per-device key held in SecureStore) before writing
  `note_enc`. It enqueues the sync op as `sensitive`, so the queue holds an
  encrypted `{"__enc": …}` envelope. The sync worker stores sensitive conflict
  payloads as envelopes too, and the pull-side applier re-encrypts incoming
  notes. The note reaches the server over TLS by design, so the copy claims
  on-device encryption only.
- **Not claimed:** no programmatic association between field and helper, and no
  screen-reader outcome. The accessible name is still "Optional note". UX-4C is
  unaffected.

**Regression coverage.** `DietaryPreferences.spec.tsx` adds 11 tests: frozen test
IDs on the named nodes in EN and ES, controlled value round-trip, selection
cleared on query change, FULL-family presentation with a 48 dp floor and focus
border, helper copy in EN and ES, the helper persisting through focus, typing
and blur, a trimmed note handed to the store and cleared on success, the note
kept on a failed add, and a whitespace-only note sent as `null`. The repository
spec already asserts the encryption and the sensitive enqueue. Run against the
pre-fix component, 5 of the new tests fail.

**Emulator gate (Android 15, Expo Go, disposable account and tmpfs Postgres,
2026-09-28).**

| Scale | Input height (both) | Helper height | Helper gap below note |
|---|---|---|---|
| 1.0× | 48.0 dp | 16.0 dp | 3.8 dp |
| 1.5× | 51.4 dp | 23.2 dp | 3.4 dp |
| 2.0× | 59.4–59.8 dp | 28.2 dp | 3.0–3.4 dp |

- EN and ES, light and dark, at every scale (12 combinations): placeholder and
  helper are whole on one line, nothing overlaps, and no node runs past the
  screen edge. Both inputs span x = 87–995 px inside the card.
- At EN 2.0×: search for "pomegranate", selection shown, one character deleted
  clears the selection and disables Add, re-selection works. A preference added
  with a note appears as "Pomegranate arils · food" with "note saved". The
  helper stays visible after typing and after the add.
- Local SQLite for that user: `note_enc` is 52 bytes (12-byte nonce + 24 +
  16-byte tag for the 24-character note), with no plaintext. The queued payload
  is an `__enc` envelope, also with no plaintext.
- Font scale, theme and app locale were restored afterwards.

**Scope kept.** UX-5 progress is **2 of 7**. The five Workout inputs
(`RoutineBuilder.tsx` ×1, `WorkoutLogScreen.tsx` ×4) stay pending. No token,
dependency, schema, migration, API, route or unrelated copy change.

### Related Documents

- `.ai/08_UI_UX.md` §Input style-family reconciliation, §Dynamic-type safety,
  §Revision Scope (v1.16)
- `.ai/19_COPY_DECKS.md` §Dietary Preferences
- `mobile/src/features/nutrition/presentation/DietaryPreferences.tsx` and its
  spec
- `mobile/src/features/nutrition/infrastructure/dietary-preference.repository.ts`

---

## [BUG-026] Large-Text Action Rows Push Buttons Off the Card

Status: **Done — four rows wrap; regression and emulator gates green (2026-09-25).**
Previous status: In Progress.
Priority: **P2**
Type: Bug (large text — actions clipped or unreachable)
Owner: Mobile Architecture
Created: 2026-09-25
Updated: 2026-09-25

**Observed (Android 15 emulator, `main` `1e0c8d7`).** Four rows laid their
controls side by side without wrapping:

| Row | Spanish 1.5× | Spanish 2.0× |
|---|---|---|
| Open-workout actions (`WorkoutLogScreen.tsx`) | "Eliminar" clipped to "Elim", 41.1 dp wide | "Eliminar" off the card, 0.8–17 dp wide — **unreachable** |
| Custom-exercise delete confirmation (`ExerciseLibrary.tsx`) | "Cancelar" crosses the box border | "Cancelar" clipped to "Canc" next to a fully legible "Confirmar eliminación" |
| Workout set row (`WorkoutLogScreen.tsx`) | — | "Marcar completada" runs past the card edge; "Eliminar serie" pushed off |
| Custom-exercise form Save/Cancel (`CustomExerciseForm.tsx`) | — | "Cancelar" runs into the card border (x = 723–1038 px, edge 996 px) and loses its last letter |

English stayed legible up to 2.0×. Same root cause as BUG-024.

**Fix.** Each of the four rows gets `flexWrap: 'wrap'`, so a control that no
longer fits moves to the next line. Button order, copy, variants, handlers,
the `sm` gap, target floors and component APIs are unchanged. No typography
token, `AppText`, `AppButton`, shared layout primitive or REDUCED input
changed.

**Other multi-button rows, audited and unchanged.** The custom-exercise
Edit/Delete row and the routine View/Remove row fit in both languages at every
scale tested, so they were left alone.

**Regression coverage.** `WorkoutLogScreen.spec.tsx` and
`ExerciseLibrary.spec.tsx` assert that each row wraps, keeps the `sm` gap and
keeps its control order. The delete confirmation's Cancel still deletes
nothing. The form test runs in English and Spanish, covers create and edit
modes, and checks that Cancel closes the edit without saving, creating or
deleting. Removing the wraps fails 5 tests.

**Emulator gate (Android 15, 2026-09-25, disposable data).**

- All four rows, Spanish and English, at 1.0×, 1.5× and 2.0×, light and dark:
  every label is whole and every control is inside the card. At 2.0× the
  controls move to a second line with no overlap. The routine and Edit/Delete
  rows did not regress.
- Create, edit-and-save and delete of a custom exercise all work at Spanish
  2.0× through the wrapped rows.
- AppButton targets measure 43.8–44.2 dp. That is device-pixel rounding (115
  or 116 px at 420 dpi) of its declared 44 dp floor, which
  `app-button.spec.tsx` asserts.

**Excluded — pre-existing, UX-5.** The set row's reps input is a REDUCED-family
raw input with no height floor: 37.7 dp tall at 1.0×, and 48.0 dp and 53.3 dp
at 1.5× and 2.0×. Its floor belongs to UX-5 (`.ai/08_UI_UX.md` §Input
style-family reconciliation). It is not part of BUG-026 and was not changed.
**Resolved 2026-09-28 by the UX-5 Workout slice** (`.ai/08_UI_UX.md` v1.17): the
editor now has the FULL-family 48 dp floor. It measured 48.0 / 51.4 / 59.4 dp at
1.0× / 1.5× / 2.0× and stays inside the wrapping set row.

### Related Documents

- `.ai/08_UI_UX.md` §Dynamic-type safety (A6 retraction note)
- `mobile/src/features/workout/presentation/WorkoutLogScreen.tsx`,
  `ExerciseLibrary.tsx`, `CustomExerciseForm.tsx` and their specs

---

## [BUG-025] Error Banners Carry No Announcement Request

Status: **Done — implemented with regression coverage; local gates green (2026-09-25).**
Previous status: In Progress. Manual assistive-technology outcomes remain open
under UX-4C (see *Not claimed*).
Priority: **P2**
Type: Bug (accessibility — error feedback not requested for announcement)
Owner: Mobile Architecture / Accessibility
Created: 2026-09-25
Updated: 2026-09-25

**Problem.** Screens report load, save, sync and auth failures with the shared
`Banner` at `tone="error"`. The Banner root carried only
`accessibilityRole="summary"` and no live-region request. A TalkBack or
browser screen-reader user could miss an error that appears after an action.

**Audit (`origin/main` `37d940460779669a02f564fb1550f2e3fc344e79`).**

- **42** error-capable `Banner` call sites: **41** static `tone="error"`, plus
  **1** dynamic (`verification-reminder-card.tsx`, `success` or `error`). The
  other three dynamic tones never produce `error`.
- **4** are in the dormant medical presentation (`EvaluationForm`,
  `EvaluationHistory`, `Restrictions`, `TrainingPlanCard`). No route imports
  them (ADR-P017).
- That leaves **38 reachable error paths in 23 files**: the auth routes
  (sign-in, forgot/reset password, verify email, delete account), the
  dashboard, nutrition, profile, progress, sync conflicts, wellness, workout
  and the language selector.

**Fix (ADR-P024 bounded extension, 2026-09-25).** `banner.tsx` sets
`aria-live="polite"` on its existing root **only when `tone === 'error'`**.
Other tones get no prop. The API, role, layout, copy and styling are
unchanged. There is no imperative announcement, no `assertive` policy, no
dependency and no platform branch.

**Regression coverage.** `banner.spec.tsx` asserts:

- the error root has `aria-live="polite"`;
- `info`, `success`, `warning` and the default tone have no `aria-live` and no
  `accessibilityLiveRegion`;
- only the root is marked, and the title and body each render once.

Widening the condition to non-`info` tones fails 2 tests.

**Platform scope.** Android and Web only. `aria-live` on `View` is typed
`@platform android`, and `react-native-web@0.21.2` maps it to the DOM.
**iOS is still unmet.**

**Not claimed.** The tests prove that the prop is present, not that anything
was announced. A live region on a newly inserted element may not be announced
by some browser screen readers. All **five** V1 accessibility release-review
gates stay open, and **UX-4C stays open and unrun**.

### Related Documents

- `.ai/12_DECISIONS.md` ADR-P024 §Bounded Extension (BUG-025)
- `.ai/08_UI_UX.md` v1.15 (§5 `Banner`, §Change Control)
- `mobile/src/shared/presentation/banner.tsx`, `banner.spec.tsx`

---

## [BUG-024] A Long Spanish Chip Label Clips at 1.3× Text

Status: **Closed — fixed with regression coverage and Android 15 emulator measurements (2026-09-23).**
Previous status: Open — pre-existing; recorded during BUG-023, not fixed there.
Priority: **P3**
Type: Bug (layout — text clipping at enlarged text size)
Owner: Mobile Architecture
Created: 2026-09-23
Updated: 2026-09-23

**Observed (Android 15 emulator, Spanish, system font scale 1.3).** On
`/dietary-preferences`, the reason chip **"Preferencia / desagrado"** runs past
the right edge of the screen and is clipped. The chip beside it, **"Un alimento
específico"**, reaches the edge too. Both chips end at x = 1038 px. The chips
sit in a wrapping row, but a single chip wider than the row neither shrinks nor
wraps its own label.

**Pre-existing, not a BUG-023 regression.** The same state on `main` `f212a88`,
before BUG-023, gives identical widths (149.0 dp and 209.9 dp) and the same
clipping. BUG-023 only added height and width floors.

**Hypothesis (unverified).** The chip does not shrink, so its label cannot
wrap. A fix would let the chip shrink within the row so the label wraps, while
keeping the 48 dp floor.

**Acceptance criteria.** At Spanish 1.3× on the Android emulator, both labels
are fully visible (wrapping allowed), no chip extends past the content edge,
every chip stays at least 48×48 dp, and English and 1.0× layouts do not regress.

### Resolution (2026-09-23)

**The hypothesis above was wrong.** The "Observed" note also said the chips sat
in a wrapping row; that was wrong too, and it is left as first written.

- **Cause.** Only the category chips sat in a wrapping row. The "what" pair
  (category / specific food) and the "why" pair (allergy / preference) each sat
  in a `flexDirection: 'row'` view **without `flexWrap`**. At 1.3× the two chips
  together were wider than the card, so the second was pushed past the card's
  content edge and clipped.
- **Emulator evidence against the first attempt.** Capping each chip with
  `maxWidth: '100%'` alone left the clipping unchanged: the same 149.0 dp and
  209.9 dp widths, ending at x = 1038 px.
- **English was affected too.** At 1.3×, "Allergy / sensitivity" plus
  "Preference / dislike" come to about 388 dp, wider than the 345 dp card.

**Fix (`DietaryPreferences.tsx` only).**

- The two chip rows get `flexWrap: 'wrap'`, like the category row, `FormSelect`
  and the meal chips. A chip that no longer fits moves to the next line.
- Each chip also gets `maxWidth: '100%'`, so a single chip wider than the whole
  row wraps its own label instead of overflowing.
- **Unchanged:** the 48 dp floors from BUG-023, padding, the `sm` gap, roles,
  states, test ids and copy. No other screen changed.

**Regression coverage.**

- `DietaryPreferences.spec.tsx` asserts that every chip row wraps with the 8 dp
  gap, that every chip is capped at 100% and keeps its 48 dp floors, and that no
  chip label is truncated to a fixed number of lines.
- Reverting the file fails 2 tests. Removing only `flexWrap` fails the wrap
  test.

**Android 15 emulator evidence (2026-09-23).** Expo Go 57.0.2, disposable local
data, sizes from the accessibility-node bounds. The card's content edge is at
x = 993 px.

| State | Result |
|---|---|
| Spanish 1.3× | "Un alimento específico" (220.6 dp) and "Preferencia / desagrado" (230.9 dp) each wrap to their own line and are fully visible. Every chip is 48 dp tall with its right edge at 976 px or less. Wrapped lines keep the 8 dp gap. |
| English 1.3× | "Preference / dislike" wraps to its own line and is fully visible. |
| Spanish and English 1.0× | Unchanged from the BUG-023 measurements: the same widths, with both pairs still side by side. |

**Not claimed:** physical-device or iOS layout.

---

## [BUG-023] Touch Targets Under the 44×44 Floor

Status: **Closed — fixed with regression coverage and Android 15 emulator measurements (2026-09-23).**
Priority: **P2**
Type: Bug (accessibility — target size)
Owner: Mobile Architecture
Created: 2026-09-23
Updated: 2026-09-23

`.ai/08_UI_UX.md` requires every interactive element to be at least 44×44. This
slice brings every production `<Pressable>` up to it, as geometry only.

### Audit (`main` `f212a88`)

**16** production `<Pressable>` sites across 12 files. An earlier informal count
of 10 was not reused. Heights below are computed from padding, border and the
typography line heights (body 24, label 20, caption 16) at default text size.

**Under the floor — fixed:**

| Site | Before |
|---|---|
| Dietary-preferences filter chip | 38 dp tall |
| Dietary-preferences food search result | 24 dp tall |
| Food-log Remove | 36 dp tall |
| Workout-log built-in exercise row | 42 dp tall |
| `FormSelect` option, Spanish "Sí" | 39.6 dp wide (measured on the emulator) |

**Already compliant — unchanged:**

- Meal-slot chips, measured 69–95 × 48 dp.
- Food-log food options and serving stepper.
- Plan-day chips.
- Progress summary card.
- Wellness token chips; the narrowest, "Pie", measured 48.4 dp.
- Both routine-builder rows, measured 57.9 dp.
- Custom workout row.
- Language selector.
- `AppButton`, which enforces its own 44×44 floor.

### Fix

- **Floors.** `minHeight: theme.spacing.x5l` (48) on the four ad-hoc sites.
  `minWidth` as well on the filter chip, the Remove control and `FormSelect`
  options, where a short label could be narrower.
- **Centring.** `justifyContent: 'center'` on the four ad-hoc sites, so
  single-line content stays centred in the taller target.
- **Unchanged.** Padding, the gap between targets, wrapping, roles, names,
  states, test ids, copy, colours and APIs. No new token, dependency or barrel
  export.
- **`FormSelect`.** The one-property change is geometric only. The component
  stays frozen, and its required / invalid / group accessibility blocker stays
  open.

### Regression coverage

- **Render assertions.** Each changed site asserts a 48 dp floor: the
  dietary-preferences chip and result, food-log Remove, the workout exercise
  row, and `FormSelect` options with a two-letter "Sí" label.
- **Wrap and gap.** A `FormSelect` test asserts the wrapping row and the `sm`
  gap.
- **Source guard.** `shared/presentation/touch-target.source.spec.ts` lists all
  16 production `<Pressable>` sites by file and states how each meets the floor.
  A new or removed site fails until it is classified.
- **Revert proofs.** Reverting each changed file fails its tests: 4 for
  `DietaryPreferences`, 2 for `FoodLogScreen`, 2 for `WorkoutLogScreen` and 3 for
  `FormSelect`.
- **Behaviour.** The existing selection, add, remove and logging specs pass
  unchanged.

### Android 15 emulator evidence (2026-09-23)

Expo Go 57.0.2 against a disposable local API and database. Targets were
measured from the accessibility-node bounds.

- **English and Spanish at 1.0× and 1.3×:**
  - Every `FormSelect` option is at least 48 × 48 dp, including Spanish "Sí"
    at exactly 48.0 × 48.0.
  - The 8 dp gap between options is kept, and no option passes the content
    edge.
  - The four corrected sites measure 48 dp tall. The chip and Remove are at
    least 56 and 67 dp wide.
- **Behaviour on device, one tap each:**
  - Choosing a food result enabled Add, and the exclusion was written.
  - Choosing an exercise and adding a set logged the set.
  - **Remove** soft-deleted the food-log row and removed it from the screen.
- **No new clipping or overlap.** The one clipping case, at Spanish 1.3×, is
  pre-existing and recorded as BUG-024.
- **Cosmetic, not a defect.** In the widened `FormSelect` chip, the short label
  "Sí" sits left of centre, because only `minWidth` was added.

**Not claimed:** any physical-device, screen-reader or assistive-technology
outcome, and no iOS measurement.

---

## [BUG-022] The Android Keyboard Hides Bottom Form Actions

Status: **Closed — fixed with regression coverage and Android 15 emulator evidence (2026-09-23).**
Previous status: Open — audited; fix awaiting owner decision.
Priority: **P2**
Type: Bug (interaction — keyboard occlusion)
Owner: Mobile Architecture
Created: 2026-09-23
Updated: 2026-09-23

Found during the BUG-021 emulator pass and audited at `origin/main` `6272ee0`.
This entry is evidence and a recommendation only: no runtime, configuration,
dependency, ADR or `Screen`-contract change is made here.

### Symptom

On Android, when the software keyboard is open, it covers the lower part of the
screen, and the shared `Screen` cannot scroll far enough to reveal what is
underneath. On a form whose primary action is at the end of its content, **Save
cannot be reached while the keyboard is open**. The focused field itself can be
covered too. The user has to close the keyboard (Back, or the keyboard's own
dismiss key) and only then tap Save.

### Reproduction (verified, Android emulator)

1. Android 15 emulator. Two builds showed the same result: Expo Go 57.0.2
   loading `e1a1208`, and the standalone release APK (`targetSdkVersion` 36,
   sha256 `a2d9158a…`), whose native config (`app.json`, `app.config.js`,
   plugins, `package.json`) is identical to `main`.
2. Open `/profile-edit` and scroll to the bottom.
3. Tap **Occupation** so the keyboard opens.
4. **Observed:** the keyboard covers Occupation, Equipment and **Save profile**.
   Two scroll swipes with the keyboard open moved nothing.

**`/goal-edit`** — the same result on a short page. The page does not scroll at
all; with the keyboard open, **Target date** and **Save goal** are both under
it.

Because the standalone build behaves exactly like Expo Go, this is not an Expo
Go artifact.

### Cause (verified configuration; mechanism is a hypothesis)

- **Verified.** The APK's main activity already declares
  `windowSoftInputMode=adjustResize` (`0x10`), which is Expo's default. The
  window did not resize.
- **Verified.** Expo SDK 57 makes edge-to-edge mandatory: its prebuild plugin
  rejects `android.edgeToEdgeEnabled` because "Android 16 makes edge-to-edge
  mandatory".
- **Hypothesis.** Under edge-to-edge, `adjustResize` no longer shrinks the
  window, and the keyboard arrives only as an IME inset. Nothing in `Screen`
  consumes that inset, so the scroll viewport keeps its full height behind the
  keyboard. `src` contains no `KeyboardAvoidingView`, no `Keyboard` listener,
  and no keyboard inset handling.

The occlusion rule that follows from this is structural. An action is reachable
while the keyboard is open only if **at least one keyboard-height of content
follows it**, or if the page is short enough that the action already sits above
the keyboard.

### Affected-surface inventory

Static audit of the 12 routes with text inputs (BUG-021's list).
"Emulator" rows were observed; every other row is **inferred from structure and
unverified**.

| Route | Primary action placement | Classification |
|---|---|---|
| `/profile-edit` | Save is the last element of a long form | **Affected — emulator** |
| `/goal-edit` | Save is the last element of a short, non-scrolling page | **Affected — emulator** |
| `/progress` (weight) | Save weight is followed by the measurements form | **Reachable — emulator** (BUG-021 pass) |
| `/sign-in` | Register sits above the keyboard line | **Reachable — emulator** |
| `/progress` (measurements) | Save is followed only by the snapshot summary and one button | Likely affected — unverified |
| `/wellness-safety-profile` | Save is followed only by the remove controls | Likely affected — unverified |
| `/dietary-preferences` | Add is followed by the preference list | Depends on list length — unverified |
| `/food-log` | Add is followed by the day's entries or an empty card | Depends on log length — unverified |
| `/exercises`, `/routines`, `/workout-log` | Inline forms followed by lists | Depends on list length — unverified |
| `/forgot-password`, `/reset-password` | Short pages with fields near the top | Likely reachable — unverified |
| `/delete-account` (`scroll={false}`) | Fixed card centred on screen | Borderline — unverified |

### Workaround

Close the keyboard (system Back, or the keyboard's dismiss key) and then tap the
action. Typed values are expected to stay in the form, because its state is
held by the form rather than by the keyboard; this was not separately verified.

### Options compared

| Option | Android | iOS | Web | Build / OTA | Accessibility | Contract / architecture | Testability | Risk |
|---|---|---|---|---|---|---|---|---|
| **A. Window resize config** (`softwareKeyboardLayoutMode`) | `resize` is already the effective setting and was observed not to resize; `pan` only brings the focused field into view (documented platform behaviour, not tested), so Save would stay hidden | n/a | n/a | Native rebuild | None | None | Emulator only | **Does not fix — rejected on evidence** |
| **B. `ScrollView` keyboard insets** (`automaticallyAdjustKeyboardInsets`) | **No effect**: implemented only in RN's iOS native code | Works | n/a | JS only | Neutral | One `Screen` prop | Prop assertion + device | Leaves Android broken |
| **C. `KeyboardAvoidingView` in `Screen`** (core RN, no dependency) | Hypothesis: works. RN 0.86 reports `keyboardDidShow` from `WindowInsetsCompat.Type.ime()` insets, which edge-to-edge does not suppress | Works (`padding`) | Renders a plain wrapper; no change expected | JS only; no native rebuild. **No OTA channel** (`expo-updates` is not installed), so it ships in the next binary | Expected to keep the focused field and Save visible; no focus-order or announcement change expected | **Needs a `Screen` contract amendment**: keyboard avoidance is explicitly rejected in `.ai/08_UI_UX.md` | Prop assertion in `screen.spec.tsx` + emulator run on the two verified routes | Low–medium: must be checked on Android and iOS; could double-adjust if a window ever did resize |
| **D. Extra scroll padding** (static, or keyboard-height padding) | Static padding wastes space and cannot match varying keyboard heights; dynamic padding is a hand-written copy of C | Same | Wasted space | JS only | Neutral | Same amendment as C | Weak | Medium; duplicates C |
| **E. Sticky or repositioned action area** | Still covered by the keyboard unless combined with C | Same | Layout change | JS only | Needs a focus-order review | Per-screen redesign; new layout pattern | Per screen | High scope |
| **F. Per-screen workarounds** | Possible | Possible | — | JS only | Inconsistent | **Violates** the contract's "no per-screen keyboard workaround" | Per screen | High; spreads the same fix across many routes |
| G. `react-native-keyboard-controller` | Likely works | Works | — | **New native dependency + rebuild** | — | New technology: **requires an ADR** | Device | Out of proportion to a P2 |

### Recommendation

**Option C.** Wrap `Screen` in one core `KeyboardAvoidingView` with
`behavior="padding"`, so a single shared change covers every form and adds no
dependency. Whether the same `behavior` value suits both platforms, or Android
needs `height`, must be settled by an emulator run during implementation; that
is a hypothesis, not a finding.

**Owner decision required.** `.ai/08_UI_UX.md` lists keyboard avoidance as
**rejected** for `Screen`, pending "its own evidence and authorization". This
entry supplies the evidence. Implementing C needs owner authorization and a
dated amendment of that contract row; ADR-P023 is not affected.

### Acceptance criteria

1. On the Android emulator, with the keyboard open, Save on `/profile-edit` and
   `/goal-edit` can be tapped without first closing the keyboard, and the change
   persists.
2. The focused field stays visible above the keyboard on those routes.
3. `/progress` and `/sign-in`, already reachable, do not regress. BUG-021's
   first-tap behaviour and empty-space dismissal still hold.
4. `scroll={false}` (`/delete-account`) is checked and does not regress.
5. `screen.spec.tsx` asserts the avoidance wrapper and its `behavior`. As with
   BUG-021, the spec proves only the prop; the device outcome is proved by the
   emulator run.
6. iOS is either verified on a simulator or explicitly recorded as unverified.
   No physical-device result is claimed without one.

### Resolution (2026-09-23)

The recommendation above (Option C, `KeyboardAvoidingView`) **did not survive
the emulator gate** and was not shipped. Candidates, all owner-authorized and
tried in turn on the Android 15 emulator:

1. **`KeyboardAvoidingView`, `padding` or `height`, no offset — failed.** It
   compares its parent-relative layout frame with the keyboard's window
   position, so under the navigation header it under-compensated by about the
   header's height; Save on `/profile-edit` stayed under the keyboard.
2. **`KeyboardAvoidingView` with a `measureInWindow` offset — failed.** Save
   was still only a sliver above the keyboard, and the wrapper reported two
   inconsistent window positions (56.0 dp / 107.8 dp), so the measurement was not
   a stable description of layout.
3. **Android scroll clearance alone — stopped.** It made Save on
   `/profile-edit` fully visible, but `/delete-account` used the non-scroll form,
   whose centred card left **Delete my account** and **Cancel** under the keyboard.
   This settles that inventory row: it was affected, not borderline.
4. **Shipped:** scroll clearance plus moving `/delete-account` to the scroll form.

**Fix.**

- **`Screen`.** On Android only, while the keyboard is shown, the scroll form
  appends one empty spacer whose height is the keyboard height React Native
  reports, rounded up; the spacer is removed when the keyboard hides.
  - The spacer is hidden from assistive technology and transparent to touches.
  - The state updates only when the effective height changes.
  - The listeners are removed on unmount.
  - The non-scroll form, iOS and Web are unaffected.
- **`/delete-account`.** It moves to the scroll form, passing `{ flexGrow: 1 }`
  through `Screen`'s existing `style` prop and growing its centred column rather
  than flexing it. Copy, the typed-phrase gate, the disabled state, labels,
  deletion, cancellation and error handling are unchanged.
- **Unchanged.** No dependency, native configuration or `Screen` prop changed.
  `KeyboardAvoidingView` stays rejected in `.ai/08_UI_UX.md` (v1.13).

**Regression coverage.**

- `screen.spec.tsx` drives the real `Keyboard` subscription. Reverting
  `screen.tsx` fails 8 of its tests.
- `delete-account-route.spec.tsx` asserts the scroll form and the grow-and-centre
  layout. Reverting `delete-account.tsx` fails both new tests.
- Specs prove the clearance and its lifecycle, not the on-device result.

### Android 15 emulator evidence (2026-09-23)

Expo Go 57.0.2 on the Android 15 emulator, serving this change against a
disposable local API and a throwaway Postgres. Only a disposable test account
was used.

| Surface | Observed |
|---|---|
| `/profile-edit` | With the keyboard open, Save profile was **fully visible** at maximum scroll. **One** tap saved a typed Occupation, and reopening showed it. The clearance followed the keyboard switching from numeric to text. |
| `/goal-edit` | The page, previously unscrollable, scrolled with the keyboard open. Target date and Save goal were fully visible. **One** tap saved `target_date = 2027-01-15`, and reopening showed it. |
| `/progress` | **One** tap on Save weight with the keyboard open wrote exactly one row. |
| `/sign-in` | **One** Register tap with the keyboard open created the account. |
| `/delete-account` | With the keyboard hidden, the layout was the same as before. With it open, the card re-centred above the keyboard and **Delete my account** and **Cancel** were fully visible. With an incomplete phrase (`DELET`), Delete stayed disabled. **One** tap on Cancel returned to the dashboard. **Deletion was never invoked**: the server's `users` row was still present with `deleted_at` unset. |
| Empty space | A tap on blank space and a tap on the clearance spacer each dismissed the keyboard and wrote nothing. |
| Keyboard closed | The layout returned exactly to baseline. A further over-scroll attempt produced a byte-identical screenshot, so no stale scroll range remained. |
| Mount / accessibility | On `/delete-account`, frames captured during mount matched the settled frame (no flicker). The accessibility tree with the keyboard open contained no spacer-sized or focusable node below Save. |

**Acceptance criteria:**

- 1, 3, 4 and 6: met. For criterion 6, iOS is recorded as unverified.
- 2: met only **partly**. The lower fields can be scrolled into view with the
  keyboard open, but nothing scrolls to the focused field automatically; that
  remains excluded by the `Screen` contract.
- 5: **superseded**. The shipped design has no avoidance wrapper, so the spec
  asserts the clearance instead.

**Scope of this evidence.** Android 15 emulator only. **iOS was not run**:
iOS gets no clearance and is unchanged by this fix. **No physical-device result
is claimed.**

---

## [BUG-021] The First Tap on Save Is Eaten by the Keyboard

Status: **Closed — fixed with regression coverage.**
Priority: **P2**
Type: Bug (interaction friction)
Owner: Mobile Architecture
Created: 2026-09-23
Updated: 2026-09-23

Found by the UX/UI product audit at `origin/main` `01641be`.

### Symptom

On any scrollable form, after typing in a field the user taps **Save** and
nothing happens — the keyboard closes instead. The second tap submits. Every
form in the app cost one wasted tap per submission.

### Cause

`mobile/src/shared/presentation/screen.tsx` rendered its `ScrollView` without
`keyboardShouldPersistTaps`. React Native's default is `"never"`, under which a
touch that lands while the keyboard is open is spent dismissing it rather than
reaching the control underneath.

This was never a per-screen bug: it lived in the one shared layout primitive
every route renders, which is why it is fixed in one line rather than in twelve
routes.

### Fix

`keyboardShouldPersistTaps="handled"` on that `ScrollView`. `"handled"` keeps the
keyboard up only until a child actually handles the touch, so a tap on a button
now activates it while a tap on empty space still dismisses the keyboard as
before. `"always"` was **not** used: it would stop empty-space taps from
dismissing, changing behaviour users already rely on.

No `KeyboardAvoidingView`, no `keyboardDismissMode`, no dependency and no
route-specific workaround. The `scroll={false}` branch is untouched and still
renders a plain `View` — it has no `ScrollView`, so the defect never applied to
it.

The `Screen` contract in `.ai/08_UI_UX.md` (v1.12) is reconciled to match: its
former blanket "no keyboard handling" clause is replaced by precise exclusions,
and keyboard avoidance stays rejected.

### Verified impact

**12 of the 18 product-surface routes** (the set captured in
`.ai/23_THEME_SURFACE_VERIFICATION.md`) render a text input inside the shared
scrollable `Screen` and were affected: `/sign-in`, `/forgot-password`,
`/reset-password`, `/profile-edit`, `/goal-edit`, `/dietary-preferences`,
`/progress`, `/routines`, `/workout-log`, `/exercises`, `/food-log` and
`/wellness-safety-profile`. `/delete-account` is the only `scroll={false}` usage
in the repository and was never affected; the remaining five routes render no
text input. The two other route entry points render none either: `/` is a
redirect that shows only the loading skeleton, and `+not-found` shows copy and a
button. No route file was edited.

### Coverage

`screen.spec.tsx` asserts the prop reaches the host `RCTScrollView`, and that
the `scroll={false}` branch still creates no `ScrollView`. Reverting the
component alone fails the first of those.

**What this proves, and what it does not.** These assert the **prop React Native
received** — that is the whole of what a component test can observe here,
because `jest-expo` has no keyboard and cannot simulate a touch being consumed
by one. **No physical-device result is claimed.** Confirming that Save now
responds to the first tap requires a device or emulator pass and remains
outstanding.

### Android emulator evidence (2026-09-23)

Run against merged `main` `e1a1208`, served by Metro from a clean worktree to
Expo Go 57.0.2 on the Android 15 emulator (`sdk_gphone64_x86_64`), against a
disposable local API and a throwaway Postgres. Only a disposable test account
was used.

- **`/progress`, Record weight — pass.** With the numeric keyboard visibly open
  (`mInputShown=true`) after typing a weight, **one** tap on **Save weight**
  saved it. Exactly one `body_weights` row was written. The form reset, and the
  Latest card showed the new value. The keyboard stayed up after that tap, as
  `"handled"` intends. After a full Expo Go restart the Latest card still
  showed the value from the local database.
- **Empty-space tap — pass.** With the keyboard open, a tap on blank card space
  next to a heading dismissed it (`mInputShown` true → false) and wrote nothing.
- **`/sign-in`, Register — pass.** With the keyboard open after typing the
  password, one tap on **Register** created the account and opened the
  dashboard.
- **`/profile-edit` — not exercisable, and not a BUG-021 result.** Save sits at
  the bottom of the form. With the keyboard open, the keyboard covers both Save
  and the lower fields, and the content could not be scrolled far enough to
  reveal Save. Reaching it needed the keyboard dismissed first. This is
  keyboard **occlusion**, which `Screen` deliberately does not handle (keyboard
  avoidance stays rejected in `.ai/08_UI_UX.md`). It is a different problem
  from the tap consumption fixed here, and is recorded as an observation only.

**Scope of this evidence.** Android emulator only. No iOS result and no
physical-phone result is claimed.

---

## [BUG-020] A Loading Button Loses Its Accessible Name

Status: **Closed — fixed with regression coverage.**
Priority: **P2**
Type: Bug (accessibility — WCAG 4.1.2 Name, Role, Value)
Owner: Mobile Architecture
Created: 2026-09-23
Updated: 2026-09-23

Found by the **UX-4C** read-only accessibility audit at `origin/main` `01641be`.

### Symptom

`AppButton` replaces its visible label with an `ActivityIndicator` while
`loading`. A caller that passed no explicit `accessibilityLabel` therefore lost
the button's accessible name at the exact moment the button was working: screen
readers announced a **button with a role and no name**.

A static sweep of all **83** `AppButton` call sites found **three** affected, and
all three are authentication entry routes — the first screens a new user meets:

- `mobile/src/app/sign-in.tsx`
- `mobile/src/app/forgot-password.tsx`
- `mobile/src/app/reset-password.tsx`

Separately, `accessibilityState.busy` was used **nowhere** in the codebase, so no
button announced that it was working. Unlike programmatic `invalid` and
`required` (ADR-P023), `busy` **is** typed and supported on iOS, Android and Web
— this was an unused capability, not a platform limitation.

### Cause and fix

The name came only from the child `Text`, which the spinner replaced. Fixed in
the component, not at the call sites: `AppButton` now derives its accessible
name from string `children` so the name is stable across the swap, and exposes
the state it alone computes — `disabled: disabled || loading` and
`busy: loading`. An explicit caller `accessibilityLabel` still wins, and the
caller's `accessibilityState` is **merged** rather than replaced so fields the
component does not own (`selected`, `expanded`) survive. The owned fields are
applied last, so a caller cannot announce "idle and enabled" while presses are
being blocked.

No copy, dependency, route or call site changed, and every visual, variant,
touch-target and press-blocking behaviour is unchanged.

### Coverage

`app-button.spec.tsx` queries by **role and name together** — a `getByText`
would pass on a label that is no longer the accessible name, which is the
regression itself. Six tests cover: the name surviving `loading`; `busy` and
`disabled` while loading; named-and-not-busy when idle; an explicit label
overriding the derived one; caller state surviving the merge; and a caller being
unable to falsify the owned fields.

Two pre-existing tests in `sign-in-route.spec.tsx` had been using the **absence
of the accessible name** as their proxy for "the spinner is up" — that is, they
asserted the defect. Both now assert `accessibilityState.busy`, which states the
same intent precisely and is independent of the bug. Their concurrent-submission
and superseded-race coverage is unchanged.

**No assistive-technology outcome is claimed.** These assert props only. Whether
VoiceOver or TalkBack announces the name and busy state is the **UX-4C** manual
pass, which remains unrun (ADR-P023 / ADR-P024). This closes a defect, not a gate.

---

## [BUG-019] The Dashboard Does Not Refresh When Returned To — Onboarding Looks Stuck

Status: **Closed — fixed and verified on device.**
Priority: **P2**
Type: Bug (stale surface)
Owner: Mobile Architecture
Created: 2026-09-17
Updated: 2026-09-21

`DashboardScreen` now reads through `useFocusEffect`, so returning by `back`
re-reads. Verified on a device build, and again by the journey that exposed it:
`onboarding-loop.yml` records a weight, presses `back` and finds the assessment
rendered without a relaunch — green in cloud run `35597775166` (gate **E1**).

The **pattern** question this opened is deliberately left open and is *not* part
of this closure: the dashboard is the only screen using `useFocusEffect`, and
whether the other mount-only screens should follow is an owner decision. A sweep
found one candidate, `NutritionPlanScreen`, which pushes to `/food-log`; it
renders iCoach targets and dietary preferences, neither of which food logging
mutates, so no second instance of this defect was found.

Found while verifying the **BUG-018** fix and refreshing gate **E1**.

### Symptom

Record a body weight from the dashboard's onboarding checklist, then press
**back**. The dashboard still shows the pre-weight state: the checklist reads
**"1 of 3 complete"** and still lists **"Record your first weight"**, and the
iCoach assessment does not appear — even though the weight is saved and the
Progress preview on the same screen shows it.

The user is told to do something they have just done.

### Cause

`DashboardScreen` reads its data in a **mount effect only**. Returning by
`back` pops the Progress route and reveals the dashboard instance that was
never unmounted, so nothing re-reads. **No screen in the app uses
`useFocusEffect`** — verified across `src`.

The profile step hides this by accident: `/profile-edit` finishes with
`router.replace('/dashboard')`, which **remounts** the dashboard, so its gaps
close correctly. The weight step uses `back` and does not.

### Evidence

Release APK built from `6fce7c1` (with the BUG-018 fix), emulator, local
disposable stack, fresh account:

1. Complete the profile → dashboard remounts, profile gaps close correctly.
2. Record a weight through `gap-fix-weight` → **Save weight** → `back`.
3. Dashboard shows **"1 of 3 complete"**, still lists "Record your first
   weight", no assessment — while the Progress preview on the same screen
   already shows **82 kg**.
4. `am force-stop` and relaunch, changing nothing else: the assessment is
   **ready**, with calorie target, macros and training recommendations.

Step 4 is the control: the data was always sufficient. Only the surface was
stale.

### Why it matters

It lands on the **first-run path**, the one surface whose whole job is telling a
new user what is left to do. It also makes the product look broken in a way the
data does not support, and it is invisible to the unit suite, which renders the
screen directly rather than navigating to it.

### Correction recorded

This was first misdiagnosed — by me — as "ADR-P027 made the goal a baseline
prerequisite, so profile + weight no longer reach `ready`". That is **wrong**:
a fresh launch with exactly profile + weight reaches `ready` with the default
maintenance goal. The journey edits that encoded the misdiagnosis were reverted
rather than shipped, and `onboarding-loop.yml` deliberately still asserts the
**correct** behaviour, so it fails until this is fixed.

### Related Documents

- `mobile/src/features/dashboard/presentation/DashboardScreen.tsx`
- `mobile/src/app/profile-edit.tsx` (the `router.replace` that masks it)
- `mobile/.maestro/onboarding-loop.yml`
- `docs/RELEASE_READINESS.md` — gate E1

---

## [BUG-018] The Profile Form Cannot Save on Device — First-Run Onboarding Is Blocked

Status: **Closed — fixed and verified on device.**
Priority: **P1** — blocked first-run onboarding for a new account.
Type: Bug (local-first write)
Owner: Mobile Architecture
Created: 2026-09-17
Updated: 2026-09-21

The transaction is threaded through the post-write read, with a red-before /
green-after regression for CREATE and UPDATE. Confirmed on a device build, and
the device journey the entry said was required is now green: cloud run
`35597775166` (gate **E1**) completes `onboarding-loop.yml`, which saves the
profile through this exact form.

Found while refreshing the stale E2E journeys for gate **E1** (OBS-T2-4).

### Symptom

On a brand-new account, completing **Create your profile** and pressing **Save
profile** fails. The form reports it honestly — the canonical write-failure
treatment appears above the fields:

> **Couldn't save** — *Your profile could not be saved right now. Try again.*

The app stays on `/profile-edit`; `router.replace('/dashboard')` never runs
because `ProfileForm` navigates only on `if (ok) onSaved()`. Local
`user_profiles` stays at **0 rows**.

### Reproduction

Release APK built from `5dee02b` (`mobile/src` identical to current `main`),
`appfitness-c7-a` emulator, local disposable API + PostgreSQL.

1. `pm clear`, then register a new account (`.maestro/registration.yml`).
2. Open the onboarding checklist → **Add now** on "Add your profile basics".
3. Enter birth date `1990-01-15`, height `178`, select a gender.
4. Press **Save profile**.

Reproduced on every attempt.

### What has been ruled out

- **Not validation.** `handleSubmit` would skip `onSubmit` and surface
  field-level errors instead; the write-failure banner proves `save()` ran and
  returned `false`, i.e. `saveMyProfile` threw.
- **Not the empty optional numerics.** Filling `trainingDaysPerWeek` and
  `sessionDurationMins` changes nothing; all optionals are null-coalesced in
  `toProfileInput` and again in the repository.
- **Not the local database, and not local-first writes generally.** Migrations
  1–7 are applied, `local_user` has its row, and on the **same build, session
  and database** a body weight saved successfully through
  `/progress` (`body_weights` went to 1 row). Only the profile path fails.
- **Not a schema mismatch.** The repository's `INSERT INTO user_profiles`
  column list matches `PRAGMA table_info` exactly, and `equipment` is written
  with `JSON.stringify`, satisfying its `json_valid` constraint.
- **Not caught by unit tests.** `profile.repository.spec.ts` passes — it mocks
  the SQL executor, so a real-device failure is invisible to it. The whole suite
  (203 files / 2812 tests) is green.

### Root cause and correction

The `INSERT`/`UPDATE` ran through the executor supplied by
`withExclusiveTransactionAsync`, but the immediate `mustRead(id)` helper omitted
that executor and read through the separate root connection. Expo SQLite does
not expose an uncommitted transaction row to that connection, so `mustRead`
threw `profile row disappeared mid-transaction` and rolled back the profile and
queue write together. This exactly explains the zero-row device outcome.

`mustRead` now requires `SqlExecutor` and both create/update paths pass the
active transaction. The repository regression asserts that the existence read,
entity write and queue write all receive the identical executor. The new
assertions fail twice against the defective code (CREATE and UPDATE) and pass
after the correction; the transaction-threading guard and TypeScript also pass.

This closes BUG-018 itself. No device or E2E result was inferred from the
repository proof: gate E1 stayed stale until the full cloud journey ran on an
APK containing the correction, which it did on 2026-09-21 (run `35597775166`).

### Why it is P1

The profile is the first step of the onboarding checklist and a prerequisite for
the assessment, nutrition targets and the generated workout routine. A new user
who cannot save a profile cannot reach any of them. It also means the cloud E2E
journeys (gate **E1**) cannot pass end to end regardless of the assertion fixes,
because `onboarding-loop.yml` completes the profile through this exact form.

**Note on how long this may have been broken.** The cloud E2E evidence is stale
since 2026-08-05 (gate E1), and the gate 6 pass-2 seeding went through the
**API**, not the UI — so no recent verification exercised this form's save.

### Related Documents

- `mobile/src/features/profile/presentation/ProfileForm.tsx`
- `mobile/src/features/profile/application/profile.store.ts`
- `mobile/src/features/profile/infrastructure/profile.repository.ts`
- `docs/RELEASE_READINESS.md` — gate E1

---

## [BUG-017] The Three Public Web Portals Do Not Render the Dark Theme

Status: **Implemented in repository; hosted publication pending** (2026-09-21)
Priority: **P2**
Type: Bug (Web rendering / theming)
Owner: Design / Architecture (owner decision required)
Created: 2026-09-17
Updated: 2026-09-21

Found by the Stage 2 gate 6 pass-2 verification
(`.ai/23_THEME_SURFACE_VERIFICATION.md`, finding T-2).

With `prefers-color-scheme: dark` confirmed **inside the page**, the static Web
export of `ef8b181` never renders the dark theme on the three public portals:

| Route | Dark rendering |
|---|---|
| `/forgot-password` | **pixel-identical to light** at 360 / 414 / 768 / 1280 px — no adaptation at all |
| `/reset-password` | **mixed** — light page and card, dark `surfaceVariant` banner and dark `primary` button |
| `/verify-email` | **mixed** — same split |

Sampled computed backgrounds are stable at 1.5 s, 4 s and 9 s after load, so
this is an end state and not a hydration race. `/reset-password` and
`/verify-email` carry `#F8FAFC` and `#FFFFFF` (light) **together with** `#24282C`
and `#8FC5F7` (dark) — two themes on one page.

**Cause, as far as the evidence goes.** The export is prerendered in Node where
`useColorScheme()` has no media query to read, so the HTML hard-codes the light
values (`forgot-password.html` contains `rgba(248,250,252…)` and no dark token)
and the export contains **no `prefers-color-scheme` rule anywhere**. Hydration
reuses that tree, the media query never *changes*, so nothing forces a
re-render; only subtrees that re-render for their own reasons adopt the dark
values. Native is unaffected — it has no prerender.

**Why it matters.** ADR-P032 records public V1 Web as a *responsive, polished
bilingual portal* for account, recovery and verification. A portal that shows a
dark-mode visitor a light page, or half of each, does not meet that. Switching
the OS theme while a portal is open additionally leaves the `Email` label as
dark-theme muted text on a white card — a low-contrast pairing.

**Scope note.** Verified against a **local** static export only. The hosted
Cloudflare Worker portals were deliberately not contacted, so whether they serve
this same artifact is unverified.

**Not fixed, deliberately.** Every plausible direction — a `color-scheme` /
media-query-driven shell, a themed prerender, or forcing a post-hydration
re-render from `Appearance` — changes product behaviour on a deployed surface
and needs an owner decision, not a verification slice.

**Resolution (2026-09-21).** Owner authorization selected a Web-only external
store over `prefers-color-scheme`, recorded by ADR-P032 Addendum A. The
static/server snapshot remains deterministically light; after hydration the
browser snapshot re-renders the whole theme tree and subscribes to later OS
changes. Native still uses `useColorScheme()`. A regression spec covers the
deterministic server snapshot, live theme changes, missing `matchMedia`, legacy
Safari listeners and cleanup. A fresh local static export produced 24/24
coherent captures (three portals × four widths × two themes); every light/dark
pair differs and all images were visually reviewed. This closes the repository
defect, not deployment of the artifact: the hosted Cloudflare portals were not
contacted and require their normal publication/re-verification lifecycle.

### Related Documents

- `.ai/23_THEME_SURFACE_VERIFICATION.md` — finding T-2, method and captures
- `.ai/12_DECISIONS.md` — ADR-P032 (public-V1 Web boundary)
- `mobile/src/app/+html.tsx`, `mobile/src/shared/theme/use-theme.ts`
- `mobile/e2e/theme-web-capture.mjs` — the capture harness

---

## [OBS-T2-1] `TrendBars` Latest-Point Accent Collapses When the Newest Value Is the Minimum

Status: **Open**
Priority: **P3**
Type: Observation (chart legibility)
Owner: Design
Created: 2026-09-17
Updated: 2026-09-17

`TrendBars` min-normalizes bar heights, so when the newest reading is the
series minimum it gets `MIN_BAR` (4 px) and the `accent` "latest" cue is barely
visible. Observed on the body-weight series (a downward trend — an ordinary
case, not a contrived one).

**Not a theme defect and not an accessibility failure.** It is identical in both
themes, and UX-3D already forbids colour from being the sole signal: the latest
point is named in the visible summary text and in the per-bar accessibility
label. Recorded because the visual channel degrades exactly when the data is
most ordinary.

### Related Documents

- `.ai/23_THEME_SURFACE_VERIFICATION.md`
- `.ai/20_PROGRESS_NONVISUAL.md`
- `mobile/src/features/progress/presentation/TrendBars.tsx`

---

## [OBS-T2-2] The Web Portals Have No Maximum Content Width

Status: **Open**
Priority: **P3**
Type: Observation (responsive design)
Owner: Design
Created: 2026-09-17
Updated: 2026-09-17

At 1280 px the portal card and its submit control span the full viewport; there
is no max-width container. Legible and functional at all four widths captured
(360 / 414 / 768 / 1280). Whether it is *polished* at desktop width, as ADR-P032
asks of public V1 Web, is a design judgement, not something a capture settles.

### Related Documents

- `.ai/23_THEME_SURFACE_VERIFICATION.md`
- `.ai/12_DECISIONS.md` — ADR-P032

---

## [OBS-T2-3] Seeded `equipment` Value `bench` Is Outside the iCoach Vocabulary

Status: **Open**
Priority: **P3**
Type: Observation (dev/test fixture consistency)
Owner: Architecture
Created: 2026-09-17
Updated: 2026-09-17

`TRAINING_EQUIPMENT` (`mobile/src/features/icoach/domain/workout-routine.ts`)
has no `bench` and no alias for it, so a profile carrying it makes
`GeneratedWorkoutPlan` render "Equipment not recognized … bench".

Both `mobile/e2e/seed.mjs` and the `__DEV__` `loadSampleDashboardData` seeder
seed `['dumbbells', 'bench']`, so **the shipped dev sample data produces that
notice**. The generator is behaving correctly — unrecognized values are
surfaced rather than silently dropped — but the sample data makes a first-run
developer or E2E dashboard look as if something is wrong.

Either add a `bench` alias (a product decision about the vocabulary) or correct
the seeders' fixture value. Neither was done here.

### Related Documents

- `.ai/23_THEME_SURFACE_VERIFICATION.md`
- `mobile/src/features/icoach/domain/workout-routine.ts`
- `mobile/e2e/seed.mjs`, `mobile/src/features/dashboard/application/dashboard.service.ts`

---

## [OBS-T2-4] Two Shipped Maestro Journeys Assert First-Run Copy the Product No Longer Renders

Status: **Open**
Priority: **P3**
Type: Observation (test staleness)
Owner: QA
Created: 2026-09-17
Updated: 2026-09-17

`mobile/.maestro/registration.yml` and `mobile/.maestro/onboarding-loop.yml`
both assert `dashboard.gap.title` — "Finish your baseline" — immediately after
registration. ADR-P027 made the first-run `empty` dashboard render
`OnboardingChecklistCard` ("Finish setting up AppFitness") instead;
`DataGapCard` now renders only in the `ready` state. Both flows therefore fail
at that assertion.

Reproduced on `ef8b181` against a local disposable stack on `appfitness-c7-a`
while staging the gate 6 pass-2 data: registration itself **succeeded** (the
account exists on the server and the dashboard rendered), only the assertion is
wrong. The key `dashboard.gap.title` still exists and is still rendered — in a
different state.

This is consistent with the already recorded staleness of the cloud E2E
evidence (`docs/RELEASE_READINESS.md` gate E1), which predates ADR-P027.

**Fixed 2026-09-17**, and the diagnosis needed one correction: there were **two**
compounding causes, not one.

1. **The copy changed (ADR-P027).** The first-run dashboard renders
   `OnboardingChecklistCard` — "Finish setting up AppFitness", with steps
   "Add your profile basics" / "Choose your goal" / "Record your first weight".
   `DataGapCard`'s "Finish your baseline" now renders only in the `ready` state.
2. **The card moved below the fold.** The verification reminder (V2-D) and the
   wellness recommendation card (W-3) were added above it, so on a phone
   viewport the checklist is off-screen. A bare `visible:` wait can never find
   it — the flows now `scrollUntilVisible` instead. Asserting the corrected copy
   alone would still have failed.

`registration.yml` now passes end to end. `onboarding-loop.yml` gets through
registration, the checklist and the profile form, then stops on **BUG-018** — a
separate, genuine defect where the profile cannot be saved on device.

**Scope was larger than two flows — 2026-09-21.** Running CI's full documented
journey order on a device, rather than the two flows this entry started with,
found the same two causes in **seven further flows** — nine of the eleven CI
flows in total, once `registration` and `onboarding-loop` are counted. Both
causes are restated here because the earlier fix addressed only the two places
they had been seen, not the class.

1. **Above the fold.** `dashboard-sync`, `food-log`,
   `food-log-exclusion-warning`, `workout-training-plan`,
   `workout-custom-exercise`, `offline-entry` and `reconnect-sync` all
   asserted or tapped dashboard content — the assessment, "Sync now", the
   checklist, the sync banner — from the top of the screen. All now anchor on
   `Your local iCoach assessment` and scroll from there. The same shape appears
   *within* routine and open-workout cards, whose action buttons render below
   the card name the flows scrolled to.
2. **Copy the product no longer renders.** `workout-training-plan` waited on
   "Your training guidance", which survives only in `TrainingPlanCard` — an
   unreachable leftover that shipped `GeneratedWorkoutPlan` replaced, and which
   `surface-coverage.spec.ts` already describes as such. That assertion could
   not have passed since the replacement. `offline-entry` asserted DataGapCard's
   "Create your profile", which ADR-P027 confined to the `ready` state, and its
   paired `assertNotVisible` had therefore become vacuously true.

A third, separate finding sat in the harness rather than the journeys:
`mobile/e2e/seed.mjs` seeded weight with `POST /medical/evaluations`, a route
ADR-P017 Decision 4 made unreachable by excluding `MedicalModule` from the
composition root. The 404 was correct product behaviour; the seeder now pushes
`body_weights` and `body_measurements` through the public sync contract, the
same values the `__DEV__` sample seeder writes on device.

**Guard added.** `mobile/src/shared/localization/maestro-flow-copy.spec.ts` pins
what a source-level check can actually prove about every journey assertion: the
copy exists in shipped source, and it lives in a module reachable transitively
from the Expo Router entry points. Reachability is measured from the entry
points, not as "something imports it" — a dormant feature's own files import
each other, so the weaker definition calls all of it reachable and misses
exactly the `TrainingPlanCard` shape. Validated in both directions.

It does **not** close this entry's first cause. Whether copy is above the fold,
or renders in the state a journey is in, is not decidable from source; only the
cloud suite proves that. Recorded here so the guard is not mistaken for more
coverage than it has.

### Related Documents

- `.ai/23_THEME_SURFACE_VERIFICATION.md`
- `docs/RELEASE_READINESS.md` — gate E1
- `mobile/src/features/dashboard/presentation/DashboardScreen.tsx`
- `mobile/src/shared/localization/maestro-flow-copy.spec.ts` — the guard
- `mobile/e2e/seed.mjs` — the dormant-route finding

---

## [FEATURE-012] V1 Store Subscription and Entitlement

Status: **In Progress — S-1…S-4 implemented; Railway Development enabled since
2026-10-05 and Production not activated; S-5 T1 and row 14 proven with the
RevenueCat Test Store/Sandbox (BUG-031 and BUG-032 found and fixed); no
Apple/Google/physical-device evidence yet; S-6 unimplemented.**
Priority: P0 (v1 publication blocker)
Type: Feature
Owner: Product / Architecture / Security
Created: 2026-09-15
Updated: 2026-10-06

### Why this entry exists

The owner changed the launch contract on 2026-09-29: public v1 is no longer a
free product. It must offer one auto-renewing monthly subscription, a one-month
free trial, and an owner target of US$5/month, with no ads. The initial market
is the Dominican Republic.

The repository now contains S-1's server-only, fail-closed entitlement mirror,
minimal webhook ledger, signed/idempotent webhook ingestion, provider
reconciliation, account-deletion hook and audit actions. S-2 adds the native
SDK behind a provider-neutral port, session-scoped UUID identity, restore and
account-switch handling. S-3 adds the AppFitness-owned bilingual subscription
screen: store-evidence offer, purchase, restore and management, all inert
without keys. S-4 adds the server-authoritative paid-write guard and the
mobile read-only boundary.

**Current state (2026-10-05):**
- S-4 enforcement is enabled **only in Railway Development**, for RevenueCat
  Test Store/Sandbox evidence (S-5 row 14).
- Production activation has not been performed, and Production's provider
  configuration was not re-verified during that run.
- FEATURE-012 now has a RevenueCat project, a Test Store product
  (`appfitness_pro_monthly` under entitlement `appfitness_pro`), Development
  provider configuration and simulated-purchase evidence (T1 and row 14).
- It still has **no** Apple or Google store product, no platform-store (T2–T4)
  evidence, no Production provider activation and no real store-verified
  purchase.

Consequently FEATURE-012 remains a launch blocker and charging is not
available.

### Policy result and recommended architecture

- Google Play identifies fitness subscriptions as digital subscriptions that
  must use Play Billing unless an applicable program exception exists. The
  Dominican Republic is not listed among Google's current alternative-billing
  markets.
- Apple requires In-App Purchase for digital features consumed in the app and
  permits auto-renewing subscriptions that provide ongoing value.
- Therefore **Azul is not the mobile v1 checkout**. It remains a future
  candidate for a policy-permitted Web or physical-service purchase; placing an
  Azul button/link in the native subscription path would create store-rejection
  risk.
- **ADR-P034 accepts RevenueCat + `react-native-purchases`** as the shared
  entitlement layer over StoreKit and Google Play Billing. Expo documents that
  library as a supported IAP option. The alternative is direct store integration
  with `expo-iap`, which avoids the additional processor but requires AppFitness
  to own both receipt/server-notification stacks and is not the fastest route.

RevenueCat is architecturally approved by ADR-P034. It adds a provider,
data-processing/disclosure work, account terms, secrets and a cost above its
free threshold. Architecture acceptance does not accept external account terms
or create/configure any provider resource on the owner's behalf.

### Owner decisions already frozen

1. One monthly auto-renewing subscription; no tiers and no ads.
2. One-month free trial; store eligibility is authoritative.
3. Owner target US$5/month. The paywall must render the store-provided localized
   price and period, never a hardcoded `$5` string.
4. Mobile purchases go through Apple/Google billing. Full card/bank data never
   reaches AppFitnessRD.
5. Initial market: Dominican Republic; product minimum age: 16, subject to the
   separate legal/guardian-consent decision.

### Accepted owner decisions and remaining gates

Accepted: RevenueCat, the post-trial read-only boundary, the provider-controlled
maximum three-day offline entitlement window, store-reported trial eligibility,
and US$5 as a base price target rather than hardcoded worldwide pricing.

Still gated: implementation identifiers before external console creation;
EN/ES paywall/copy review; billing retry/grace, cancellation,
refund/revocation and deletion tests; qualified legal review; provider
agreement/DPA review; and final Apple/Google privacy/billing declarations.

**Legal-handoff gap (audited against `main` `27e3157`, 2026-10-19).**
RevenueCat is named in `docs/legal/DATA_INVENTORY.md`,
`docs/legal/PRIVACY_POLICY.md` and `docs/legal/PLAY_DATA_SAFETY.md`, but not in
`docs/legal/LEGAL_APPROVAL_HANDOFF.md` or
`docs/legal/STORE_PRIVACY_SUBMISSION_MATRIX.md`. The handoff's counsel item
L-09 covers only Railway, Postmark, Cloudflare and Sentry. RevenueCat must be
added to the counsel package and the store-form mapping before legal review or
console entry. No legal draft was changed, and no legal approval is implied.

### Delivery slices after ADR acceptance

1. **S-1 Contract and infrastructure — implemented 2026-09-30:** entitlement
   domain, database migration, authenticated/HMAC-signed and idempotent webhook
   ingestion, provider-authoritative reconciliation (including both sides of a
   transfer), deletion and audit. Provider mode defaults to `disabled`; no
   external account, secret or live webhook was configured.
2. **S-2 Native purchase adapter — implemented 2026-09-30:**
   `react-native-purchases` 10.10.2 behind a port; lazy loading and an inert
   missing-key default; authenticated account UUID as the only provider user
   identifier; direct UUID-to-UUID account switching without anonymous logout;
   restore/session-race and account-switch tests. No provider account/key was
   configured and no provider traffic was generated.
3. **S-3 Paywall and account UX — in-repo candidate implemented 2026-09-30;
   In Progress until store evidence exists:** `/subscription` route and a
   dashboard account entry; the current offering's monthly package normalized
   to an opaque handle, the store-localized price string rendered verbatim and
   a free trial shown only on store eligibility evidence (iOS eligibility API;
   Google Play default-option free phase), otherwise ordinary paid terms;
   purchase with cancelled (no error) and pending (never active) outcomes;
   restore; iOS management sheet and Android https management URL; loading,
   unavailable, Web-unavailable, offline, no-offer, error and neutral
   session-changed retry states; 70 EN/ES keys. Remaining before S-3 can close:
   Apple sandbox/TestFlight and Google Play test-track evidence that the offer,
   trial eligibility, purchase, pending, restore and management behave as
   rendered; UX-4C assistive-technology verification; counsel-approved
   renewal/cancellation wording and store policy links (O-07, Decision 12).
   Acceptance note from S-2: any
   session-generation change, including a same-account token refresh, cancels
   an in-flight restore with `SubscriptionSessionChangedError`; the UI must map
   it (and `SubscriptionProviderError`) to neutral retry copy and may retry
   only after the session stabilizes. S-2's generation checks must not be
   weakened to avoid this.
4. **S-4 Entitlement enforcement — in-repo candidate implemented 2026-10-01:**
   server-side authorization plus the accepted offline/read-only boundary; a
   modified client cannot unlock paid writes. Delivered:
   - an HTTP 402 `SUBSCRIPTION_REQUIRED` guard on every product mutation, from
     the user's own durable mirror, with a total controller-scope test;
   - a transactional queue assertion at every tracked repository write (41
     sites, total scope test), so a refused write rolls back its row;
   - read-only sync that only pulls, leaves the queue byte-for-byte and burns
     no retries on a 402;
   - conflict choices and new iCoach plans blocked;
   - a bilingual read-only notice, with write surfaces failing closed through
     the owner-approved `.ai/08_UI_UX.md` v1.18 paid-write context;
   - a bounded same-account re-read after a session-generation change.

   Dormant while `REVENUECAT_PROVIDER=disabled` and in keyless builds.
   Remaining before it can be exercised: provider activation, the S-5
   sandbox/test-track lifecycle evidence (including expiry, the three-day
   offline window and restore-after-expiry), and UX-4C assistive-technology
   verification.
5. **S-5 Store sandbox and release evidence — In Progress (in-repo part
   2026-10-01):** Apple/Google trial, renewal, cancellation, billing retry,
   grace, refund/revocation, restore, cross-device, account deletion and
   webhook replay/out-of-order journeys. `docs/SUBSCRIPTION_S5_EVIDENCE.md`
   holds the 14-row matrix across tiers T0 (in-repo), T1 (RevenueCat Test
   Store), T2 (Apple sandbox/TestFlight), T3 (Play test track) and T4
   (physical device). 13 rows are proven in-repo, and the offline three-day
   row is partial by design. When the in-repo part landed (2026-10-01) no
   external cell had run. T1 and row 14 have since run (recorded below and in
   `docs/SUBSCRIPTION_S5_EVIDENCE.md`); the T2–T4 cells remain NOT RUN or
   BLOCKED on prerequisites P-1…P-13. The store publication identity is
   ADR-P028's `com.appfitnessrd.mobile`, applied in-repo by UX-4B-1 (PR #210,
   merged 2026-10-06); its live store availability remains unverified. It is
   not an open decision, so the earlier "D-1" is
   withdrawn. **Owner decision D-2 (2026-10-01):** RevenueCat Test Store keys
   are allowed only in development builds. `EXPO_PUBLIC_REVENUECAT_TEST_STORE_API_KEY`
   (`test_`) is accepted only when `__DEV__` is true, on iOS or Android, with no
   platform-store key beside it, and fails closed otherwise; implemented
   in-repo. **T1 run 2026-10-05** on a local Android debug build against the
   owner-verified Test Store catalogue. A first attempt on 2026-10-02 stopped
   on a 14-day trial that did not match ADR-P034. Results: rows 1–4, 6, 7 and
   11–13 PROVEN; row 5 NOT OBSERVABLE. BUG-031, found by that run, is fixed
   and device-verified. **Row 14 run 2026-10-05 against Railway Development**
   (owner-configured; Sandbox/Test Store only; Production not changed,
   redeployed or activated, and its variables not re-verified):
   - reconcile, active status and a protected write while active are proven;
   - 13 real HMAC-verified Sandbox webhooks drove renewal and two expiry
     transitions;
   - a real write after expiry got 402;
   - account B stayed isolated;
   - queue preservation and resumption are proven against the server's 402.
   Out-of-order handling is PARTIAL. A first attempt stopped on a webhook 401
   until the owner corrected the configuration. Development now runs with the
   provider enabled. BUG-032 was subsequently fixed with deterministic
   regression coverage and an inactive-restore device re-check; its exact
   stale-active precondition did not recur on that later run. T2–T4 remain
   blocked. S-5 closes only with recorded external evidence.
6. **S-6 Legal/store closure:** final data inventory and EN/ES legal copy,
   provider disclosures, console answers, published URLs and counsel approval.

### Non-Goals

- Collecting, transmitting or storing full card/bank data in AppFitnessRD.
- Hardcoding price, currency, trial eligibility or renewal dates.
- Treating a client-only entitlement flag as authorization.
- Adding Azul to the native mobile checkout in conflict with store policy.

---

## [FEATURE-013] W-5 Supplement Education (optional track — unstarted)

Status: **Proposed — unstarted, optional.** Not authorized. Requires its own
accepted ADR **and** qualified legal/domain review before any slice.
Priority: P3 (optional, post-v1)
Type: Feature
Owner: Product / Architecture / Legal
Created: 2026-09-15
Updated: 2026-09-15

### Why this entry exists

W-5 is the last slice of the ADR-P017 W-0 … W-5 Wellness Safety Profile plan.
W-0 … W-4 have shipped; **W-5 has not, and is deliberately optional.** It is
referenced in ADR-P017, ADR-P031 and FEATURE-009 but has no entry of its own.
This records its constraints so they cannot drift.

### Hard constraints (from ADR-P017; not negotiable at implementation time)

W-5 is **educational and food-first only**. If it ships, it must:

- give **no dosage of any kind**, in any unit, range, frequency or duration;
- make **no diagnosis** and no assessment of deficiency, need or status;
- give **no medication-interaction advice**, and no interaction advice at all;
- recommend **no brand, product, retailer or specific supplement**;
- prefer **whole-food sources** in every case where one exists;
- defer to a **qualified professional** on any uncertainty, limitation, allergy,
  health concern, medication question or symptom — mandatory, not advisory;
- never describe the user as safe, cleared, deficient, at risk, or medically fit,
  matching the wording discipline W-3 already enforces;
- stay **computationally inert** with respect to iCoach unless a separate
  accepted ADR says otherwise — it must not silently become an engine input the
  way `movementsToAvoid` is.

### What must be decided first

1. **Its own accepted ADR**, as ADR-P017 requires — scope, storage (if any),
   rule versioning, and the exact boundary against dietary advice.
2. **Qualified legal review**, and separately **qualified nutrition-domain
   review**. The precedent is W-4's retracted area → movement mapping: a draft
   that was not repository-provable was withdrawn rather than shipped, and the
   same bar applies here.
3. **Regulatory posture** — whether any wording could be read as a health claim
   in the target markets, which is a legal question, not an engineering one.
4. **Whether it ships at all.** "Optional" is a real option: declining W-5 is a
   valid outcome and costs the product nothing already promised.

### Non-Goals

- Authoring any supplement content in this entry.
- Treating W-5 as a prerequisite for v1. It is not.

---

## [FEATURE-014] Post-Mobile Web Product Parity (future phase — unstarted, unauthorized)

Status: Proposed
Priority: P4
Type: Feature
Owner: Unassigned
Created: 2026-09-16
Updated: 2026-09-16

### Description

The owner has recorded a **direction**: after the mobile product is fully
complete, a separately planned phase may deliver functional Web parity with the
mobile product. **ADR-P032 §Decision 7** records it; this entry is where it
lives so it is not carried as folklore.

This is a direction, not a plan. Nothing here is designed, estimated, scheduled
or approved for implementation.

### What this entry is not

- **Not release-blocking.** Mobile V1 publication does not depend on it in any
  way. It is not part of any stage of the route to publication in
  `docs/RELEASE_READINESS.md`.
- **Not a change to today’s Web boundary.** Until this phase is authorized and
  delivered, ADR-P018 and ADR-P019 stay in force exactly as written: the
  language preference is the only value in JS-readable Web storage, the Web
  session is memory-only, the local database is dormant on Web, and every
  database-backed feature renders the canonical Web-unavailable state. Public
  V1 Web remains the bilingual account / recovery / verification portal of
  ADR-P032 §Decision 1.
- **Not authorized to bypass review.** It may not be started on the strength of
  this entry, and it may not reuse the mobile architecture by assumption.

### Prerequisites (all of them, before any implementation)

- The mobile product is complete and published.
- A **Web-specific architecture review** — Web data access is not the native
  offline-first SQLite architecture and may not be assumed to be.
- A **Web-specific security review** — at minimum the owner-gated persistent
  Web authentication of ADR-P018 §Decision 5 (HttpOnly / Secure / SameSite
  cookies, refresh rotation, logout clearing, explicit-origin credentialed
  CORS, CSRF), since a parity Web app cannot run on a memory-only session.
- A **data-synchronization review** — what a browser may hold, for how long,
  and how conflicts are resolved without the native sync queue.
- A **privacy review** of any browser persistence, which ADR-P019 §Decision 3
  currently forbids for all fitness, nutrition, workout and progress data.
- Its **own accepted ADR**, superseding or amending ADR-P019 §Decision 4
  explicitly rather than by implication.

### Acceptance Criteria

- [ ] The prerequisites above are satisfied and recorded
- [ ] A new ADR is accepted before any implementation slice begins
- [ ] The scope, sequencing and gates are planned in
      `.ai/13_MIGRATION_ROADMAP.md` as their own phase

### Related Documents

- `.ai/12_DECISIONS.md` — **ADR-P032** (§Decision 7), ADR-P018 (§Decision 5),
  ADR-P019 (§Implementation Sequence item 5)
- `docs/RELEASE_READINESS.md` — §Web boundary, §Future tracks
- `.ai/11_BACKLOG.md` — `BUG-016` (Done)

---

## [FEATURE-015] AppFitnessRD Redesign — Phased Delivery (ADR-P035 … ADR-P040)

Status: In Progress (biometrics PR #233 and the tab shell in review)
Priority: P1
Type: Feature
Owner: Project owner (decisions) · Engineering (delivery)
Created: 2026-10-22
Updated: 2026-10-23

### Description

Deliver the approved design in `docs/design/` phase by phase: one branch and
one PR per phase, following `docs/design/GAP_ANALYSIS.md`. The owner fixed the
order on 2026-10-22:

1. Phase 1 — theme, components and login (ADR-P035, ADR-P037)
2. Biometrics (ADR-P036)
3. Shell and navigation (ADR-P039)
4. Non-medical iCoach rules (ADR-P040)
5. Medical evaluation (ADR-P038), last and only after SECURITY-002 is Done

Food sources are USDA FDC, a Dominican foods seed and user-created foods.
Open Food Facts is dropped.

### Acceptance Criteria

* [ ] Phase 1: stage tokens, Sora/Inter, primitives, redesigned sign-in — automated checks pass; Android emulator and Web verified; owner visual approval
* [ ] Biometric sign-in (ADR-P036, accepted and amended 2026-10-22; Amendment B 2026-11-10), including the deferred login hint "Podrás activar Face ID o Huella al iniciar sesión." — **implemented** on `codex/redesign-p036-biometrics` (PR #233), rebased onto v10 main for versionCode 10:
  * the switch lives in Perfil → Seguridad (prototype), dark and light; "Face ID" only on Face ID iPhones, "huella digital" elsewhere
  * Android device proof on EAS build 020167c9: link, locked relaunch, unlock, failed and cancelled prompts, sign-out erase, enrolment change → password fallback (`dist/v10-review/biometrics/`)
  * still open: iOS Face ID / Touch ID on a real iPhone (TEST-006)
* [ ] Tab shell, header, in-app notifications and welcome screen (ADR-P039 accepted first)
  * ADR-P039 accepted 2026-10-23. The tab shell, header, bell, in-app
    notifications, the Inicio layout and the welcome screen are on
    `codex/redesign-p039-shell` (draft PR). They are independent of PR #233.
  * 2026-10-25, prototype-fidelity pass: Inicio shows only the prototype's
    blocks; the rest moved to Perfil → "Cuenta y ajustes"; every tab is a stage
    screen. Per-tab pending work is in `docs/design/GAP_ANALYSIS.md` §Phase 2.
  * Still open: the Maestro flows were updated for the tabs but not run on a
    device; emulator and Web checks; owner visual approval.
  * The data gaps Inicio shows as empty states are listed in
    `docs/design/GAP_ANALYSIS.md` §Phase 2.
* [ ] Recipes, substitution, injury mapping, off-plan adjustment, user foods and Dominican seed (ADR-P040 accepted first)
* [ ] Medical evaluation (ADR-P038, gated by SECURITY-002)
* [ ] Remaining screens migrated from `Card`/`BrandHero` to the stage family

### Related Documents

* docs/design/README.md, docs/design/GAP_ANALYSIS.md
* .ai/12_DECISIONS.md (ADR-P035 … ADR-P040)
* .ai/08_UI_UX.md (v1.25)

---

## [FEATURE-016] versionCode 8 Release — Prototype Parity (owner scope 2026-10-26)

Status: In Progress (Blocks 1–3 merged; Block 4 in delivery)
Priority: P1
Type: Feature
Owner: Project owner (decisions, merges) · Engineering (delivery)
Created: 2026-10-26
Updated: 2026-10-27

### Description

The versionCode 6 Android test did not match `docs/design/appfitnessrd-prototipo.html`. The owner scoped versionCode 8 as five blocks, one PR each. All five merge before the build, and only with the owner's approval.

1. Sign-up security: password policy and mandatory email verification (ADR-P041).
2. First-run flow: verify email → Evaluación física (6 steps) → iCoach "Creando tu plan personal" → "Tu meta te espera" → Panel. The wizard is reused from Perfil → "Actualizar evaluación". ADR-P040 is accepted for this. The injury map goes in `docs/design/INJURY_EXERCISE_MAP.md`, conservative and pending professional review. "Otra lesión" free text and the SECURITY-002 medical fields stay out. The food group "Restricciones médicas" becomes "Otras restricciones".
3. Restyle every remaining screen to the stage design, and replace every AAAA-MM-DD text field with a native date picker (`@react-native-community/datetimepicker`, with an ADR entry).
4. Visual fixes, the approved app icon, bilingual privacy-policy links and native swipe navigation across the five tabs (`react-native-pager-view`, ADR-P044).
5. Reset-password title cleanup, legal-policy/Data Safety reconciliation, full ES/EN copy and largest-font review.

### Acceptance Criteria

* [x] Block 1 — ADR-P041 password policy, mandatory verification and reviewer account (PR #239)
* [x] Block 2 — first-run evaluation, saved weekly plan and deterministic iCoach rules (PR #240)
* [x] BUG-044 food-log sync prerequisite (PR #241)
* [x] Block 3 — remaining stage restyle, native dates and BUG-045 (PR #242)
* [ ] Block 4 — visual fixes, icon, privacy links and native tab swipe (ADR-P044)
* [ ] Block 5 — reset-title cleanup, policy/Data Safety reconciliation and copy/large-text pass
* [ ] Each block: its screens run against the local API, with Spanish screenshots in `dist/v8-review/block-N/`
* [ ] Before the build: the full first-run flow on the emulator, with a brand-new account against Railway Development, and Spanish screenshots of every screen in `dist/v8-review/`

### Risks

* Verification mail is now on the sign-up critical path (ADR-P041 Consequences).
* The ADR-P026 Perfil reminder card is unreachable and is removed in a cleanup.
* Block 2: the injury→exercise map is applied conservatively and still needs the qualified review ADR-P031 D4 requires (`docs/design/INJURY_EXERCISE_MAP.md`).
* Block 2: a returning account on a fresh install that is offline at first launch sees the evaluation again (the gate pulls once first); saving it would create local rows that can collide with the server copies on the next sync. How that collision resolves has not been tested yet.
* Block 2: logged foods never synced (BUG-044, predates v8); fixed in the PR stacked on #240, which must merge with it.
* Block 2: `.maestro/onboarding-loop.yml` still drives the pre-v8 dashboard gap actions; a new account now completes the evaluation in `registration-verified.yml`, so the loop needs rewriting to the wizard before it is run again.

### Related Documents

* .ai/12_DECISIONS.md (ADR-P026, ADR-P040, ADR-P041)
* docs/design/README.md, docs/design/appfitnessrd-prototipo.html

---

# Bug Backlog

All four bugs below were found during Phase 10 human simulator validation
(Android emulator, 2026-07-06), fixed the same day, and are covered by
regression tests. Kept for traceability.

## [BUG-001] App Crashed on Boot — Unstable useSession getSnapshot

Status: Done
Priority: P0
Type: Bug
Owner: Unassigned
Created: 2026-07-06
Updated: 2026-07-06

### Description

`useSession`'s `useSyncExternalStore` getSnapshot built a fresh object on
every call. React compares snapshots with `Object.is`, so every render
scheduled another render — "Maximum update depth exceeded" on every app
launch.

### Expected Outcome

App boots to the sign-in or dashboard route without a render loop.

### Acceptance Criteria

- [x] Snapshot is referentially stable while the session store is unchanged
- [x] Fixed in `mobile/src/features/authentication/presentation/use-session.ts`
- [x] Regression test: `use-session.spec.ts` (snapshot caching)

### Related Documents

- .ai/13_MIGRATION_ROADMAP.md (Phase 10)

---

## [BUG-002] local_user Row Never Created — All Local-First Writes Failed

Status: Done
Priority: P0
Type: Bug
Owner: Unassigned
Created: 2026-07-06
Updated: 2026-07-06

### Description

Every synced SQLite table's `user_id` FK references `local_user`, but no
code path ever inserted that row. The first local write for any fresh
account (profile save, `__DEV__` sample data — and any future Phase 11
form) failed on the FK constraint.

### Expected Outcome

Establishing a session guarantees the `local_user` mirror row exists.

### Acceptance Criteria

- [x] `ensureLocalUser` upsert added
      (`mobile/src/features/authentication/infrastructure/local-user.repository.ts`)
- [x] Called on sign-in, sign-up, and both restore paths
      (`session-manager.ts`)
- [x] Regression tests: `local-user.repository.spec.ts`,
      `session-manager.spec.ts`

### Related Documents

- .ai/16_SQLITE_SCHEMA_DESIGN.md
- .ai/13_MIGRATION_ROADMAP.md (Phase 10)

---

## [BUG-003] Sync Permanently Stuck After Access-Token Expiry

Status: Done
Priority: P1
Type: Bug
Owner: Unassigned
Created: 2026-07-06
Updated: 2026-07-06

### Description

`syncNow` only refreshed tokens when the in-memory access token was
null. After the 15-minute TTL the token was present but expired, every
sync returned `unauthenticated` ("Sync needs attention"), and only an app
restart recovered. Reproduced and fix verified end-to-end on the emulator
with a 10-second-TTL API.

### Expected Outcome

An `unauthenticated` sync outcome rotates tokens once and retries.

### Acceptance Criteria

- [x] Fixed in `mobile/src/features/dashboard/application/dashboard.store.ts`
- [x] Regression tests: `dashboard.store.spec.ts` (retry, rotation
      failure, offline mapping)

### Related Documents

- .ai/05_SECURITY.md (token lifetimes)
- .ai/13_MIGRATION_ROADMAP.md (Phase 10)

---

## [BUG-004] Require Cycle: authentication/index.ts ↔ use-session.ts

Status: Done
Priority: P2
Type: Bug
Owner: Unassigned
Created: 2026-07-06
Updated: 2026-07-06

### Description

`use-session.ts` imported from the authentication feature barrel, which
re-exports the hook — a require cycle (Metro warning, risk of
uninitialized values, violates the no-circular-dependencies standard).

### Expected Outcome

The hook imports concrete modules only; no Metro require-cycle warning.

### Acceptance Criteria

- [x] Imports changed to `../application/session-manager` and
      `../domain/session.types`
- [x] Regression guard: `use-session.spec.ts` (barrel mock throws if the
      import chain touches it)

### Related Documents

- .ai/03_CODING_STANDARDS.md (no circular dependencies)

---

## [BUG-005] Duplicate Same-Date Body Weight Surfaced a Raw SQLite Error and Broke the Progress Screen

Status: Done
Priority: P1
Type: Bug
Owner: Unassigned
Created: 2026-08-07
Updated: 2026-08-07

### Description

Found during Phase 20 Gate B6 device validation (release-candidate APK
`1e91f274`, versionCode 4). Recording a body weight for a user-local date that
already had one made `createBodyWeight` INSERT a duplicate, violating
`body_weights UNIQUE(user_id, date)`. The raw exception ("Call to function
'NativeStatement.finalizeAsync' has been rejected … UNIQUE constraint failed:
body_weights.user_id, body_weights.date") reached the UI via the store
(`error: err.message`) and the whole ProgressScreen fell into the full-screen
"Progress unavailable" state. `body_measurements` shared the same latent
pattern. Violates the mobile error-handling standard (no raw internals to
users; graceful failure) and the TECHDEBT-003 sanitized-error pattern.

### Expected Outcome

Re-entering a weight/measurement for the same date updates that day's entry
(id-stable upsert; last-write-wins by `version`, ADR-P016 D6) instead of
throwing. Any unexpected persistence failure shows a safe, generic message and
leaves the Progress screen usable; raw SQLite/native text never renders.

### Acceptance Criteria

- [x] `createBodyWeight` / `createBodyMeasurement` upsert by `(user_id, date)`:
      existing active same-date row is UPDATED in place (stable id, version+1,
      enqueue UPDATE), else INSERT + enqueue CREATE — one transaction, mirrors
      `upsertProgressSnapshot`. Owner-scoped check (never another user's row).
      No schema/migration change.
- [x] Progress store maps failures to safe copy (`LOAD_ERROR` / `SAVE_ERROR`),
      logs the raw error via `logError` (no swallow), and a save failure keeps
      `status: 'ready'` (screen usable) rather than wiping it.
- [x] ProgressScreen renders a save failure as an inline banner; the
      full-screen "Progress unavailable" is reserved for load failures.
- [x] Regression tests: repository upsert (insert + same-date update branches,
      id-stable, owner-scoped, no duplicate INSERT, offline UPDATE enqueue) for
      weight and measurement; store (screen-usable + sanitized, raw text not
      surfaced); screen (inline save banner, forms remain).
- [x] Device-verified on-device in the Phase 20 Gate B6 revalidation
      (2026-08-10): the fixed production-validation APK (source `d976c66`) on the
      appfitness emulator reproduced the same-date weight/measurement scenarios
      with one logical server row each (latest values, no raw error / no screen
      wipe) and the offline→reconnect round-trip synced with no duplicates or
      conflicts. See `docs/PHASE20_EXTERNAL_GATES.md` Gate B6.

### Related Documents

- .ai/12_DECISIONS.md (ADR-P016 D6 — conflict/duplicate semantics; ADR-0006)
- .ai/03_CODING_STANDARDS.md (no silent error swallowing) · .ai/06_MOBILE.md (error handling)
- [TECHDEBT-003] (sanitized-error pattern)

---

## [BUG-006] Dormant EvaluationHistory Is Unrouted and Pushes to a Non-Existent `/evaluation-edit`

Status: **Done — option (a): dangling push removed, domain still dormant; all gates green (2026-09-28).**
Previous status: Open.
Priority: P3
Type: Bug
Owner: Mobile Architecture
Created: 2026-08-28
Updated: 2026-09-28

### Description

Found during the **UX-2** product-flow review (`.ai/17_PRODUCT_FLOWS.md` v1.0),
verified against `origin/main` `4c319e94`.

`mobile/src/features/medical/presentation/EvaluationHistory.tsx` exports
`EvaluationHistory()`, but **no route or screen imports it** — the only
repository reference to the symbol is its own declaration. It is therefore
**user-unreachable**: there is no navigation path to it from any of the 14
user-facing routes in `mobile/src/app/`.

The component also calls `router.push('/evaluation-edit')`, and
**`mobile/src/app/evaluation-edit.tsx` does not exist**. Expo Router resolves
routes from that directory, so the push targets a route with no file behind it.

**No user is affected today.** The medical domain is dormant for public-v1 by
**ADR-P017**, and the component is unreachable, so this is a **latent repository
defect**, not a product regression and not shipped behaviour. It is recorded
explicitly because the UX-2 specification needed to state that it is *not* an IA
decision, and because it is a trap for whoever revives the medical domain:
wiring the surface up without first providing the route would send users into a
dead navigation target.

P3 because impact is currently zero and the fix is small; it is tracked rather
than fixed silently so the constraint below is not lost.

### Evidence

- `rg "EvaluationHistory" mobile/src` → matches in **two files only**: the single
  production declaration (`features/medical/presentation/EvaluationHistory.tsx`,
  `export function EvaluationHistory()`) and its own test file
  (`EvaluationHistory.spec.tsx`, which imports and renders it several times).
  The command returns **several** lines, not one — the point is that **no route
  or screen imports it**; the component's only consumer is its spec.
- `ls mobile/src/app/evaluation-edit.tsx` → **no such file**; the 14 route files
  do not include it.
- `EvaluationHistory.tsx` contains `router.push('/evaluation-edit')`.
- `.ai/17_PRODUCT_FLOWS.md` §"Known repository defect" and §Unresolved risks.

### Expected Outcome

The repository contains no navigation target that cannot resolve. Either the
dangling push is removed while the domain stays dormant, or — if and only if the
medical domain is later revived under its own authorization — the route exists
before the surface becomes reachable. In neither case does a user encounter a
push to a missing route.

### Acceptance Criteria

- [x] No source file pushes to `/evaluation-edit` while
      `mobile/src/app/evaluation-edit.tsx` does not exist.
- [x] A check proves the invariant generally: every `router.push` /
      `router.replace` string literal in `mobile/src` resolves to a file in
      `mobile/src/app/`. Manual verification is acceptable for V1; a test or lint
      rule is preferred.
- [x] `EvaluationHistory` is either (a) left dormant with the dangling push
      removed, or (b) deleted, or (c) routed — **(c) only under a separate
      authorization that lifts ADR-P017 dormancy**.
- [x] Whichever option is taken, **no medical surface becomes user-reachable in
      public-v1** as a side effect.
- [x] No change to medical data handling, encryption, or the medical schema.
- [x] `.ai/17_PRODUCT_FLOWS.md` is updated if the resolution changes what the
      flow document asserts.

### Resolution (2026-09-28) — option (a)

**Symptom reproduced.** With the route types Expo generates
(`.expo/types/router.d.ts`, created by `expo start` because `typedRoutes` is
on), `tsc` reported exactly one error:
`EvaluationHistory.tsx(111,36)`, `'/evaluation-edit'` not assignable to the
typed route union. There were no other errors. Without the generated types,
which is how CI runs, `tsc` passed, so the defect was invisible to CI.

**Fix.** `EvaluationHistory` no longer renders the "Record new evaluation"
action, and its now-unused `router` import is gone. Nothing else changed:

- no route, dashboard entry or replacement navigation was added;
- the history list, the non-sensitive vitals summary, sync status and the
  two-step soft delete are unchanged;
- medical data, encryption, schema and migrations are untouched;
- the component is still imported by no route, so the medical domain stays
  dormant and unreachable (ADR-P017).

**Regression coverage.**

- `EvaluationHistory.spec.tsx`: with and without history, no entry control is
  exposed and `router.push` / `replace` / `navigate` are never called, including
  through the remove flow. The old test asserting the push to `/evaluation-edit`
  was replaced by this one.
- `shared/presentation/route-targets.source.spec.ts`: every string-literal
  target of `router.push` / `replace` / `navigate` in `mobile/src` must resolve
  to a file in `mobile/src/app`. It follows Expo Router conventions (`index`,
  `(group)`, `[param]`, `[...rest]`, with `_` and `+` files excluded), ignores
  `?query` and `#hash`, and reads both branches of a conditional target. Runtime
  targets are skipped rather than guessed. It fails if it finds fewer than 25
  literal targets, so it cannot pass vacuously.
- Restoring the old component fails 4 tests, and the guard names the offending
  call.
- `tsc` passes both from a clean state and with the generated route types.

### Constraints

**ADR-P017 (public-v1 wellness rebaseline) governs this.** Medical surfaces are
**dormant for public-v1**, so the fix is **not** "create `/evaluation-edit`".
Adding that route would make a dormant medical surface reachable and would
contradict an accepted ADR. The default resolution is to remove the dangling
push (or the dead component) and leave the domain dormant.

### Related Documents

- `.ai/17_PRODUCT_FLOWS.md` (UX-2 — where this was found)
- `.ai/12_DECISIONS.md` (ADR-P017 — public-v1 dormancy of medical surfaces)
- `.ai/06_MOBILE.md` (navigation expectations)

---

## [BUG-007] Food Log Renders a Sync Conflict as `error`, and Merges It with an Unrelated Failure

Status: **Done** (2026-09-01 — fixed in this change; see Resolution)
Priority: P2
Type: Bug
Owner: Unassigned
Created: 2026-08-28
Updated: 2026-09-01

### Description

Found during the **UX-3B** state-matrix audit
(`.ai/18_SCREEN_STATE_MATRICES.md`, contradiction **C-3**), verified against
`origin/main` `fb02097593ff9a2735f54620d6350d880cf3a030`.

`.ai/08_UI_UX.md` §Canonical State Patterns, non-negotiable distinction 5:
*"Conflict ≠ Error. A conflict is a both-versions-preserved outcome awaiting a
decision … It is `warning`, not `error`."*

Food Log breaks that rule in two ways.

1. **Wrong tone.** `mobile/src/features/nutrition/infrastructure/food-log.repository.ts:255`
   writes `sync_status = 'conflict'`, and `:369` maps `'conflict'` to the domain
   state `'action_required'`. `FoodLogScreen.tsx:41-51` renders that state as
   `<Banner tone="error">`, and `:79-87` renders the per-item chip with
   `tone="error"`. Both other conflict surfaces in the product are conformant:
   the dashboard sync banner (`sync-status-banner.tsx:32`, `warning`) and
   `ExerciseLibrary` (`ExerciseLibrary.tsx:46`, `warning`). Food Log is the
   outlier.
2. **Two causes collapsed into one state.**
   `mobile/src/features/nutrition/domain/food-log.ts:33-37` documents
   `action_required` as covering *"`CATALOG_REVISION_UNSUPPORTED` **or** a
   version conflict"*. Those need different user actions, and the state model's
   opening rule is that *"collapsing any two destroys information the user
   needs"*.

P2 because it misrepresents a data-integrity outcome: a conflict is a
both-versions-preserved state, and presenting it as a failure invites the user to
assume data was lost.

### Evidence

- `food-log.repository.ts:255` — `UPDATE meal_items SET sync_status = 'conflict'`
- `food-log.repository.ts:369` — `if (status === 'conflict') return 'action_required';`
- `FoodLogScreen.tsx:41-51` — `case 'action_required':` → `<Banner … tone="error">`
- `FoodLogScreen.tsx:79-87` — `ItemSyncChip` → `tone="error"`
- `sync-status-banner.tsx:30-36` and `ExerciseLibrary.tsx:43-52` — the two
  conformant conflict surfaces, both `warning`
- `.ai/08_UI_UX.md` §Canonical State Patterns, distinctions 1 and 5

### Expected Outcome

A sync conflict renders with `warning` tone and copy that invites a decision
without implying damage. A catalog-revision failure is a separate state with its
own copy. Neither is presented as the other.

### Acceptance Criteria

- [x] Conflict-derived state in Food Log renders `warning`, not `error`.
- [x] `CATALOG_REVISION_UNSUPPORTED` and version conflict are distinguishable to
      the user.
- [x] A regression test asserts the tone for each.
- [x] EN/ES copy for both is specified under **UX-3C** before implementation
      (`.ai/19_COPY_DECKS.md`; catalog incompatibility stays on the shipped
      `action*` family and Conflict receives a separate proposed family).

### Resolution

Fixed on `codex/fix-food-log-conflict-reporting`. Line references in the
Description and Evidence sections above are as audited at
`fb02097593ff9a2735f54620d6350d880cf3a030`; the fix moved them.

**The audit understated problem 2.** The two causes were not only rendered
together, they were **indistinguishable in the data**:
`shared/infrastructure/sync/sync-worker.ts` calls the same applier
`markConflict` for a `CONFLICT` push result and for a `REJECTED` /
`CATALOG_REVISION_UNSUPPORTED` result, so both write `sync_status = 'conflict'`
on the `meal_items` row. Only the **queue** row separates them, and only the
rejection records its code there (`markActionRequired`). A presentation-only fix
could therefore not have been made correct. The fix starts at the read:

- `shared/infrastructure/sync/sync-queue.ts:151` adds a read-only
  `listParkedEntityIds(entityType, code)`, exported from the sync module index.
  Nothing existing changed signature, and the nutrition layer does not reach
  into `sync_queue` directly.
- `nutrition/infrastructure/food-log.repository.ts:205-215` consults it — only
  when at least one row is actually marked — and `:389` maps a marked row to
  `action_required` when parked by the catalog code, and to the new `conflict`
  state otherwise. **Absent evidence defaults to Conflict**, because Conflict
  copy is report-only while the catalog copy tells the user to remove and re-add
  a food.
- `nutrition/domain/food-log.ts:26-45` splits `MealItemSyncState` into
  `action_required` (catalog) and `conflict` (diverged version); the comment no
  longer claims one state covers both.
- `nutrition/application/food-log.store.ts:78-96` counts them separately.
  Catalog incompatibility outranks conflict for the banner, because it is the
  only one of the two that asks the user to act — but the counts are never
  folded together.
- `nutrition/presentation/FoodLogScreen.tsx:59-72` and `:146-158` render
  Conflict as `warning` with `nutrition.log.conflict*`, matching the two
  already-conformant conflict surfaces (`sync-status-banner.tsx`,
  `ExerciseLibrary.tsx`).
- Five EN and five ES keys added at exact parity (716/716),
  `nutrition.log.conflict*`, verbatim from `.ai/19_COPY_DECKS.md`.
- Ten regression specs. The tone assertions read the **rendered colour** against
  `lightTheme.colors`, not a prop name, so the rule cannot regress silently.

**BUG-012 remained open at the time of this slice and was explicitly
preserved** *(it is **Done** as of 2026-09-15)*. This slice makes a
conflict *legible*; it does not make it *resolvable*. No resolution affordance
was added here or anywhere else, the Conflict copy carries no CTA, and the spec
*"reports the conflict without offering a resolution (BUG-012 stays open)"*
asserts that the banner offers none.

Reconciled in the same change: `.ai/18_SCREEN_STATE_MATRICES.md` v1.5 (surface 8
Conflict SHIPPED — non-conformant → SHIPPED, plus a separate "Error — catalog
incompatibility" row; the non-conformant total falls to zero; C-3 marked fixed)
and `.ai/19_COPY_DECKS.md` v1.3 (five conflict rows SHIPPED, the three `action*`
rows lose their non-conformant qualifier, outstanding proposed keys 18 → 13).

### Related Documents

- `.ai/18_SCREEN_STATE_MATRICES.md` (UX-3B — C-3, and surface 8)
- `.ai/19_COPY_DECKS.md` (UX-3C — Food Log catalog/Conflict copy split)
- `.ai/08_UI_UX.md` (§Canonical State Patterns)
- `.ai/12_DECISIONS.md` (ADR-P022 — the state model)

---

## [BUG-008] Food Log Write Failures Are Silent

Status: **Done** (2026-08-31 — fixed in this change; see Resolution)
Priority: P2
Type: Bug
Owner: Unassigned
Created: 2026-08-28
Updated: 2026-08-31

### Description

Found during the **UX-3B** state-matrix audit
(`.ai/18_SCREEN_STATE_MATRICES.md`, contradiction **C-4**), verified against
`origin/main` `fb02097593ff9a2735f54620d6350d880cf3a030`.

`mobile/src/features/nutrition/application/food-log.store.ts` sets the store's
`error` field when a write fails — `addFood` (`:124-125`), `editServing`
(`:134-136`) and `removeItem` (`:145-147`), each with its own localizable
message.

`FoodLogScreen.tsx` **never reads that field**. Its only error branch is
`status === 'error'` (`:286-289`), and `status` is set to `'error'` only by
`load()` (`food-log.store.ts:114`).

**Effect:** a failed add, serving edit or removal renders nothing at all. The
user's action silently does not take effect, with no explanation and no way to
tell a failure from a no-op. `.ai/06_MOBILE.md` §Error Handling: *"Never leave
users without feedback."*

This is not a house convention. `ProgressScreen` implements the correct
two-branch pattern — a load error (`ProgressScreen.tsx:129-133`) and a
**separate** inline save error that does not wipe the forms (`:136-140`), each
with its own spec. Food Log is missing the second half.

P2 because it affects the daily write path of a daily-use feature and can cause
a user to believe data was recorded when it was not.

### Evidence

- `food-log.store.ts:124-125`, `:134-136`, `:145-147` — `set({ error: … })` on
  each write failure
- `FoodLogScreen.tsx` — no reference to the store's `error` field anywhere
- `FoodLogScreen.tsx:286-289` — the only error branch, gated on `status`
- `food-log.store.ts:114` — the only assignment of `status: 'error'`
- `ProgressScreen.tsx:129-140` and its specs *"surfaces a localized load
  error…"* / *"surfaces a localized save error inline (distinct from load)…"* —
  the reference pattern

### Expected Outcome

A failed food-log write surfaces a localized, non-technical message that is
distinguishable from a load failure and does not discard the user's input.

### Acceptance Criteria

- [x] Add, serving-edit and remove failures each surface a user-visible state.
- [x] The message is localized EN/ES and never renders the store's raw string.
- [x] Write-error copy is distinguishable from load-error copy.
- [x] Regression specs cover at least one failing write per operation.

### Resolution

Fixed on `codex/fix-food-log-write-errors`. Line references in the Description
and Evidence sections above are as audited at
`fb02097593ff9a2735f54620d6350d880cf3a030`; the fix moved them.

- `food-log.store.ts` gains `FoodLogWriteOperation` (`:30`) and a `writeError`
  field (`:48`). Each write clears it on entry and sets its own discriminant on
  failure (`:129-160`). `load()` clears it (`:98`), so a successful read
  supersedes a stale write failure. The existing `error` strings are unchanged
  and still asserted by their original specs.
- `FoodLogScreen.tsx` maps the discriminant to one of three localized
  title/body pairs (`:88-112`) and renders the banner after the sync banner and
  above the content (`:321`). A failed write no longer removes the day from the
  screen — which is what the add copy's *"Your selections are still here"*
  promises.
- Six EN and six ES keys added at exact parity (711/711),
  `nutrition.log.writeError.*`, verbatim from `.ai/19_COPY_DECKS.md`.
- Nine regression specs: the three operations, both cleared paths, the
  preserved day, Spanish, and the no-banner case.

Reconciled in the same change: `.ai/18_SCREEN_STATE_MATRICES.md` v1.4 (surface 8
"Error — writes" PROPOSED → SHIPPED; PROPOSED total seven → six; C-4 marked
fixed) and `.ai/19_COPY_DECKS.md` v1.2 (six rows SHIPPED; outstanding proposed
keys 24 → 18).

### Related Documents

- `.ai/18_SCREEN_STATE_MATRICES.md` (UX-3B — C-4, and surfaces 8 and 10)
- `.ai/19_COPY_DECKS.md` (UX-3C — distinct add/edit/remove failure copy)
- `.ai/06_MOBILE.md` (§Error Handling)

---

## [BUG-009] Progress Summary Card Renders a Failed Read as "Nothing Recorded"

Status: **Done** (2026-09-02 — fixed in this change; see Resolution)
Priority: P3
Type: Bug
Owner: Unassigned
Created: 2026-08-28
Updated: 2026-09-02

### Description

Found during the **UX-3B** state-matrix audit
(`.ai/18_SCREEN_STATE_MATRICES.md`, contradiction **C-5**), verified against
`origin/main` `fb02097593ff9a2735f54620d6350d880cf3a030`.

`mobile/src/features/progress/presentation/ProgressSummaryCard.tsx` branches on
`status === 'web-unavailable'` (`:41-52`) and on `status === 'loading' || 'idle'`
(`:67-68`). It has **no `status === 'error'` branch**, so a failed read falls
through to the same arm as a successful one. With empty arrays in the store the
card then renders `progress.card.noWeight` and `progress.card.prompt` — telling
the user they have recorded nothing, when in fact the read failed.

This is the Loading-versus-Empty confusion the state model forbids, applied to
Error: a failure is presented as a true answer. `.ai/08_UI_UX.md` §Canonical
State Patterns is explicit that Empty means *"the read **succeeded** and the
collection is genuinely empty"*.

The card's Loading branch is additionally **untested** — no spec in
`ProgressSummaryCard.spec.tsx` asserts it.

P3 because the card is a preview surface and the full Progress screen one tap
away does report the error correctly — but it is the dashboard's only progress
signal, and it currently misreports failure as absence.

The matrix records the card's Error state as **PROPOSED** — applicable, because
`ProgressStatus` includes `'error'` and the card runs its own read, but
unimplemented — with this bug as its owner.

### Evidence

- `ProgressSummaryCard.tsx:41-107` — branches for `web-unavailable` and
  `loading`/`idle` only; no `error` branch
- `progress.store.ts:47` — the status union does include `'error'`
- `ProgressSummaryCard.spec.tsx` — eight tests, none for loading or error
- `.ai/08_UI_UX.md` §Canonical State Patterns — Empty requires a **succeeded**
  read

### Expected Outcome

A failed progress read renders a distinct, localized state on the card that a
user cannot mistake for "you have not recorded anything yet".

### Acceptance Criteria

- [x] The card renders a distinct state when `status === 'error'`.
- [x] Empty is reachable only after a successful read.
- [x] Specs cover the card's loading and error branches.
- [x] EN/ES copy is specified under **UX-3C** before implementation
      (`progress.card.errorTitle` / `errorBody` in `.ai/19_COPY_DECKS.md`).

### Resolution

Fixed on `codex/fix-progress-card-error`. Line references in the Description and
Evidence sections above are as audited at
`fb02097593ff9a2735f54620d6350d880cf3a030`; the fix moved them.

`ProgressSummaryCard.tsx:71-84` adds the missing `status === 'error'` branch
between the Loading branch and the ready arm. Because the ready arm is now
reached only when the status is neither loading, idle, nor error, **Empty is
reachable only after a successful read** — the property the Empty definition
requires and the one the bug violated.

- Copy is the **frozen UX-3C pair**, `progress.card.errorTitle` in `tone="error"`
  plus a muted `progress.card.errorBody` caption. Two EN and two ES keys added at
  exact parity (757/757). **No new copy was written.**
- **No retry control** is offered — consistent with the deck and with the product
  having zero retry keys anywhere.
- The deck left one question to implementation: whether the card stays pressable
  in Error. **Decided: it stays pressable**, matching the card's own Loading
  branch, because the owning Progress screen reports the failure correctly and is
  one tap away. Only Web unavailable removes the `Pressable`, since there is
  nowhere useful to go from it.
- **Six regression specs**, covering the new Error branch in EN and ES, the
  pressable-in-Error behaviour, the absence of a retry control, the previously
  **untested Loading branch** the audit called out, and a guard proving Empty is
  still reached after a successful read.

**Scope held.** No measurement list, no conflict-resolution affordance, no new
dependency and no architecture change. **BUG-011's measurement residual and
BUG-012 are untouched and remain Open.**

### Related Documents

- `.ai/18_SCREEN_STATE_MATRICES.md` (UX-3B — C-5, and surface 4)
- `.ai/19_COPY_DECKS.md` (UX-3C — Progress summary card)
- `.ai/08_UI_UX.md` (§Canonical State Patterns)

---

## [BUG-010] Shared Loading Skeleton Carries a Hardcoded English Accessibility Label

Status: **Done** (2026-09-02 — fixed in this change; see Resolution)
Priority: P3
Type: Bug
Owner: Unassigned
Created: 2026-08-28
Updated: 2026-09-02

### Description

Found during the **UX-3B** state-matrix audit
(`.ai/18_SCREEN_STATE_MATRICES.md`, contradiction **C-8**), verified against
`origin/main` `fb02097593ff9a2735f54620d6350d880cf3a030`.

`mobile/src/features/dashboard/presentation/components/dashboard-skeleton.tsx:11`
sets `accessibilityLabel="Loading dashboard section"` as a hardcoded English
string literal, repeated on each of the three placeholder cards.

`DashboardSkeleton` is not only the dashboard's loading treatment: it is the
**session-resolution loader for 12 routes**, so on a Spanish-locale device this
English string is **exposed to assistive technology** on essentially every
authenticated entry into the app.

**What is claimed and what is not.** The label is set, and it is exposed — that
is verifiable from the source. Whether, when, or how a given screen reader
*announces* it is **not** claimed here: no manual VoiceOver, TalkBack or
browser-AT pass has been run, and that verification is the **UX-4C** gate.

It is the only unlocalized user-exposed string among the ten state-bearing
surfaces audited and the cross-cutting session-resolution phase. The catalogue is
otherwise at exact EN/ES parity (696 keys each).

`.ai/06_MOBILE.md` §Internationalization and the repository mobile rules both
forbid hardcoded user-facing strings.

P3 because it is invisible to sighted users and does not affect data — but it is
a bilingual-parity and accessibility defect on the most frequently rendered
component in the app.

### Evidence

- `dashboard-skeleton.tsx:11` — `accessibilityLabel="Loading dashboard section"`
- `rg "DashboardSkeleton" mobile/src/app` → **12** route files
- EN/ES catalogues: **696 keys each**, exact parity; no key covers this string
- `.ai/06_MOBILE.md` §Internationalization

### Expected Outcome

The skeleton's accessible label comes from the localization catalogue in both
languages, like every other user-exposed string, so nothing English is exposed to
assistive technology on a Spanish-locale device.

### Acceptance Criteria

- [x] The label is supplied via `t()` from a new key.
- [x] EN and ES entries are added together, preserving exact parity.
- [x] No hardcoded user-facing string remains in the component.
- [x] The key's copy is specified under **UX-3C**
      (`common.loadingContentAccessibility`); no accessibility **outcome**
      may be claimed before the **UX-4C** manual AT pass.

### Resolution

Fixed on `codex/fix-loading-skeleton-a11y-label`. The line reference in the
Description above is as audited at
`fb02097593ff9a2735f54620d6350d880cf3a030`; the fix moved it.

`dashboard-skeleton.tsx` resolves its label through
`useLocalization().t('common.loadingContentAccessibility')`. The key was added to
both catalogues in the same change at exact parity (**758/758**) and opens the
`common.*` namespace. The component's **visual output and empty props API are
unchanged** — still three placeholder cards, still no props.

- **Six regression specs** in a new `dashboard-skeleton.spec.tsx`: the label
  resolved from the catalogue in **EN** and in **ES**, an assertion that **no**
  English string is exposed under `es` (both the old literal and the EN catalogue
  value), a **guard** that the EN and ES values differ — so a catalogue
  regression copying EN into ES cannot make the locale tests pass vacuously — and
  an API guard on the three-card output and zero-prop signature.
- **13 existing assertions across 12 spec files** referenced the old literal and
  were updated to the localized value.
- `nutrition-plan-route.spec.tsx` stubbed `t: () => 'Meal plan'`, a constant that
  ignored the key. Harmless while the skeleton used a literal; once the skeleton
  resolved through `t()` the stub returned that screen's label for the skeleton
  too. The stub is now key-aware for this one key and unchanged for every other,
  so the assertion tests real behaviour rather than a stub artifact.

**No accessibility outcome is claimed.** What is verified is what the component
renders. **Whether, when or how VoiceOver, TalkBack or a browser AT announces
this label is the UX-4C manual pass and remains unrun.** Whether the label
belongs on one container or on three repeated blocks is likewise a UX-4C
question, not a copy decision, and was deliberately left as-is.

**Scope held.** No dependency, architecture or unrelated UI change.
**BUG-011 and BUG-012 are untouched and remain Open.**

### Related Documents

- `.ai/18_SCREEN_STATE_MATRICES.md` (UX-3B — C-8, §Cross-cutting and surface 1)
- `.ai/19_COPY_DECKS.md` (UX-3C — cross-cutting session resolution)
- `.ai/06_MOBILE.md` (§Internationalization)
- `.ai/12_DECISIONS.md` (ADR-P023 / ADR-P024 — accessibility staging)

---

## [BUG-011] Local-First Row State Is Never Surfaced on Three Screens That Carry It

Status: **Done** (2026-09-15 — all three feature slices shipped 2026-09-01; the
remaining residual was closed by correcting the acceptance criterion, not by
adding a surface; see Resolution)
Priority: P2
Type: Bug
Owner: Unassigned
Created: 2026-08-28
Updated: 2026-09-01

### Description

Opened by the **UX-3B** state-matrix audit
(`.ai/18_SCREEN_STATE_MATRICES.md`, surfaces 5, 9 and 10; findings **C-1** and
**C-2**), verified against `origin/main`
`fb02097593ff9a2735f54620d6350d880cf3a030`.

Three screens list rows the user wrote, those rows expose a `syncStatus`
(`'pending' | 'synced' | 'conflict'`, `database/types.ts:11`), and the sync
appliers set it — yet the screens render **no treatment** for it:

| Screen | Pending sync | Conflict |
|---|---|---|
| Workout Log | SHIPPED — two row-level hints | **missing** |
| Dietary Preferences | **missing** | **missing** |
| Progress | **missing** | **missing** |

The matrices record each missing treatment as **PROPOSED** with this bug as its
owner — applicable, because the source state provably reaches the surface, but
unimplemented.

**Offline is deliberately excluded from this bug.** No authoritative connectivity
or sync signal is exposed to the three surfaces above at this commit, so there is
nothing for them to render — the matrices record that as justified `n/a`,
describing what those surfaces **currently receive** rather than what they could
ever receive. Exposing that signal more widely is a design change with no owning
slice, not a conformance defect, and it is out of scope here.

### Resolution (2026-09-15)

**All four applicable treatments are shipped**, verified in code:

| Surface | Treatment | Evidence |
|---|---|---|
| Workout Log | Pending **and** Conflict, row-level | `WorkoutLogScreen.tsx` `PendingHint` / `ConflictHint` on workout **and** set rows |
| Dietary Preferences | Pending **and** Conflict, row-level | `DietaryPreferences.tsx` `SyncHint` handling both, rendered per listed exclusion |
| Progress — body weight | Pending **and** Conflict | `ProgressScreen.tsx` renders `SyncHint` for the latest weight |
| Progress — weekly snapshot | Pending **and** Conflict | `WeeklySnapshotSummary.tsx` renders `SyncHint` for the latest week and earlier weeks |

**The residual was not a missing treatment — it was an absent surface.** Progress
never lists an individual body-measurement row: `bodyMeasurements` reaches the UI
only as a **count** and as the aggregated muscle-mass **trend series**. There is
no row to annotate, so a row-level treatment cannot apply to it.

`.ai/18_SCREEN_STATE_MATRICES.md` footnote ³ named the only two ways to close
this: add a measurement list, or correct the acceptance criterion. **The second
was taken.** Inventing a measurement list would have added a surface the product
does not have, and the copy deck contains no keys for one — so no list, no row,
no treatment and no copy key was added. The matrix rows stay SHIPPED and
unchanged, and the footnote now records the resolution.

Nothing about the shipped behaviour changed; only the criterion that described it
did.

### Original report

P2 because it silently withholds data-integrity information: a user whose
weigh-in is queued, or whose exclusion diverged from the server, is shown a row
that looks identical to a fully synced one. Progress is the sharpest case — it is
the most staleness-sensitive surface in the product and the least able to express
it.

### Evidence

- `database/types.ts:11` — `SyncStatus = 'pending' | 'synced' | 'conflict'`
- Workout: `workout.ts:57`, `:111`; `workout/infrastructure/sync-appliers.ts:47`,
  `:59`; `workout/infrastructure/workout.repository.ts:325`. `WorkoutLogScreen.tsx:32-43` and `:210-217`
  read the same field for `'pending'` and ignore `'conflict'`.
- Dietary preferences: `dietary-preference.ts:49`, `:67` (the row exposes
  `syncStatus`); `nutrition/infrastructure/dietary-preference.repository.ts:107` (writes re-mark the row
  `pending`) and `:158` (`sync_status = 'conflict'`);
  `nutrition/infrastructure/sync-appliers.ts:32` registers the applier. No hint
  of any kind in `DietaryPreferences.tsx`.
- Progress: `progress.ts:43`, `:89`, `:129`; `progress/infrastructure/progress.repository.ts:69`, `:94`,
  `:146`, `:180` (writes land `pending`), `:222`, `:493`, `:657`
  (`mark*Conflict`); `progress/infrastructure/sync-appliers.ts:29`, `:35`, `:41`.
  No hint of any kind in `ProgressScreen.tsx`.
- `.ai/08_UI_UX.md` §Canonical State Patterns — Pending sync must reassure;
  Conflict is `warning` and awaits a decision.

### Expected Outcome

Every screen that lists rows carrying a `syncStatus` surfaces the pending and
conflict conditions with the tones the state model requires, consistently with
the two row-level hints Workout Log already ships.

### Acceptance Criteria

- [x] Workout Log renders a Conflict treatment on workout and set rows.
- [x] Dietary Preferences renders Pending sync and Conflict on exclusion rows.
- [~] Progress renders Pending sync and Conflict on body weights, measurements
      and weekly snapshots. **Weights and snapshots: done.** Measurements are
      **never listed individually** on the screen, so no measurement row exists
      to annotate — see the residual below. This criterion was written assuming
      a measurement list that does not exist.
- [x] Conflict uses `warning`, never `error` (see BUG-007) — satisfied for the
      Workout Log slice; re-asserted per slice as the remaining two land.
- [x] EN/ES copy is specified under **UX-3C** before implementation for Workout
      Log, Dietary Preferences and Progress (`.ai/19_COPY_DECKS.md`).
- [x] Specs cover each new treatment; no accessibility outcome is claimed before
      the **UX-4C** manual AT pass.

### Progress by feature slice

This bug spans three features and is being closed one feature at a time. **It
stays Open until all three are done.**

| Slice | Treatments | Keys | Status |
|---|---|---:|---|
| Workout Log | Conflict (workout rows + set rows) | 2 | **SHIPPED** 2026-09-01 |
| Dietary Preferences | Pending sync, Conflict | 4 | **SHIPPED** 2026-09-01 |
| Progress | Pending sync, Conflict (listed body weight + snapshot rows) | 4 | **SHIPPED** 2026-09-01, with a residual |

**Workout Log slice (shipped).** Workout Log already shipped both Pending sync
treatments, so Conflict was its only gap — which is why it was taken first as
the smallest independently completable slice.
`WorkoutLogScreen.tsx:55-67` adds a `ConflictHint` caption with `tone="warning"`,
mirroring the already-conformant `ExerciseLibrary` badge in the same feature, and
renders it on workout rows (`:242`) and set rows (`:497`). Two EN and two ES keys
added at exact parity (718/718). Five regression specs, two of which assert the
rendered **colour** rather than the prop name, plus one asserting a synced row
gets no hint at all.

**Dietary Preferences slice (shipped).** This screen rendered **no** treatment
for either state, so both were added together in one `SyncHint`
(`DietaryPreferences.tsx:47-71`, rendered at `:347`), matching the shape of the
conformant `ExerciseLibrary` badge: `muted` for Pending — which must reassure,
never alarm — and `warning` for Conflict. Four EN and four ES keys added at exact
parity (722/722). Six regression specs, two of which assert the rendered
**colour**, plus one proving a synced row gets no hint at all.

**Progress slice (shipped, with one residual).** Both states were missing, so
both were added together in a shared `SyncHint`
(`progress/presentation/SyncHint.tsx`) used by the two listed row kinds so they
cannot drift apart: the latest body weight (`ProgressScreen.tsx:158`) and the
snapshot rows (`WeeklySnapshotSummary.tsx:107`, `:127` — latest week and each
earlier week). `muted` for Pending, `warning` for Conflict. Four EN and four ES
keys added at exact parity (726/726). Nine regression specs across the two
files, four of which assert the rendered **colour**, plus two proving fully
synced rows get no hint at all.

**Residual — this is why BUG-011 is still open.** `bodyMeasurements` reaches the
UI only as a **count** (`ProgressScreen.tsx:164`) and as the aggregated
`muscleMassTrend` series (`:110`). **No individual measurement row is rendered
anywhere**, so the shipped treatment has nothing to attach to for that entity.
This is an absent surface, not an unimplemented treatment. Both
`.ai/18_SCREEN_STATE_MATRICES.md` and `.ai/19_COPY_DECKS.md` had assumed a
measurement list that does not exist; both are corrected in this change.
Closing BUG-011 requires a decision that is **not** conformance work: either add
a measurement list (a design change needing copy the deck does not contain), or
correct the acceptance criterion. Deliberately **not** decided here.

**Surface 4 untouched.** The embedded Progress summary card has its own store and
its failed-read-as-Empty defect is **BUG-009**'s. It was audited before editing
and deliberately not absorbed into this slice.

**BUG-012 preserved.** In all three shipped slices the conflict hint is
report-only — the bare localized word, no choose action and no CTA — and a spec
in each asserts exactly that. No resolution affordance was added.

**Offline stays out of scope** for every slice, for the reason given above.

### Related Documents

- `.ai/18_SCREEN_STATE_MATRICES.md` (UX-3B — surfaces 5, 9, 10; C-1, C-2)
- `.ai/19_COPY_DECKS.md` (UX-3C — row-level Pending/Conflict reporting)
- `.ai/08_UI_UX.md` (§Canonical State Patterns)
- `.ai/06_MOBILE.md` (§Offline First, §Synchronization)

---

## [OBS-C7-1] "Try now" is a silent no-op inside the settlement backoff window

Status: **Open**
Priority: **P3**
Type: Observation (UX)
Owner: Unassigned
Created: 2026-09-15

Found by the **ADR-P030 C-7** verification campaign, on device, against a
disposable local stack.

The resolution outbox honours the shipped exponential backoff
(`shared/infrastructure/sync/backoff.ts`: 30s × 2^attempts, capped at 1h). A
choice recorded with no connectivity fails its immediate drain, which schedules
the row roughly a minute out. Until then `listSettlementDue` returns no due row,
so pressing the card's **Try now** control runs `settlePendingResolutions`,
matches nothing, produces no per-conflict event, and therefore sets no notice:
the card is unchanged and the user gets **no feedback at all**.

Nothing is wrong with the retry policy, and no data is at risk — the choice is
safe, still counted, and settles on the next due attempt. The gap is only that
a deliberate user action can appear to do nothing. A disabled control, a
"we'll retry shortly" acknowledgement, or a countdown would all close it.

**Not a C-7 defect and not fixed by it.** C-7's
`conflict-reconnect-settle` journey waits the window out so it tests the
reconnect rather than the retry policy; the wait is documented in the flow
header and in `mobile/e2e/README.md`.

## [OBS-C7-2] Dashboard read can fail once on a launch that follows a force-stop during sync

Status: **Open**
Priority: **P3**
Type: Observation (robustness)
Owner: Unassigned
Created: 2026-09-15

Found by the **ADR-P030 C-7** verification campaign. Observed **once** across
five full campaign runs, on a launch immediately after the app was force-stopped
shortly after a sync that had just recorded a conflict.

That launch rendered the dashboard's canonical **Error** treatment
("Dashboard unavailable" / "Your dashboard could not be loaded right now.")
instead of its data. Relaunching on the same device with identical local and
server state loaded normally and every later journey passed, so the state was
not corrupted and nothing was lost.

No root cause is claimed. The suspicion — **unverified** — is contention or
journal recovery on the local SQLite database when the process is killed near a
sync write; `logError` output is not retained in the release build, so no
diagnostic was captured. Reproducing it would need a debug build with the store's
error surfaced, which is outside C-7's scope.

Recorded rather than absorbed: the C-7 driver retries this specific condition
**once** and reports the retry in its matrix, so a rate change would be visible
rather than silently tolerated.

## [BUG-012] No Conflict Resolution Path Exists in Public V1

Status: **Done** (2026-09-15 — verified end to end by ADR-P030 C-7; see
Resolution) — specification authored as ADR-P030 on
2026-09-07, revised seven times the same day after review, and **Accepted
2026-09-07**. **C-0 (BUG-014), C-1 (per-user scoping), C-2 (atomic conditional
push), C-3 (server resolve contract), C-4 (local resolution service + outbox
behaviour, including the fail-closed presenter allow-list), C-5 (the 152-key
EN/ES `sync.conflicts.*` copy deck), C-6 (the `/sync-conflicts` route, the
dashboard entry button and the catalogue import) and C-7 (end-to-end
verification) are all implemented.** **No owner decision remains open.**

### Resolution

**What closes it.** C-7 drove fourteen Maestro journeys across two Android
emulators against a disposable local stack and passed all ten authorized
requirements in a single traceable run, with every device-side outcome checked
against what the account actually holds. The user action `.ai/08_UI_UX.md`
requires for the Conflict state — *"Review and choose"*, recovered by *"An
explicit user decision"* — is now reachable, and both choices were proven to
settle exactly once and in the right direction: keep-account left the account
row untouched, keep-this-device applied the device's value, and neither was
ever silently overwritten. The offline choice survived an explicit process
force-stop and settled on reconnect without being re-entered; a stale
comparison was refused, refreshed and re-reviewed; a decision taken first
elsewhere was converged to rather than overturned; a record deleted in the
account was restored; and one account's conflicts stayed invisible and
unresolvable to another. A user-reachable resolution path now exists: the dashboard shows an
explicit labelled button whenever unsettled conflicts remain, the route reviews
each one inline over the C-4 service and fail-closed presenter, and all 152
C-5 keys that survived review are in both catalogues, with the seven C-6
authored to close C-5's own gaps — 157 in the family, 1061/1061 overall.

**C-5 history, corrected.** C-5 omitted the Web-unavailable arm ADR-P030
§Decision 1 mandates for this route, and over-assigned the A-8 catalog-revision
park to the conflict family: that park is a sync-queue condition with no two
versions to choose between, C-4 does not expose it, and the Food Log already
owns its actionable treatment. C-6 added the missing arm, withdrew the two
action-needed keys, separated write-failure copy from read-failure copy, and
gave the family its own value words. None of that is recorded as a C-5 success. The bug stays **Open** because nothing has yet verified
the journey end to end — **C-7** owns the two-device Maestro runs, both choices,
offline-choose-then-settle, restart mid-settlement and stale re-review. Still
blocked on that remaining per-slice authorization
Priority: **P1** (raised from P2 — see §Re-audit)
Type: Bug
Owner: Unassigned
Created: 2026-08-28
Updated: 2026-09-14

### Description

Opened by the **UX-3B** state-matrix audit
(`.ai/18_SCREEN_STATE_MATRICES.md` §Residual risks), verified against
`origin/main` `fb02097593ff9a2735f54620d6350d880cf3a030`.

**Scope: public V1 only.** This bug is about the reachable public-v1 product. It
makes **no claim about, and requires no change to, the dormant medical domain**,
which stays dormant under **ADR-P017** and is out of scope here exactly as it is
in the matrices.

`.ai/08_UI_UX.md` §Canonical State Patterns defines Conflict as *"Two versions
diverged; the system **refuses to silently overwrite**"*, with the required user
action **"Review and choose"** and the recovery path *"An explicit user
decision"*.

Three public-v1 surfaces **report** a conflict — the dashboard sync banner
(`sync-status-banner.tsx:30-36`), Food Log's banner and item chip
(`FoodLogScreen.tsx:41-51`, `:79-87`), and `ExerciseLibrary`'s badge
(`ExerciseLibrary.tsx:43-52`). **None of them, and no other public-v1 surface,
lets the user review the two versions or choose one.** There is no resolution
screen, no per-row choose action, and no localization key family for one.

The state's required user action is therefore unimplemented across public V1. A
user told that a record diverged has no path forward from any reachable surface.

Opened as P2 on the belief that "both versions are preserved by design
(`00_PROJECT.md`; ADR-P016 D6), so nothing is lost — but nothing can be resolved
either, and the count can only grow." **The first half of that is now known to
be false**; see §Re-audit. Raised to **P1**.

This is **missing behaviour, not wrong behaviour**, which is why it is separate
from BUG-007 (wrong tone) and BUG-011 (missing reporting).

**This bug does not authorize a design.** A resolution path changes screen
inventory, navigation and data semantics. Its flow, screens, behaviour and copy
require a **separately authorized product/architecture specification** before any
implementation. In particular, **UX-3C may specify only the existing
conflict-reporting copy** — the banners and badges listed above — and **must not
invent resolution-screen copy or a resolution flow**.

### Evidence

- `.ai/08_UI_UX.md` §Canonical State Patterns — Conflict: user action *"Review
  and choose"*, recovery *"An explicit user decision"*
- Reporting surfaces: `sync-status-banner.tsx:30-36`,
  `FoodLogScreen.tsx:41-51` and `:79-87`, `ExerciseLibrary.tsx:43-52`
- `mark*Conflict` writers exist across the workout, nutrition, progress and
  profile slices (`*/infrastructure/sync-appliers.ts`), so conflicts are
  producible in four public-v1 feature slices
- Localization: **5** keys contain `conflict`, all of them reporting copy; none
  offers a choice
- No route in `mobile/src/app/` addresses conflict resolution

### Expected Outcome

A user who is told a record diverged can review the diverging versions and choose
one, from at least one surface, without either version being silently discarded.

### Re-audit — 2026-09-07 against `a53ed8acc7a3a426d2d279418e6553137cb6b12c`

Performed by **ADR-P030**, which re-verified this entry rather than trusting its
2026-08-28 evidence. Four corrections; the full inventory lives in the ADR.

- **Three claims are stale and one was wrong when written.** Reporting surfaces
  are **7**, not 3: BUG-011 added three (Workout Log, Dietary Preferences,
  Progress), and `GoalForm.tsx:108-111` was **already present at this entry's own
  audit commit** — `git show fb02097…:…/GoalForm.tsx` contains
  `goal.conflictTitle` — so "none of them, and no other public-v1 surface" was
  inaccurate on 2026-08-28. Conflict-named keys are **17** per catalogue at exact
  EN/ES parity, not 5, all still reporting copy; `mobile/src/app/` holds **18**
  routes, still none for conflicts.
- **The infrastructure is further along than recorded.** A local
  `sync_conflicts` table has existed since migration 001 and is **live** —
  `sync-worker.ts:153` writes it on every CONFLICT and `dashboard.service.ts:23`
  reads it. Both payloads and both versions are stored locally, the client stores
  the **server's** conflict id (`sync-worker.ts:155`), and `resolveConflict`
  already exists (uncalled).
- **Neither choice is deliverable end-to-end today.** Keep-server has no
  mechanism at all: `GET /sync/pull` exposes only `since`, `limit` and
  `entityTypes` (`pull-query.dto.ts`) with **no `entityId`**, so reaching one
  older row would need an unbounded cursor rewind, and `getServerState` is
  redacted for six entities. Keep-local *could* re-push at the server's version,
  but a push is **asynchronous** and its `APPLIED` branch never touches the
  entity row, so the client cannot know when it settled. ADR-P030 therefore
  specifies **two owner-scoped server endpoints** and **one server transaction**
  that resolves the conflict, applies the client payload for `CLIENT_WINS`, and
  returns the resulting authoritative row for both choices. **No Prisma
  migration is required** — `SyncConflict` already carries `userId`, `status`,
  `resolvedBy` and `resolvedAt` — but the existing `EntitySyncHandler` and its
  repository ports **cannot** join a caller's transaction (no port method takes
  a transaction client; the Prisma repositories bind `this.prisma` directly), so
  a real tx-aware refactor is a prerequisite.
- **And `apply()` cannot be reused for resolution.** `sync.service.ts:112-114`
  conflicts every `CREATE` against an existing row **regardless of
  `baseVersion`**, and the handler's `CREATE` is a plain insert with the
  client-minted id, so replaying it would fail on the primary key. Retained
  `UPDATE` payloads are also sometimes **partial** (`parseGoalPayload` returns
  `Partial<GoalAttributes>`; the client enqueues `{ is_active, ended_at }`), so a
  "replace with the complete client representation" rule would erase omitted
  fields. ADR-P030 therefore defines **per-operation** resolution semantics.
- **A further pre-existing defect: the version check is a read-then-write race.**
  **No** repository mutation in `api/src` carries `version` or `userId` in its
  predicate — every one is `where: { id }` — so two concurrent pushes can both
  pass `sync.service.ts:122`'s check and both write. ADR-P030 freezes a
  **conditional mutation** carrying owner and expected version for existing-row
  `UPDATE`/`DELETE`, **shared with the ordinary push path**, and requires
  overlapping-request tests. This race is the push path's own and is fixed as a
  side effect of that shared contract; it is **not** part of BUG-014, which is
  strictly the pull-guard predicate.
- **And a third: a push mutation is not atomic with its recorded outcome.**
  `push` opens no transaction (`sync.service.ts:48-51`), and `recordConflict` /
  `recordOutcome` write through the **root** Prisma client (`:170`, `:200`), as
  does the idempotency probe (`:84`). A crash after the mutation but before the
  outcome write leaves the row changed with **no `SyncOperation` id recorded**,
  so the retry misses the probe and **applies a second time**. ADR-P030 freezes a
  **per-operation transaction** in `processOperation` covering the probe, the
  handler calls and both helpers. Also **not** part of BUG-014.
- **Both stored payloads are lossy.** `sync.service.ts:175-176` redacts
  `clientPayload` **and** `serverSnapshot`, so neither may be replayed into a
  row — replay would write `[REDACTED]` over real user data in whichever
  direction it ran.
- **"Nothing is lost" is false.** The pull guard stops protecting a conflicted
  row, so the outcome is order-dependent and one branch silently overwrites the
  user's local values. **Split out as its own P1 defect, BUG-014**, so it can
  ship first without implying this entry is complete. **That split, not the
  missing UI, is why this entry is P1** — the underlying data-loss branch is
  BUG-014's, and this entry stays P1 because it is the surface that would
  otherwise present an already-overwritten row as reviewable.
- **`sync_status='conflict'` is overloaded.** The
  `CATALOG_REVISION_UNSUPPORTED` path marks the entity row but records **no**
  `sync_conflicts` row (`sync-worker.ts:180-185`), so a conflict-scoped surface
  will legitimately list fewer items than the badges. The discriminator is the
  queue row's `last_error` via `listParkedEntityIds`, per BUG-007.
- **Cross-account isolation was a prerequisite, and is now met.** The three
  sync tables originally shipped without `user_id` (`001-initial.ts:307-340`)
  while `signOut()` preserved the database, so a second account on the same
  device saw the first account's conflicts and queued ops — and a review screen
  would have been the surface that first rendered that as content. **C-1**
  (local migration `006`) scopes all three by `user_id`, quarantines rows whose
  owner is not provable, and makes every accessor and call site explicitly
  user-scoped. Wipe-on-sign-out stays **rejected**: it would discard un-synced
  offline work. Sign-out preserves per-user SQLite data while immediately
  invalidating every captured session snapshot and resetting the session-bound
  stores, so the signed-out account’s rows are never shown to the next one.

**Scope unchanged.** Public V1 only; medical stays dormant, and ADR-P030 confirms
dormancy at the sync layer — `registerMedicalSyncAppliers` is exported but never
called from `_layout.tsx`, so the two medical entity types cannot enter conflict.

### Acceptance Criteria

- [x] A separately authorized specification defines the resolution flow, its
      screen inventory, its behaviour and its copy **before** any implementation.
      **ADR-P030 is Accepted (2026-09-07)**, with no owner decision remaining
      open. Acceptance authorizes the **architecture only** — the implementation
      stays a separate gate, so **this entry remains Open**: **C-4 … C-7 are
      unauthorized**. **C-0 (BUG-014)**, **C-1**, **C-2** and **C-3** have each been
      separately authorized and implemented.
- [x] **BUG-014 is fixed first** (ADR-P030 **C-0**) — a parked conflict again
      shields its row from the pull. Until then "both versions remain preserved"
      is false, so this entry cannot be satisfied.
- [x] Per-user scoping of `sync_queue`, `sync_state` and `sync_conflicts` has
      landed, with an entity-type-qualified fail-closed backfill and NULL
      quarantine, and migration 006 also pre-provisions the §Decision 6 outbox
      columns as dormant schema (**C-1**). The session boundary that scoping
      depends on is closed with it: one frozen snapshot copy per operation, a
      generation guard, an explicit-auth intent epoch, serialized session
      mutations, and a single fully-validated versioned SecureStore envelope
      that never migrates a legacy triple.
- [x] The `EntitySyncHandler` / repository contract is transaction-aware **and
      every existing-row `UPDATE`/`DELETE` mutation carries an owner +
      expected-version predicate** (**C-2**) — `CREATE` stays an insert, with only
      a primary-key collision mapping to a conflict — so the entity mutation and
      the conflict transition commit atomically and a concurrent ordinary
      `/sync/push` cannot bypass the guard. This also closes the pre-existing
      push-path read-then-write race.
- [x] **`/sync/push` commits each operation's mutation and its terminal
      `SyncOperation`/`SyncConflict` result in one per-operation transaction**
      (**C-2**), so a crash cannot leave a mutation with **no recorded op id** —
      the hole that currently defeats op-id idempotency on retry.
      `recordConflict` and `recordOutcome` stop writing through the root Prisma
      client.
- [x] The resolve endpoint answers **stable machine-readable outcomes** with
      defined HTTP statuses, carries **no server-authored user-facing string**,
      and returns **404** indistinguishably for unknown and cross-owner ids.
      `RESTORE_UNSUPPORTED` is a code mapped to localized client copy.
- [x] **No outcome is a dead end.** `RESTORE_UNSUPPORTED` is returned as a
      stable server outcome for the later local recovery transition; the local
      slice will offer `SERVER_WINS`; `ALREADY_RESOLVED_OPPOSITE_CHOICE`
      returns the authoritative row so the loser settles to the standing
      resolution instead of staying permanently counted. Neither weakens
      first-choice-wins once the server has committed a resolution.
- [x] **A conflict resolved on another device is never closed by a status.**
      Absence from a paged list proves nothing, and an explicit resolved status
      only **triggers** the guaranteed `POST …/resolve` replay — the conflict
      stays counted until that response supplies the authoritative row and **T3**
      commits, so a settled conflict can never sit on stale entity data.
- [ ] **T3 is atomic**: applying the authoritative row, removing the parked
      operation and marking settlement commit together or not at all.
- [x] The `CREATE`-race path is **PostgreSQL-viable**: a non-throwing,
      PK-targeted insert reports the collision as a count, so the conflict is
      recorded on the same transaction; unrelated constraint violations still
      throw and are classified **after** rollback.
- [x] **Raw `CREATE` SQL is fenced**: static, entity-owned, tagged-template
      `tx.$executeRaw` only — no `$executeRawUnsafe`, no dynamic identifiers, no
      interpolated payload fragments — preserving existing mappings, defaults and
      the trigger-assigned `sync_seq`, with a field-equivalence test against the
      current Prisma `create`.
- [x] **Per-operation resolution semantics** are implemented rather than a replay
      of `apply()`: a `CREATE` conflict **updates** the existing owned row (never
      a duplicate insert), an `UPDATE` applies through the entity's own parser so
      **omitted fields survive**, and a `DELETE` soft-deletes.
- [x] **Tombstone conflicts are resolvable and never loop.** The mutation
      predicate is selected by the reviewed state (`expectedDeleted`), not a
      universal `deleted_at IS NULL`: `CLIENT_WINS` on a reviewed tombstone
      **restores** the row or fails closed as `RESTORE_UNSUPPORTED`;
      `CLIENT_WINS DELETE` against an already-deleted row **settles without
      pretending a mutation occurred**; `SERVER_WINS` returns and applies the
      **tombstone**. A resolve → stale → re-review → resolve sequence is proven
      to **terminate**.
- [x] **A late race is a conflict, not a dropped rejection.** `apply()` returns a
      typed outcome, and a zero affected-row result — or a lost `CREATE`
      insertion race — drives an owner-scoped re-read and the **normal
      `recordConflict` path**: never `APPLIED`, never `APPLY_FAILED`, never
      `removeRejected`.
- [x] The owner-scoped resolve contract has landed (**C-3**): one `Serializable`
      server transaction resolves the conflict, applies the client's retained
      representation for `CLIENT_WINS`, and returns the resulting authoritative
      row for **both** choices. **No replacement queue operation is created**,
      and settlement is never marked before the server has applied.
- [x] **Concurrency is proven, not assumed**: overlapping resolution-vs-push and
      resolution-vs-resolution requests show **exactly one** compatible mutation
      committing, the loser returning the typed stale/conflict outcome, and the
      losing side's fields **unchanged field-by-field**.
- [ ] A resolution path exists and is reachable from the public-v1 surfaces that
      report a conflict.
- [ ] Both versions remain preserved until the user chooses; nothing is
      auto-resolved. **First choice wins** via a conditional claim: a same-choice
      retry returns the authoritative row, an opposite-choice retry is refused.
- [ ] A chosen-but-unsettled conflict stays persistent, visible, retryable and
      **counted** until the authoritative round trip completes (**C-4**).
- [ ] A **stale comparison is completable**: the request carries
      `expectedServerVersion`, a mismatch leaves the conflict pending and returns
      the current row, the local comparison is refreshed, the prior choice is
      cleared, the user reviews again, and the next request succeeds.
- [ ] A **remote-origin conflict** is listed as not resolvable on this device
      rather than offered a choice that cannot be delivered.
- [ ] The choice is recorded through the repository layer, never by direct
      SQLite access from the UI.
- [ ] The dormant medical domain stays dormant (**ADR-P017**); nothing here makes
      a medical surface reachable.
- [x] **UX-3C** specifies only conflict-**reporting** copy and adds
      no resolution-screen copy.

### Related Documents

- `.ai/12_DECISIONS.md` (**ADR-P030 — Accepted**: the authored specification, the
  full re-audit inventory, the options considered, and the transaction /
  endpoint / migration / interface inventory. **No owner decision remains
  open**; ADR-P012 §Sync and Conflict Semantics — version-guarded, no automatic
  merge; ADR-P016 D6 — historical records are never silently overwritten;
  ADR-P029 — the conditional-claim and transaction-threading precedents ADR-P030
  follows)
- `.ai/18_SCREEN_STATE_MATRICES.md` (UX-3B — §Residual risks; surfaces 2 and 8)
- `.ai/19_COPY_DECKS.md` (UX-3C — reporting-only boundary; §Deferred copy — the
  key families ADR-P030 names but does not word)
- `.ai/08_UI_UX.md` (§Canonical State Patterns)
- `.ai/00_PROJECT.md` (§Decision Hierarchy — data integrity)
- `.ai/04_DATABASE.md` (§Conflict Resolution — its "Last Writer Wins" clause
  contradicted ADR-P012 / ADR-P016 D6 and the code, and is **corrected** in
  v1.1 by the ADR-P030 revision)

---

## [BUG-013] Trend-Chart Point Labels Expose a Raw `YYYY-MM-DD` to Assistive Technology

Status: **Done** (2026-09-04 — fixed in this change; see Resolution)
Priority: P3
Type: Bug
Owner: Unassigned
Created: 2026-08-28
Updated: 2026-09-04

### Description

Opened by the **UX-3D** audit (`.ai/20_PROGRESS_NONVISUAL.md` §Findings F-1),
verified against `origin/main` `d41efc69df4a48c0b0fb4f4ca2ad8884c6e648b7`.

`ProgressScreen.tsx:104`, `:108` and `:113` pass each stored `YYYY-MM-DD`
string straight through as `TrendPoint.label`, and `TrendBars.tsx:108` renders
it verbatim inside the per-bar `accessibilityLabel`:

```
accessibilityLabel={`${p.label}: ${formatNumber(p.value, language)}${unit}`}
```

Every other date on the Progress surface is localized — the latest-weight line
(`ProgressScreen.tsx:148-152`) and `WeeklySnapshotSummary` (`:44-46`) both call
`formatDate` with the active language. The bar label is the **only** date on
this surface exposed in raw storage format, and it is exposed on a path that
**only assistive-technology users reach**: the bars carry no visible text.

The volume chart compounds it. Its label is a **week start**
(`ProgressScreen.tsx:108`) announced as if it were a point date, with nothing
marking it as a week.

P3 because it is invisible to sighted users and affects no data — but it is a
bilingual-parity and accessibility defect on the surface UX-3D exists to make
perceivable, and it is a precondition of that specification rather than part of
it.

### Evidence

- `TrendBars.tsx:107-109` — the per-bar `accessible` + `accessibilityLabel`
- `ProgressScreen.tsx:103-117` — all three series map raw `date` / `weekStart`
  into `TrendPoint.label`
- `WeeklySnapshotSummary.tsx:41-46` — `parseLocalDate` + `formatDate`, the
  correct pattern already in the same feature
- EN/ES catalogues: **696 keys each**, exact parity; no key is involved — this is
  a formatting defect, not a missing string

### Expected Outcome

Every date a user can perceive on the Progress surface, visually or through
assistive technology, is formatted in the active language; week-period points
are identifiable as weeks.

### Acceptance Criteria

- [x] Point labels render a localized date via `formatDate` +
      `parseLocalDate` — no UTC day shift (ADR-P016 D6).
- [x] Week-period points are prefixed with `progress.weekly.weekOf`.
- [x] Regression specs assert the localized label in **EN and ES** (UX-3D R-1,
      R-2).
- [x] No accessibility **outcome** is claimed before the **UX-4C** manual pass.

### Resolution

Fixed on `codex/fix-progress-trend-date-labels`. Line references in the
Description and Evidence sections above are as audited at
`d41efc69df4a48c0b0fb4f4ca2ad8884c6e648b7`; the fix moved them.

`ProgressScreen.tsx` gains a `formatPointDate` helper that pairs the existing
exported `parseLocalDate` with `formatDate` and the same date options the
latest-weight line and `WeeklySnapshotSummary` already use, so every date on the
Progress surface now reads identically in the active language and no UTC day
shift is introduced (ADR-P016 D6). The weight and muscle-mass series map their
stored date through it; the weekly-volume series additionally prefixes the
existing `progress.weekly.weekOf` key, because a volume point is a **week**, not
a day (UX-3D R-2).

- **`TrendBars` is unchanged.** It already consumed `TrendPoint.label` verbatim,
  so resolving the label at the mapping site was sufficient; duplicating date
  parsing inside the chart would have added a second source of truth for no gain.
- **Nothing else moves.** Values, units, ordering, truncation, the trend
  calculations, the visible UI, and store/repository behaviour are untouched, and
  no localization key was added — this was a formatting defect, not a missing
  string.
- **Regression coverage** asserts the localized labels for all three series in
  **EN and ES**, and proves no accessible label on the surface matches
  `YYYY-MM-DD` in either language. The absence assertions carry a point-label
  count so they cannot pass vacuously if the bars stop rendering. Reverting the
  three mappings fails **8** of them.
- **Scope held:** this closes BUG-013 only. It did **not** implement UX-3D — the
  series-title prefix (R-3), latest marker (R-4) and the rest of that
  specification were left outstanding, and shipped separately on 2026-09-07 —
  and BUG-011 / BUG-012 are untouched.

**No accessibility outcome is claimed.** These are resolved-label assertions in a
test renderer. VoiceOver, TalkBack and browser-AT verification remain the
**UX-4C** manual pass, which is still unrun.

### Related Documents

- `.ai/20_PROGRESS_NONVISUAL.md` (UX-3D — F-1, and the point-label
  specification)
- `.ai/06_MOBILE.md` (§Internationalization)
- `.ai/12_DECISIONS.md` (ADR-P016 D6 — local calendar dates)

---

## [BUG-015] Local Transactions Were Not Atomic — `inTransaction` Discarded Expo SQLite's Transaction Connection

Status: **Done** (2026-09-14 — fixed in this change; see Resolution)
Priority: **P1**
Type: Bug
Owner: Unassigned
Created: 2026-09-14
Updated: 2026-09-14

### Description

Found while reviewing ADR-P030 **C-4**, and verified against the installed
Expo SQLite SDK 57 source rather than the documentation.

`withExclusiveTransactionAsync` does **not** run its task on the database it
was called on. It opens a **separate native connection**
(`SQLiteDatabase.js`: `Transaction.createAsync(db)` →
`{ ...db.options, useNewConnection: true }`), issues `BEGIN` / `COMMIT` /
`ROLLBACK` on that connection, and passes it to the task as `txn`.

`mobile/src/shared/infrastructure/database/sql.ts::inTransaction` accepted the
callback but **ignored `txn`**, and the callbacks reached for `queryAll`,
`queryFirst`, `run`, the sync queue and the entity appliers — every one of
which resolved its connection through `getDatabase()`, i.e. the **main**
connection.

So no local transaction was atomic. Every statement inside every
`inTransaction` callback executed outside the transaction: it committed on its
own, survived the rollback, and could block on the exclusive lock the
transaction had taken.

**Impact.** 35 transaction callbacks across 10 repositories, including
ADR-P030 C-4's **T1**, **T1′** and **T3**. T3's guarantee — apply the
authoritative row, remove the parked operation and settle the conflict *or
none of them* — did not hold: a failure partway could leave the entity
overwritten with the parked operation still queued, or the conflict settled
against an unapplied row.

**Why the tests missed it.** The C-4 suite modelled BEGIN/COMMIT/ROLLBACK
around a **single** connection object, so the split between the two
connections was invisible and the suite passed against the defect. The
implementation record in ADR-P030 has been corrected accordingly: those tests
proved the transitions and their guards, **not** native transaction atomicity.

### Resolution

One executor contract, threaded end to end and visible to the compiler:

- `SqlExecutor` — the minimal surface (`runAsync`, `getFirstAsync`,
  `getAllAsync`) both connections satisfy structurally.
- `inTransaction(fn)` passes the real `txn` to `fn`; `run` / `queryFirst` /
  `queryAll` take it as a trailing argument and fall back to the root
  connection only when none is supplied, so non-transactional callers are
  unchanged. `rootExecutor()` names the root connection where a caller
  legitimately runs outside a transaction.
- All **35** transaction callbacks, **13** nested helpers (queue enqueue,
  parked-operation lookup/removal, conflict settlement, and the feature-local
  `ensure*` / `findSlot` / `assertNameFree` helpers) and all **15**
  `applyServer*` repository functions now take and forward the executor.
- `EntityApplier.applyServerChange` takes a **single object with a required
  `tx`**. A positional signature could not enforce this — a legacy
  three-argument applier satisfies a four-parameter type and would silently
  drop the executor — so the shape change makes the compiler reject the old
  form outright.

**Guarding the blind spot.** `transaction-threading.spec.ts` scans the source:
every `inTransaction` callback must name `tx`, every SQL helper inside one must
pass it, none may call `getDatabase`/`rootExecutor`, and none may nest a
transaction. The scan matches the generic call form (`queryFirst<Row>(…)`)
because the first threading pass did not — which had left **54** reads still
executing on the root connection.

Regression coverage keeps the root and transaction connections as **distinct
objects** and asserts which one carried each statement:
`database/sql.spec.ts` (executor identity, helper routing, no re-acquisition,
Web's dormant-database rejection) and
`sync/conflict-settlement.integration.spec.ts` (T1, T1′ and T3 through the
**real** registered `body_weights` applier, the real queue and the real
conflict store against real SQLite; an injected failure after the entity write
rolls the write, the parked-operation removal and the conflict transition back
together; and a representative multi-step repository transaction commits or
rolls back as one).

**Scope:** no schema, migration, dependency, API, UI, copy or wire-contract
change, and medical stays dormant. **BUG-012 remained Open at the time of this
fix, with ADR-P030 C-5 through C-7 unimplemented** (C-5, C-6 and C-7 have all
since shipped, and BUG-012 is **Done** as of 2026-09-15).

## [BUG-014] A Parked Conflict Loses Pull Protection, So the Local Version Can Be Silently Overwritten

Status: **Done** (2026-09-07 — fixed in this change; see Resolution)
Priority: **P1**
Type: Bug
Owner: Unassigned
Created: 2026-09-07
Updated: 2026-09-07

### Description

Found by the **ADR-P030** re-audit of `origin/main`
`a53ed8acc7a3a426d2d279418e6553137cb6b12c`, and **split out of BUG-012 on
purpose**: BUG-012 is a missing affordance, this is a live data-integrity
defect. It must be fixable and shippable on its own, and fixing it must **not**
imply BUG-012 is complete.

`hasPendingOpFor` is the guard that stops a pull clobbering unshipped local
edits. It counts only `status IN ('PENDING','IN_FLIGHT','FAILED')`
(`sync-queue.ts:132-139`). A conflicted operation is parked as `'CONFLICT'`
(`sync-queue.ts:96`), so **the guard stops seeing it** and the row loses its
protection at exactly the moment a divergence exists.

The outcome is order-dependent, and both branches are wrong:

- **Push-then-pull.** The server row is ahead of the cursor. The guard returns
  false, `applier.applyServerChange(...)` runs (`sync-worker.ts:227`), and every
  `applyServer*` is an `INSERT OR REPLACE … sync_status='synced'`
  (e.g. `progress.repository.ts:198-220`). **The user's divergent local values
  are replaced and the row is marked synced, with no prompt.** The
  `sync_conflicts` row is never touched, so it stays `PENDING` and the dashboard
  keeps counting a conflict whose entity row has already been overwritten.
- **Pull-then-push.** The other device's change was skipped while our op was
  still `PENDING` (`sync-worker.ts:223-226`, `report.skippedPending`), but the
  cursor advances regardless (`:231-232`) and there is no rollback, so that
  server row is **never re-offered**. The divergence persists indefinitely and
  the flag never clears.

Neither is `.ai/08_UI_UX.md`'s Conflict contract — *"the system refuses to
silently overwrite"* — and neither matches **ADR-P012** §Sync and Conflict
Semantics ("never auto-overwritten") or **ADR-P016 D6**.

**P1** because the first branch is silent loss of user-entered health data, which
is Critical/High under `.ai/09_TESTING.md` §Bug Severity. It is invisible to the
user: no error, no prompt, and a conflict counter that still reads as unresolved.

### Evidence

- `mobile/src/shared/infrastructure/sync/sync-queue.ts:132-139` — the guard's
  status list, which omits `'CONFLICT'`
- `:96` — `markConflict` parks the op as `'CONFLICT'`
- `mobile/src/shared/infrastructure/sync/sync-worker.ts:142-166` — the push
  CONFLICT path that parks the op and records the conflict row
- `:223-232` — the pull guard, `applyServerChange`, and the unconditional cursor
  advance
- `mobile/src/features/progress/infrastructure/progress.repository.ts:198-220` —
  a representative `applyServer*`: `INSERT OR REPLACE … 'synced'`
- Every `'synced'` write in `mobile/src` is inside an `applyServer*` or the
  exercise seed; the push `APPLIED` branch (`sync-worker.ts:137-141`) does not
  touch the entity row — so the pull is the only writer that can clear the flag

### Expected Outcome

A conflicted row keeps its local values until the user makes an explicit choice.
No pull overwrites a row whose operation is parked in conflict.

### Acceptance Criteria

- [x] `hasPendingOpFor` counts `'CONFLICT'` alongside
      `'PENDING'`/`'IN_FLIGHT'`/`'FAILED'`, so a parked conflict shields its row.
- [x] **Regression, push-then-pull:** given a parked conflict for an entity and a
      newer server row for it in the next pull page, the local row's values and
      its `sync_status='conflict'` are **unchanged**, and the pull reports it as
      skipped rather than applied. The test must fail against the current
      predicate.
- [x] **Regression, no collateral change:** a row with **no** queued op is still
      applied normally by the same pull, proving the guard was narrowed to
      conflicts and did not become a blanket block.
- [x] **Regression, release:** once the conflict is resolved and the parked op is
      gone, the next pull applies the server row and the flag clears — the fix
      does not strand rows permanently.
- [x] Queue status vocabulary is unchanged; no new status, column or migration.
- [x] No change to the reporting surfaces, so BUG-011's report-only specs still
      pass and **BUG-012 remained open** at the time of this fix *(Done
      2026-09-15)*.

### Scope

**This bug is the guard predicate only.** It adds no screen, no copy, no
endpoint, no schema change and no resolution affordance. It is **ADR-P030 slice
C-0** and is the one slice in that sequence with no prerequisite — it is
independently valuable, because it stops the overwrite whether or not a
resolution UI is ever built.

**Authorization.** ADR-P030 was **Accepted 2026-09-07**, and **C-0 is separately
authorized** to be implemented. That authorization covers **this predicate and
its regressions only**; **C-1 … C-7 were unauthorized at the time**, so no scoping
migration, resolve endpoint, handler refactor, copy or UI may be started under
it.

**Reverting this fix restores a data-loss defect** and must not be done to
unblock other work.

### Resolution

Fixed on `codex/bug014-conflict-pull-guard`. One predicate changed:
`hasPendingOpFor` now counts `'CONFLICT'` alongside
`'PENDING'`/`'IN_FLIGHT'`/`'FAILED'` (`sync-queue.ts`), so a parked conflict once
again shields its entity row from the pull. Nothing else moved — no new status,
column, migration, endpoint, screen or copy, and the queue-status vocabulary is
unchanged.

- **Regression coverage is split deliberately.** `sync-queue.spec.ts` proves
  `'CONFLICT'` is in the **real SQL predicate**, asserted per status so an edit
  that drops one state fails by name; it also covers the released-entity and
  missing-count-row cases. `sync-worker.spec.ts` proves the **pull behaviour**:
  a `CONFLICT`-parked entity is skipped with its values untouched, an entity
  with no queued op is still applied in the same pull, and the row applies
  normally once the parked op is gone. The worker spec mocks the queue module,
  so neither suite alone would be sufficient.
- **Non-vacuous:** reverting the predicate fails **2** tests by name.
- **Second-order effect, recorded rather than hidden:** `markActionRequired`
  also parks ops as `'CONFLICT'` (catalog-revision rejections, BUG-007), so
  those entities gain pull protection too. That is consistent — a parked op is
  unshipped local work either way — and Food Log's remove-and-re-add remedy
  still clears them.
- **Scope held:** this closes BUG-014 only. **BUG-012 was still open**, and
  **ADR-P030 slices C-1 … C-7 were then unimplemented and unauthorized** — no
  scoping migration, resolve endpoint, handler refactor, copy or UI is included
  here. *(Since: C-1 … C-7 have all shipped and BUG-012 is **Done** as of
  2026-09-15.)*

**Validated:** 37 focused sync tests; full mobile suite **151 suites / 1389
tests** with coverage thresholds met; TypeScript, lint and formatting clean.

### Related Documents

- `.ai/12_DECISIONS.md` (**ADR-P030** §A-7 and §Decision 9 — the guarantee that
  depends on this fix; slice **C-0**; ADR-P012 §Sync and Conflict Semantics;
  ADR-P016 D6)
- `.ai/11_BACKLOG.md` (**BUG-012** — the missing resolution UI, blocked on this;
  BUG-007 — the catalog-park distinction that shares the `'CONFLICT'` queue
  status)
- `.ai/08_UI_UX.md` (§Canonical State Patterns — Conflict)
- `.ai/04_DATABASE.md` (§Conflict Resolution — never auto-overwritten)
- `.ai/09_TESTING.md` (§Bug Severity; §Regression Testing)

---

## [BUG-016] The Public-V1 Web Shell and Not-Found Surface Are English-Only

Status: **Done** (2026-09-16 — closed by **ADR-P032**, which records the
owner-approved Web boundary and the accepted static-prerender limitation; see
Resolution)
Priority: P2
Type: Bug
Owner: Unassigned
Created: 2026-09-15
Updated: 2026-09-16

### Description

The three shipped Web portals — `/forgot-password`, `/reset-password` and
`/verify-email` — resolve **every** string through the bilingual catalogues.
The HTML **shell** around them does not, and neither does the not-found screen
that an expired or mistyped portal link lands on.

Recorded by `.ai/21_BILINGUAL_SURFACE_AUDIT.md` as findings F-4 … F-7, proven
by exporting the static Web build (`npx expo export -p web`, 21 documents) and
reading the emitted markup.

### Problem

Four distinct defects, all on the surfaces a Spanish-speaking user reaches
**while already locked out of their account**:

1. **`<html lang="en">` on 21 of 21 documents.** Spanish content is served
   inside a document declared English, so screen readers select the wrong voice
   and pronunciation rules and browsers offer to translate Spanish "from
   English".
2. **`<title>` is empty on 21 of 21 documents.** `Stack.Screen options.title`
   is a native header title and never reaches the Web document title, so the
   browser tab, bookmark, history entry and screen-reader page announcement are
   all blank.
3. **The prerendered body is English only.** `forgot-password.html` ships
   `Reset your password` and `Send reset link` in its markup; a Spanish
   visitor reads English until hydration replaces it.
4. **The not-found screen is framework English.** No `app/+not-found.tsx`
   exists, so Expo Router's built-in `Unmatched` screen renders
   `Unmatched Route`, `Page could not be found.`, `Go back` and `Sitemap`
   — untranslated in both languages, and `Sitemap` is a development
   affordance.

### Expected Outcome

A Spanish visitor to any shipped Web surface gets a correctly tagged, correctly
titled document in Spanish, and an unmatched URL gets a product not-found screen
whose copy lives in the catalogues.

### Scope

Included:

- `app/+html.tsx` (or the equivalent) for `lang` and `title`
- `app/+not-found.tsx` with EN/ES copy
- A decision on how a **statically prerendered** document carries a per-visitor
  language: per-locale prerender, a client-side correction, or an accepted and
  documented first-paint flash

Excluded:

- Any change to the portal screens themselves — they are already fully localized
- Any Web feature scope; ADR-P018 / ADR-P019 stay in force

### Acceptance Criteria

- [x] Every exported document declares the language it actually renders —
      `lang="en"` is the prerender fallback and is corrected to the visitor’s
      language synchronously in `<head>`, before the body is parsed
- [x] Every exported document has a non-empty title — **20 of 21**; the
      criterion is met for every product document. `_sitemap.html` is the one
      exemption and is recorded below, not quietly dropped. The **exported**
      title is English by construction (see the prerender decision)
- [x] An unmatched route renders product copy from `en.ts` / `es.ts`
- [x] The prerender decision is recorded, not left implicit — **ADR-P032**
- [x] A regression guard asserts the shell invariants —
      `mobile/scripts/check-web-export.js` (`npm run verify:web-export`) over
      the artifact, plus four specs over the source

### Resolution (2026-09-16)

Closed by **ADR-P032**, which settles both halves: the product question (what
public-V1 Web *is*) and the mechanism question (what a single-language static
export *can* carry).

**The owner-approved boundary.** Public V1 Web is a responsive, polished
bilingual portal for account, password-recovery and email-verification flows
and for legal/public entry surfaces. Every database-backed fitness feature
keeps its honest ADR-P019 Web-unavailable treatment. Functional Web parity with
the mobile product is a **separate, later phase** — recorded as a direction
only, not designed, not scheduled, not release-blocking for mobile V1, and not
authorized to bypass a Web-specific architecture, security and data-sync
review. Tracked as **`FEATURE-014`**.

**What shipped.**

| Defect | Closed by |
|---|---|
| F-5 `lang="en"` on every document | `app/+html.tsx` keeps `lang="en"` as the deterministic prerender fallback and inlines one synchronous `<head>` script that corrects it before the body renders, from the ADR-P018 language preference and the browser language list and nothing else |
| F-6 empty `<title>` | a Web-only `DocumentHead` feeds `expo-router/head`; the product title `AppFitnessRD` by default, the portals’ own screen-title keys for the three portals, and an override for the not-found screen |
| F-4 framework-English not-found | `app/+not-found.tsx` with EN/ES catalogue copy, one action to `/`, and **no `/_sitemap` affordance** |
| F-7 English-only prerendered body | **accepted and recorded**, not claimed fixed — see below |

**Why F-7 is accepted rather than fixed.** `app.json` sets
`web.output: "static"`: every document is prerendered once, in Node, with no
visitor attached, so the build cannot know a visitor’s language. Closing it
needs per-locale prerendering plus Cloudflare routing, or a server render —
infrastructure decisions ADR-P032 considers and defers. A Spanish visitor
therefore reads English body copy for the first paint of a portal, and the
**document language is already correct while they do**, which is the half with
the accessibility consequence.

**Residual — `_sitemap.html` keeps an empty title.** Expo Router appends
`_sitemap` in `ExpoRoot` as a sibling of the app’s root slot, so it renders
outside `app/_layout.tsx` and the repository has no mount point in it. Its
`lang` and its pre-hydration script are correct, because the document shell
does reach it. Giving it a title would mean disabling `/_sitemap` or replacing
it with a repository-authored screen — routing decisions outside this bug. It
is the single named exemption in the export gate.

**Evidence.** A static export at `606c3e7` and one at this change were both
read. Before: 21 documents, `<html  lang="en">` and
`<title data-rh="true"></title>` on all 21, no `+not-found` product copy.
After: 21 documents, all 21 carrying the pre-hydration correction, 20 of 21
with a non-empty title, `+not-found.html` carrying the catalogue copy and no
`_sitemap` link. The three portal documents are **identical to the baseline**
apart from the added title text, the inline script and the bundle/CSS hashes,
so the ADR-P026 token-capture and hydration behaviour is provably untouched.

### Technical Notes

*(As recorded on 2026-09-15. All three statements were true then; the first two
are what the Resolution above changed.)*

`app.json` sets `web.output: "static"`. The repository authors no root HTML
component, so Expo Router's defaults produce both the fixed `lang` and the
empty `title`. The `Unmatched` screen lives in
`expo-router/build/views/Unmatched.js` and is not `__DEV__`-gated.

### Risks

- A per-locale prerender multiplies the exported document count and needs a
  routing/hosting decision on the owner-managed Cloudflare Workers
- Changing the root HTML component affects hydration; the portals already carry
  a deliberate three-state token-capture dance that must not regress

### Dependencies

- ADR-P026 (the portals exist because of it)
- ADR-P018 / ADR-P019 (the Web boundary these surfaces sit inside)

### Related Documents

- .ai/21_BILINGUAL_SURFACE_AUDIT.md
- docs/RELEASE_READINESS.md (§Web boundary)
- .ai/12_DECISIONS.md (**ADR-P032**, ADR-P018, ADR-P019, ADR-P026, ADR-P028)
- .ai/11_BACKLOG.md (`FEATURE-014` — the future Web-parity phase)

---

## [OBS-BSA-1] The Account-Deletion Confirmation Phrase Is Untranslated

Status: Open
Priority: P3
Type: Bug
Owner: Unassigned
Created: 2026-09-15
Updated: 2026-09-15

### Description

`app/delete-account.tsx:10` fixes `CONFIRM_PHRASE = 'DELETE'` and substitutes
it into `account.delete.confirmInstruction`. The Spanish instruction therefore
reads `Escribe DELETE para confirmar` — a Spanish sentence asking for an
English word. Recorded as finding F-9 of
`.ai/21_BILINGUAL_SURFACE_AUDIT.md`.

### Problem

Whether the phrase should be localized is a **product and safety** question, not
a translation one: a translated phrase changes what the guard actually guards,
and a user who cannot type the English word cannot delete their account. The
audit deliberately did not change it.

### Expected Outcome

An explicit, recorded decision — localize the phrase, or keep it fixed and say
why.

### Acceptance Criteria

- [ ] The decision is recorded
- [ ] If localized, both phrases are in the catalogues and the comparison is
      localized with them

### Related Documents

- .ai/21_BILINGUAL_SURFACE_AUDIT.md (F-9)
- .ai/12_DECISIONS.md (ADR-P011 — account deletion)

---

## [OBS-BSA-2] `/delete-account` Renders No Web-Unavailable State

Status: Open
Priority: P3
Type: Bug
Owner: Unassigned
Created: 2026-09-15
Updated: 2026-09-15

### Description

Fourteen surfaces render the canonical Web-unavailable state. `/delete-account`
does not, although it is reachable on Web from the dashboard and
`deleteAccount()` wipes the local database, which is dormant on Web under
ADR-P019. Recorded as finding F-13 of `.ai/21_BILINGUAL_SURFACE_AUDIT.md`.

### Problem

Nothing untranslated reaches the user — the failure is caught and surfaced as
the localized `account.delete.errorMessage` — but the route presents a generic
**failure** where every other database-backed surface presents a deliberate
**informational** state. It is a state-coverage gap, not a copy gap.
`docs/RELEASE_READINESS.md` §Web boundary lists neither behaviour for this
route.

### Expected Outcome

Either the route renders the canonical Web-unavailable state, or the Web
boundary records explicitly why this one route is different.

### Acceptance Criteria

- [ ] The behaviour is decided and implemented or recorded
- [ ] `docs/RELEASE_READINESS.md` §Web boundary names the route either way

### Related Documents

- .ai/21_BILINGUAL_SURFACE_AUDIT.md (F-13)
- .ai/18_SCREEN_STATE_MATRICES.md
- .ai/12_DECISIONS.md (ADR-P019)

---

## [OBS-BQR-1] Two Spanish Vocabularies For The Same Movement Domain

Status: Open
Priority: P3
Type: Bug
Owner: Unassigned
Created: 2026-09-16
Updated: 2026-09-16

### Description

`workout.movement.*` (rendered by `ExerciseExclusionNote`, reachable from
`RoutineBuilder`) and `wellness.safety.movement.*` (rendered by
`WellnessSafetyProfileForm`) name the same **18** shared movement tokens.
**Twelve** carry different Spanish, and **eight** of those twelve carry
identical English — so the divergence is Spanish-side only. Recorded as
`OBS-BQR-1` of `.ai/22_BILINGUAL_QUALITY_REVIEW.md`, which tabulates all eight.

### Problem

A user who declares a limitation on one surface and reads the consequence on the
other sees the same movement under two names: `carrera` / `Correr`, `fondos` /
`Fondos en paralelas`, `caminatas con carga` / `Transportes con carga`. Two
entries need naming separately:

- `workout.movement.goodMorning` is **`buenos días`**, indistinguishable from the
  greeting inside a comma-separated list of movements. The wellness catalogue
  calls the same movement `Flexión de tronco con barra`.
- `skullCrushers` differs only by `acostado` (workout) against `tumbado`
  (wellness); `tumbado` is peninsular.

The quality review did not choose a winner: this is a glossary decision over
safety-adjacent copy, and the two namespaces render on different surfaces with
deliberately different English granularity.

### Expected Outcome

One Spanish name per movement token, or a recorded reason why two are correct.

### Acceptance Criteria

- [ ] A single Spanish vocabulary is chosen for the 18 shared tokens, or the
      divergence is recorded as deliberate with its reason
- [ ] `goodMorning` no longer reads as the greeting on either surface
- [ ] A spec pins whichever outcome is chosen

### Related Documents

- .ai/22_BILINGUAL_QUALITY_REVIEW.md (OBS-BQR-1)
- .ai/19_COPY_DECKS.md
- .ai/12_DECISIONS.md (ADR-P031)

---

## [OBS-BQR-2] Spanish Register And English Apostrophes Are Mixed

Status: Open
Priority: P3
Type: Technical Debt
Owner: Unassigned
Created: 2026-09-16
Updated: 2026-09-16

### Description

Two shipped forms of the same term, in a product whose stated audience is
Latin-American:

| Term | Latin-American form | Peninsular form |
|---|---|---|
| *qualified professional* | `calificado` — `nutrition.plan.disclaimer` | `cualificado` — `wellness.safety.disclaimerBody`, `wellness.safety.recommendation.body` |
| *Enter …* | `Ingresa` — 2 keys | `Introduce` — 12 keys |

Separately, English contractions use a typographic `’` in 6 keys and a straight
`'` in 50. Recorded as `OBS-BQR-2` of `.ai/22_BILINGUAL_QUALITY_REVIEW.md`.

### Problem

Both forms of each pair are correct Spanish, so neither is a defect a reviewer
may settle alone — and the `cualificado` pair is **approved copy**: both rows
are `SHIPPED` in `.ai/19_COPY_DECKS.md` §Wellness safety and
`wellness-safety-copy.spec.ts:60` asserts the exact phrase. Serving the register
would move the `Introduce` majority toward `Ingresa`, which is 12 keys of churn
for a preference. Half a glossary is worse than either, so nothing moved.

### Expected Outcome

One recorded register decision applied across the whole catalogue in a single
pass, with the deck and the wellness copy spec updated together.

### Acceptance Criteria

- [ ] A register is chosen and recorded
- [ ] Every affected key follows it, including the two approved deck rows
- [ ] English apostrophe style is consistent

### Related Documents

- .ai/22_BILINGUAL_QUALITY_REVIEW.md (OBS-BQR-2)
- .ai/19_COPY_DECKS.md
- .ai/00_PROJECT.md

---

## [OBS-BQR-3] The Conflict Card Names A Field Differently From Its Own Form

Status: Open
Priority: P3
Type: Bug
Owner: Unassigned
Created: 2026-09-16
Updated: 2026-09-16

### Description

`profile.fitnessLevel` — the label on the form the user edits — is
`Nivel de condición física`. `sync.conflicts.field.fitness_level` — the same
field, in the conflict card — is `Nivel de acondicionamiento`. The English is
`Fitness level` on both. Recorded as `OBS-BQR-3` of
`.ai/22_BILINGUAL_QUALITY_REVIEW.md`.

### Problem

A conflict card exists to name the field the user changed, so naming it
differently from the field itself works against the surface's purpose. It was
not corrected because `.ai/19_COPY_DECKS.md` is, in its own words, "the
authority on this wording" for the ADR-P030 C-5 family, and
`conflict-catalogue.spec.ts` asserts that the catalogue matches the deck
**exactly** — so the fix is an amendment to an approved deck row, which is the
deck owner's call. The same family renders `Meta de calorías` against
`Peso objetivo` for two targets on one card.

### Expected Outcome

The deck row is amended to the label the editing form already uses, or the
difference is recorded as deliberate.

### Acceptance Criteria

- [ ] The deck row and the catalogue move together, or the difference is
      recorded with its reason
- [ ] `conflict-catalogue.spec.ts` still passes without being weakened

### Related Documents

- .ai/22_BILINGUAL_QUALITY_REVIEW.md (OBS-BQR-3)
- .ai/19_COPY_DECKS.md (§Conflict resolution — ADR-P030 slice C-5)
- .ai/12_DECISIONS.md (ADR-P030)

---

## [OBS-BQR-4] The `+N` Progression Instruction Reads As An Appended Token

Status: Open
Priority: P4
Type: Bug
Owner: Unassigned
Created: 2026-09-16
Updated: 2026-09-16

### Description

`GeneratedWorkoutPlan` renders `add repetitions +2` /
`agrega repeticiones +2`, and the same shape for seconds. Recorded as
`OBS-BQR-4` of `.ai/22_BILINGUAL_QUALITY_REVIEW.md`.

### Problem

The number sits outside the phrase, exactly as `workout.plan.afterSessions` did
before the quality review repaired it. That key could be repaired because moving
its count inside the sentence used only words the catalogue already shipped.
This one cannot: `add 2 repetitions` is a different sentence, and no approved
wording for it exists. The value itself is localized — only the shape is wrong.

### Expected Outcome

Approved wording that places the count inside the instruction in both languages,
or a recorded decision that the `+N` shape is intended.

### Acceptance Criteria

- [ ] Wording is approved and the keys carry a `{count}` token, or the shape is
      recorded as deliberate
- [ ] `GeneratedWorkoutPlan.spec.tsx` asserts the outcome in both languages

### Related Documents

- .ai/22_BILINGUAL_QUALITY_REVIEW.md (OBS-BQR-4)
- .ai/19_COPY_DECKS.md

---

## [OBS-BQR-5] Spanish Is A Generic Locale, Not A Regional One

Status: Open
Priority: P3
Type: Research
Owner: Unassigned
Created: 2026-09-16
Updated: 2026-09-16

### Description

`mobile/src/shared/localization/format.ts` maps `en` → `en-US` and `es` → `es`,
so every Spanish number and date follows generic Spanish CLDR data rather than
any target market's. Recorded as `OBS-BQR-5` of
`.ai/22_BILINGUAL_QUALITY_REVIEW.md` and first noted by
`.ai/21_BILINGUAL_SURFACE_AUDIT.md` §Other items.

### Problem

It is the reason a four-digit calorie target renders `2,500` in English and
`2500` in Spanish — correct for both locales, and a visible difference between
the two versions of one screen. Choosing `es-DO`, `es-419` or `es-MX` changes
grouping and separators for **every** shipped Spanish number, so it is an owner
decision with an ADR, not a review finding. The quality review preserved the
mapping deliberately.

### Expected Outcome

An ADR that either pins the generic `es` mapping with its reason, or moves to a
regional locale and rebaselines the specs that assert Spanish output.

### Acceptance Criteria

- [ ] The decision is recorded in `.ai/12_DECISIONS.md`
- [ ] `format.spec.ts` asserts whichever mapping is chosen
- [ ] Every spec asserting Spanish numeric output is rebaselined if it changes

### Related Documents

- .ai/22_BILINGUAL_QUALITY_REVIEW.md (OBS-BQR-5)
- .ai/21_BILINGUAL_SURFACE_AUDIT.md (§Other items)
- .ai/12_DECISIONS.md

---

## [OBS-BQR-6] Numeric Input Accepts Only The English Decimal Separator

Status: Open
Priority: P2
Type: Bug
Owner: Unassigned
Created: 2026-09-16
Updated: 2026-09-16

### Description

The app **renders** Spanish decimals with a comma — `82,5 kg`, `0,25×`, `1,5` —
and **accepts** only a dot. Every numeric form field is parsed by
`z.coerce.number()` (`progress-forms.schema.ts:66` and the `optionalNumber`
helper beside it), which is `Number('80,5')` → `NaN`, so a Spanish user who
types their weight the way the app just showed it back is told the value must be
greater than 0. Recorded as `OBS-BQR-6` of
`.ai/22_BILINGUAL_QUALITY_REVIEW.md`.

### Problem

The Spanish placeholder `progress.weight.weightPlaceholder` (`p. ej., 80.5`)
looks like a localization defect and is not: it describes the **input** contract
correctly. The quality review drafted the "obvious" correction to `p. ej., 80,5`
and reverted it, because it would have asked Spanish users for input the form
refuses — a worse defect than the one it appeared to fix.

The asymmetry itself is the defect, and closing it means a locale-aware parse at
the form boundary: new input behaviour, not a copy change. A Spanish user on a
decimal keypad is the likely reporter, which is why this sits above the other
`OBS-BQR-*` items in priority.

### Expected Outcome

Numeric fields accept the decimal separator the same locale renders, or the
asymmetry is recorded as deliberate with its reason.

### Acceptance Criteria

- [ ] A Spanish user can enter `80,5` in every numeric field, or the refusal is
      recorded as deliberate
- [ ] Storage and domain values stay dot-decimal `number`s regardless
- [ ] Whichever outcome is chosen is asserted in the form specs, in both
      languages
- [ ] `progress.weight.weightPlaceholder` matches whatever the field accepts

### Related Documents

- .ai/22_BILINGUAL_QUALITY_REVIEW.md (OBS-BQR-6)
- .ai/03_CODING_STANDARDS.md
- .ai/08_UI_UX.md

---

# Security Backlog

## [SECURITY-001] Local Sensitive Data Protection

Status: Proposed
Priority: P1
Type: Security
Owner: Unassigned
Created: 2026-07-03
Updated: 2026-07-03

### Description

Define and implement secure storage rules for sensitive local data.

### Acceptance Criteria

* [ ] Tokens stored only in SecureStore
* [ ] Medical notes are not stored in plaintext without an approved strategy
* [ ] SQLite encryption strategy documented
* [ ] No sensitive data appears in logs
* [ ] Offline security behavior validated

### Related Documents

* .ai/05_SECURITY.md
* .ai/04_DATABASE.md

---

## [SECURITY-003] Security Audit 2026-11-16 (ASVS L2 / MASVS / API Top 10): Medium Findings

Status: S1 (API) merged (#258, f568db4); S2 (mobile) in its PR, pending owner review; S3 (dependencies) next
Priority: P1
Type: Security
Owner: Engineering
Created: 2026-11-16
Updated: 2026-11-16

### Description

The owner's audit of main `7eaf97c` found no Critical or High issue. The Medium findings are fixed in three PRs against main, each with tests and stopping before merge.

### S1 — API (ADR-P046)

- [x] Payments: sandbox entitlements inactive in production (tester allow-list); newest-wins provider writes; reconcile 5/min per account plus a 30 s skip; production boot needs an explicit `REVENUECAT_PROVIDER`, and the mode is logged; webhook skips the IP throttle.
- [x] Account deletion: the current password is required, with a strict throttle; the account's own foods and exercises are removed.
- [x] Sessions: atomic refresh rotation; the JWT guard checks status, deletion and token version; `POST /auth/logout-all`; 30-day absolute lifetime; `no-store` on `/auth`.
- [x] Brute force: per-account backoff on the normalized email; dummy Argon2 for unknown emails; generic 409 on register.
- [x] Sync: allowlisted conflict payloads; conflict caps; retention purge; op ids scoped by account; device ids validated; text max lengths.
- [x] Sentry: exception values and messages scrubbed (Prisma → class name); audit logs no raw Prisma error.
- [x] JWT: secret of at least 32 bytes; issuer, audience and HS256 pinned.

**Before S1 deploys:** set `REVENUECAT_PROVIDER` on AppFitness Production (5cfa), which deploys from `main`, and confirm both Railway services have a `JWT_ACCESS_SECRET` of at least 32 bytes. App versions before S2 send no password, so account deletion fails for them until S2 ships.

### S2 — mobile (ADR-P047)

- [x] Backup: `allowBackup=false` plus data-extraction rules excluding every domain from cloud backup and device transfer.
- [x] Permissions: `SYSTEM_ALERT_WINDOW`, `READ/WRITE_EXTERNAL_STORAGE` and `DUMP` blocked; INTERNET, biometric and BILLING kept.
- [x] Notes columns sealed with the field cipher (`enc:v1:`), with a backfill at database open. SQLCipher is a design note only (ADR-P047 D3b), not low risk with the expo-sqlite 57.0.4 AAR pin.
- [x] "Cerrar sesión y borrar datos de este teléfono": database file and field key erased, with an unsynced-changes warning.
- [x] One API config module: a release build throws without an https URL; e2e loopback http only.
- [x] `appfitness://reset-password?token=` (and `?token=` on Web) no longer accepted.
- [x] Mobile Sentry scrub at parity with ADR-P046 D7.
- [x] Account deletion sends the current password; sign-in and deletion show a message for 429.
- [x] e2e APKs built locally only (cloud e2e build refused; `mobile-e2e.yml` builds on the runner); `10_DEPLOYMENT.md` says testers install only from Play.

**Owner decisions (2026-11-16), done in the follow-up PR:**
- `preview`, `internal-apk` and `production-validation` are removed.
- `development` is kept as a local-only variant, refused on EAS cloud, with http to loopback only.
- No profile uses internal distribution.

**Verify-email:** it now reads the fragment only, like reset-password (follow-up PR).

**`mobile-e2e.yml`:** dispatched on main `5dad147` with the runner-built APK. The build passed; both attempts failed on the emulator (TEST-007, follow-up, not blocking).

### S3 — dependencies (after S2)

Merged as PR #265 (e51e62a, 2026-11-18). Reports before and after are in `dist/security/S3/` (local).

- [x] **api, runtime advisories 11 → 0.** NestJS 11.2.10 (`platform-express` takes multer 2.5.0 and body-parser 2.4.0), `@nestjs/swagger` 11.4.8 (js-yaml), Prisma 7.10.1 (deepmerge-ts, mysql2), plus qs and fast-uri through `npm audit fix`. `typescript-eslint` 8.73.0 (dev), and one spec typed `this: void` for its new `unbound-method` check.
- [x] **mobile, runtime advisories 74 → 65.** zod 4.6.7, node-forge, compression, `@xmldom/xmldom`, js-yaml, source-map-js, brace-expansion and glob fixed. The SDK 57 set is aligned: expo 57.0.33, expo-router 57.0.31, reanimated 4.5.1, worklets 0.10.1, `@expo/ui`, `expo-constants`, `expo-image`, `expo-linking`, `expo-system-ui`, `eslint-config-expo`. `expo.install.exclude` is down to `expo-sqlite`, which stays exactly 57.0.4. `react-native-health-connect` stays 4.1.3.
- [x] GitHub Actions are pinned to commit SHAs, with the release in a comment.
- [ ] Remaining, no safe fix within the current majors (each finding and its reason are in `dist/security/S3/REPORT.md`):
  - `picomatch` (no patched release at all);
  - `decode-uri-component` through expo-router 57's `query-string` 7: reachable through deep links, denial of service only. The ESM-only fix cannot be overridden, and the real fix is SDK 58;
  - `image-size` through Metro, build time only;
  - `minimatch` and `glob` in build tooling.
- Owner decisions on the proposals (2026-11-18):
  - [x] `jest` and `jest-expo` moved to devDependencies in mobile (no version change). Follow-up PR (codex/s3-followups). The production audit only drops 65 → 62: `expo-router` (optional peer `@testing-library/react-native`, which needs `jest`) and `react-native` (optional peer `@react-native/jest-preset`) keep the jest chain in npm's `--omit=dev` view. None of it is in the app bundle.
  - [x] Maestro pinned in `mobile-e2e.yml`: release 2.12.1 downloaded directly and checked against its published SHA-256, replacing `curl | bash`. Same PR.
  - [x] Legacy `client/` and `server/` removed (ADR-0013 amendment); history stays in git, last present at e51e62a. This also removes their advisories, including the critical `proxy-addr` in `server/`. Same PR.
  - [ ] Deferred: `@nestjs/cli` 12 and `argon2` 0.45.
  - [ ] Expo SDK 58 waits until Play approves the Health Connect declaration (Block D).

---

## [SECURITY-002] ADR-P038 / ADR-P017 D9 Gate — Medical Evaluation Reactivation

Status: In Progress (gate opened 2026-10-22 on owner instruction)
Priority: P1
Type: Security / Legal / Compliance
Owner: Project owner (decisions) · Engineering (evidence)
Created: 2026-10-22
Updated: 2026-10-22

### Description

The redesign's physical evaluation (`docs/design/README.md` step 2) records what the user's doctor reported:

- conditions (Hipertensión, Diabetes, Asma, Condición cardíaca, Otros + free text);
- systolic/diastolic blood pressure and resting pulse;
- medications;
- free-text injuries;
- food restrictions framed as "lo que indicó tu médico".

ADR-P017 D3 excludes all of these from public v1. ADR-P038 (Proposed) re-enables them **only** when every ADR-P017 D9 item below is evidenced.

**Until this item is Done:**
- the medical fields stay **out of the build** (`MedicalModule` stays un-imported, the mobile `features/medical` code stays unregistered, and the dormancy specs stay green);
- their design is kept unchanged in `docs/design/`;
- Phase 3 ships only measurements, injuries as fixed choices (closed wellness tokens), food exclusions, lifestyle and goal.

### Acceptance Criteria

* [ ] Owner authorization and written product justification recorded in ADR-P038
* [ ] Qualified legal review: health-data classification and jurisdiction (`docs/legal/LEGAL_APPROVAL_HANDOFF.md` L-04, L-11), non-medical-device position, retention
* [ ] Consent model and consent screen (ES/EN): explicit opt-in before any medical field, withdrawable, recorded without values in the audit log
* [ ] `docs/legal/PRIVACY_POLICY.md`, `HEALTH_DISCLAIMER.md`, `DATA_INVENTORY.md`, `PLAY_DATA_SAFETY.md` and `STORE_PRIVACY_SUBMISSION_MATRIX.md` rewritten for the new data, with counsel sign-off
* [ ] Google Play health-apps declaration and Data Safety answers updated (and App Store equivalents when iOS resumes)
* [ ] Security review covering:
  * encryption at rest of blood pressure and resting pulse (today plaintext ints);
  * encrypted free text (ADR-P001/P006);
  * key provisioning (`MEDICAL_ENC_KEY`);
  * append-only evaluations;
  * no conflict resolution for medical rows (ADR-P030 D12);
  * native-only storage (ADR-P018 D4)
* [ ] Migration and data plan: new migrations only; reactivation specs replace the dormancy specs
* [ ] Dedicated validation and release gate: unit, e2e and accessibility checks, manual device pass, release checklist
* [ ] ADR-P038 moved to Accepted, and ADR-P017 D3, ADR-P031 D1/D5/D13 marked superseded where applicable

### Related Documents

* .ai/12_DECISIONS.md (ADR-P017, ADR-P038, ADR-P040, ADR-P006, ADR-P030)
* .ai/05_SECURITY.md
* docs/legal/
* docs/design/GAP_ANALYSIS.md

---

# Technical Debt Backlog

## [TECHDEBT-001] MVP Email Domain Validation Is Resolution-Only, Not Deliverability-Aware

> **Strategy decided 2026-08-27 by ADR-P026.** The email-verification strategy is
> now an explicit decision rather than inherited MVP behaviour: a
> **confirmation-email flow** (single-use, hash-only, 24-hour token) replaces
> reliance on domain resolution as a proxy for deliverability. Delivery is tracked
> under **FEATURE-011**; this item closes when Vertical 2 ships and the fail-open
> DNS behaviour is deliberately re-decided or removed.

Status: Proposed
Priority: P3
Type: Refactor
Owner: Unassigned
Created: 2026-07-03
Updated: 2026-07-03

### Description

During Phase 0 MVP baseline documentation (`.ai/14_CURRENT_MVP_BASELINE.md`),
inspection of `server/src/services/auth.service.ts` found that
registration's email-domain check (`domainAcceptsEmail`) only confirms
the domain resolves via `dns.lookup` (OS resolver). It does not perform
an MX-specific check, and treats any resolver/network error as "valid"
(fails open).

### Problem

A domain that resolves (e.g. has only an A record, no mail server) is
currently accepted as a valid registration email, and transient
DNS/network failures silently pass validation rather than being retried
or rejected. This does not verify the address can actually receive mail.

### Expected Outcome

When authentication is rebuilt in Migration Phase 6
(`.ai/13_MIGRATION_ROADMAP.md`), the new implementation should use a more
deliberate email verification strategy (e.g. MX-record lookup and/or a
confirmation-email flow) instead of carrying this validation logic
forward as-is.

### Acceptance Criteria

- [ ] Email verification strategy for the new auth module is explicitly
      decided (not inherited by default) during Phase 6
- [ ] Behavior for DNS/network failures during validation is a
      deliberate choice, not an implicit fail-open

### Related Documents

- .ai/14_CURRENT_MVP_BASELINE.md
- .ai/13_MIGRATION_ROADMAP.md (Phase 6)
- .ai/05_SECURITY.md

---

## [TECHDEBT-002] audit_logs Immutability Trigger Blocks GDPR User Hard-Deletion

Status: **Done** (2026-07-08, Phase 12 Step 6 — resolved per ADR-P011
revised/CASCADE approach; see resolution note below)
Priority: P1 (raised from P2 on 2026-07-07: Phase 12 store release
work makes this release-impacting — a Google Play data-safety form
cannot truthfully claim account/data deletion while hard-deletion is
blocked at the database level; resolve before any tester-facing
release that advertises deletion)
Type: Refactor

### Resolution (2026-07-08)

Fixed via ADR-P011 (Accepted, CASCADE revision): migration
`account_deletion_cascade` flips 24 user-owned FKs to `ON DELETE
CASCADE` (catalog FKs stay RESTRICT) and relaxes the audit immutability
trigger to permit ONLY the `user_id -> NULL` anonymizing update. The
authenticated `DELETE /auth/account` endpoint (`AuthService.deleteAccount`)
cascades user-owned data, records an `ACCOUNT_DELETE` event, and
anonymizes the user's audit rows. Mobile `deleteAccount()` wipes the
local session + database after server success. Proven by
`test/account-deletion.e2e-spec.ts` against real Postgres (cascade +
audit anonymization + retained deletion event + preserved immutability).
Remaining: surface a confirmation UI and finalize the retention window
(RELEASE-001 / legal review).
Owner: Unassigned
Created: 2026-07-06
Updated: 2026-07-07

### Description

Discovered during Phase 6 validation: `audit_logs.user_id` has
`ON DELETE SET NULL`, but the `trg_audit_logs_immutable` trigger rejects
ALL updates — including the FK-driven SET NULL. A hard `DELETE FROM
users` for a user who has audit rows will therefore fail at the database
level.

### Problem

The GDPR retention-cleanup flow (physical deletion of
`PENDING_DELETION` accounts after retention expiry) cannot hard-delete
users once they have audit entries — which every user will have from
registration onward.

### Expected Outcome

Before implementing the account-deletion flow, choose and implement one:
(a) trigger allows updates that only null `user_id` (FK cascade shape),
(b) deletion procedure anonymizes audit rows in a controlled,
security-reviewed migration/procedure, or (c) audit rows keep the user
UUID with no FK (UUID of a deleted user is not by itself PII —
requires privacy review).

**Update 2026-07-08 (Phase 12 Step 5):** resolution strategy designed in
**ADR-P011 (Proposed)** — recommends option (a) (null-only audit-trigger
exception) plus a transactional deletion service for the RESTRICT
children and crypto-erasure of encrypted medical fields. Also note the
blocker is broader than audit_logs alone: `user_profiles`, `goals`,
`medical_*`, `health_logs`, and workout tables use `ON DELETE RESTRICT`.
Awaiting ADR-P011 acceptance before implementation. This blocks truthful
Play Data Safety deletion answers (see docs/legal/PLAY_DATA_SAFETY.md).

### Related Documents

- .ai/12_DECISIONS.md (ADR-P011)

- .ai/05_SECURITY.md (Data Retention, Audit Trail)
- .ai/15_DATABASE_SCHEMA_DESIGN.md
- api/prisma/migrations/20260703181824_init/migration.sql

---

## [TECHDEBT-003] Dashboard Store Swallows Underlying Errors Silently

Status: Done
Priority: P2
Type: Refactor
Owner: Unassigned
Created: 2026-07-06
Updated: 2026-07-06 (resolved in Phase 11 Step 1)

### Description

Found during Phase 10 validation: the `catch` blocks in
`mobile/src/features/dashboard/application/dashboard.store.ts`
(`refresh`, `syncNow`, `loadSampleData`) map every failure to a generic
user-facing message and discard the underlying error. Diagnosing BUG-002
required log archaeology because the FK violation was never surfaced.
This conflicts with the "no silent error swallowing" standard.

### Expected Outcome

Failures still show safe, generic UI messages, but the underlying error
is reported through a deliberate channel (dev logging now; the error
reporting strategy from `10_DEPLOYMENT.md` later). No medical data or
tokens may appear in logs (`05_SECURITY.md`).

### Acceptance Criteria

- [x] Store catches route the caught error to a sanctioned logger in dev —
      `mobile/src/shared/infrastructure/logging/logger.ts` (`__DEV__`-gated),
      wired into dashboard store (refresh/syncNow/loadSampleData),
      session-storage corrupted-session path, session-manager best-effort
      logout, and the sync worker's rejected-op warning
- [x] No sensitive data in the logged output — context keys matching
      token/password/secret/key/notes/conditions/medications/payload are
      redacted; covered by `logger.spec.ts`
- [x] User-facing messages unchanged — asserted by existing store specs

### Related Documents

- .ai/03_CODING_STANDARDS.md (no silent error swallowing)
- .ai/05_SECURITY.md

---

## [TECHDEBT-004] Dormant Nutrition Schema Has Three Latent Integrity Risks (blocks Slice 4)

Status: Open (approved for resolution in Slice 4A — ADR-P012 Accepted 2026-07-10)
Priority: P1 (must resolve before food-logging implementation)
Type: Data Integrity / Schema
Created: 2026-07-10

### Description

Discovered during the Phase 15 Slice 4 ADR gate (ADR-P012). The dormant
nutrition tables carry three concrete structural risks that must be resolved
before any food-logging write path is built:

1. **Catalog identity mismatch + missing catalog schema.** `Food.id` /
   `MealItem.foodId` are `@db.Uuid`, but the Slice-2 bundled catalog keys foods
   by slug (`food.chicken_breast`) and **no mapping exists**. The live `Food`
   table also has **no `catalog_key`, no catalog/revision version, and no serving
   metadata**, and documents its macros **"per 100 g"** — so it **cannot receive
   the normalized per-serving catalog seed without a forward schema correction**
   (not purely additive). ADR-P012 proposes that correction plus **revision-
   scoped** deterministic UUIDs (`uuidv5(catalog_key + food_revision)`) with
   **immutable, retained** revisions so older clients stay FK-valid.
2. **No historical macro snapshot.** `MealItem` stores only `food_id` +
   `quantity_grams`. Catalog macros are Atwater estimates and may be corrected;
   without a snapshot, historical daily totals would change retroactively —
   contradicting ADR-0011 (health-data integrity). ADR-P012 proposes new
   per-serving snapshot columns, **derived server-side from the matching
   immutable food revision** (client names/macros untrusted), with totals derived
   from the immutable snapshot.
3. **Serving-unit conflation.** The bundled catalog defines macros **per
   canonical serving**, yet the dormant schema stores `meal_items.quantity_grams`,
   and the catalog itself encodes servings inconsistently — e.g. one 182 g apple
   is authored as `piece(182)` (`{amount: 182, unit: 'piece'}`), mixing a gram
   weight into a "piece" unit. Activating logging against this would produce
   nonsensical quantities. ADR-P012 proposes normalizing each serving to an
   amount + unit with an optional `grams_per_serving`, replacing `quantity_grams`
   with a positive `serving_count`, and permitting gram entry only where a valid
   gram conversion exists (else fractional servings).

All three are captured as decisions in **ADR-P012 (Accepted 2026-07-10)** and are
**approved for resolution in Slice 4A/4B**. As of 2026-07-14, risks 1 (catalog
identity/schema/seed), 2 (server-derived macro snapshot), and risk 3 **part 1**
(29 count-unit `piece` foods normalized) are **resolved**; the item stays
**Open** only for risk 3 **part 2** (data-source gate ADR-P013, Accepted
2026-07-14; **Batch 1 implemented 2026-07-14** - 4 slice foods FDC-sourced;
**Batch 2 implemented 2026-07-14** - 13 tablespoon foods FDC-sourced;
**tsp semantics mini-slice implemented 2026-07-14** - 6 ambiguous `tsp(N)`
foods corrected; **Batch 3A implemented 2026-07-14** - 26 cup-served
grains/legumes/staples FDC-sourced; **Batch 3B implemented 2026-07-14** — 42
cup-served vegetables FDC-sourced (onion/snow_peas/leeks/mixed_greens/broccolini
unmatched); **Batch 3C implemented 2026-07-14** — 14 cup-served fruits
FDC-sourced (pomegranate/dragon_fruit unmatched); **Batch 4 implemented
2026-07-14** — 8 remaining tbsp foods FDC-sourced after re-verification
disproved Batch 2's unmatched verdicts for them (erratum in ADR-P013 Batch 4
note); **Batch 5 implemented 2026-07-14** — 11 ml foods density-derived from
volume-paired portions; **Batch 6 implemented 2026-07-14** — the owner
resolved the zero-macro policy and the 5 policy-class foods (4 beverages +
apple_cider_vinegar) were sourced from their pre-recorded SR candidates;
**Batch 7 implemented 2026-07-14** — the owner-authorized lemon_juice density
mini-batch; **poppy-seeds serving-semantics correction slice implemented
2026-07-14** — the owner-authorized correction of poppy_seeds' teaspoon-scale
authored serving (tbsp(1) → tsp(1) + SR tsp gram weight); **Amendment A1
Batch F1 implemented 2026-07-15** — cup foods matched against the pinned
FNDDS archive, one match (polenta); **Amendment A1 Batch F2 implemented
2026-07-15** — tbsp foods matched, two matches (pesto, tzatziki); **Amendment
A1 Batch F3 implemented 2026-07-15** — ml foods matched, ZERO matches (all 8
need product/composite/third-source decisions; docs/manifest-only slice);
**Amendment A1 Batch F4 implemented 2026-07-15** — sourdough_bread sourced
from FNDDS "Bread, sour dough" (31 g/slice), completing the F1–F4 matching
track; **gate-(a) slices 1–5 implemented 2026-07-15** — onion, snow_peas,
and leeks renamed raw with SR cup weights (160 g / 98 g / 89 g), pomegranate
corrected under owner-approved Option A (net → total carbs, SR 174 g arils
cup), and dragon_fruit corrected under owner-approved Option A (one-fruit
macros → FNDDS 180 g cup scale); **gate-(c) slice implemented 2026-07-16** —
mixed_greens sourced directly from the exact-name FNDDS "Mixed salad greens,
raw" record (2 cup = 70 g), closing gate (c); 22 foods still gated: 9 `cup` +
5 `tbsp` + 8 `ml`). See the status sections below.

### Slice 4A implementation status (2026-07-13) — item still OPEN

Slice 4A landed the **foundation** (schema/identity/seed artifacts + tests); it
deliberately does NOT add the logging write path, sync handlers/appliers, API
routes, or UI. Delivered and code-validated:

- Forward-only Postgres migrations (`20260710120000_add_nutrition_change_audit_action`,
  `20260710120100_nutrition_catalog_serving_model_4a`) and SQLite migration
  `002-nutrition-catalog-4a.ts`, each with an explicit **no-production-data
  preflight guard**; historical migrations untouched.
- `Food` corrected (catalog_key, food_revision, catalog_version, serving
  metadata, per-serving macro rebase) + **partial** unique
  `(catalog_key, food_revision) WHERE catalog_key IS NOT NULL` via reviewed raw
  SQL; `meal_items.quantity_grams` → `serving_count` + immutable per-serving
  snapshot columns.
- Deterministic revision-scoped catalog identity (`uuidv5(catalog_key:food_revision)`,
  fixed namespace), normalized serving helper, server-derived snapshot helper,
  and the canonical seed artifact (mobile `.ts` + api `.json`, byte-identical),
  with mobile/server parity + golden + uniqueness + normalization tests green.

**DB behavioral validation (2026-07-13) — DONE.** Validated against fresh
disposable databases (a throwaway Postgres 16 container on an isolated port and
ephemeral `node:sqlite`; the shared dev DB on 5433 and unrelated containers were
never touched):

- Postgres: `prisma migrate deploy` applied all six migrations; `NUTRITION_CHANGE`
  enum, `foods` serving/catalog columns, `meal_items` `serving_count` + snapshot
  columns present, `quantity_grams` gone, partial unique index exactly
  `(catalog_key, food_revision) WHERE catalog_key IS NOT NULL`. `db:seed` seeded
  **exactly 300 rows**, was **idempotent** on a second run (0 new), a **tampered
  existing revision was not overwritten** (immutability), a duplicate
  `(catalog_key, food_revision)` was **rejected**, and two null-`catalog_key`
  custom foods with the same revision **both inserted** (unconstrained).
- Postgres preflight guard: on a fresh DB seeded to the pre-4A schema with one
  guarded-table row, the 4A migration **aborted with `SLICE_4A_PREFLIGHT_ABORT`
  and rolled back atomically** (foods kept its pre-4A columns).
- SQLite: migrations 001→002 applied via the real migration modules; schema
  shape, all four indexes, the partial-unique predicate + behaviour (duplicate
  rejected, null `catalog_key` free), and `user_version = 2` verified; the 002
  `preflight` hook **threw `SLICE_4A_PREFLIGHT_ABORT`** with data present.

**Status of the three risks:**

1. **Catalog identity — RESOLVED.** Schema correction, revision-scoped UUID
   identity, partial-unique revision constraint, and the seed are now behaviorally
   validated on fresh Postgres and SQLite (above). The identity mismatch and
   missing catalog schema are fixed and proven.
2. **Macro snapshot — RESOLVED (Slice 4B, 2026-07-13).** The `meal_items` sync
   handler now derives the immutable per-serving snapshot **server-side** from
   the matching immutable Food revision at CREATE time; client-supplied
   names/macros/snapshot values are never trusted, only `serving_count` is
   mutable, and an unknown/unsupported revision is rejected with
   `CATALOG_REVISION_UNSUPPORTED`. Covered by unit + pipeline tests (server
   derivation, client-value rejection, immutability on UPDATE). This closes the
   retroactive-macro-change risk. (No logging UI yet — that is a later slice.)
3. **Serving-unit conflation — PARTIALLY RESOLVED (split-risk; 2026-07-14).**
   The normalized structure + `serving_count` replacement were validated in 4A;
   gram sourcing is now split into two parts (see ADR-P012 "Risk-3 Normalization
   Note" and the Slice 4E status section below):
   - **Part 1 — 29 count-unit `piece` foods: RESOLVED.** These were authored
     with the one-piece gram weight in `servingAmount` under a `piece` label (the
     `piece(182)` conflation). Corrected at source to `{amount: 1, unit: 'piece',
     grams: <authored weight>}`, shipped as new immutable revisions (2), with
     `CATALOG_VERSION` bumped to 1.1.0. No weight fabricated — the value was the
     one the catalog already carried.
   - **Part 2 — volumetric + `slice` foods: OPEN, in progress under ADR-P013
     (Accepted 2026-07-14).** **Batch 1 (2026-07-14)** sourced full-serving
     gram weights for 4 of the 5 `slice` foods; **Batch 2 (2026-07-14)** sourced
     13 `tbsp` foods from the same pinned USDA-FDC SR Legacy archive (see
     ADR-P013 Batch 1/2/3A Implementation Notes + the checked-in
     `fdc-portion-manifest.json`); `sourdough_bread` and non-reconciling or
     ambiguous volumetric foods stay null/gated. The tsp semantics mini-slice
     corrected 6 `tsp(N grams)` foods. **Batch 3A (2026-07-14)** sourced 26
     cup-served grains/legumes/staples; **Batch 3B (2026-07-14)** sourced 42
     cup-served vegetables (onion, snow_peas, leeks, mixed_greens, broccolini
     unmatched); **Batch 3C (2026-07-14)** sourced 14 cup-served fruits
     (pomegranate, dragon_fruit unmatched); **Batch 4 (2026-07-14)** sourced 8
     remaining tbsp foods (6 oils, light cream cheese, tomato paste) after
     disproving Batch 2's unmatched verdicts for them — see the ADR-P013
     Batch 4 erratum; **Batch 5 (2026-07-14)** density-derived 11 ml foods
     from volume-paired portions (never assumed 1 g/ml); **Batch 6
     (2026-07-14)** sourced the 5 zero-macro foods after the owner resolved
     the zero-macro policy (gram entry on zero-macro foods scales zeros —
     harmless by design); **Batch 7 (2026-07-14)** density-derived the 1-tbsp
     lemon_juice serving (owner-authorized scoped mini-batch); the
     **poppy-seeds serving-semantics correction slice (2026-07-14)** corrected
     poppy_seeds' teaspoon-scale authored serving to tsp(1) with the SR tsp
     gram weight (owner-authorized); **Amendment A1 Batches F1–F4
     (2026-07-15)** sourced polenta, pesto, tzatziki, and sourdough_bread
     from the pinned FNDDS archive (F3 matched zero ml foods — all 8 need
     product/composite/third-source decisions); **gate-(a) slices 1–5
     (2026-07-15)** corrected and sourced onion, snow_peas, leeks (renamed
     raw, SR 160 g / 98 g / 89 g cups), pomegranate (Option A: net → total
     carbs, SR 174 g arils cup), and dragon_fruit (Option A: one-fruit
     macros → FNDDS 180 g cup scale); the **gate-(c) slice (2026-07-16)**
     sourced mixed_greens directly from the exact-name FNDDS "Mixed salad
     greens, raw" record (2 cup = 70 g). **22 foods remain gated** (9 `cup` +
     5 `tbsp` + 8 `ml`); gram entry stays unavailable for those; the log
     path uses fractional servings meanwhile.

The item stays **Open (partially resolved)** for risk 3 **part 2** only; risks
1, 2, and risk 3 part 1 are resolved. **The SR Legacy + zero-macro-policy
sourcing track is COMPLETE (2026-07-14): 158 of 190 non-gram foods sourced
(incl. the owner-authorized Batch 7 lemon_juice density mini-batch and the
poppy-seeds serving-semantics correction slice, `food-catalog@1.10.1`).**
Under ADR-P013 Amendment A1 (**Accepted 2026-07-14**; FNDDS 2021-2023 pinned
2026-07-14 as `fndds_survey_food_csv_2024-10-31`), **Batch F1 (2026-07-15,
`food-catalog@1.11.0`) matched the cup foods (one match: polenta) and Batch
F2 (2026-07-15, `food-catalog@1.12.0`) matched the tbsp foods (two matches:
pesto, tzatziki); Batch F3 (2026-07-15, docs/manifest-only) matched ZERO ml
foods; Batch F4 (2026-07-15, `food-catalog@1.13.0`) sourced sourdough_bread
(31 g/slice), **completing the A1 matching track: 162 of 190 non-gram foods
sourced. **The A1/FNDDS matching track is CLOSED (exhausted) as of 2026-07-15
— see ADR-P013 "Amendment A1 Matching Track — Closure Note".** Gate-(a)
gate-(a) slices 1–5 (2026-07-15, `food-catalog@1.13.1`–`1.13.5`) then
resolved onion, snow_peas, leeks (authored macros proven raw cup values;
renamed raw with SR cup weights 160 g / 98 g / 89 g), pomegranate (owner
Option A: NET-carbs figure corrected to total carbs 33 + fiber 7, SR 174 g
arils cup, Atwater kcal 162), and dragon_fruit (owner Option A: one-fruit
macros corrected to the FNDDS 180 g cup scale — carbs 29, Atwater kcal 120);
the **gate-(c) slice (2026-07-16, `food-catalog@1.13.6`)** then sourced
mixed_greens directly from the exact-name FNDDS "Mixed salad greens, raw"
record (2 cup = 70 g, macros unchanged) — bringing the total to **168 of 190
non-gram foods sourced; 22 remain intentionally gated** (9 `cup` + 5 `tbsp` +
8 `ml`). The remaining gates each need an explicit owner decision (none
authorized or implied): (a) **EMPTY
— all eight original class-4 foods resolved (2026-07-15): onion, snow_peas,
leeks (raw-label renames); pomegranate, dragon_fruit (owner Option A
authored-macro corrections); coconut_milk_beverage, oat_milk_unsweet,
kombucha_unsweet (owner Option B re-classifications to gate (d) — authored
data correct, only incompatible sweetened/regular variants pinned)**;
(b) **EMPTY — the protein-shake composite policy was RESOLVED by owner
Option B (2026-07-15): protein_shake_water + vegan_protein_shake keep their
authored lean powder-in-water values and were RE-CLASSIFIED to gate (d)
third-source residue (prepared RTD records exist but fail reconciliation as
fattier meal-replacements; powder+water recipe synthesis is A1-forbidden and
was not authorized)**; (c) **EMPTY — the mixed_greens decision was RESOLVED
by owner Option A (2026-07-16): the lettuce-NFS proxy premise was OVERTURNED —
FNDDS has a direct exact-name record 2709792 "Mixed salad greens, raw"
(missed in F1) that reconciles cleanly at the authored 2-cup/70 g serving, so
it was sourced directly as a normal A1 match (macros unchanged, revision 2,
`food-catalog@1.13.6`), decreasing the gated count 23 → 22 and emptying gate
(c)**;
(d) an optional third-source amendment for the 22-food
no-record/varietal/unavailable-variant/composite residue (incl.
coconut_milk_beverage, oat_milk_unsweet, kombucha_unsweet,
protein_shake_water, vegan_protein_shake).
**Per-food gate work is CLOSED (2026-07-16) — gates (a)/(b)/(c) all empty;
see ADR-P013 "Per-Food Gate Work — Closure Note". 168/190 sourced; the 22
remaining foods are not resolvable under the current pinned sources and are
blocked solely on a future third-source amendment decision.**
**ADR-P013 Amendment A2 — third-source gate — was ACCEPTED (A2a Foundation
Foods only) 2026-07-17 by the project owner** (the "split" path: A2a accepted,
**A2b Branded Foods NOT accepted** — deferred to a separate brand-policy
decision; Open Food Facts / non-USDA and manual corrections / proxies remain
disallowed). **A2a Foundation Foods PIN BATCH COMPLETED 2026-07-17** — the
newest Foundation Foods release `foundation_food_csv_2025-12-18` is pinned in
the manifest as a `tertiarySources` entry (archiveUrl, SHA-256
`3850de85…d52b`, 3,559,820 bytes verified against the server Content-Length,
downloadedAt, public-domain license; 365 foundation food items). **NO matching
was performed** — no manifest entry references the Foundation source, no
catalog data / `FOOD_REVISIONS` / `CATALOG_VERSION` / canonical artifact
changed. **A2a-1 matching batch (whole-commodity grains/legumes/seeds)
attempted 2026-07-17 → ZERO clean matches.** The 10 eligible residues
(basmati_rice, jasmine_rice, farro, sorghum, couscous_whole, lentils_red,
lentils_green, cannellini_beans, chia_seeds, flax_seeds) were checked against
the pinned `foundation_food_csv_2025-12-18`: rice/couscous have no Foundation
record; farro/sorghum/lentils exist only as dry-raw or flour (preparation
mismatch, no varietal specificity); cannellini/chia/flax match the food form
but Foundation carries **per-100g analytical data with NO cup/tbsp portion
rows**, so no source-backed grams-per-serving can be derived (assumed volume→
gram conversion forbidden). All 10 stay gated with an updated
Foundation-checked reason in `fdc-portion-manifest.json` (manifest reasons
only; no catalog data, revisions, version, or canonical change). **Matching
for any remaining eligible residue and the ml/composite residues remains a
SEPARATE blocked slice pending explicit authorization.** Gated count unchanged
at 22 (9 `cup` + 5 `tbsp` + 8 `ml` + 0 `slice`); `food-catalog@1.13.6`
unchanged.
This item stays OPEN until the remaining foods are actually resolved or
explicitly carved out.

**Risk 3 part 2 — Sourcing Closure / Status (2026-07-17).** The **sourced
portion is COMPLETE** to the limit of the accepted USDA sources: **168/190
non-gram foods carry sourced gram weights**; all three accepted sourcing
tracks are exhausted — SR Legacy (Batches 1–7, CLOSED), FNDDS/Amendment A1
(F1–F4 + mixed_greens, EXHAUSTED), and Foundation Foods/Amendment A2a (pin +
A2a-1 whole-commodity matching, ZERO clean matches — Foundation carries
per-100g data with no household cup/tbsp portions and no cooked/varietal rows
for these commodities). The **22-food residue is accepted/deferred and stays
gated** (9 `cup` + 5 `tbsp` + 8 `ml` + 0 `slice`; `food-catalog@1.13.6`),
logging via fractional servings. **No further sourcing is authorized without a
future owner decision** — most plausibly **A2b Branded Foods** (NOT accepted;
needs a brand-representativeness/label policy) or another source-policy
amendment. This item therefore **remains OPEN as accepted residual debt** (per
the project's status vocabulary — residue still gated), now blocked SOLELY on
that future source-policy decision; nothing here accepts A2b or authorizes any
further sourcing/matching/catalog change.

### Nutrition/evaluation data-gap UX correction (2026-07-16) — mobile-only

Independent of the gram-sourcing track above. Users could register and enter
some data but found it unclear WHY nutrition was unavailable; `/nutrition` and
`/nutrition-plan` only bounced them back to the dashboard. Mobile-presentation
fix (no schema/backend/sync/catalog/dependency change):

- New shared `NutritionDataGap` component renders the specific missing
  baseline pieces with DIRECT actions — profile / birth date / height →
  `/profile-edit`, weight → `/evaluation-edit` — with a `/dashboard` fallback
  only when no specific gap is known. Used by both `NutritionTargets` and
  `NutritionPlanScreen`.
- `EvaluationHistory` gains a prominent "Record new evaluation" action
  (`/evaluation-edit`); the dashboard gains a direct "Record evaluation"
  action alongside evaluation history / restrictions.
- Copy clarifies: targets need profile + weight; doctor notes/restrictions are
  optional (safety/personalization); the minimum baseline rule is unchanged
  (profile + birth date + height + weight — NOT a full doctor evaluation).
- Focused tests added for the data-gap direct-action routing (targets + plan),
  the evaluation-history record action, and the dashboard record action;
  existing ready-state behavior unchanged.

**Dietary preferences / food allergies / exclusions remain a SEPARATE future
slice — explicitly out of scope here.** The gap copy mentions allergies only
as a non-blocking planned future capability; nothing in this slice implements
or gates on them. That separate slice is now scoped as **FEATURE-006**,
gated on **ADR-P014** (decision gate drafted 2026-07-16, Status: Proposed —
implementation blocked until the owner accepts an option).

### Slice 4B implementation status (2026-07-13) — backend handler landed

The `meal_items` `EntitySyncHandler` is implemented and registered
(`api/src/modules/nutrition/`), with a minimal backward-compatible sync-pipeline
extension (`SyncApplyError`) so handlers can surface typed codes: retryable
`DEPENDENCY_NOT_READY` (missing parent — not persisted, so a later retry
re-processes; never `removeRejected`) and non-retryable
`CATALOG_REVISION_UNSUPPORTED` (recorded terminally, actionable). CREATE derives
the snapshot server-side; UPDATE mutates `serving_count` only; DELETE
soft-deletes; ownership is scoped to the authenticated user and the parent meal;
conflicts are recorded (never overwritten); `redactForConflict` excludes the
food-name snapshot; audit uses `NUTRITION_CHANGE` with operational metadata
only. **No logging UI, no REST write endpoint, no mobile changes** (later
slices). All api validations green (66 tests).

### Slice 4C implementation status (2026-07-13) — mobile write path only (no UI)

The mobile-only food-logging **write path** is implemented
(`mobile/src/features/nutrition/`), consuming the Slice 4B `meal_items` handler.
**No logging UI, no route/screen change, no backend, schema, or REST change** —
the logging UI + E2E are deferred to Slice 4D.

- **Local-first repository** (`food-log.repository.ts`): `logFood` get-or-creates
  the day's `nutrition_logs` + `meals` **locally only** (neither has a server
  handler — enqueuing them would be `ENTITY_NOT_SUPPORTED`), seeds the referenced
  canonical `foods` row (FK target; `sync_status='synced'`, never enqueued), then
  inserts the `meal_items` row with its immutable per-serving snapshot and
  enqueues exactly one `meal_items` op **in the same transaction**. Edit
  (`serving_count` only) and soft-delete follow the same enqueue-in-transaction
  discipline; `version` is never bumped locally (baseVersion carries the last
  server-acked version).
- **Sync wiring:** CREATE/UPDATE/DELETE meal_items ops are enqueued with
  `sensitive: true` (encrypted at rest in the queue); payloads are the minimal
  server contract (CREATE `{meal_id, food_id, serving_count}`, UPDATE
  `{serving_count}`, DELETE `{}`) — no food name/notes/PHI. `serving_count` is the
  editable quantity model.
- **Identity:** the write path works in catalog keys/slugs; persisted/synced
  identity uses the Slice 4A UUIDv5 food id + revision via a canonical lookup
  service. The local snapshot is display-only and non-authoritative after
  reconciliation (the pull applier upserts server state as `synced`).
- **Worker error handling:** `DEPENDENCY_NOT_READY` → retryable (`markFailed`,
  kept queued, `report.deferred`); `CATALOG_REVISION_UNSUPPORTED` → terminal but
  **surfaced** (`markActionRequired` parks it in CONFLICT so it stops
  auto-retrying yet stays visible, flags the entity row, `report.actionRequired`)
  — never silently discarded.
- **Pull applier:** `registerNutritionSyncAppliers` registers the `meal_items`
  applier at the composition root; `nutrition_logs`/`meals`/`foods` have no server
  handler and are not synced.
- **Tests:** focused unit coverage (repository create/edit/soft-delete + sensitive
  enqueue + no-PHI payload + reload survival, domain daily totals, catalog lookup,
  worker retryable/actionable codes). Mobile validations green (`tsc`, `jest`,
  `lint`, `format:check`).

**No UI in this slice.** `FoodLogScreen`, the add-food form, serving stepper,
`/food-log` route, the food-log store, the meal-plan entry point, and the food
-logging E2E are Slice 4D.

**TECHDEBT-004 risk 3 (per-food non-gram gram sourcing) stays OPEN** — Slice 4C
logs via fractional servings only and fabricates no gram conversions; the item
remains Open.

### Slice 4D implementation status (2026-07-13) — logging UI + E2E (E2E validated 2026-07-14)

The food-logging **UI** on top of the merged Slice 4C write path is implemented
(`mobile/src/features/nutrition/`), **UI + tests + E2E only — no backend, schema,
REST, or write-path change**.

- **Screen/components:** `FoodLogScreen` renders loading / empty / logged /
  add-food / edit-serving / soft-delete states plus a sync banner and per-item
  chips; `FoodLogAddForm` (catalog search → pick → meal + serving) and a
  fractional `ServingStepper` (0.25 step, no fabricated grams). Light/dark via
  theme tokens, accessibility labels/roles, screen kept thin.
- **Navigation:** `/food-log` route (session-guarded like the other nutrition
  routes); reachable from the 15-day meal-plan screen (`open-food-log` entry).
- **Store:** `useFoodLogStore` (Zustand orchestration only) delegates all
  persistence to the Slice 4C repository and all macro math to the domain — no
  SQL/business logic in the UI; local-first (writes return immediately, the day
  re-reads from SQLite, sync is best-effort).
- **Sync/error UX:** pending → "Changes pending" banner + per-item "Pending
  sync" chip; a retryable `DEPENDENCY_NOT_READY` stays pending (never presented
  as data loss); a terminal `CATALOG_REVISION_UNSUPPORTED` surfaces an
  actionable "Action needed" banner/chip; offline/error states are distinct.
  The deterministic `NutritionPlan`/`MealPlan` stays read-only (targets shown
  for context, totals derived from logged entries). No PHI in logs.
- **Tests:** RNTL component tests (`FoodLogScreen.spec.tsx`) + store tests
  (`food-log.store.spec.ts`) cover every state incl. action-required and the
  no-recompute guarantee. A Maestro flow (`.maestro/food-log.yml`, wired into
  `mobile-e2e.yml` after `onboarding-loop.yml`) drives log → totals update →
  sync-attempt-keeps-entry → soft-delete.

**E2E validated (2026-07-14):** the `food-log.yml` Maestro flow passed
end-to-end on the manual `mobile-e2e` workflow — GitHub Actions run
`29331177197` (green). App under test: the EAS `e2e` release APK at commit
`47fa5c7` (build `fb815b8a-8305-44e2-b300-924155548e96`); flow definitions at
commit `49ebe63`. The flow drives log → daily-totals update →
sync-attempt-keeps-the-pending-entry (`DEPENDENCY_NOT_READY` is retryable, never
data loss) → soft-delete → empty state, running after the `registration` →
`dashboard-sync` → `onboarding-loop` journeys in the same job. `mobile-e2e.yml`
stays `workflow_dispatch`-only and needs the EAS-built release APK via the
`EXPO_TOKEN` secret, so it must be dispatched manually. The
`CATALOG_REVISION_UNSUPPORTED` action-required surface is covered by the
component test only (driving it in E2E would need a server-side unsupported
revision — a backend hack — which is out of scope).

**TECHDEBT-004 risk 3 remains OPEN** — Slice 4D adds no gram sourcing; the UI
logs via fractional servings only. (Risk 3 **part 1** was subsequently resolved
in Slice 4E — see below.)

### Slice 4E implementation status (2026-07-14) — risk 3 part 1 (count-unit normalization)

Resolved TECHDEBT-004 risk 3 **part 1**: the 29 count-unit `piece` foods whose
authored `servingAmount` was already the one-piece gram weight (the `piece(182)`
conflation) are normalized **at the authored source** (`food-catalog.data.ts`)
to `{amount: 1, unit: 'piece', grams: <authored weight>}` — no fabricated data.
**Catalog/data only — no schema, migration, REST, sync-semantics, backend, or
UI change.**

- **New immutable revisions.** Each of the 29 is bumped to `food_revision` 2 (a
  new UUIDv5) via a `FOOD_REVISIONS` map; revision-1 rows stay FK-valid.
  `CATALOG_VERSION` → `food-catalog@1.1.0`. Canonical artifacts (mobile `.ts` +
  api `.json`) regenerated from the corrected source; content hash + cross-package
  golden ids updated. Seeding stays insert-new-revisions-only + idempotent
  (fresh DB = 300 rows: 271 rev-1 + 29 rev-2).
- **`normalizeServing`** now emits `gramsPerServing` from an authored non-gram
  `grams` weight (previously only `'g'` servings); the volumetric foods without
  an authored weight still resolve to `null`.
- **Meal generator** portion labels for these foods are corrected as a
  side-effect (e.g. `100 piece` egg → `2 piece`); **macros are unchanged** (the
  generator never used `servingAmount` for macro math) — verified by its
  deterministic/tolerance tests, which assert no golden `serving.amount` literals.
- **Validation.** Mobile nutrition suite (16 suites / 127 tests), API
  catalog/nutrition (25 tests), both typechecks, lint, canonical parity + hash,
  and a deterministic seed preflight/idempotency/immutability check all green;
  `git diff --check` clean.

**Risk 3 part 2 stays OPEN, in progress** — the USDA-FDC `foodPortion`
data-source strategy is **ADR-P013 (Accepted 2026-07-14)**. **Batch 1
(2026-07-14, `food-catalog@1.2.0`)** sourced 4 slice foods; **Batch 2
(2026-07-14, `food-catalog@1.3.0`)** sourced 13 tablespoon foods; the **tsp
semantics mini-slice (2026-07-14, `food-catalog@1.3.1`)** corrected 6 ambiguous
`tsp(N grams)` foods; **Batch 3A (2026-07-14, `food-catalog@1.4.0`)** sourced
26 cup grains/legumes/staples; **Batch 3B (2026-07-14, `food-catalog@1.5.0`)**
sourced 42 cup vegetables; **Batch 3C (2026-07-14, `food-catalog@1.6.0`)**
sourced 14 cup fruits; **Batch 4 (2026-07-14, `food-catalog@1.7.0`)** sourced
8 remaining tbsp foods (Batch 2 erratum); **Batch 5 (2026-07-14,
`food-catalog@1.8.0`)** density-derived 11 ml foods; **Batch 6 (2026-07-14,
`food-catalog@1.9.0`)** sourced the 5 zero-macro foods after the owner
resolved that policy; **Batch 7 (2026-07-14, `food-catalog@1.10.0`)**
density-derived lemon_juice (owner-authorized); the **poppy-seeds
serving-semantics correction slice (2026-07-14, `food-catalog@1.10.1`)**
corrected poppy_seeds' teaspoon-scale authored serving to tsp(1) with the SR
tsp gram weight (owner-authorized); **Amendment A1 Batch F1 (2026-07-15,
`food-catalog@1.11.0`)** matched the cup foods against the pinned FNDDS
2021-2023 archive — one match (polenta = FNDDS "Cornmeal mush", 240 g/cup);
**Batch F2 (2026-07-15, `food-catalog@1.12.0`)** matched the tbsp foods —
two matches (pesto 16 g/tbsp, tzatziki 30 g/2 tbsp, both FNDDS composite
survey foods); **Batch F3 (2026-07-15)** matched ZERO ml foods (3 no-record,
2 composite-policy shakes, 3 carbs-gate failures incl. coconut_milk_beverage
— class 4 confirmed under both pins); **Batch F4 (2026-07-15,
`food-catalog@1.13.0`)** sourced sourdough_bread from FNDDS "Bread, sour
dough" (31 g medium/regular slice) — the A1 matching track is COMPLETE.
**28 foods remain gated** (15 `cup` + 5 `tbsp` + 8 `ml`) with FNDDS-verified
reasons; the class-4/product-variant ledger covers onion, snow_peas, leeks,
pomegranate, dragon_fruit, coconut_milk_beverage, oat_milk_unsweet,
kombucha_unsweet (see the A1 ledgers). Nothing fabricated.

### Related Documents

- .ai/12_DECISIONS.md (ADR-P012 incl. Risk-3 Normalization Note, ADR-0011)
- .ai/15_DATABASE_SCHEMA_DESIGN.md, .ai/16_SQLITE_SCHEMA_DESIGN.md
- api/prisma/schema.prisma (Food, MealItem)

---

## [TECHDEBT-005] Startup Waits Forever When the Local Database Fails to Open

Status: Open
Priority: P2
Type: Technical Debt
Owner: Engineering
Created: 2026-11-13
Updated: 2026-11-13

### Description

Found while diagnosing BUG-052. When `libexpo-sqlite.so` was missing, `openDatabaseAsync` never settled. The native `UnsatisfiedLinkError` is a Java `Error`, not an `Exception`, and it never reached JavaScript as a rejection. `getDatabase()` (`mobile/src/shared/infrastructure/database/database.ts`) handles a rejected open, but nothing handles one that never finishes. The app stayed on "Cargando contenido" with no error and no log in JavaScript. This conflicts with "no silent error swallowing" (`03_CODING_STANDARDS.md`).

### Expected Outcome

If the database does not open, or open + migrations do not finish within a bounded time, startup stops waiting and shows a localized error screen with a retry. The underlying error goes to the sanctioned logger with no medical data or tokens (`05_SECURITY.md`).

### Acceptance Criteria

- [ ] A failed or hung database open ends in an error state, not an endless loading screen
- [ ] The error screen is localized (es/en), accessible, and offers a retry that calls `getDatabase()` again
- [ ] The timeout is long enough not to trip on a slow first migration of a large existing database
- [ ] Unit tests for a rejected open and a never-settling open

### Related Documents

- .ai/11_BACKLOG.md (BUG-052)
- .ai/06_MOBILE.md, .ai/03_CODING_STANDARDS.md, .ai/05_SECURITY.md

---

## [TECHDEBT-006] Drop the expo-sqlite 57.0.4 Pin When Expo Ships a Fixed Version

Status: Open (blocked on Expo)
Priority: P2
Type: Technical Debt
Owner: Engineering
Created: 2026-11-13
Updated: 2026-11-13

### Description

BUG-052 pins `expo-sqlite` to exactly `57.0.4` and lists it in `expo.install.exclude` in `mobile/package.json`. JSON allows no comments, so the reason is recorded here and in BUG-052. This is temporary. Every Expo SDK 57 patch to expo-sqlite is skipped until the pin goes, including the 57.0.5 fix for statements left running after `database is locked`.

### Acceptance Criteria

- [ ] An expo-sqlite release for SDK 57 (the `sdk-57` npm tag) whose prebuilt AAR carries `libexpo-sqlite.so` for arm64-v8a, armeabi-v7a, x86 and x86_64. `npm run verify:native-abis` passes against it.
- [ ] `expo-sqlite` back to Expo's `~` range, removed from `expo.install.exclude`, lockfile updated (owner approval: dependency change)
- [ ] An x86_64 emulator APK starts on existing data; expo-doctor passes

### Related Documents

- .ai/11_BACKLOG.md (BUG-052)

---

# Performance Backlog

## [PERF-001] Mobile Startup Performance Baseline

Status: **Partially done — startup baseline measured 2026-09-21; two criteria
need instrumentation the app does not have.**
Priority: P2
Type: Performance
Owner: Mobile
Created: 2026-07-03
Updated: 2026-09-21

### Description

Establish baseline startup performance targets for the mobile application.

### Acceptance Criteria

* [x] **Cold start measured** — `docs/PERFORMANCE_BASELINE.md`. Steady-state
  cold start median **1715 ms** (n=9, 1655–1917); first run, which creates the
  database and runs migrations, median **2320 ms** (n=4); first launch after
  install **4028 ms** (one-time dex optimization, reported separately).
  Measured with `am start -W` — the platform's own instrumentation, which is
  why it needed no code change.
* [ ] **Dashboard render time measured** — **not done.** `TotalTime` is time to
  first frame, not to a populated dashboard, and the app has no timing spans
  around the dashboard's async local read.
* [~] **SQLite initialization time measured** — **derived, not instrumented.**
  The first-run minus steady-state median difference is **≈605 ms**, paid once
  per install. That bounds database creation + migrations + other first-run
  work together; it does not isolate SQLite, and the doc says so rather than
  labelling it more precisely than the method supports.
* [~] **Performance bottlenecks documented** — one identified (the ~605 ms
  one-time database cost). No per-launch bottleneck is visible at this
  resolution.
* [x] **No optimization performed without measurements** — nothing was changed.

### What remains

Both open criteria need **timing instrumentation in runtime code** (there is
none today — no `performance.now()`/`Date.now()` spans around the database open,
the migrations or the dashboard read, and the shared logger emits no timing
events) plus a rebuild. Adding instrumentation as part of a measurement task
would have changed the thing being measured, so it was not done.

The baseline itself also needs re-measuring on **physical hardware**: it was
taken on a software-rendered x86_64 emulator, which is a valid build-over-build
comparator and **not** a device-representative number. Release-queue item 15
already requires physical-device validation.

### Related Documents

* `docs/PERFORMANCE_BASELINE.md` — method, environment, raw readings
* .ai/06_MOBILE.md
* .ai/09_TESTING.md

---

# Testing Backlog

## [TEST-001] iCoach Rule Test Suite

Status: Proposed
Priority: P1
Type: Testing
Owner: Unassigned
Created: 2026-07-03
Updated: 2026-07-03

### Description

Create a deterministic test suite for iCoach calculations and rules.

### Acceptance Criteria

* [ ] Nutrition calculations tested
* [ ] Workout rules tested
* [ ] Medical restriction overrides tested
* [ ] Boundary cases tested
* [ ] Invalid inputs tested
* [ ] Identical inputs always generate identical outputs

### Related Documents

* .ai/07_ICOACH.md
* .ai/09_TESTING.md

---

## [TEST-002] Phase 10 — Pending Human Validation (iOS + Remaining Manual Checks)

Status: Blocked
Priority: P2
Type: Testing
Owner: Unassigned
Created: 2026-07-06
Updated: 2026-07-06

### Description

Phase 10 was validated end-to-end on an Android emulator (Pixel 7 AVD,
Android 15, Expo Go) on 2026-07-06 and is **functionally closed for
Android**. The items below could not be exercised in that environment and
remain Pending Human Validation.

### Blocked By

macOS hardware (iOS Simulator) and/or a physical device with a human
tester.

### Acceptance Criteria

- [ ] iOS runtime validation: boot, session restore, dashboard states,
      sync round-trip on an iOS Simulator or device
- [ ] Performance profiling against `06_MOBILE.md` targets (cold start
      <2s, 60fps, <300ms transitions) — not measured with profiling tools
- [ ] Full VoiceOver (iOS) / TalkBack (Android) walkthrough — Android
      accessibility labels were verified via UI-tree dump only
- [ ] Conflict banner exercised with a real server-side conflict — logic
      code-reviewed; live trigger requires conflicting edits from a second
      writer (natural once Phase 11 edit forms exist)

### Deferred Coverage Gaps (Phase 11 Step 1, 2026-07-06)

Excluded from mobile Jest coverage collection deliberately — each needs a
capability the current toolchain lacks; close in the Phase 11 component/E2E
waves:

- `authentication/infrastructure/auth-api.ts` — fetch client; unit-testable
  with a fetch mock, deferred to keep Step 1 scoped (sync-transport covers
  the same pattern)
- `use-session.ts` hook body (~50% covered) — needs a React renderer
  (React Native Testing Library wave); the snapshot-caching core IS tested;
  low-water threshold set so coverage cannot silently regress
- `profile|medical/infrastructure/sync-appliers.ts` — registration glue
  exercised at app boot; cover via component/E2E waves
- UI components (`shared/presentation/`, dashboard components, routes) —
  the 70% UI threshold from `09_TESTING.md` awaits the RNTL wave

### Related Documents

- .ai/13_MIGRATION_ROADMAP.md (Phase 10)
- .ai/06_MOBILE.md
- .ai/08_UI_UX.md

---

## [TEST-003] Decide Mobile E2E Strategy for Expo Managed App

Status: Completed
Priority: P1
Type: Testing
Owner: Unassigned
Created: 2026-07-06
Updated: 2026-07-06

### Description

Decide whether Phase 11 Step 4 should implement mobile E2E automation
with Detox, as currently stated in `.ai/09_TESTING.md`, or with
Maestro/EAS Workflows, which better matches the current Expo managed app
state.

### Acceptance Criteria

* [x] ADR-P007 reviewed
* [x] E2E tool decision accepted
* [x] Required dependency/workflow changes deferred to Phase 11 Step 4B
* [x] Deferred E2E coverage gaps documented in ADR-P007

### Related Documents

* .ai/12_DECISIONS.md (ADR-P007)
* .ai/09_TESTING.md
* .ai/10_DEPLOYMENT.md
* .ai/13_MIGRATION_ROADMAP.md (Phase 11)

---

## [TEST-005] Promote the Single-Device Half of the Conflict Journeys into CI

Status: **Open — sized, not started.**
Priority: **P3**
Type: Test (automated coverage)
Owner: QA / Mobile
Created: 2026-09-21
Updated: 2026-09-21

### Why this exists

Release-queue item 11 asked whether the fourteen ADR-P030 C-7 conflict journeys
should be promoted into automated coverage. The answer recorded there is *not
for v1*, but the premise the question carried — that all fourteen are
irreducibly two-device — is **not accurate**, and this entry records the part
that is promotable so the finding is not lost.

### What is genuinely two-device

Device-to-device staging (`conflict-areas-swap` run on A and on B) is what
exercises the app's **own** conflict-creation path: its push queue, its
registered `deviceId`, its retry behaviour. One emulator cannot reproduce that,
and no harness substitute should claim to.

### What is not

`e2e/c7-conflicts.mjs` is a legitimate public client of the same owner — the
standing that `conflict-loser-standing` already depends on — and
`make-remote-conflict` stages a real server-side conflict by pushing a stale
`baseVersion` through `/sync/push`.

**This is already in-repo practice, not a proposal.** The gate-6 pass-2
conflict-card captures (`.ai/23_THEME_SURFACE_VERIFICATION.md`) were produced on
a **single** device: `bump-areas` → `conflict-areas-swap` → `conflict-sync-now`
for the undecided card, then `conflict-offline-choice` and
`conflict-reconnect-settle` for retrying and settled.

So the **detection, review, resolution and settlement** surface — ADR-P030 C-6,
which is what most of the fourteen actually assert — can run on the existing
single-emulator `mobile-e2e` runner. That job already provisions the API and a
disposable Postgres, so the marginal cost is the flows themselves.

### What promotion still has to solve

1. **Per-flow `adb reverse` re-application.** Maestro resets port forwarding for
   the device it drives, and a device that silently loses the loopback **queues
   its writes instead of failing** — which reads as a product bug and is not
   one.
2. **A hard ~60s wait** for the offline → restart → reconnect triple. The
   resolution outbox uses the shipped `backoff.ts` schedule (30s × 2^attempts);
   draining earlier is a legitimate no-op, so shortening it tests the retry
   policy rather than the reconnect. These three are the natural first
   exclusion if CI time matters.
3. **Strict ordering**, including `conflict-reconnect-settle`'s requirement that
   it run with **no `launchApp`**, in the process the previous flow left alive.

### Why it was not done with item 11

Adding this to `mobile-e2e` changes a release gate that was only restored to
green on 2026-09-21 (gate **E1**, run `35600746413`). Destabilising it as a side
effect of a "consider" item would be the wrong trade. It should be its own
slice, with its own verification, on a deliberate decision.

### Related Documents

- `docs/RELEASE_READINESS.md` — release-queue item 11
- `mobile/e2e/README.md` — §Conflict resolution, §The harness, §Ordering
- `mobile/e2e/c7-conflicts.mjs` — `make-remote-conflict`, `bump-areas`
- `.ai/23_THEME_SURFACE_VERIFICATION.md` — the single-device precedent


---

## [TEST-007] mobile-e2e.yml: Emulator Failures on the GitHub Runner (follow-up, not blocking)

Status: **Closed: option (c) adopted (owner decision 2026-11-19).** The flows were fixed in PR #267. Before each public release the Maestro suite runs locally, and the owner's real-phone smoke test runs too (`.ai/10_DEPLOYMENT.md`, Release Checklist). `mobile-e2e.yml` stays manual, non-blocking and known-flaky on GitHub-hosted emulators. (Earlier: owner decision 2026-11-16 to proceed to versionCode 13 on a real-phone smoke test; owner timebox 2026-11-18.)
Priority: P3
Type: Test (CI reliability)
Owner: QA / Mobile
Created: 2026-11-16
Updated: 2026-11-19

### Description

The first dispatch of `mobile-e2e.yml` with the runner-built e2e APK (ADR-P047 D8) was run 43935081500 on main `5dad147`. The prebuild + Gradle build, the install and the app launch all worked in both attempts, and both attempts then failed in the first flow (`smoke-auth-surface`):

- **Attempt 1:** about 3 s after launch the app died with a native `SIGSEGV`. The 13-frame backtrace in the Maestro logcat holds only `libc.so` (`android_unsafe_frame_pointer_chase` ← GWP-ASan `GuardedPoolAllocator::deallocate`) and `libhermesvm.so`:
  - No expo-sqlite, Reanimated, worklets or other native module appears.
  - There is no GWP-ASan "Cause:" report.
  - That fits the sampler crashing while it records a stack on the Android 14 (API 34) x86_64 image, not a detected memory error.
  - The full tombstone was not captured.
- **Attempt 2:** the emulator itself went offline about 40 s after launch (Maestro `DeviceServerDiedException`, then `device 'emulator-5554' not found`). No crash data survived.

The same e2e configuration ran every S2 flow on a local emulator (API 35 image, `-gpu host`) without a crash (`dist/security/S2/`). The workflow had not passed since 2026-09-21 (`7df7f08`).

### Tasks

- [x] On failure, pull `/data/tombstones/*` (google_apis images allow `adb root`) and a full `adb logcat -d -b all` into the debug artifact. Then GWP-ASan allocation and deallocation stacks are available next time. (`mobile/e2e/run-flows.sh` → `/tmp/e2e-debug`, uploaded with `e2e-debug`.)
- [x] Give the emulator a real phone screen: Pixel 7 profile, `disk-size` 6000M. API 35 and 4096M RAM were tried and dropped (see CI evidence below); the workflow now runs API 34 with emulator build 37.1.11. GWP-ASan left on.
- [x] Refresh the flows that have drifted since September (branch `codex/test007-maestro-suite`, 2026-11-18). The whole sequence passes locally.
- [ ] ~~`mobile-e2e.yml` green on the GitHub-hosted runner.~~ Not reached: the emulator dies a few minutes into every run (below). Superseded by the owner's decision for option (c); the workflow stays a best effort.
- [x] Owner decision on the sustainable option: **(c)**, 2026-11-19 (see "Decision" below).

### Resolution (2026-11-18)

The runner's default AVD was a bare 320×640 screen: the redesigned sign-in hero pushed "Create an account" below the fold, and run 44304158200 (PR #266) failed there. The flows had also drifted from the shipped screens. Fixed, and the whole sequence passed on a local Pixel 7 / API 35 emulator against a fresh disposable DB:

- **Scrolling:** every control below the fold is scrolled to first. Rows tapped on tab screens are centred (`centerElement: true`): a row left at the bottom edge sits under the floating tab bar, and the tap landed on the bar (Workouts → Nutrition).
- **Registration:** register mode adds the country field and the password checklist; the submit and mode switch are scrolled to.
- **Evaluation (v8 Block 2):** the birth date is the in-app wheel (`evaluation-birth-date-done`), sex is chosen so iCoach adds no "sex not set" gap, and the transient "Creando tu plan" screen is no longer asserted.
- **No checklist:** the evaluation fills profile, weight and goal, so the ADR-P027 checklist and its gap actions no longer appear for a new account. `onboarding-loop.yml` now proves the ready assessment, sync, Nutrición, the meal plan and sign-out/in; `offline-entry.yml` edits the profile from Perfil.
- **Navigation:** the food log opens from the Nutrición tab, the meal plan from its targets row, the full progress screen from "Add measurements"; the routines screen is titled "Weekly plan"; changing excluded foods offers a plan rebuild ("Not now").
- **Seed:** `e2e/seed.mjs` dates its weight two days back, because the evaluation already records today's (`body_weights` is unique per user and date).
- **Workflow:** the sequence lives in `mobile/e2e/run-flows.sh`, shared by CI and local runs.
- **Debug capture:** every adb call in the failure capture is time-bounded (a dead device used to block it until the 90-minute job timeout, run 44350906460). The flows step has its own 65-minute timeout, and the `e2e-debug` artifact also uploads on cancel. It holds host info, the host `dmesg`, a live logcat stream, adb's view of the device every 2 s, and the emulator process every 10 s. Leftover build JVMs are stopped before boot.

### CI evidence (2026-11-18)

Every run on the GitHub-hosted runner lost the emulator. When it survived, each flow passed: the last run cleared smoke, registration, verification and most of the evaluation.

| Run | Image / emulator / GPU | How far | Host evidence |
| --- | --- | --- | --- |
| 44350906460 | API 35, 37.2.13, swiftshader, 4096M | registration launch | job hung in the old capture (fixed) |
| 44368287079 | API 35, 37.2.13, swiftshader | after "Create account" | 14.6 GB host RAM free |
| 44372479979 | API 35, 37.2.13, swiftshader | after "Create account" | `RenderThread` segfault 1 s after the tap |
| 44374946096 | API 35, 37.1.11, swiftshader | after "Create account" | same |
| 44379835446 (rerun) | API 35, 37.2.13, guest | smoke, behind a launcher ANR dialog | emulator survived; dialogs now hidden |
| 44383648761 | API 35, 37.2.13, guest | registration launch | qemu alive 1 s before "device not found" |
| 44387750304 | API 35, 37.2.13, guest | registration, email field | guest log silent, then `RenderThread` segfault 2 s later |
| 44391913102 | API 34, 37.1.11, swiftshader | `registration-verified`, after the welcome step | guest log silent about 40 s before the drop |

The drop comes 3 to 6 minutes after the emulator starts, whatever the image, emulator build, GPU mode or RAM, so the failing part is the emulator on this runner (AMD EPYC under Hyper-V nested virtualisation), not the flows. Locally the same app also segfaults the emulator under every software renderer and runs cleanly with `-gpu host`. Which part of the app's rendering triggers it was not isolated: bisecting it means a 25-minute runner build per variant.

### Proposal: a sustainable gate instead of more retries

- **(a) One fresh emulator job per flow (matrix).** Probably not enough: registration plus the evaluation alone already outlasts the 3 to 6 minutes the emulator survives, and Journeys B and C depend on state built by earlier flows. It also multiplies the build cost unless the APK is built once and shared as an artifact.
- **(b) A larger runner.** Unknown value: larger GitHub runners are paid, and they may run on the same CPU family and nested virtualisation. Worth a single paid trial only if a hosted gate is required.
- **(c) Recommended: run the Maestro suite locally before each public release,** on a real phone or on the local reference AVD with `-gpu host` (`bash e2e/run-flows.sh` against a fresh disposable DB). Release gating has already relied on a real-phone smoke test since versionCode 13 (owner decision 2026-11-16), and the full local sequence passed on 2026-11-18. Record each run with the release evidence. Keep `mobile-e2e.yml` as a manual, non-blocking best effort with its diagnostics.

### Decision (2026-11-19)

The owner chose **(c)**. Before each public release:

1. Run `bash e2e/run-flows.sh` (from `mobile/`) locally, on a real phone or the local emulator with `-gpu host`, against a fresh disposable DB and a fresh api process. Every step must pass. Record the commit, device and result with the release evidence.
2. The owner runs a real-phone smoke test of the Play internal build.

Both are items in the Release Checklist (`.ai/10_DEPLOYMENT.md`). (a) and (b) are not pursued. A red or missing `mobile-e2e.yml` run does not block a release and does not replace step 1.

### Related

ADR-P008, ADR-P047 D8, `mobile/e2e/README.md`, TEST-003, TEST-005

---

## [TEST-004] Phase 11 Carry-Forwards — Deferred E2E Flows, Cloud Maestro, Phased Coverage

Status: In Progress
Priority: P2
Type: Testing
Owner: Unassigned
Created: 2026-07-07
Updated: 2026-07-09

### Description

Phase 11 closed (2026-07-07) with the seeded-backend Maestro E2E proven
locally and in CI. Phase 13 Slice 3 (2026-07-09) added the device-side
profile-and-goal onboarding loop on the same foundation. The remaining
items are structurally blocked on future-phase work and carry forward.
Extend the existing foundation (`mobile/.maestro/`, `mobile/e2e/seed.mjs`,
`mobile-e2e.yml`) — do not build a parallel harness.

### Blocked By

Remaining UI surfaces (medical evaluation entry, dedicated iCoach plan
surface), EAS paid billing (cloud Maestro), and the component-test
renderHook wave.

### Acceptance Criteria

- [x] Existing-account login E2E flow — DONE (2026-07-09, Slice 3): the
      `onboarding-loop.yml` flow signs out and signs back in as the same
      account, asserting the populated dashboard restores with local data
      intact. Verified in mobile-e2e run 29029948096 (commit 1f072a9,
      EAS e2e build d87bac75).
- [x] Device-side profile + goal onboarding E2E — DONE (2026-07-09,
      Slice 3): `onboarding-loop.yml` completes profile and active goal
      through the dashboard gap actions, verifies the gaps close and the
      iCoach assessment recalculates, and syncs until pending clears.
      Verified green in mobile-e2e run 29029948096.
- [x] Evaluation-entry E2E — DONE (2026-07-09, Phase 14 Slice 1): the
      `/evaluation-edit` screen ships, and `onboarding-loop.yml` now
      records the weight on the device (the `E2E_SEED_SCOPE=evaluation`
      server-seed stopgap was removed). The dashboard reaches `ready` from
      purely local data. Verified green in mobile-e2e run 29042870217.
- [ ] Plan-generation E2E beyond dashboard display — pending dedicated
      iCoach UI surface
- [x] Offline data entry E2E — DONE (2026-07-09, Phase 14.5): offline is
      simulated by dropping the `adb reverse` loopback (airplane mode does
      not sever it). `offline-entry.yml` saves a profile locally with no
      network (banner: "Local changes pending"); `reconnect-sync.yml`
      restores the loopback and the queued change syncs to "Local data
      ready". Wired into mobile-e2e as Journey C; verified green in run
      29090314372.
- [x] Logout E2E — DONE (2026-07-08): sign-out surface added in Phase 12
      Step 4; the dashboard-sync Maestro flow now ends with Sign out →
      auth surface, proven locally and in CI (mobile-e2e run #3,
      commit b62cae7)
- [ ] EAS cloud Maestro workflow (`.eas/workflows/e2e-android.yml`)
      executed for real — pending paid EAS billing plus the Phase 12
      hosted test API (ADR-P008 stage 2)
- [~] Coverage ratchets raised: `authentication/presentation` DONE
      (2026-07-09, Phase 14.5) — a `renderHook` spec for `useSession`
      (subscription + restore-on-unknown effect + re-render) took the file
      to 100%, threshold raised 45/50/25/65 → 95/95/90/85. A `src/app/`
      directory threshold once route coverage exists remains open.

### Related Documents

- .ai/12_DECISIONS.md (ADR-P007, ADR-P008)
- .ai/13_MIGRATION_ROADMAP.md (Phase 11)
- mobile/e2e/README.md

---

# Release Backlog

## [RELEASE-001] Phase 12 Store-Release Preparation Work Items

Status: Approved
Priority: P1
Type: Feature
Owner: Unassigned
Created: 2026-07-07
Updated: 2026-07-07

### Description

Tracks the Phase 12 (Android internal-testing preparation, gated
submission) work items agreed at the 2026-07-07 planning gate. The
actual Google Play internal-track submission is a SEPARATE approval
gate and is not covered by this item.

### Acceptance Criteria

- [ ] ADR-P009 accepted → hosted Development environment live
      (api Dockerfile, managed Postgres, secrets in host store,
      `prisma migrate deploy` release step, backup/rollback verified);
      doubles as the ADR-P008 stage-2 hosted test API
- [x] ADR-P010 accepted → Sentry wired on both tiers with scrubbing
      tests; OTA remains deferred (Step 3, 2026-07-07)
- [x] `eas.json` development/preview/production profiles + submit
      profile (production = AAB; HTTPS API URLs only outside e2e)
      (Step 4, 2026-07-08)
- [x] Dev sign-in surface replaced: hardcoded demo credentials removed
      from source; sign-out surface added (also closes a TEST-004 flow)
      (Step 4, 2026-07-08)
- [x] Compliance artifacts drafted for owner/legal review: privacy
      policy, terms of use, health-data disclaimer, Play data-safety
      matrix derived from actual data flows (Step 5, 2026-07-08 —
      docs/legal/, still Draft / require legal review). **Since refreshed
      technically for the Phase 21 product on 2026-09-29; external legal review
      and every owner/legal placeholder remain open.**
- [x] TECHDEBT-002 resolved (Step 6, 2026-07-08) + account-deletion
      surfaced in-app with typed confirmation and immediate-deletion
      retention decision (Step 6B). Remaining for a Data Safety "yes":
      legal review of deletion wording / retention obligations.
- [ ] Sentry live verification (needs owner-created org + DSNs)
- [ ] Release checklist from `10_DEPLOYMENT.md` passes end-to-end for a
      production build; rollback plan documented and tested; release
      notes template in place

### Dependencies

- ADR-P009, ADR-P010 (Proposed — owner acceptance required)
- Owner-created accounts: Google Play developer, hosting provider,
  Sentry org; Play service-account key as an EAS secret

### Related Documents

- .ai/10_DEPLOYMENT.md
- .ai/12_DECISIONS.md (ADR-P008, ADR-P009, ADR-P010)
- .ai/13_MIGRATION_ROADMAP.md (Phase 12)

---

# Documentation Backlog

## [DOCS-001] Architecture Decision Records

Status: Proposed
Priority: P1
Type: Documentation
Owner: Unassigned
Created: 2026-07-03
Updated: 2026-07-03

### Description

Convert technical decisions into formal Architecture Decision Records inside `.ai/12_DECISIONS.md`.

### Acceptance Criteria

* [ ] ADR format defined
* [ ] Backend decision documented
* [ ] Mobile architecture decision documented
* [ ] Offline-first decision documented
* [ ] iCoach deterministic/AI hybrid strategy documented

### Related Documents

* .ai/12_DECISIONS.md

---

## [FEATURE-017] v8.1 — Country on the Profile and the Dominican Dish Meal Plan

Status: In Progress (branch `codex/v81-country-dr-meals`, not pushed)
Priority: P1
Type: Feature
Owner: Project owner (decisions, merges) · Engineering (delivery)
Created: 2026-11-02
Updated: 2026-11-02

### Description

Owner requirement: "País" on sign-up and Editar perfil (device region, else República Dominicana; existing users DO; API field + migration, synced). Country DO → a meal plan of named Dominican dishes (prototype `MEALS` plus an expanded catalogue) scaled to the kcal target with allergy/avoid swaps; any other country → the generic food plan. The v8 portion rules stay. Recorded in ADR-P040 ("Country and Dominican dishes").

### Acceptance Criteria

* [x] `user_profiles.country` on both databases (NOT NULL DEFAULT 'DO'), synced both ways, validated server-side
* [x] País on sign-up (kept on the device until the profile exists) and in Editar perfil
* [x] Dish catalogue (44 dishes) and dish generator, `meal-rules@1.5.0`, with deterministic tests
* [x] Saved weekly plan freezes dish id, name key, swaps; old plans still load
* [ ] Nutrición tab renders dish name, "Ajustado por iCoach" and "(cambio del iCoach)" (integrator)
* [ ] Privacy policy names "país" under Perfil (owner/legal; not covered by the published text)
* [ ] Catalog gaps for prototype ingredients: casabe, queso blanco/de freír, cinnamon (need a sourced catalog batch, ADR-P040 D10)

### Related Documents

* .ai/12_DECISIONS.md (ADR-P040)
* docs/design/appfitnessrd-prototipo.html

---

## [FEATURE-033] Exercise library search and filter chips

Status: In Review (follow-up branch `feat/exercise-library-dropdowns`; first slice merged in #309, OTA 346e63f5)
Priority: P2
Type: Feature
Owner: Project owner (decisions, merges) · Engineering (delivery)
Created: 2026-12-05
Updated: 2026-12-05

### Description

Owner request: search the exercise library by name and filter by type (Fuerza, Cardio, Resistencia, Movilidad/Flexibilidad, Core), muscle group and equipment. Every catalog exercise has an owner-approved type (`exercise-types@1.0.0`: 43 / 5 / 5 / 8 / 4); a test fails if one is untagged. Presentation only: the synced `category` and the routine generator are unchanged. JS only, ships by EAS Update.

### Acceptance Criteria

* [x] Search by Spanish or English name, ignoring case and accents; your own exercises included
* [x] Chips: type, muscle group, equipment ("Sin equipo" = bodyweight/none); one per row, rows combined; "Quitar filtros", result count, empty state
* [x] Every catalog exercise typed; test fails on an untagged or unknown key
* [x] es/en; domain and screen tests
* [ ] OTA and device check (owner)
* [x] Follow-up (owner): the three chip rows became three compact dropdowns in one row under the search box, each reading "Todos" until a value is picked, showing the chosen value, with a one-tap ✕ to clear it; same filtering logic

### Related Documents

* docs/design/README.md

---

## [FEATURE-032] "Omitir" and "Cambia este plato" synced to the account, with "Deshacer"

Status: In Review (branch `feat/meal-day-choices-sync`)
Priority: P1
Type: Feature
Owner: Project owner (decisions, merges) · Engineering (delivery)
Created: 2026-12-05
Updated: 2026-12-05

### Description

Owner decision 2 of FEATURE-031: no local-only data. Skips and dish swaps were kept only on the phone (`app_metadata`), so a reinstall or a second phone lost them. They now live in one synced row per day and meal (`meal_day_choices`), and "Omitir" gets an undo. Recorded in ADR-P053 Amendment 2. **Release order:** API merge and Railway deploy (both environments, migration `20261205120000_meal_day_choices`) before the one OTA that carries FEATURE-031 and this.

### Acceptance Criteria

* [x] API: `meal_day_choices` (user, date, slot, skipped, swap_dish_id, version, soft delete, sync_seq), deterministic id, migration, sync handler, REST `GET`/`PUT`/`DELETE /users/me/meal-day-choices`, auth, paid-write guard, read-only can read
* [x] Mobile: SQLite migration 013; every skip, undo and swap writes the row and queues it in one transaction; pull restores them on a new phone; stores re-read after each sync
* [x] "Deshacer" on a meal skipped today reopens it and the rebalance includes it again
* [x] Existing phone-only skips and swaps move to the account once per account, nothing half-moved, other accounts untouched
* [x] Conflict review covers the new entity (4 labels, PROPOSED); es/en
* [x] Tests: API unit, e2e (sync, REST, read-only 402, raw-create equivalence); mobile repository on real SQLite + queue, two-phone sync through the real worker, stores, UI
* [ ] API merged and deployed to Railway (1e78, 5cfa), healthy, before the OTA (owner gate)
* [ ] One OTA with FEATURE-031; device check: skip/undo/swap restored on a second phone (owner)

### Related Documents

* .ai/12_DECISIONS.md (ADR-P053 Amendment 2)
* docs/design/README.md
* docs/legal/DATA_INVENTORY.md

---

## [FEATURE-031] "Registrar lo que comí": a meal entered food by food replaces the suggestion

Status: In Review (branch `feat/meal-log-what-i-ate`)
Priority: P1
Type: Feature
Owner: Project owner (decisions, merges) · Engineering (delivery)
Created: 2026-12-04
Updated: 2026-12-04

### Description

Owner request: a meal's "Cambiar" also offers "Registrar lo que comí". The person adds foods one by one (catalogue search with Spanish names, a portion in grams or the household unit), sees the running kcal and macros, and saves. The logged meal closes its slot, syncs (no local-only data), and the Coach re-plans today's other meals at once; after the last meal, the difference moves to the next days only when the carry-over rules say so. Saved foods can be edited or removed later. Recorded in ADR-P053 Amendment 1 (`meal-entry@1.0.0`). Mobile only: no API change and no build, so it ships by EAS Update. Example: the Coach suggested tortilla de espinaca + pan integral, the person ate guineos verdes + huevos hervidos.

### Acceptance Criteria

* [x] "Cambiar plato" offers "Elegir otro plato" and "Registrar lo que comí"; read-only keeps it disabled
* [x] Foods added one by one from the catalogue (plus "Más alimentos" and custom foods), with Spanish names; dietary exclusions warn, allergies block
* [x] Portion in grams, ml or the household unit; the 14 foods without a sourced gram weight offer the household unit only (owner decision 1); invalid amounts cannot be saved
* [x] Running total of kcal, protein, carbs and fat, beside the suggested meal's kcal
* [x] One local transaction per save, each change queued to the existing `meal_items` sync; the meal becomes "Registrado"
* [x] Today's open meals rebalance in real time; the screen says what the Coach did; after the last meal, carry-over only when advisable (C2 / C3)
* [x] "Ver / editar" reopens the meal to change portions, remove foods or add one; removing all reopens the meal
* [x] es/en; domain, repository (real SQLite + sync queue), store and screen tests
* [ ] Device check, then one OTA together with the skip/swap sync PR (owner)

### Follow-up

* Next PR (owner decision 2): sync "Omitir" and "Cambia este plato" to the API (today `app_metadata` only); Railway deploy before the OTA. One OTA for both.

### Related Documents

* .ai/12_DECISIONS.md (ADR-P053 Amendment 1)
* docs/design/README.md

---

## [FEATURE-030] Water logged and synced, in ml, glasses or oz, with or without a watch

Status: In Review (branch `codex/water-glasses`, PR #306)
Priority: P1
Type: Feature
Owner: Project owner (decisions, merges) · Engineering (delivery)
Created: 2026-12-03
Updated: 2026-12-03

### Description

Owner request: people without a watch log water; the internal unit stays ml. Then (same day, before merge): no local-only data, so water syncs to the API like meals and workouts, and the person picks ml, glasses or US fl oz. Recorded in ADR-P048 Amendment 3 (`water@1.1.0`, Prisma migration `20261203180000_water_logs`, SQLite migration 012). No Health Connect write permission, no native or plugin change. **Release order:** API merge and Railway deploy (both environments) before any OTA.

### Acceptance Criteria

* [x] Suggested goal (8 men / 7 women / 8 unknown, +2 on a training day); the person's goal (ml) wins; "Usar la sugerida" resets
* [x] API: `water_logs` (user, date, ml, source, logged_at, version, soft delete) and `user_profiles.water_goal_ml` / `water_unit`; migration; sync handler; REST CRUD under `/users/me/water-logs`; auth; paid-write guard; read-only can read
* [x] Mobile: log, edit, delete and the goal/unit go to the server through the guarded sync queue; local table is the offline cache; a pull restores everything on a new phone
* [x] Real time: every change updates the Inicio card and goal at once; each finished sync reloads them
* [x] Units ml / glasses / oz in Perfil → Agua; entry, editing and reading in the unit; quick button follows the unit (+1 vaso / +250 ml / +8 oz); edit or delete any of today's entries
* [x] Today's total = logged + Health Connect hydration (added live, never stored: no double count)
* [x] Conflict review covers water entries and the profile's goal and unit; es/en
* [ ] API merged and deployed to Railway (1e78, 5cfa), healthy, before any OTA (owner gate)
* [ ] Device check with and without Health Connect, and restore on a second phone (owner)

### Related Documents

* .ai/12_DECISIONS.md (ADR-P048 Amendment 3)
* docs/design/README.md

---

## [FEATURE-027] Routines that change week to week

Status: Done (PR #302, merged 2026-12-03)
Priority: P1
Type: Feature
Owner: Project owner (decisions, merges) · Engineering (delivery)
Created: 2026-12-03
Updated: 2026-12-03

### Description

Owner report: the routines repeat every week. Recorded in ADR-P040, Addendum "Weekly rotation and upper/lower split" (`icoach-workout-rules@1.4.0`, `exercise-catalog@0.4.0`). JavaScript only, so it can ship as an OTA update.

### Acceptance Criteria

* [x] `weekIndex` taken from the plan's `weekStart`, rotation deterministic per week
* [x] No exercise in two sessions in a row within a week when the slot has another option
* [x] 4+ days alternate upper / lower sessions; 1–3 days stay full body; es/en session names
* [x] 28 new exercises (Spanish names, existing figures, UUIDv5 ids mirrored in the API seed)
* [x] Tests: bodyweight 3 days over 4 weeks varies every slot; plank, glute bridge and snow angel in ≤ 50 % of sessions; split alternates; exclusions and injury substitutes still apply
* [ ] Device check of a 3-day and a 5-day plan across a week change (owner, next tester build or OTA)

### Related Documents

* .ai/12_DECISIONS.md (ADR-P040)

---

## [FEATURE-028] Meal plans that change week to week

Status: In Review (branch `codex/weekly-meal-rotation`)
Priority: P1
Type: Feature
Owner: Project owner (decisions, merges) · Engineering (delivery)
Created: 2026-12-03
Updated: 2026-12-03

### Description

Owner report: the meal plan repeats every week. Recorded in ADR-P040, Addendum "The meal plan moves on week to week" (`meal-rules@1.8.0`, `do-dishes@1.3.0`). JavaScript only, OTA-able.

### Acceptance Criteria

* [x] Plans follow the week (`weekIndex` from the plan's `weekStart`, never in the seed), in the Dominican and food-based generators; the Nutrition preview is next week's plan
* [x] No main-meal dish twice in any 7 days (across week boundaries); the merienda spaced as far as the 3-of-4 rule allows
* [x] 22 new Dominican dishes with es/en names; day totals within the existing ceiling over 13,200 checked days
* [x] Exclusions never change which dish is served; the food plans stay aligned
* [x] Owner choice (2026-12-03): the merienda keeps 3-of-4 (its everyday dishes come back every 4th day)
* [ ] Device check across a week change (owner)

### Related Documents

* .ai/12_DECISIONS.md (ADR-P040)

---

## [FEATURE-029] 47 Dominican meriendas, rotating evenly

Status: In Review (branch `codex/dominican-snacks`)
Priority: P1
Type: Feature
Owner: Project owner (decisions, merges) · Engineering (delivery)
Created: 2026-12-03
Updated: 2026-12-03

### Description

Owner request: 30+ Dominican meriendas combining foods, the list approved before coding. Recorded in ADR-P040, Addendum "47 Dominican meriendas, rotating evenly" (`meal-rules@1.9.0`, `do-dishes@1.4.0`, `food-catalog@1.17.0`).

### Acceptance Criteria

* [x] 32 new meriendas (47 in all) with es/en names, realistic portions, no added sugar
* [x] Every merienda everyday; the slot rotates evenly (no 3-of-4 split), no repeat within 7 days, every merienda served once per turn
* [x] 3 new foods from the pinned USDA SR Legacy archive (guanábana, níspero, plátano maduro al horno), canonical artifacts regenerated, no existing food changed
* [x] Day totals within range over 13,200 checked days
* [ ] Device check of the merienda over a week change (owner)

### Related Documents

* .ai/12_DECISIONS.md (ADR-P040)

---

## [FEATURE-018] Staff Backoffice (custom panel at /admin)

Status: In Progress (PR 1 merged 2026-11-24 as #272; image PR #273; PR 2 #274 complete, awaiting owner merge)
Priority: P1
Type: Feature
Owner: Project owner (decisions, merges, secrets) · Engineering (delivery)
Created: 2026-11-24
Updated: 2026-11-25

### Description

Owner request 2026-11-24: a full admin backoffice in two PRs, as a custom panel (NestJS API + Vite/React SPA in `admin/`, served at `/admin`, Spanish UI). Separate staff accounts with mandatory TOTP, owner-managed RBAC, an append-only staff audit trail, and no access to health data. Recorded in ADR-P049.

### Acceptance Criteria

PR 1 — foundation and support:

* [x] Staff, role, permission, invite, session and audit tables + migration (triggers: immutable owner and system role, owner-only permissions, append-only audit)
* [x] Sign-in with Argon2 password + TOTP, short sessions, throttling, CSRF header, invites, bootstrap command
* [x] Staff and role management screens (owner only)
* [x] User search, list and detail (account and support fields only)
* [x] Support actions with confirmation and audit: resend verification, password-reset email, clear throttle, log out everywhere, suspend/reactivate, permanent delete with typed email
* [x] Dashboard: totals, new per day (30 d), verified %, active 7 d, Pro count
* [x] Tests: 403 without permission, blocked without 2FA, immutable owner, each action and its audit entry, no health data returned
* [ ] Owner sets `ADMIN_*` secrets and runs `admin:bootstrap` per environment
* [ ] API image builds and ships `admin/dist` (deployment change, not in PR 1)

PR 2 — app management (after PR 1 merges):

* [x] Catalogue (owner decision 2026-11-25, ADR-P049 A5): foods add / correct as a new revision / retire (hidden from search, syncs still accepted) / restore; built-in foods and exercises read-only
* [x] App config: maintenance banner (API, panel, app shell and sign-in)
* [x] Minimum supported app version: stored, published and enforced on Android with `expo-application` (owner-approved 2026-11-25, ADR-P049 A2); takes effect from the first build that includes it
* [x] Subscriptions: read RevenueCat entitlement; grant/revoke promotional Pro (`subscriptions.grant`, audited)
* [x] CSV export of the user list (no health data), its own permission `users.export` (SUPER_ADMIN only by default), audited
* [x] ADR-P049 amendment 1 (A1–A5)
* [ ] Exercise catalogue editing: needs phones to download catalogue updates (new ADR + app build)

### Related Documents

* .ai/12_DECISIONS.md (ADR-P049)
* api/DEPLOYMENT.md (`ADMIN_*` variables, bootstrap)
* admin/README.md

---

# Research Backlog

## [RESEARCH-001] SQLite Encryption Strategy

Status: Proposed
Priority: P1
Type: Research
Owner: Unassigned
Created: 2026-07-03
Updated: 2026-07-03

### Description

Evaluate the safest and most practical local encryption strategy for Expo SQLite.

### Acceptance Criteria

* [ ] Expo SQLite limitations reviewed
* [ ] SQLCipher feasibility reviewed
* [ ] Field-level encryption reviewed
* [ ] Key management strategy documented
* [ ] Recommendation recorded in ADR

### Related Documents

* .ai/04_DATABASE.md
* .ai/05_SECURITY.md
* .ai/12_DECISIONS.md

---

# Backlog Maintenance Rules

Every backlog item must:

* Have a unique ID
* Have a clear priority
* Have a defined type
* Have acceptance criteria
* Reference related documents when applicable
* Be updated when status changes

Completed items should remain documented for traceability.

---

# AI Instructions

Every AI agent working on AppFitness must use this backlog to understand priorities and avoid inventing unrelated tasks.

Before implementing work, verify whether the task exists here.

If a new issue is discovered, propose a backlog item instead of implementing unrelated changes immediately.

Do not remove completed work.

Do not silently change priorities.

When creating new tasks, follow the task template exactly.
