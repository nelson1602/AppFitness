# AppFitness Architecture Decision Records

Version: 1.0
Status: Active
Last Updated: 2026-07-03

---

# Purpose

This document records the official Architecture Decision Records (ADRs) for AppFitness.

Every major technical decision must be documented here to preserve architectural memory, avoid repeated debates, reduce AI hallucinations, and keep the project consistent over time.

This file is the official historical record of why key decisions were made.

---

# ADR Rules

Every architectural decision must include:

* ID
* Title
* Status
* Date
* Context
* Decision
* Options Considered
* Rationale
* Consequences
* Related Documents

---

# ADR Status Values

## Proposed

The decision is under consideration.

## Accepted

The decision is approved and active.

## Deprecated

The decision is no longer recommended but may still exist in the codebase.

## Superseded

The decision was replaced by a newer ADR.

## Rejected

The option was evaluated and intentionally not selected.

---

# ADR Template

```md
## ADR-0000 — Decision Title

Status: Proposed  
Date: YYYY-MM-DD  
Owner: Architecture  

### Context

Explain the problem, background, constraints, and why a decision is needed.

### Decision

State the decision clearly.

### Options Considered

1. Option A
2. Option B
3. Option C

### Rationale

Explain why the selected option is the best fit.

### Consequences

Positive:

- Benefit 1
- Benefit 2

Negative:

- Trade-off 1
- Trade-off 2

### Related Documents

- .ai/00_PROJECT.md
- .ai/01_ARCHITECTURE.md
```

---

# Accepted Architecture Decisions

---

## ADR-0001 — Use Clean Architecture, DDD, and Feature-First Organization

Status: Accepted
Date: 2026-07-03
Owner: Architecture

### Context

AppFitness must evolve into a production-grade mobile health and fitness platform with offline-first behavior, deterministic coaching, secure health data handling, and future AI capabilities.

The project needs an architecture that supports long-term maintainability and controlled growth.

### Decision

AppFitness will use:

* Clean Architecture
* Domain-Driven Design
* Feature-First organization
* Repository Pattern
* Modular Monolith principles

### Options Considered

1. Layer-by-type architecture
2. Feature-first architecture
3. Flat component-based architecture
4. Clean Architecture with DDD

### Rationale

Clean Architecture + DDD + Feature-First provides the best balance between scalability, maintainability, testability, and modularity.

It also allows future extraction of modules into services if required.

### Consequences

Positive:

* Clear module boundaries
* Easier testing
* Better maintainability
* Lower risk of duplicated business logic
* Stronger separation between UI, domain, and infrastructure

Negative:

* Requires more discipline
* Initial structure may feel more complex than a simple app

### Related Documents

* .ai/01_ARCHITECTURE.md
* .ai/03_CODING_STANDARDS.md

---

## ADR-0002 — Use React Native with Expo for Mobile Development

Status: Accepted
Date: 2026-07-03
Owner: Mobile Architecture

### Context

AppFitness must support both iOS and Android with a native-feeling experience while maintaining development speed and long-term scalability.

### Decision

The mobile application will use:

* React Native
* Expo
* TypeScript strict mode

### Options Considered

1. Native iOS + Native Android
2. Flutter
3. React Native CLI
4. React Native with Expo

### Rationale

Expo provides a strong development workflow, faster iteration, OTA updates, EAS Build, native capabilities, and broad ecosystem support.

React Native aligns well with the TypeScript-based backend and shared engineering standards.

### Consequences

Positive:

* Faster cross-platform development
* Strong Expo ecosystem
* Easier builds with EAS
* OTA update support
* Shared TypeScript knowledge

Negative:

* Some native capabilities may require development builds
* Some low-level native customization may require additional configuration

### Related Documents

* .ai/06_MOBILE.md
* .ai/02_TECH_STACK.md

---

## ADR-0003 — Use NestJS as the Backend Framework

Status: Accepted
Date: 2026-07-03
Owner: Backend Architecture

### Context

AppFitness requires a backend capable of authentication, synchronization, health data storage, background jobs, API validation, security controls, and future AI integrations.

### Decision

The backend will use:

* NestJS
* TypeScript
* Modular Monolith architecture

### Options Considered

1. Express
2. Fastify standalone
3. NestJS
4. Microservices from day one

### Rationale

NestJS provides enterprise-grade structure, strong TypeScript support, dependency injection, modular architecture, validation, testing support, and clean integration with PostgreSQL, Prisma, Redis, and background workers.

### Consequences

Positive:

* Strong modularity
* Good testing support
* Better long-term maintainability
* Excellent fit for DDD-style modules
* Easier future extraction into microservices

Negative:

* More structure than Express
* Slightly higher learning curve

### Related Documents

* .ai/01_ARCHITECTURE.md
* .ai/02_TECH_STACK.md

---

## ADR-0004 — Use PostgreSQL with Prisma for Server Persistence

Status: Accepted
Date: 2026-07-03
Owner: Database Architecture

### Context

The backend requires a reliable relational database for health data, users, synchronization records, audit logs, analytics, and long-term persistence.

### Decision

The server database will use:

* PostgreSQL
* Prisma ORM
* Prisma Migrate

### Options Considered

1. MySQL
2. MongoDB
3. PostgreSQL
4. Supabase-only backend
5. Prisma
6. TypeORM

### Rationale

PostgreSQL provides strong relational integrity, transactions, indexing, JSON support, and production reliability.

Prisma provides type-safe database access and a strong migration workflow.

### Consequences

Positive:

* Strong relational consistency
* Type-safe queries
* Good migration tooling
* Excellent fit for structured health data

Negative:

* Requires careful migration management
* Prisma abstractions must not replace proper database design

### Related Documents

* .ai/04_DATABASE.md
* .ai/02_TECH_STACK.md

---

## ADR-0005 — Use Expo SQLite as the Local Operational Database

Status: Accepted
Date: 2026-07-03
Owner: Mobile/Data Architecture

### Context

The app must remain functional offline for up to 48 hours.

Users must be able to log evaluations, meals, workouts, progress, and iCoach-related changes without Internet access.

### Decision

The mobile app will use:

* Expo SQLite as the local operational database
* Repository Pattern for all persistence access
* Local-first writes

### Options Considered

1. AsyncStorage
2. MMKV only
3. Realm
4. WatermelonDB
5. Expo SQLite

### Rationale

SQLite provides relational structure, transactions, local query performance, and better suitability for complex health, nutrition, workout, and synchronization data.

### Consequences

Positive:

* Strong offline support
* Structured relational data
* Better synchronization modeling
* Works well with repository pattern

Negative:

* Requires schema migration planning
* Sensitive data encryption needs additional strategy

### Related Documents

* .ai/04_DATABASE.md
* .ai/06_MOBILE.md
* .ai/05_SECURITY.md

---

## ADR-0006 — Use Offline-First Synchronization with a Local Sync Queue

Status: Accepted
Date: 2026-07-03
Owner: Data Architecture

### Context

AppFitness must operate offline for 1–2 days and synchronize safely when connectivity returns.

Direct network-dependent writes would create poor UX and data loss risks.

### Decision

All user changes will be written locally first and then added to a sync queue.

Synchronization flow:

User Action
→ SQLite
→ Sync Queue
→ Background Sync
→ Backend API
→ PostgreSQL

### Options Considered

1. Online-only writes
2. Immediate API write with local cache
3. Local-first writes with sync queue
4. Full real-time sync

### Rationale

A local sync queue is the safest and most predictable model for offline-first behavior.

It supports retry, conflict detection, idempotency, and delayed synchronization.

### Consequences

Positive:

* App remains usable offline
* Better data resilience
* Safer synchronization
* Better UX during poor connectivity

Negative:

* Requires careful conflict handling
* Requires queue monitoring and retry logic

### Related Documents

* .ai/04_DATABASE.md
* .ai/06_MOBILE.md

### Addendum BUG-049 (2026-11-11) — Automatic sync triggers

The device sync worker no longer runs only when someone taps it. While the app is signed in and in the foreground, it runs at start, on every return to the foreground, 2 s after the last local write, and right after a failed op's backoff ends (or every 30 s after an offline or server-error run with no backoff to wait for). That retry stands in for a connectivity listener, which is not in the approved stack. A session or subscription problem is never retried automatically. "Sincronizar ahora" stays. Nothing runs in the background or on Web. See BUG-049.

---

## ADR-0007 — Use a Deterministic iCoach Engine with Future AI Extension

Status: Accepted
Date: 2026-07-03
Owner: iCoach Architecture

### Context

AppFitness needs intelligent coaching recommendations based on user health, nutrition, workout history, restrictions, and goals.

Because the app handles health-related data, recommendations must be explainable, deterministic, and safe.

### Decision

The iCoach system will be divided into:

1. Deterministic Rule Engine
2. Knowledge Engine
3. Optional AI Provider Layer

The Deterministic Rule Engine is always the primary decision maker.

AI may explain, summarize, educate, or assist, but must not override deterministic rules.

### Options Considered

1. Fully AI-generated coaching
2. Fully static rule system
3. Deterministic engine with optional AI support
4. Cloud-only recommendation system

### Rationale

This hybrid architecture preserves safety and explainability while allowing future AI-powered improvements.

### Consequences

Positive:

* Safe recommendations
* Offline-capable coaching
* Explainable decisions
* Future AI support without rewriting core logic

Negative:

* Requires more rule documentation
* Requires strong testing discipline

### Related Documents

* .ai/07_ICOACH.md
* .ai/09_TESTING.md
* .ai/05_SECURITY.md

---

## ADR-0008 — Use Zustand for Mobile State Management

Status: Accepted
Date: 2026-07-03
Owner: Mobile Architecture

### Context

The mobile app needs lightweight state management for UI state, derived state, local persistent state orchestration, and reactive dashboard updates.

### Decision

Use Zustand as the primary mobile state management library.

SQLite remains the persistence layer.

Zustand must not replace the database.

### Options Considered

1. Redux Toolkit
2. Zustand
3. React Context only
4. MobX
5. Jotai

### Rationale

Zustand is lightweight, simple, performant, TypeScript-friendly, and well suited for React Native.

It avoids Redux boilerplate while still supporting scalable stores.

### Consequences

Positive:

* Low boilerplate
* Fast state updates
* Good DX
* Easy feature-level stores

Negative:

* Requires discipline to avoid global mutable state misuse
* Persistence responsibilities must remain in SQLite/repositories

### Related Documents

* .ai/06_MOBILE.md
* .ai/03_CODING_STANDARDS.md

---

## ADR-0009 — Use Expo Router for Navigation

Status: Accepted
Date: 2026-07-03
Owner: Mobile Architecture

### Context

AppFitness requires typed, scalable, protected, and deep-link-friendly navigation.

### Decision

Use Expo Router for mobile navigation.

### Options Considered

1. React Navigation manually configured
2. Expo Router
3. Custom navigation layer

### Rationale

Expo Router provides file-based routing, deep link support, protected route patterns, and strong Expo integration.

### Consequences

Positive:

* Better Expo alignment
* Easier route organization
* Deep link support
* Cleaner navigation structure

Negative:

* Requires careful folder organization
* Must avoid overly nested routes

### Related Documents

* .ai/06_MOBILE.md
* .ai/08_UI_UX.md

---

## ADR-0010 — Use Material Design 3 as the Base Design Language

Status: Accepted
Date: 2026-07-03
Owner: Product Design

### Context

AppFitness requires a professional, modern, accessible, and consistent mobile design system.

### Decision

Use Material Design 3 as the foundation for the design system.

### Options Considered

1. Fully custom design system
2. Apple Human Interface Guidelines only
3. Material Design 3
4. Mixed unstructured design approach

### Rationale

Material Design 3 provides a mature, accessible, token-driven, cross-platform design foundation.

It fits well with React Native and supports light/dark themes, semantic colors, accessibility, and scalable UI patterns.

### Consequences

Positive:

* Consistent UI
* Faster design implementation
* Strong accessibility foundation
* Better theming support

Negative:

* Requires customization to avoid generic appearance
* Must still feel polished and premium

### Related Documents

* .ai/08_UI_UX.md
* .ai/06_MOBILE.md

---

## ADR-0011 — Treat Health Data as Highly Sensitive

Status: Accepted
Date: 2026-07-03
Owner: Security Architecture

### Context

AppFitness will store physical evaluations, doctor notes, injuries, restrictions, nutrition plans, workout history, and health progress.

This data must be treated with strong privacy and security controls.

### Decision

Health-related data is classified as highly sensitive.

The system must follow:

* Privacy by Design
* Security by Design
* HIPAA principles
* GDPR principles
* OWASP Mobile/API guidance

### Options Considered

1. Treat health data as normal app data
2. Encrypt only authentication tokens
3. Treat all health-related data as highly sensitive

### Rationale

Health-related data requires higher protection due to privacy, safety, and compliance implications.

### Consequences

Positive:

* Stronger user trust
* Better regulatory readiness
* Safer architecture
* Reduced risk of sensitive data exposure

Negative:

* More implementation complexity
* Requires secure storage and careful logging

### Related Documents

* .ai/05_SECURITY.md
* .ai/04_DATABASE.md

---

## ADR-0012 — Use GitHub Flow and GitHub Actions

Status: Accepted
Date: 2026-07-03
Owner: DevOps

### Context

The project requires a simple but reliable workflow for code collaboration, quality gates, and automated validation.

### Decision

Use:

* GitHub Flow
* GitHub Actions
* Conventional Commits
* Pull Request checks

### Options Considered

1. GitFlow
2. Trunk-based development
3. GitHub Flow
4. Manual deployment workflow

### Rationale

GitHub Flow is simple, effective, and appropriate for a growing project.

GitHub Actions integrates well with repository checks, CI/CD, secrets, testing, and deployment automation.

### Consequences

Positive:

* Simple branching model
* Easy automation
* Good CI/CD integration
* Lower operational complexity

Negative:

* Requires strong discipline around PR quality
* Release processes must be clearly documented

### Related Documents

* .ai/10_DEPLOYMENT.md
* .ai/09_TESTING.md
* .ai/03_CODING_STANDARDS.md

---

## ADR-0013 — Migration Strategy from Web MVP to Mobile Offline-First Architecture

Status: Accepted
Date: 2026-07-03
Owner: Architecture

### Context

AppFitness currently exists as a working MVP:

* `client/` — Vite + React 18 web SPA, React Router, Zustand, Tailwind CSS,
  i18next, socket.io-client, vite-plugin-pwa.
* `server/` — Express 4 API with routes/controllers/services/models/engines,
  Prisma ORM against a **SQLite** datasource, JWT auth with bcryptjs hashing.

This MVP was built and shipped (5 commits: MVP, AI engines, a11y/i18n/PWA
phases, dependency fixes) before `.ai/*` existed. It has zero automated test
coverage, no CI/CD, and no offline capability.

The `.ai/*` documentation defines the official target architecture
(ADR-0001 through ADR-0012): React Native + Expo mobile app, NestJS backend,
PostgreSQL as system of record, Expo SQLite as local operational database,
offline-first synchronization via a local sync queue, and a deterministic
iCoach engine.

The target architecture and the current implementation diverge at nearly
every layer: platform (web vs. mobile), framework (Express vs. NestJS),
database (SQLite-only vs. dual PostgreSQL/SQLite with sync), and password
hashing (bcryptjs vs. Argon2). A decision is required on how to move from
one to the other without disrupting the working MVP or losing the
engineering investment already made.

### Decision

AppFitness will migrate from the current web MVP to the target
mobile offline-first architecture **incrementally, in isolated phases,
running the new stack alongside the existing MVP** until each capability
reaches parity and is verified safe to cut over. The MVP is not deleted,
frozen mid-migration, or rewritten in place — it continues operating as
the reference implementation and (optionally) as the live system for
existing users until the mobile app reaches functional parity.

Detailed phase-by-phase execution is defined in `.ai/13_MIGRATION_ROADMAP.md`.

### Current State

* Platform: Web SPA only. No mobile app exists.
* Backend: Express, not NestJS. No dependency injection, module, or guard
  structure.
* Database: Single SQLite database via Prisma, used as if it were a
  traditional server database (not offline-local storage). No PostgreSQL.
  No dual-database model. No sync queue.
* Auth: JWT + bcryptjs. No RBAC verified. No Argon2.
* Testing: None. No unit, integration, component, or E2E tests exist.
* CI/CD: None. No `.github/workflows`, no Docker.
* Undocumented dependency: `socket.io` / `socket.io-client` used for
  realtime features with no corresponding entry in `02_TECH_STACK.md`.

### Target State

As defined in `.ai/01_ARCHITECTURE.md`, `.ai/02_TECH_STACK.md`,
`.ai/04_DATABASE.md`, `.ai/06_MOBILE.md`, `.ai/07_ICOACH.md`, and
ADR-0001 through ADR-0012:

* React Native + Expo mobile app (iOS/Android), TypeScript strict,
  Feature-First + Clean Architecture + DDD, Expo Router, Zustand.
* NestJS backend, modular monolith, PostgreSQL system of record via Prisma.
* Expo SQLite as the offline-first operational database, with a
  retryable/idempotent/conflict-aware sync queue to PostgreSQL.
* Deterministic, versioned, explainable iCoach engine as the core
  intelligence of the product.
* Full test pyramid (unit/integration/component/E2E) and GitHub Actions
  CI/CD per `.ai/09_TESTING.md` and `.ai/10_DEPLOYMENT.md`.

### Options Considered

1. **Full rewrite** — freeze the MVP, build the entire target stack from
   scratch, cut over in one release.
2. **In-place transformation** — incrementally replace pieces of
   `client/`/`server/` in the same codebase until it converges on the
   target stack.
3. **Parallel incremental migration** — build the new mobile/NestJS/
   Postgres stack in new, isolated directories alongside the untouched
   MVP, migrate feature-by-feature, and cut over only when each phase
   passes its exit criteria.
4. **Do nothing** — keep the MVP indefinitely and treat `.ai/*` as
   aspirational only.

### Rationale

**Why a full rewrite is rejected:**

* `CLAUDE.md` and `.ai/01_ARCHITECTURE.md` explicitly discourage large
  rewrites ("Large rewrites are discouraged... new capabilities should
  extend existing modules") and require incremental, verifiable steps.
* A full rewrite defers all validation to a single "big bang" cutover —
  the riskiest possible strategy for an application whose Decision
  Hierarchy (`00_PROJECT.md`) places user safety and data integrity
  above everything else, including developer convenience and speed.
* The MVP already encodes real product knowledge (iCoach engine logic,
  nutrition/workout rules, UX flows) that would be expensive and
  error-prone to reconstruct from memory rather than by reference.
* There is currently no automated test suite, so a rewrite would have no
  regression safety net to confirm behavioral parity — differences would
  only surface after users are affected.

**Why an incremental, parallel migration is safer:**

* Each phase in `.ai/13_MIGRATION_ROADMAP.md` has its own exit criteria,
  so failure is contained to one phase rather than the whole program.
* The existing MVP keeps serving as a living functional specification —
  new mobile/NestJS features are built by reading the MVP's current
  behavior first, satisfying `01_ARCHITECTURE.md`'s "Understand existing
  code before modifying it" principle.
* Running the new stack in new directories (`mobile/`, and a new backend
  directory, e.g. `api/`) avoids destabilizing the MVP that may still be
  serving real users/data during the transition.
* It allows testing, CI/CD, and security posture (Argon2, RBAC, audit
  logging) to be built in from day one of the new stack, instead of
  retrofitted under time pressure.

**What can be reused as-is or as reference:**

* Product/business logic embedded in `server/src/engines/*` (coach,
  gamification, health, notification, progress, recommendation) — reused
  as the *specification* for the deterministic iCoach engine (Phase 9),
  not copied wholesale, since it must become framework-independent and
  versioned per `07_ICOACH.md`.
* `server/prisma/schema.prisma` entity definitions — reused as the input
  reference for the target PostgreSQL schema design (Phase 3); field
  names, relationships, and business fields carry over even though the
  provider, sync metadata, and versioning columns change.
* Zod validation schemas and Zustand store patterns from `client/` —
  directly reusable idioms in the mobile app (both are already the
  documented mobile tech stack; see `02_TECH_STACK.md`).
* UX/flow decisions already made in `client/src/features/*` (screen
  structure, what data is collected, in what order) — reused as UX
  reference for `.ai/08_UI_UX.md`-compliant mobile screens.
* i18next locale files (`client/src/i18n/locales`) — reusable content,
  ported to the mobile i18n setup.

**What must be replaced (not ported as code):**

* The Express server itself — replaced by NestJS (ADR-0003). Controllers/
  routes are re-implemented as Nest controllers/modules, not adapted in
  place.
* The Prisma SQLite datasource on the backend — replaced by PostgreSQL
  (ADR-0004). This requires new migrations, not a schema swap.
* bcryptjs password hashing — replaced by Argon2 (`02_TECH_STACK.md`,
  `05_SECURITY.md`). Existing bcrypt hashes need an explicit rehash-on-
  login migration path (Phase 6), not a bulk conversion, since plaintext
  passwords aren't available.
* The web SPA itself — not ported to mobile; mobile screens are built
  fresh in Expo per `06_MOBILE.md`/`08_UI_UX.md`, using the SPA only as
  behavioral/UX reference.
* Any direct online-only assumption (immediate API calls with no local
  persistence) — replaced by the offline-first local-write-then-sync
  model (ADR-0006).

**What should be isolated (kept, but walled off during migration):**

* The current `client/` and `server/` directories remain untouched and
  fully operational for the duration of the migration, isolated from new
  work by living in separate top-level directories from the new mobile/
  backend code. No shared imports between old and new stacks.
* `socket.io`/`socket.io-client` (undocumented dependency) — isolated
  and not propagated into the new architecture until it goes through the
  ADR process required by `02_TECH_STACK.md`'s Dependency Policy. If
  realtime functionality is required in the target architecture, it must
  be proposed as its own ADR.
* The existing SQLite `dev.db` and its data — isolated as MVP-only state;
  it is not migrated automatically into PostgreSQL. Any real user data
  migration is a separate, explicitly-approved data migration effort,
  not an implicit side effect of this ADR.

### Migration Phases (Summary)

Full detail, objectives, affected files, dependencies, risks, validation
commands, and exit criteria for each phase are defined in
`.ai/13_MIGRATION_ROADMAP.md`:

0. Stabilize and document current MVP
1. Create mobile app foundation
2. Create backend foundation with NestJS
3. Design PostgreSQL schema
4. Design local Expo SQLite schema
5. Implement sync queue
6. Port/rebuild authentication
7. Port/rebuild user profile
8. Port/rebuild medical and physical evaluation module
9. Implement deterministic iCoach engine
10. Implement mobile dashboard
11. Add tests and CI/CD
12. Prepare store release

### Risks

* **Dual maintenance cost:** the MVP and the new stack both need to be
  kept working simultaneously for the duration of the migration,
  increasing short-term engineering load.
* **Scope/behavior drift:** without Phase 0 stabilization and
  documentation, the new stack may unintentionally diverge from actual
  MVP behavior that users depend on.
* **Sensitive-data handling gap:** medical/health data (Phase 8) is the
  highest-risk phase — encryption strategy (ADR-P001, still Proposed)
  must be resolved before, not during, that phase.
* **Password migration:** bcrypt → Argon2 requires a rehash-on-login
  strategy; if mishandled, it could lock out existing users or leave a
  mixed-hash state improperly validated.
* **Undocumented dependency creep:** `socket.io` or other patterns from
  the MVP could silently leak into the new architecture without going
  through the ADR process if migration engineers copy code too literally.
* **Indefinite parallel state:** without clear phase exit criteria and a
  decommissioning trigger for the MVP, the project could end up
  permanently maintaining two systems.

### Rollback Strategy

* Because the new stack lives in isolated directories and the MVP is
  never modified, rollback at any point before full cutover is simply
  **continuing to operate the existing MVP** — there is no shared state
  to unwind.
* Each phase's exit criteria acts as a go/no-go gate; a failed phase
  blocks progression to the next phase but does not affect the MVP or
  previously completed phases.
* Data migration (when real user data eventually moves from SQLite to
  PostgreSQL) must follow `.ai/04_DATABASE.md`'s backup and versioning
  rules and have its own tested rollback/restore procedure before it is
  executed — this ADR does not authorize that data migration itself.
* Final cutover (retiring `client/`/`server/`) only happens after mobile
  app parity is confirmed via the acceptance criteria below, and must be
  its own explicitly approved step, not an automatic consequence of
  reaching Phase 12.

### Acceptance Criteria

This ADR is satisfied, and migration is considered complete, when:

* [ ] All 12 phases in `.ai/13_MIGRATION_ROADMAP.md` have met their exit
      criteria.
* [ ] The mobile app + NestJS/PostgreSQL backend reach functional parity
      with the current MVP's feature set (coach, dashboard, gamification,
      health, measurements, nutrition, profile, progress, reevaluation,
      supplements, workouts).
* [ ] Offline-first behavior is verified for 48 hours per
      `00_PROJECT.md`/`06_MOBILE.md`.
* [ ] iCoach engine outputs are deterministic, versioned, and covered by
      ≥95% test coverage per `09_TESTING.md`.
* [ ] Security checklist in `05_SECURITY.md` passes for the new stack,
      including Argon2 hashing and encrypted sensitive local storage.
* [ ] CI/CD (`.ai/10_DEPLOYMENT.md`) is green and enforced on every PR.
* [ ] A separate, explicit decision (new ADR or documented approval) is
      made before decommissioning `client/`/`server/`.

### Consequences

Positive:

* Preserves a working, revenue/user-serving MVP throughout the migration.
* Each phase is independently testable and reversible, reducing overall
  program risk.
* Forces resolution of currently-undocumented gaps (encryption strategy,
  password migration, socket.io) before they become embedded in the
  target architecture.
* Produces a documented, auditable trail (this ADR + roadmap) that
  future contributors and AI agents can follow without re-litigating the
  strategy.

Negative:

* Two codebases (MVP + new stack) must be maintained in parallel for an
  extended period, at real engineering cost.
* Slower path to full target-architecture delivery than a rewrite would
  nominally promise (though that promise is generally not realized in
  practice for systems of this complexity).
* Requires discipline to prevent the new stack from silently absorbing
  MVP shortcuts (undocumented dependencies, missing tests) during
  "reference" lookups.

### Related Documents

* .ai/00_PROJECT.md
* .ai/01_ARCHITECTURE.md
* .ai/02_TECH_STACK.md
* .ai/04_DATABASE.md
* .ai/05_SECURITY.md
* .ai/06_MOBILE.md
* .ai/07_ICOACH.md
* .ai/09_TESTING.md
* .ai/10_DEPLOYMENT.md
* .ai/13_MIGRATION_ROADMAP.md
* ADR-0001 through ADR-0012

### Amendment — legacy MVP removed (S3 follow-up, 2026-11-18, owner decision)

The legacy `client/` (Vite web MVP) and `server/` (Express MVP) directories
are **removed** from the working tree. The mobile app and the NestJS api
replaced them: neither folder was built, tested or deployed by any
workflow, and they were kept only as read-only reference. The S3
dependency audit found that they still carried advisories, including a
critical one (`proxy-addr` in `server/`) and several highs, with no reason
to maintain them.

* History stays in git: the last commit that contains both folders is
  `e51e62a` (`git show e51e62a:server/...` or
  `git checkout e51e62a -- client server` in a scratch worktree).
* The "run alongside the MVP" decision above is complete. The
  "never import from `client/` or `server/`" rule now holds trivially.
* `.ai/13_MIGRATION_ROADMAP.md` and `.ai/14_CURRENT_MVP_BASELINE.md` stay
  as historical records; their source paths refer to that commit.

---

# Proposed Future ADRs

The following decisions should be evaluated before implementation.

---

## ADR-P001 — SQLite Encryption Strategy

Status: **Accepted** (2026-07-06, by project owner)
Date: 2026-07-03 (expanded Phase 4; accepted at Phase 8 start)
Owner: Security/Data Architecture

### Accepted Decision (2026-07-06)

Option 1: **field-level AES-256-GCM at the app layer**, implemented with
the audited `@noble/ciphers` library. A per-device 256-bit data key is
generated on first use and stored in Expo SecureStore (hardware-backed);
`enc_key_id` tracks the key used per row. Encrypted fields: medical
free-text (`doctor_notes_enc`, `medical_conditions_enc`,
`medications_enc`, `medical_restrictions.notes_enc`). OS-level file
encryption remains as defense-in-depth underneath.

**Refinement recorded at acceptance:** because keys are per-device (and
per-server, ADR-P006), ciphertext cannot travel between devices. Sync
payloads therefore carry sensitive fields protected by TLS 1.3 in
transit, and EACH side encrypts at rest with its own key. True
end-to-end encryption (a shared user key with escrow/multi-device
enrollment) is a possible future hardening with its own ADR.
Consequence: key loss on a device is recoverable — the server retains
the canonical (server-side-encrypted) copy and re-sync restores data.

### Context

Expo SQLite does not provide database encryption. The Phase 4 local
schema design (`.ai/16_SQLITE_SCHEMA_DESIGN.md`, pending) mirrors the
PostgreSQL medical domain locally — doctor notes, medical conditions,
medications, restriction notes — classified Highly Sensitive
(ADR-0011). `.ai/05_SECURITY.md` requires encrypted sensitive local
storage; tokens already have a decided home (SecureStore) and are out
of scope here.

The local schema reserves `*_enc BLOB` columns plus `enc_key_id`
(mirroring the server-side ADR-P006 design), which are compatible with
every option below — schema and repository work are not blocked by this
decision, but **Phase 8 (medical module) must not store real medical
free-text locally until this ADR is Accepted.**

### Decision

Pending.

### Options Considered

1. **Field-level AES-256-GCM at the app layer (recommended candidate)**
   — encrypt sensitive fields before they reach SQLite; per-device data
   key generated on first run and stored in Expo SecureStore
   (hardware-backed keystore); `enc_key_id` supports rotation. Symmetric
   with the server-side ADR-P006 candidate, so mobile and backend share
   one mental model and ciphertext travels through sync without
   re-encryption design work. Requires a vetted JS crypto implementation
   (e.g. audited `@noble/ciphers`, or `react-native-quick-crypto`) —
   library choice needs approval since neither is in
   `.ai/02_TECH_STACK.md`. Never custom cryptography.
2. **Full-database encryption via SQLCipher** — strongest at-rest story
   (everything encrypted), but Expo SQLite does not support SQLCipher;
   this requires replacing the approved `expo-sqlite` with a different
   driver (e.g. `op-sqlite`), a tech-stack change with its own ADR-level
   consequences (native module, EAS build implications, ecosystem risk).
3. **Rely on OS-level file encryption only** (iOS Data Protection /
   Android File-Based Encryption) — zero implementation cost, but
   protection ends when the device is unlocked, and a rooted/jailbroken
   device or extracted backup exposes plaintext. Does not satisfy
   `.ai/05_SECURITY.md`'s intent for Highly Sensitive fields.
4. **Keep sensitive fields out of SQLite entirely** (SecureStore-only) —
   SecureStore is size-limited (~2KB/entry) and unsuited to
   multi-record medical history; breaks offline iCoach access to
   restrictions. Rejected as primary strategy; viable only for keys.

### Rationale (preliminary — to be confirmed on acceptance)

Option 1 protects the specific Highly Sensitive fields even if the
database file is exfiltrated, works within the approved `expo-sqlite`,
keeps key material in hardware-backed storage, and mirrors ADR-P006 so
the sync payloads for encrypted fields are consistent end-to-end.
Options 3's OS encryption remains as defense-in-depth underneath it.

### Consequences (if Option 1 is accepted)

Positive: sensitive fields unreadable without the SecureStore key;
no driver replacement; rotation supported via `enc_key_id`; symmetric
with the backend strategy.

Negative: encrypted fields cannot be queried/filtered in SQL locally;
adds a crypto dependency requiring approval; key loss (SecureStore
wipe, e.g. uninstall on iOS keychain edge cases) makes local ciphertext
unreadable — acceptable because the server retains the canonical copy
and re-sync restores data.

### Open Questions

* Crypto library selection (`@noble/ciphers` pure-JS audited vs.
  `react-native-quick-crypto` native) — performance vs. build
  complexity; needs its own approval as a new dependency.
* Whether locally generated, not-yet-synced medical notes tolerate the
  key-loss window (mitigation: prioritize medical entities in the sync
  queue).
* Whether `health_logs.notes` (wellness diary) joins the encrypted set —
  same open question as ADR-P006.

### Related Documents

* .ai/04_DATABASE.md
* .ai/05_SECURITY.md
* .ai/06_MOBILE.md
* .ai/15_DATABASE_SCHEMA_DESIGN.md
* ADR-P006

---

## ADR-P002 — AI Provider Strategy

Status: Proposed
Date: 2026-07-03
Owner: iCoach Architecture

### Context

Future AI features may support education, explanation, summarization, and research ingestion.

### Decision

Pending.

### Options to Evaluate

1. Claude
2. OpenAI
3. Gemini
4. Local models
5. Multi-provider abstraction

### Related Documents

* .ai/07_ICOACH.md
* .ai/05_SECURITY.md

---

## ADR-P003 — Backend Hosting Strategy

Status: Proposed
Date: 2026-07-03
Owner: DevOps

### Context

Production hosting must support NestJS, PostgreSQL, Redis, background workers, monitoring, backups, and secure deployments.

### Decision

Pending.

### Options to Evaluate

1. Railway
2. Render
3. Fly.io
4. AWS
5. DigitalOcean
6. Azure
7. Self-managed VPS

### Related Documents

* .ai/10_DEPLOYMENT.md
* .ai/05_SECURITY.md

---

## ADR-P004 — Push Notification Strategy

Status: Proposed
Date: 2026-07-03
Owner: Mobile Architecture

### Context

The app will likely require reminders for workouts, meals, progress tracking, hydration, and iCoach insights.

### Decision

Pending.

### Options to Evaluate

1. Expo Notifications
2. Firebase Cloud Messaging
3. OneSignal
4. Native platform notification services

### Related Documents

* .ai/06_MOBILE.md
* .ai/10_DEPLOYMENT.md

---

## ADR-P005 — Analytics and Product Telemetry Strategy

Status: Proposed
Date: 2026-07-03
Owner: Product/DevOps

### Context

The product needs analytics without compromising user privacy or exposing sensitive health data.

### Decision

Pending.

### Options to Evaluate

1. PostHog
2. Firebase Analytics
3. Custom analytics
4. No analytics initially

### Related Documents

* .ai/05_SECURITY.md
* .ai/10_DEPLOYMENT.md

---

## ADR-P006 — Server-Side Field-Level Encryption for Medical Data

Status: **Accepted** (2026-07-06, by project owner)
Date: 2026-07-03
Owner: Security/Backend Architecture

### Accepted Decision (2026-07-06)

Option 1: **application-layer AES-256-GCM** in the NestJS infrastructure
layer using Node's built-in `crypto` (no new dependency; never custom
cryptography). PostgreSQL stores only ciphertext (`bytea`: 12-byte IV ‖
ciphertext ‖ 16-byte GCM tag) with `enc_key_id` recording the key
version. The key is provided via environment/secret manager
(`MEDICAL_ENC_KEY`, base64 32 bytes; `MEDICAL_ENC_KEY_ID`) — required in
production (boot fails without it), never in the repository. Key
rotation: new key id for new writes; old rows re-encrypted lazily or by
a controlled migration. Sync transport carries sensitive fields under
TLS; at-rest encryption is per-side (see ADR-P001 refinement).
Open question resolved later with the deletion flow: `health_logs.notes`
stays plaintext "Sensitive" tier for now (wellness diary, not doctor
data) — revisit if product treats it as medical.

### Context

The target PostgreSQL schema (Phase 3, `.ai/15_DATABASE_SCHEMA_DESIGN.md`)
stores medical free-text — doctor notes, medical conditions, medications,
restriction notes — classified Highly Sensitive by ADR-0011 and
`.ai/05_SECURITY.md`. `.ai/04_DATABASE.md` requires encryption for
medical notes and personal identifiers at rest, beyond disk-level
encryption. ADR-P001 covers only the mobile SQLite side; the server side
has no decided mechanism.

The Phase 3 schema already reserves `bytea` columns (`*_enc`) plus an
`enc_key_id` key-version column, which are compatible with any of the
options below — schema work is not blocked by this decision, but
**Phase 8 (medical evaluation module) must not write real medical data
until this ADR is Accepted.**

### Decision

Pending.

### Options Considered

1. **Application-layer AES-256-GCM (recommended candidate)** — encrypt/
   decrypt in the NestJS infrastructure layer; PostgreSQL never sees
   plaintext; keys from a secret manager with `enc_key_id`-based
   rotation. Cons: search/index over encrypted fields impossible;
   key-management burden lives in the app.
2. **pgcrypto (in-database encryption)** — simpler app code; but keys
   transit to the DB per query, plaintext exists inside the DB process,
   and DB logs/monitoring become part of the trust boundary.
3. **Rely on full-disk/volume encryption only** — weakest: any DB-level
   access (backups, dumps, operator queries) exposes plaintext medical
   notes. Does not satisfy `.ai/04_DATABASE.md`'s field-level intent.

### Rationale (preliminary — to be confirmed on acceptance)

Option 1 keeps plaintext out of the database entirely (backups, dumps,
and DB operators never see it), aligns with "never implement custom
cryptography" by using Node's built-in AES-256-GCM via vetted libraries,
and the `enc_key_id` column supports rotation without rewriting history.

### Consequences (if Option 1 is accepted)

Positive: strongest at-rest posture for the most sensitive fields; DB
compromise alone does not expose medical notes; key rotation supported.

Negative: encrypted fields cannot be queried/indexed server-side; key
loss = data loss (key backup/escrow procedures required); small
CPU/latency overhead on medical reads/writes.

### Open Questions

* Key storage: environment secret vs. cloud KMS (ties into ADR-P003
  hosting decision).
* Key rotation cadence and re-encryption policy.
* Whether health_log free-text `notes` (wellness diary) should also be
  encrypted or remains "Sensitive" plaintext.

### Related Documents

* .ai/04_DATABASE.md
* .ai/05_SECURITY.md
* .ai/15_DATABASE_SCHEMA_DESIGN.md
* ADR-0011, ADR-P001, ADR-P003

---

## ADR-P007 - Mobile E2E Strategy for Expo Managed App

Status: Accepted (2026-07-06, by project owner)
Date: 2026-07-06
Owner: QA/Mobile Architecture

### Context

Phase 11 requires cross-cutting mobile E2E coverage for registration,
login, evaluation entry, plan generation, offline data entry,
sync-on-reconnect, and logout.

`.ai/09_TESTING.md` currently says to use Detox for mobile E2E testing.
However, the current mobile app is still an Expo managed application:

* No `mobile/android/` native project is committed.
* No `mobile/ios/` native project is committed.
* No `mobile/eas.json` exists yet.
* No Detox configuration exists yet.

Detox remains a strong React Native E2E framework, but its project setup
expects app binaries, native build commands, and binary paths. The Detox
documentation explicitly says Expo projects have a different setup path
and should use Expo documentation. Current Expo documentation describes
E2E testing for managed Expo apps with EAS Workflows and Maestro.

A decision is required before Phase 11 Step 4 installs E2E tooling or
creates workflows, because choosing Detox now may force native prebuild
or EAS binary handling, while choosing Maestro would update the current
testing standard.

### Decision

Use **Maestro with EAS Workflows** for the first mobile E2E automation
layer while the app remains Expo managed.

Keep Detox as a future option if AppFitness later commits native
projects, requires deeper gray-box synchronization, or adopts a
development-build workflow where Detox's additional complexity is
justified.

### Options Considered

1. **Detox now with native prebuild**
   * Run `expo prebuild`, commit native `android/` and/or `ios/`, install
     Detox, and configure native build paths.
2. **Detox now with EAS-built binaries**
   * Keep native projects uncommitted, but create EAS build profiles and
     configure Detox around generated artifacts.
3. **Maestro with EAS Workflows**
   * Add EAS build profiles, Maestro flows, and EAS Workflow files for
     emulator/simulator E2E runs.
4. **Defer mobile E2E**
   * Keep unit/component/integration coverage only until later product
     flows and store-release infrastructure exist.

### Rationale

Maestro with EAS Workflows is the lowest-risk candidate for the current
Expo managed state. It avoids committing native projects solely for test
automation, aligns with Expo's current E2E workflow guidance, and is
sufficient for the first smoke-critical flows: launch, local
registration/login, dashboard loading, dev-only sample data, sync-visible
states, and logout once implemented.

Detox remains technically valuable, especially for gray-box
synchronization and lower-flake React Native tests, but adopting it now
would expand the native build surface before Phase 12 store-release work
has decided the broader EAS/native strategy.

### Consequences

Positive:

* Avoids premature native project churn.
* Keeps Phase 11 incremental and reversible.
* Provides E2E coverage through Expo-aligned infrastructure.
* Leaves Detox available as a future upgrade path.

Negative:

* Requires updating `.ai/09_TESTING.md` language if Maestro is accepted.
* Maestro is black-box and has less app-internal synchronization than
  Detox.
* EAS Workflows require Expo/EAS project configuration and may involve
  external service minutes/cost.
* Some required flows cannot be fully automated until profile/medical
  edit forms and logout UI exist.

### Related Documents

* .ai/09_TESTING.md
* .ai/10_DEPLOYMENT.md
* .ai/13_MIGRATION_ROADMAP.md
* ADR-0002
* ADR-0012

---

## ADR-P008 - E2E Test Backend Strategy: Seeded Local API Now, Hosted Test Environment Later

Status: Accepted (2026-07-07, by project owner)
Date: 2026-07-07
Owner: QA/Mobile Architecture

### Context

ADR-P007 fixed the mobile E2E harness (Maestro + EAS Workflows) and the
first smoke flow passed against a real EAS-built release artifact. The
remaining Phase 11 E2E flows (registration, dashboard, sync) require a
backend, but:

* The mobile app has no profile/medical entry forms yet and its sample
  data seeder is `__DEV__`-only (proven absent from release builds), so
  populated-dashboard state cannot be created through the UI — data must
  arrive server-side and enter the app through the real sync pull.
* EAS's hosted Maestro runners cannot reach a developer-local API, and
  the EAS Maestro job type is billing-blocked anyway.
* No shared Development environment exists yet (`10_DEPLOYMENT.md`
  defines one, but deployment work is Phase 12).
* The server exposes goals only through `/sync/push` — there is no goals
  REST endpoint.

### Decision

Staged hybrid:

1. **Now:** E2E runs use a **seeded local API** — the real NestJS `api/`
   plus disposable PostgreSQL, colocated with the Android emulator
   (developer machine or a single CI runner). The emulator reaches the
   host via `adb reverse tcp:3001 tcp:3001`, so the e2e build profile
   keeps `EXPO_PUBLIC_API_URL=http://127.0.0.1:3001` and can never reach
   a non-local backend.
2. **Seeding uses public API/sync contracts only** — register/login via
   `/auth/*`, profile via `PUT /users/me/profile`, evaluations via
   `POST /medical/evaluations`, and goals by emulating a device push via
   `/sync/push`. No test-only backend endpoints.
   *(Historical, 2026-07-07. **Superseded for public V1 2026-09-08:** ADR-P017
   Decision 4 / Slice 0 removed `MedicalModule` from the API composition root,
   so `POST /medical/evaluations` no longer exists and `medical_*` sync pushes
   are rejected `ENTITY_NOT_SUPPORTED`. Seeding a retained medical row is a
   system-of-record write, not a public contract.)*
3. **Fake, synthetic, non-sensitive data only**, unique per run via
   environment variables.
4. **Later (Phase 12):** a hosted disposable Development/test API
   becomes the backend for EAS cloud Maestro runs once billing is
   enabled — only the E2E build profile URL changes.
5. GitHub Actions E2E uses the **EAS-built e2e APK artifact**, fetched
   with an `EXPO_TOKEN` repository secret (no native prebuild in the
   repo).

### Options Considered

1. Seeded local API (chosen for now)
2. Mock transport / fake backend compiled into the app
3. Hosted disposable test API immediately
4. Staged hybrid of 1 → 3 (chosen)

### Rationale

The seeded local API preserves real behavior end to end — real auth,
token rotation, sync push/pull, conflict machinery — which is exactly
the layer where Phase 10 validation found its bugs. It requires zero
product-code changes and no internet-exposed infrastructure. A mock
transport was rejected: it would fake the riskiest layers, requires
inventing a DI seam the app deliberately does not have, and risks
test-only code paths in release artifacts. An immediate hosted test API
was rejected as premature infrastructure before Phase 12; it remains
the planned enabler for EAS cloud Maestro.

### Consequences

Positive:

* Full-fidelity E2E now, at zero infrastructure/billing cost.
* The seed script's `/sync/push` goal seeding doubles as a
  second-device sync test of the public contract.
* The EAS Workflow path (ADR-P007) stays intact; enabling it later is a
  build-profile URL change plus billing.

Negative:

* EAS cloud Maestro stays blocked until Phase 12 hosting + billing.
* CI E2E depends on GitHub-hosted Android emulation (flake risk) and an
  `EXPO_TOKEN` secret for artifact download.
* The seed script is coupled to the sync wire format for goals until a
  goals REST endpoint exists.

### Related Documents

* ADR-P007
* .ai/09_TESTING.md
* .ai/10_DEPLOYMENT.md
* .ai/13_MIGRATION_ROADMAP.md

---

## ADR-P009 - API Hosting Provider and Environment Topology

Status: **Accepted** (2026-07-07, by project owner — Railway primary /
Fly.io fallback confirmed; Development-only topology for Phase 12;
data locality: **US** unless the owner explicitly overrides before the
first deployment)
Date: 2026-07-07
Owner: DevOps/Backend Architecture

### Context

Phase 12 (store-release preparation) requires the first hosted backend:
internal testers need a reachable API, ADR-P008 stage 2 needs a hosted
test API for EAS cloud Maestro, and `10_DEPLOYMENT.md` defines a
Development → Staging → Production environment ladder that currently
has zero rungs. The api/ is a standard NestJS + Prisma + PostgreSQL
service with `/health`, committed migrations, and proven boot-on-
ephemeral-infra behavior (CI). It is not yet containerized. It handles
encrypted medical data (ADR-P006), so secret custody and data locality
matter from the first environment.

### Decision (proposed)

1. Host on a **managed container PaaS of the Railway/Fly class**, with
   **Railway as the primary recommendation** and Fly.io as the named
   fallback (choice confirmed at acceptance): deploy `api/` from a
   Dockerfile, attach the platform's managed PostgreSQL, one isolated
   project/environment per rung.
2. **Development environment only in Phase 12.** It serves internal
   testers AND doubles as the ADR-P008 stage-2 hosted test API —
   pointing the e2e build profile at its HTTPS URL is the entire
   remaining unlock for EAS cloud Maestro (besides billing). Staging
   and Production are created later from the same recipe, never shared
   with Development data.
3. **Secrets** live only in the platform's secret manager (fresh
   `JWT_ACCESS_SECRET`, fresh `MEDICAL_ENC_KEY`/`KEY_ID` per ADR-P006,
   `DATABASE_URL`, monitoring DSN). Never in the repo, never reused
   from dev machines.
4. **Migrations** run as a release step: `prisma migrate deploy` against
   the environment's database before the new image serves traffic.
   Migration policy stays additive/expand-first per `04_DATABASE.md`;
   destructive migrations require an explicit approved plan.
5. **Rollback:** redeploy the previous container image (platform-native
   one-click/CLI); because migrations are expand-first, the previous
   image must run against the newer schema. Database restore path =
   platform snapshot/backup, verified once as part of Phase 12
   validation.

### Options Considered

1. Railway/Fly-class managed PaaS (chosen)
2. Render-class managed host
3. VPS/self-managed Docker host (e.g. Hetzner + compose)
4. Defer hosting entirely

### Rationale

Railway/Fly-class gives Dockerfile-native deploys, managed Postgres,
per-environment isolation, built-in secret management, and usage-based
pricing appropriate for a Development environment — the least
operational surface for a solo project handling sensitive data.
Render-class is equivalent in capability but its free/starter tiers
spin down and its Postgres pricing ladder is less favorable at this
scale; it remains an acceptable substitute, not the recommendation. A
self-managed VPS is the cheapest at steady state but transfers OS
patching, Postgres backups, TLS, and secret custody onto the project —
exactly the burden `10_DEPLOYMENT.md`'s philosophy avoids at this
stage. Deferring hosting would block internal testing, ADR-P008 stage
2, and most of the Phase 12 release checklist.

### Consequences

Positive:

* One recipe (Dockerfile + managed Postgres + secret store) reused for
  all three environments.
* Unlocks internal testers, hosted test API, and cloud Maestro with a
  single environment.
* Platform-managed TLS satisfies the no-cleartext production posture.

Negative:

* Recurring cost begins (small; Development-sized).
* Provider lock-in is shallow (Dockerfile + Postgres dump portability)
  but nonzero.
* EU/US data-locality choice must be made at project creation and is
  awkward to change later — flagged for acceptance.

### Related Documents

* .ai/10_DEPLOYMENT.md
* .ai/05_SECURITY.md
* .ai/04_DATABASE.md
* ADR-P006, ADR-P008

---

## ADR-P010 - Monitoring, Crash Reporting, and OTA Update Policy

Status: **Accepted** (2026-07-07, by project owner — Sentry on both
tiers with the strict privacy controls below; OTA/expo-updates remains
deferred; DSNs only from environment/secret stores)
Date: 2026-07-07
Owner: DevOps/Mobile Architecture

### Context

Phase 12's exit criteria require monitoring/error tracking wired and
verified; `10_DEPLOYMENT.md` says "Use Sentry or equivalent" and lists
OTA updates as part of the mobile release strategy. Nothing is
installed. The app handles medical data: crash reports and breadcrumbs
are a classic PHI-leak channel, and the project's own logger policy
(TECHDEBT-003) already established redaction-by-default. `expo-updates`
is not installed and OTA implies an update/rollback policy and store-
compliance obligations.

### Decision (proposed)

1. **Sentry on both tiers** — `@sentry/react-native` (via the Expo
   config plugin) in mobile and Sentry's NestJS integration in api —
   added only after this ADR is Accepted (new dependencies).
2. **Privacy posture is non-negotiable:** `sendDefaultPii` disabled;
   `beforeSend` scrubbers on both tiers reusing the TECHDEBT-003
   redaction key-list (token/password/secret/key/notes/conditions/
   medications/payload); no request/response bodies or sync payloads in
   breadcrumbs; user context limited to opaque user id; medical
   free-text can never appear in events by construction (it is
   encrypted before it reaches any loggable layer). Scrubbing behavior
   gets unit tests like the logger did.
3. **Source maps** uploaded to Sentry during EAS builds via the Sentry
   Expo plugin so release stack traces are symbolicated; DSNs and auth
   tokens live in EAS/host secret stores.
4. **OTA updates: DEFERRED.** `expo-updates` is not adopted in Phase 12.
   Rationale: no user base yet, OTA adds an update-channel/rollback
   policy and review-compliance surface, and `10_DEPLOYMENT.md` already
   constrains OTA to non-native, policy-safe changes. Mobile rollback in
   Phase 12 is therefore store/track rollback plus a new build.
   Revisit with its own acceptance gate before Production launch.

### Options Considered

1. Sentry both tiers + OTA deferred (chosen)
2. Alternative SaaS (Bugsnag-class) or self-hosted (GlitchTip)
3. No monitoring in Phase 12
4. Adopt expo-updates now

### Rationale

Sentry has first-party Expo/React Native and NestJS paths, the
strongest source-map story for EAS builds, and a serviceable free tier
— and `10_DEPLOYMENT.md` names it. Alternatives add integration work
without offsetting benefits; self-hosting a monitoring stack
contradicts the managed-first posture of ADR-P009. Shipping without
monitoring fails a Phase 12 exit criterion outright. Adopting OTA now
front-loads policy and compliance cost for zero users.

### Consequences

Positive:

* Release builds become debuggable (symbolicated crashes) before any
  tester touches them.
* One redaction policy shared between the dev logger and crash
  reporting.

Negative:

* Two new dependencies (mobile + api) once Accepted.
* Crash data leaves the project's infrastructure — mitigated by
  scrubbing, EU region selection at Sentry org creation (flagged for
  acceptance), and no-PHI-by-construction.
* Without OTA, every mobile fix during testing rides a full build +
  track update cycle.

### Related Documents

* .ai/10_DEPLOYMENT.md
* .ai/05_SECURITY.md
* .ai/03_CODING_STANDARDS.md (no silent error swallowing / TECHDEBT-003)
* ADR-P009

---

## ADR-P011 - Account & Personal-Data Deletion Strategy (GDPR erasure vs. audit immutability)

Status: **Accepted** (2026-07-08, by project owner) — see **Revision
2026-07-08** below, which replaces the original explicit-enumeration
decision with database-enforced cascade after implementation inspection.
Date: 2026-07-08
Owner: Backend Architecture / Security

### Revision 2026-07-08 (supersedes decision points 1–2 below)

Implementation inspection (Phase 12 Step 6) surfaced two facts the
original decision did not account for:

1. **Server medical encryption uses a single shared `MEDICAL_ENC_KEY`
   (ADR-P006), not per-user keys.** Per-user "crypto-erasure by key
   destruction" is therefore impossible server-side without destroying
   every user's data. **Server-side, physical row deletion is the
   erasure mechanism.** (Device-side, the per-device SecureStore key in
   ADR-P001 still provides crypto-erasure of the local copy on
   uninstall/clear.)
2. **The blocker spans 20 user-owned `user_id` RESTRICT tables plus
   RESTRICT child-of-child FKs** (`meal_items→meals`,
   `meals→nutrition_logs`, `workout_sets→workout_logs`,
   `routine_exercises→routines`), most belonging to modules not yet
   built. Hand-ordered transactional enumeration across ~24 interdependent
   tables — kept correct as new modules land — is more accident-prone
   than the CASCADE it was meant to avoid.

**Revised decision:** use **database-enforced `ON DELETE CASCADE`** for
user-owned data only — the 20 `user_id` FKs and the 4 structural
child-of-child FKs whose parent is user-owned. **Shared/catalog
references stay `RESTRICT`** (`routine_exercises→exercises`,
`workout_sets→exercises`, `meal_items→foods`,
`user_achievements→achievements`) so deleting a user never touches shared
data. Deletion is then a single guarded, authenticated, audited
`user.delete()`; the database guarantees no orphans and cannot miss a
future user-owned table. The **null-only `audit_logs` trigger exception
is still required** (below) because `audit_logs→users` stays `SET NULL`
and the immutability trigger otherwise rejects the FK cascade. Accidental
mass-deletion risk is controlled by there being exactly one guarded
deletion entry point (no admin bulk-delete, no cascade from elsewhere).
Decision points 3–4 (audit trigger exception; final `ACCOUNT_DELETE`
event) are unchanged.

### Context

Store release (Phase 12) and the privacy commitments in `05_SECURITY.md`
("users must be able to delete their data") require a working account /
personal-data deletion path. Today a hard delete of a user is blocked at
the database level on two independent fronts (TECHDEBT-002):

1. **Immutable audit trail vs. FK cascade.** `audit_logs.user_id` is
   `ON DELETE SET NULL`, but the `trg_audit_logs_immutable` trigger
   (`reject_audit_mutation()`) raises on *any* UPDATE or DELETE — so the
   FK-driven `SET NULL` is itself rejected. Deleting a user who has audit
   rows (every user, from registration onward) fails.
2. **RESTRICT children.** `user_profiles`, `goals`, `medical_evaluations`,
   `medical_restrictions`, `health_logs`, `routines`, `workout_logs`,
   `workout_sets`, `routine_exercises` all use `ON DELETE RESTRICT`, so a
   user with any such row cannot be deleted until those are handled.
   (`devices`, `refresh_tokens`, `sync_operations`, `sync_conflicts`
   already `CASCADE` and are fine.)

The Google Play Data Safety form and GDPR Art. 17 both require a truthful
deletion capability; `PLAY_DATA_SAFETY.md` currently marks every deletion
cell "Blocked" because of this.

### Decision (proposed)

A transactional **deletion service** in `api/` plus one **minimal,
security-reviewed schema/trigger migration**:

1. **RESTRICT children** — the deletion service explicitly removes the
   user's medical/profile/goal/workout rows within a single transaction
   (order respects FKs). Preferred over switching FKs to CASCADE so
   deletion stays an explicit, audited, intentional operation rather than
   an implicit side effect.
2. **Encrypted medical free-text — crypto-erasure as defense in depth.**
   Because medical free-text is AES-256-GCM encrypted per device/server
   key (ADR-P001/P006), destroying the relevant key material renders any
   residual ciphertext unrecoverable, complementing physical deletion.
3. **Audit trail — sever the link, keep the record.** Relax
   `trg_audit_logs_immutable` to permit **exactly one** mutation: an
   UPDATE that only nulls `user_id` (the FK-cascade shape). All other
   UPDATE/DELETE on `audit_logs` stays rejected, so audit *content*
   remains append-only/immutable while personal linkage becomes
   severable. Audit rows are retained (anonymized) to satisfy
   security/legal retention obligations noted in `05_SECURITY.md`.
4. **Emit a final audit event** ("account_deleted") before severing, so
   the deletion itself is auditable.

Net effect: identifiers and health data are physically deleted +
crypto-erased; the immutable audit trail is preserved but de-identified.

### Options Considered

1. Transactional deletion service + null-only audit-trigger exception +
   crypto-erasure (chosen)
2. Anonymize audit rows via a controlled `SECURITY DEFINER` procedure the
   trigger whitelists (heavier; more surface than a null-only exception)
3. Drop the `audit_logs.user_id` FK and keep a bare UUID (a deleted
   user's UUID alone is arguably not PII — but weakens referential
   guarantees and still needs privacy sign-off)
4. Switch all RESTRICT children to `ON DELETE CASCADE` (makes deletion
   implicit/accident-prone; rejected)
5. Soft-delete only (does not satisfy erasure; rejected as the sole
   mechanism)

### Consequences

Positive: a truthful, auditable deletion capability; audit content
integrity preserved; health data provably unrecoverable via key
destruction. Negative: requires a new forward migration to the audit
trigger (security-reviewed) and a well-tested deletion service; the
crypto-erasure key-scoping must be designed so one user's erasure cannot
affect another's data.

### Retention-window resolution (2026-07-08, Phase 12 Step 6B)

**v1 = immediate, irreversible hard deletion; no recovery window.**
Rationale: no user base yet; immediate deletion is the simplest behavior
to reason about and is exactly what the implemented + e2e-tested path
does. The **only retained artifact is the anonymized (de-identified)
audit trail**, which satisfies the security-log obligation in
`05_SECURITY.md` without retaining personal data. Deletion is **surfaced
in-app** with a typed-confirmation gate (Step 6B), so no separate
documented-request process is needed for Play.

Deferred (needs legal input, not an engineering call): whether a
jurisdiction requires a grace/recovery window or a legal-hold period
before permanent removal. If so, the existing `PENDING_DELETION`
`UserStatus` + a scheduled purge job is the intended mechanism — a
future ADR/migration, not v1. The compliance drafts must not state a
specific legally-vetted retention period until that review happens.

### Open questions for review (remaining)

- Confirm no jurisdiction in scope mandates a minimum retention/grace
  window that would require switching from immediate delete to
  `PENDING_DELETION` + scheduled purge.
- Whether to additionally harden the delete endpoint with password/step-up
  re-auth (currently access-token-guarded + in-app typed confirmation).

### Related Documents

- .ai/05_SECURITY.md (Privacy, Data Retention)
- .ai/12_DECISIONS.md (ADR-P001, ADR-P006)
- .ai/15_DATABASE_SCHEMA_DESIGN.md
- api/prisma/migrations/20260703181824_init/migration.sql (audit trigger, FKs)
- docs/legal/DATA_INVENTORY.md, docs/legal/PLAY_DATA_SAFETY.md
- Backlog TECHDEBT-002

---

## ADR-P012 — Offline-First Food Logging, Nutrition Catalog Identity, and Conflict Semantics

Status: **Accepted**
Date: 2026-07-10
Accepted: **2026-07-10 by project owner**
Owner: Architecture / Data / Security

> This ADR gates Phase 15 Slice 4 (Food Logging). It was **Accepted 2026-07-10
> by the project owner** (see **Acceptance Resolution**). Acceptance is
> documentation-only: nothing below has been implemented yet — no product code,
> schema, migration, seed, or dependency was changed by this acceptance. Slice 4
> is now **approved to proceed incrementally**, beginning with the foundation
> slice **4A**, under the implementation constraints recorded below.

### Context

Phase 15 Slices 1–3 shipped read-only nutrition: engine-driven targets
(`/nutrition`), a bundled 300-food catalog with stable slug ids
(`food.chicken_breast`, `CATALOG_VERSION='food-catalog@1.0.0'`), and a
deterministic read-only 15-day meal plan (`/nutrition-plan`, verified E2E).
Slice 4 introduces **actual intake logging** — a net-new synchronized,
Highly-Sensitive write domain.

Repository evidence establishes the ground truth this ADR must reconcile:

- **Tables exist but are inert.** `api/prisma/schema.prisma` defines `Food`,
  `NutritionLog`, `Meal`, `MealItem` (and `MealType`); `mobile/.../database/
  types.ts` mirrors them (`FoodRow`, `NutritionLogRow`, `MealRow`,
  `MealItemRow`). There are **no** repositories, stores, UI, mobile appliers,
  backend handlers, or a NestJS nutrition module.
- **Identity mismatch + missing catalog metadata.** `Food.id` is `@db.Uuid`;
  `MealItem.foodId` is `@db.Uuid` with FK `onDelete: Restrict`. The Slice-2
  catalog keys foods by slug, not UUID, and **no mapping exists**. Worse, the
  live `Food` table has **no catalog key, no catalog/revision version, and no
  serving metadata** — only `name`, `brand?`, a generic `version Int`,
  `createdBy?`/`isVerified`, and macros the schema documents as **"per 100 g"**
  (`// macros per 100 g`). It therefore **cannot receive the proposed
  normalized per-serving catalog seed without a forward schema correction**
  (below).
- **No macro snapshot.** `MealItem` stores only `food_id` + `quantity_grams`
  (both schemas). Catalog calories are Atwater estimates (Slice 2) and may be
  corrected; historical totals would then change retroactively.
- **Plaintext notes.** `nutrition_logs.notes` is a plaintext `String?`
  (Postgres) / `notes TEXT` (SQLite) — no `_enc` column. ADR-0011 classes all
  health data Highly Sensitive.
- **Sync pipeline is entity-agnostic and causal-by-construction.**
  `api/src/modules/sync/application/sync.service.ts` applies push ops
  **"Sequential on purpose: client queues are causally ordered"**; pull sorts
  changes by monotonic `sync_seq`. Version mismatch → a `sync_conflicts` row,
  **never auto-overwritten**. `EntitySyncHandler` (sync.types.ts) exposes
  `getServerState / apply / pullChanges / redactForConflict?` — the last
  explicitly to keep sensitive fields out of `sync_conflicts` JSONB. The
  mobile queue (`sync-queue.ts`) already encrypts payloads at rest when an op
  is enqueued with **`sensitive: true`** (the `{__enc}` envelope via the
  ADR-P001 field cipher), and `SyncOperation.id` is the idempotency key.
- **Documented parity note.** `.ai/16_SQLITE_SCHEMA_DESIGN.md` already records
  the `"order"` (Prisma) ↔ `order_index` (SQLite) mapping owned by the sync
  layer; `.ai/15` treats catalogs as server-owned/pull rows.
- **Established write pattern + real REST contracts.** Profile, goal, and
  medical writes flow local-first → sync queue → backend `EntitySyncHandler`.
  Alongside that, **real supported REST write endpoints exist** and are product
  contracts (not E2E-only): `PUT /users/me/profile`, `POST /medical/evaluations`,
  and `POST /medical/restrictions`. Nutrition **deliberately** forgoes a REST
  write path so intake has exactly one offline-first write path (below).
  *(Historical, 2026-07-10. **Superseded for public V1 2026-09-08:** the two
  medical REST endpoints are no longer product contracts — ADR-P017 Decision 4 /
  Slice 0 removed them from the public composition root. `PUT /users/me/profile`
  is unaffected.)*

### Decision

Adopt an **offline-first, sync-only, snapshot-preserving** food-logging model
that reuses the existing sync/conflict/encryption machinery and adds a backend
`NutritionModule` of entity handlers — with **no second write path** and **no
recomputation of the deterministic plan**. Concretely (each expanded below):

1. **Normalize serving semantics first** (below) and log intake as a positive
   `serving_count` of a catalog food, NOT raw `quantity_grams`.
2. Log **actual intake** as `NutritionLog → Meal → MealItem`, separate from the
   generated `NutritionPlan`/`MealPlan`, which remain read-only.
3. Reference **only the bundled 300-food catalog** in v1; defer custom foods
   and free-text notes (notes deferral is **non-blocking** — see below).
4. Correct the `Food` schema (catalog key/revision/version + serving metadata +
   per-serving macro basis) and give every catalog food a **stable, revision-
   scoped UUID** (`uuidv5(catalog_key + food_revision)` under a documented fixed
   namespace), precomputed at build time (no runtime crypto dependency) and
   shared byte-for-byte by the bundle, SQLite, and PostgreSQL. **Catalog
   revisions are immutable** — a corrected food is a new revision/UUID; old
   revisions are retained and FK-valid so older clients stay compatible.
5. **Snapshot per serving** on each `MealItem` at create, **derived by the
   server** from its matching immutable food revision (the client sends only
   `food_id` + `serving_count` + revision identity; the backend never trusts
   client names/macros; unknown revisions → `CATALOG_REVISION_UNSUPPORTED`).
   Only `serving_count` is mutable; consumed totals are **derived** as
   `serving_count × per-serving snapshot`. Foods are versioned + soft-deleted,
   never hard-deleted.
6. Preserve **causal order** via FIFO enqueue (parent→child) + the backend's
   sequential apply + a **deterministic per-applier pull order**
   (`nutrition_logs` → `meals` → `meal_items`), with a small safe protocol
   change for missing parents (below).
7. Use **versioned mutable entities with explicit soft-delete tombstones**
   (not FK cascade); corrections allowed; conflicts recorded and **never
   silently merged** — explicit resolution only.
8. Enforce Highly-Sensitive controls **everywhere**: `sensitive:true` queue
   encryption, encrypted local conflict payloads, `redactForConflict` on all
   nutrition handlers (exclude notes + food-name snapshots), and no PHI in
   logs/Sentry/audit; a single additive `NUTRITION_CHANGE` audit action.

### Entity and Aggregate Model

- **Aggregate root: `NutritionLog`** — one per user per **local calendar day**
  (`@@unique(userId, date)`). Owns its `Meal`s; `date` is immutable (moving a
  day = soft-delete + create).
- **`Meal`** (child) — `type ∈ {BREAKFAST,LUNCH,DINNER,SNACK}` (existing
  `MealType`), `order_index`/`order` for intra-day ordering; denormalized
  `user_id` for sync scoping. Cardinality: 0..n meals per log; multiple meals
  of the same type are allowed (no `unique(log,type)`), ordered by
  `order_index`.
- **`MealItem`** (child) — `meal_id`, `food_id`, **`serving_count`** (positive;
  replaces raw `quantity_grams`), **plus the per-serving snapshot fields
  (below)**; denormalized `user_id`.
- **Ownership/boundary:** the aggregate is user-owned; all three carry
  `user_id` so backend handlers scope every read/write by owner.
- **Soft-delete is explicit tombstones, NOT FK cascade.** The database
  `ON DELETE CASCADE` on the parent FKs governs **physical** deletion only
  (e.g., account hard-erasure, ADR-P011) — it does **not** fire on ordinary
  soft-delete. Ordinary removal sets `deleted_at`/`deleted_by` and replicates
  as a soft-delete op; the client emits **explicit child tombstones plus the
  parent tombstone in causal order** and the backend applies each, so both
  sides converge without relying on the DB cascade.
- **Supported operations:** CREATE (log/meal/item), UPDATE (`meal.type`/
  `order_index`; `meal_item.serving_count`), soft-DELETE (all three, via
  tombstone). Snapshot fields are immutable; a correction that changes the
  *food* is soft-delete-item + create-item.

### Catalog Identity and Versioning

- **Food-table schema correction (prerequisite; not purely additive).** The
  live `Food` table lacks the columns the catalog model needs. A forward-only,
  pre-activation schema correction adds, in **both** Prisma and SQLite:
  - **`catalog_key`** (nullable text) — the stable natural key for bundled foods
    (`food.chicken_breast`); nullable so **future custom user foods** (no catalog
    key) remain possible.
  - **`food_revision`** (int) and **`catalog_version`** (text) — per-food
    revision and the release-level catalog stamp.
  - **`serving_amount`** (float) + **`serving_unit`** (text) canonical serving,
    and nullable **`grams_per_serving`** (float).
  - **Macro fields whose names and documented basis explicitly mean *per
    canonical serving*** — replacing/re-basing the current `// macros per 100 g`
    columns, so the seeded values are unambiguous.
  - A **uniqueness rule for bundled catalog revisions** — unique
    `(catalog_key, food_revision)` **where `catalog_key IS NOT NULL`** (a partial
    index), which pins each bundled revision exactly once while leaving
    custom foods (null `catalog_key`) unconstrained.
- **Deterministic UUIDv5 from `catalog_key + food_revision`** under a fixed,
  documented AppFitness nutrition namespace UUID:
  `Food.id = uuidv5(catalog_key + ':' + food_revision, NUTRITION_NAMESPACE)`.
  The `(catalog_key, food_revision)` pair is the human-stable natural key; the
  UUID is its deterministic, reproducible projection. Precomputed at build time
  and bundled as static data (no runtime UUIDv5 dependency); the backend seed
  uses the identical id list; the derivation is documented so any party can
  regenerate/verify it.
- **Immutable catalog revisions (old-client-safe).** Nutritional values are
  **never updated in place** for an existing catalog revision. A corrected food
  is a **new `food_revision` → new UUID**; the old revision row is **retained
  and FK-valid** forever. The **mobile bundle carries the current revisions**;
  **PostgreSQL retains every supported revision** so a `MealItem` created by an
  older client still resolves its exact food revision. A global
  **`CATALOG_VERSION` bump remains the release-level traceability marker** (it
  does not mutate any prior revision).

### Catalog Initialization and Distribution

- **Bundle-and-seed both sides, idempotently, with identical ids.** On first
  run the app seeds local SQLite `foods` (`INSERT OR IGNORE` by id) from the
  bundled current revisions, so foods exist locally before any `meal_item` FK
  write (offline-safe). The backend seeds PostgreSQL `foods` (upsert by id) at
  deploy via a deterministic, re-runnable seed — a **data seed of global catalog
  rows** (`created_by = NULL`, `is_verified = true`), not a migration of user
  data. Because revisions are immutable, seeding is **insert-new-revisions-only**:
  it never overwrites an existing `(catalog_key, food_revision)` row, and the
  server **accumulates** every supported revision while the bundle ships only the
  current ones.
- Foods are effectively **read-only catalog** in v1 (no write endpoint, no user
  edits). **Custom user foods are deferred** (the nullable `catalog_key` +
  existing `created_by` column anticipate them). Because the catalog is bundled +
  seeded identically, a dedicated foods *pull* handler is **not** required for
  v1 — an older client keeps working against the revisions retained server-side.

### Serving-Unit Normalization (prerequisite)

Three things disagree today: the Slice-2 **bundled catalog data** authors macros
**per serving**, the dormant **`Food` table** documents its macro columns **"per
100 g"**, and the dormant `meal_items` row stores raw `quantity_grams` — while
the bundled catalog even encodes servings inconsistently (e.g. one 182 g apple
is authored as `piece(182)` = `{amount: 182, unit: 'piece'}`, conflating a gram
weight with a piece count). **Food logging must not be activated until serving
semantics are normalized** and the `Food` schema is corrected (see *Catalog
Identity and Versioning*). Decision for v1:

- Catalog macros are stored and documented **per canonical serving** — this
  **re-bases the current per-100 g `Food` macro columns** as part of the schema
  correction.
- Each catalog serving is normalized to an **actual amount + unit** — one apple
  becomes `amount: 1, unit: 'piece'`, with the **gram weight recorded
  separately** (`grams_per_serving`) when known.
- Replace the dormant `meal_items.quantity_grams` via a **forward migration**
  (both schemas; a replacement, not an additive add) and log intake as a positive
  **`serving_count`** instead.
- Permit gram-based entry **only** when the selected food has a valid gram
  conversion (`grams_per_serving` present); otherwise the user logs
  **fractional servings** (e.g. `serving_count = 1.5`).
- This serving-unit conflation is recorded as the third integrity risk under
  **TECHDEBT-004**.

### Historical Macro-Integrity Strategy

- **Per-serving snapshot (chosen).** At create time, `MealItem` records the
  food's immutable **`food_name_snapshot`**, the resolving **catalog identity**
  (`catalog_key`, `food_revision`, `catalog_version`), serving **amount/unit**
  (`serving_amount_snapshot`, `serving_unit_snapshot`), optional
  **`grams_per_serving_snapshot`**, and **per-serving** macros
  (`calories_per_serving_snapshot`, `protein_per_serving_snapshot`,
  `carbs_per_serving_snapshot`, `fat_per_serving_snapshot`,
  `fiber_per_serving_snapshot`). These snapshot fields are **immutable** after
  creation.
- **Snapshot trust boundary (server-derived).** Mobile derives its *local*
  snapshot from its **bundled immutable food revision**, but the **sync payload
  carries only `food_id`, `serving_count`, and the catalog/revision identity
  (`food_id` already encodes `catalog_key + food_revision`)** — **never** names
  or macros. The **backend does not trust client-supplied names or macros**: it
  loads the **matching immutable server food revision** and derives the persisted
  **server** snapshot itself. An unknown or unsupported revision returns a typed,
  **non-silent** compatibility error **`CATALOG_REVISION_UNSUPPORTED`** (not a
  best-effort accept). Because both sides derive from the *same immutable
  revision*, the local and server snapshots are byte-identical by construction —
  a property the tests must prove.
- **Only `serving_count` is mutable.** Consumed totals are **derived**
  (`serving_count × per-serving snapshot`) and never persisted as a second
  immutable value — the ADR does not treat both a per-serving snapshot and a
  quantity-adjusted total as immutable. A later catalog macro correction cannot
  alter historical intake, because totals recompute only from the immutable
  per-serving snapshot × the (mutable) count.
- **Foods remain versioned + soft-deleted** (`version`, `deleted_at`) and are
  **never hard-deleted**; the `onDelete: Restrict` FK guarantees a referenced
  food row persists. Satisfies ADR-0011/ADR-P011 (health data is never silently
  mutated or lost).
- **Schema impact:** new nullable per-serving snapshot columns on `meal_items`
  **plus** the `quantity_grams → serving_count` replacement, in **both** schemas
  — a forward-only, pre-activation migration (SQLite create/upgrade + Postgres)
  that is **data-safe but not purely additive** (the replacement changes an
  existing column). Rejected alternatives: (a) recompute from live catalog (fails
  integrity); (b) client-authored snapshots trusted by the server (fails the
  trust boundary — server derives from its own revision instead).

### Sync and Conflict Semantics

- **Wire shapes / entity names:** `nutrition_logs`, `meals`, `meal_items`
  (matching `entity_type`), payloads shaped like the row snapshots the existing
  handlers use. The meal handler maps `order_index` ↔ `order` (per `.ai/16`). The
  **`meal_items` payload is deliberately minimal** — `food_id`, `serving_count`,
  and the catalog/revision identity — and the backend derives the persisted
  snapshot from its own immutable food revision (see snapshot trust boundary),
  rejecting unknown revisions with `CATALOG_REVISION_UNSUPPORTED`.
- **Push causal order (create):** the mobile repository writes log→meal→item in
  one local transaction and **enqueues CREATE ops in that FIFO order**; the
  backend applies push ops **sequentially in received order** (evidence:
  `sync.service.ts`), so parents commit before children.
- **Push rejection — smallest safe protocol change (proposed, not existing).**
  Today `sync-worker.ts` handles a backend `REJECTED` result by
  **`removeRejected(opId)`** — it deletes the op and does **not** retain
  children for retry. A child whose parent has not yet applied would be
  permanently dropped. Proposed change: the backend returns a typed
  **`DEPENDENCY_NOT_READY`** error code for an FK/missing-parent apply failure;
  the mobile worker treats `DEPENDENCY_NOT_READY` as **retryable** — mark
  **FAILED** (keep the queue item, existing backoff) instead of removing it —
  and, if it never resolves, surfaces a **persistent, actionable failure**.
  **Permanent** validation/ownership rejections remain **non-retryable**
  (removed as today). This is a proposed addition; it does not exist yet.
- **Pull ordering — per-applier, deterministic.** The mobile worker pulls
  **separately per registered applier**, each with its own cursor
  (`pullLoop` in `sync-worker.ts`), so a global `sync_seq` alone does **not**
  guarantee cross-entity order. Require a **deterministic applier order**
  (`nutrition_logs` → `meals` → `meal_items`, by registration order) and **pull
  all pages of each parent entity before advancing to its children**. If an
  applier encounters a **missing parent** while applying a pulled child, it
  **fails that pull without advancing its cursor** and retries on the next
  sync. No in-memory deferral buffer is introduced (none exists in the worker,
  and repository evidence does not require one).
- **Idempotency / retries / tombstones:** `op_id` UUID is the idempotency key
  (duplicate retries are no-ops, `duplicate:true`); soft-delete tombstones
  (`deleted_at`, `deleted_by`) replicate as UPDATE ops in causal (child-first)
  order; retries use the existing FAILED-with-backoff queue.
  **Implementation note (2026-09-28, BUG-030).** The retry promise did not
  cover an op the device had marked `IN_FLIGHT` but never resolved. This
  happens when the app dies mid-push or a response omits the op. Nothing ever
  returned such an op to the queue, so it was never retried.
  - `runSync` now runs at most once at a time per user in the JS process. A
    concurrent same-user caller shares the standing run.
  - Once a run holds that boundary, one owner-scoped statement returns the
    user's `IN_FLIGHT` rows to `PENDING` (`recoverAbandonedInFlight`). It keeps
    their op id, payload, base version and retry count, and creates no
    replacement op.
  - Replay relies on the idempotency key above: an op the server already applied
    is answered as a duplicate and is not applied twice.
  - A recovered CREATE still holds its entity's later ops (BUG-029).
  - A push response that leaves any op unanswered is a failed exchange. The
    answered ops are handled, the unanswered ones stay `IN_FLIGHT` for the next
    run, and the run ends before pulling. Otherwise the pull would move the
    cursor past a change it had to skip.

  This delivers ADR-0006's retry and idempotency guarantees and amends no
  decision. There is no schema, wire or API change.
- **Per-entity conflict policy (multi-device):** every entity is
  **version-guarded**; a base-version mismatch records a `sync_conflicts` row
  and is **never auto-overwritten** (evidence). **No automatic merge** for any
  nutrition entity — the user (or a future explicit resolver UI) reconciles.
  Rationale: intake is health data; silent last-write-wins could erase a
  correction or a removal. Corrections (`serving_count`) and removals
  (soft-delete tombstone) are ordinary version-guarded ops, not overwrites.

  *(2026-09-07: the "future explicit resolver UI" anticipated here is specified
  by **ADR-P030 (Accepted)**, which preserves this clause in full — including
  **no automatic merge** — and additionally records that the pull guard does not
  currently hold a parked conflict, so the never-auto-overwritten property is
  **not** presently true in code. That defect is tracked as **BUG-014 (P1)**.
  ADR-P030 also records that the `client_payload` redaction specified below makes
  the stored client version **unreplayable**, so its keep-local path re-pushes the
  client's own retained queue payload rather than the server's redacted copy.
  Nothing in this ADR changes status.)*

### Security and Privacy Controls

- **Classification (decided, not open):** food intake is **Highly Sensitive**
  (ADR-0011) **everywhere** — including the structured scalars. Their sensitivity
  is **not** downgraded to a lower tier; only the concrete at-rest *mechanism*
  differs by field type.
- **Local at rest (SQLite):** catalog `foods` are non-personal reference data.
  User nutrition rows (`food_id`, `serving_count`, `date`, `type`,
  `order_index`, per-serving snapshots) are Highly Sensitive and protected at
  rest by **OS file-based encryption** on the app database — the same at-rest
  posture the existing medical **structured** fields (e.g. evaluation
  weight/BP) already rely on. **`notes` free-text is out of v1 scope**; when
  added it MUST be field-encrypted (`notes_enc` + `enc_key_id`, ADR-P001
  cipher). No plaintext note is written in v1.
- **Local sync queue AND local conflict store — encrypted.** Nutrition ops
  enqueue with **`sensitive: true`**, so the queued payload is encrypted at rest
  via the field cipher (`sync-queue.ts`), and on a CONFLICT the worker likewise
  stores the local conflict payloads **encrypted** (`{__enc}`, `sync-worker.ts`
  lines 128–133). Queued and locally-recorded food data are never at rest in
  plaintext.
- **In transit:** TLS 1.3 (ADR-P001 refinement).
- **Server at rest (PostgreSQL):** structured nutrition columns protected by the
  managed database's at-rest encryption (ADR-P009); when notes land,
  `notes_enc bytea` + `enc_key_id` via the ADR-P006 cipher.
- **Server conflict records (`sync_conflicts`):** all nutrition handlers
  implement **`redactForConflict`** so `client_payload`/`server_snapshot` retain
  **only the minimum structured values required for resolution** (entity
  id/type, versions, operation, and the minimal fields a resolver needs) — and
  **MUST exclude `notes` and the food-name snapshot**. These records are
  protected by the database's at-rest controls. Because minimized structured
  intake values (e.g. `food_id`, `serving_count`) may remain, the ADR does
  **not** claim the conflict records are PHI-free — they are Highly Sensitive,
  minimized, and DB-at-rest-protected. (Redaction chosen over encrypting JSONB —
  reuses the existing hook.)
- **Logs / Sentry / audit:** **never** food names, quantities, ids, dates, or
  notes. Audit `metadata` stays operational — matching `AuditLog.metadata`
  "never medical/PII values." **One** additive `AuditAction` value
  **`NUTRITION_CHANGE`** carries the operation as metadata (e.g. `{ entityType,
  operation }`); no per-CRUD enum proliferation.
- **Authorization/ownership:** backend handlers scope every `getServerState`/
  `apply`/`pullChanges` by `user_id` (denormalized on all three entities);
  cross-user access is rejected — mirrors medical/goal handlers.

### Backend Contract

- Add a NestJS **`NutritionModule`** exposing three `EntitySyncHandler`s
  (`nutrition_logs`, `meals`, `meal_items`) registered in the sync entity
  registry: each implements `getServerState`, `apply` (owns payload validation
  + ownership + version/conflict + FK-order handling), `pullChanges`
  (incremental by `sync_seq`), and `redactForConflict`. The **`meal_items`
  handler additionally derives the persisted per-serving snapshot server-side**
  by loading the matching immutable food revision (never trusting client
  names/macros) and returns **`CATALOG_REVISION_UNSUPPORTED`** for an
  unknown/unsupported revision.
- **Nutrition deliberately chooses sync-only writes.** Profile and medical
  REST write endpoints **are real, supported product contracts** (not
  E2E-only). Nutrition intentionally does **not** add REST writes so that the
  new domain has exactly **one offline-first write path** (the sync queue),
  keeping causal ordering, conflict handling, and queue encryption uniform for
  health-sensitive intake. The catalog is **seeded**, not written via API. No
  new REST endpoints are added for nutrition in v1.

### Schema and Migration Impact

- **Forward-only and pre-activation, but *not* purely additive** (historical
  migrations remain untouched):
  1. **`foods` catalog schema correction (not additive).** Add `catalog_key`
     (nullable), `food_revision`, `catalog_version`, `serving_amount`,
     `serving_unit`, `grams_per_serving` (nullable), and **re-base the macro
     columns to *per canonical serving*** (a change of the documented column
     basis, not a pure column add), plus the partial-unique
     `(catalog_key, food_revision) WHERE catalog_key IS NOT NULL`. Postgres
     migration + SQLite create/upgrade. Runs **before any catalog seed or write
     path exists**, so it is **data-safe** (no user rows to migrate) — but it is
     a schema *correction*, not an additive add-only change.
  2. **`meal_items` serving model (not additive).** **Replace** the dormant
     `quantity_grams` with a positive **`serving_count`** (a rename/replacement,
     not an add), and add per-serving snapshot columns (`food_name_snapshot`,
     `catalog_key`, `food_revision`, `serving_amount_snapshot`,
     `serving_unit_snapshot`, `grams_per_serving_snapshot` nullable,
     `calories_per_serving_snapshot`, `protein_per_serving_snapshot`,
     `carbs_per_serving_snapshot`, `fat_per_serving_snapshot`,
     `fiber_per_serving_snapshot`, `catalog_version`). `meal_items` has no
     production rows yet, so the replacement is **data-safe** though not additive.
  3. `foods` global-catalog **data seed** (both sides, idempotent,
     insert-new-revisions-only) with normalized per-serving macros, serving
     amount/unit, and `grams_per_serving` — not a user migration.
  4. **One** new `AuditAction` value **`NUTRITION_CHANGE`** (this enum add *is*
     additive).
  5. **Two new sync error codes:** `DEPENDENCY_NOT_READY` (retryable
     FK/missing-parent apply failure) and `CATALOG_REVISION_UNSUPPORTED`
     (non-silent unknown/unsupported catalog revision) added to
     `SYNC_ERROR_CODES`.
  6. **Deferred (non-blocking):** `nutrition_logs.notes_enc bytea` + `enc_key_id`
     when notes ship (a later slice; notes are out of v1 scope).
- **Prisma/SQLite parity** maintained; the meal handler owns the
  `order`↔`order_index` mapping (`.ai/16`). No change to `Food.id` type (already
  UUID). No historical migration is touched.

### Options Considered

1. **Normalized-serving, snapshot-preserving, sync-only, bundled-catalog with
   deterministic UUIDs (chosen).** Normalizes serving amount/unit and replaces
   `quantity_grams` with `serving_count`; reuses existing
   sync/conflict/encryption; strongest integrity; offline-safe; no second write
   path; no feature toggle.
2. **Append-only intake (medical-evaluation style).** Rejected: users must be
   able to correct quantities and remove entries; append-only forces
   awkward reversal rows and complicates daily totals. Version-guarded mutable
   + soft-delete is safer *and* correctable, and still never silently
   overwrites.
3. **Live-catalog totals (no snapshot).** Rejected: catalog corrections rewrite
   history — violates ADR-0011 integrity intent.
4. **Runtime slug→UUID mapping / change `Food.id` to text.** Rejected: implicit
   mapping is fragile and forbidden by the gate; changing the PK type is a
   larger, non-additive schema change. Deterministic precomputed UUIDv5 gives a
   shared identity with zero runtime mapping.
5. **REST write endpoints for nutrition.** Rejected for v1: creates a second
   write path divergent from the offline sync queue.
6. **Encrypt `sync_conflicts` JSONB.** Rejected in favor of the existing
   `redactForConflict` hook (simpler, no new key/format), which removes notes and
   food-name snapshots but **may retain minimized structured intake fields** for
   resolution — so it does **not** keep all sensitive values out of the snapshot
   (those records stay Highly Sensitive and DB-at-rest-protected, not PHI-free).

### Rationale

The offline-first, deterministic, health-sensitive constraints are already
solved by the existing machinery (sequential causal apply, version conflicts
never auto-overwritten, `sensitive` queue encryption, `redactForConflict`,
per-entity handlers). The only genuinely new decisions are **identity**
(deterministic shared revision-scoped UUIDs), **historical integrity**
(per-item server-derived snapshots), and **date semantics** — each chosen for
correctness. The migrations are **forward-only, pre-activation, and data-safe,
but not purely additive** (the catalog macro re-basing and the
`quantity_grams → serving_count` replacement change existing columns). This
maximizes reuse, minimizes new surface, and keeps the deterministic plan
untouched.

### Consequences

Positive: strong historical integrity; correctable but never silently
overwritten intake; offline-first; reuses proven sync/security; forward-only
pre-activation migrations that touch no historical migration; no second write
path; catalog identity shared, revision-scoped, and verifiable; old clients stay
compatible via retained immutable revisions.
Negative: the catalog macro re-basing and the `quantity_grams → serving_count`
replacement are **schema corrections (not purely additive)**; the new
`Food`/`meal_items` columns, seed, one enum value, and the `DEPENDENCY_NOT_READY`
+ `CATALOG_REVISION_UNSUPPORTED` error codes require owner-approved forward
migrations/protocol changes; totals must be derived (slightly more query work);
the server must load a food revision to derive each snapshot (extra read); notes
are absent until a follow-up slice; a snapshot duplicates per-serving macros per
item (small storage cost, deliberate).

### Rollout and Rollback

- Implement as small slices (below). Seeds are idempotent and re-runnable.
  **No handler-registration feature toggle** is introduced — it would add an
  untested code path and a second way to lose sync coverage.
- **Rollback = redeploy the previous application version.** The forward
  migrations are **pre-activation and data-safe** — the catalog schema correction
  and the `quantity_grams → serving_count` replacement both run before any
  catalog seed or write path exists, so no user data is at risk **even though the
  changes are not purely additive**; no historical migration is reverted, and any
  rows written under the new version are preserved. The prior deployment simply
  does not register the nutrition handlers.

### Acceptance Criteria (for a future Accepted state + implementation)

- `Food` schema corrected (`catalog_key`, `food_revision`, `catalog_version`,
  `serving_amount`/`serving_unit`/`grams_per_serving`, per-serving macro basis,
  partial-unique `(catalog_key, food_revision)`); catalog serving semantics
  normalized; the `piece(182)`-style conflation is gone; `serving_count` replaces
  `quantity_grams`.
- Revision-scoped deterministic UUIDs (`uuidv5(catalog_key + food_revision)`)
  identical across bundle/SQLite/PostgreSQL; catalog seeds idempotent,
  insert-new-revisions-only, and FK-safe offline.
- **Catalog revisions immutable:** a food correction creates a new revision/UUID;
  old revisions remain retained and FK-valid, and an older client's
  `MealItem` still resolves its exact revision (old-client compatibility).
- **Snapshots are server-derived from the matching immutable revision** (client
  supplies only `food_id` + `serving_count` + revision identity); an
  unknown/unsupported revision returns non-silent `CATALOG_REVISION_UNSUPPORTED`;
  a test proves mobile and server derive **identical** snapshots from the same
  revision.
- Logging writes only nutrition entities; `NutritionPlan`/`MealPlan` unchanged
  and never recomputed.
- Push causal order holds; a not-yet-ready child yields **`DEPENDENCY_NOT_READY`**
  and is **retried** (FAILED-with-backoff), never `removeRejected`ed; permanent
  rejections stay non-retryable.
  **Implementation note (2026-09-28, BUG-029).** Causal order across entities
  held, but not *within* one entity. A deferred CREATE stayed queued while the
  device still pushed the entity's later UPDATE or DELETE. That op came back
  `NOT_FOUND`, a permanent rejection, and was dropped. The next pull then
  overwrote the edit. `peekReady` now treats a queued CREATE as a barrier: it
  does not select a later UPDATE or DELETE for the same user, entity type and
  entity id while that CREATE is in any retained status. The CREATE keeps its own
  readiness and backoff. The later ops become eligible in FIFO order once it is
  applied. This delivers the causal order this consequence already promised, so
  it amends no decision. No wire, schema, API or rejection semantics changed:
  `NOT_FOUND` stays terminal, and conflict, encryption and owner-scoping
  behaviour is unchanged.
- Deterministic per-applier pull order (`nutrition_logs` → `meals` →
  `meal_items`), all parent pages before children; a missing parent fails the
  pull **without advancing its cursor** and retries next sync.
- Version conflicts recorded, never auto-merged; corrections (`serving_count`) /
  removals (tombstone) work.
- Totals derived (`serving_count × immutable per-serving snapshot`); catalog
  corrections don't alter history.
- Local queue and local conflict payloads encrypted; server `sync_conflicts`
  minimized (no `notes`, no food-name snapshot) and DB-at-rest-protected — Highly
  Sensitive, not claimed PHI-free; no PHI in logs/Sentry/audit; notes absent.
- `date` is the immutable local `YYYY-MM-DD`; no cross-day drift on timezone
  change.
- Tests green: unit (repo/handler/date/revision-UUID/serving-normalization/
  snapshot + **identical mobile-vs-server snapshot derivation**), integration
  (sync round-trip + conflict + `DEPENDENCY_NOT_READY` retry + pull order +
  `CATALOG_REVISION_UNSUPPORTED`), security (redaction/encryption/no-PHI-in-logs),
  offline (log→sync→reconnect), E2E (log a catalog food → appears in day →
  correct total → soft-delete).

### Acceptance Resolution

**Accepted 2026-07-10 by the project owner.** The consolidated recommendation
above was **approved in full** — the single design that bundles the `foods`
catalog schema correction + serving-unit normalization, `serving_count` +
immutable server-derived per-serving snapshots with derived totals, deterministic
revision-scoped catalog UUIDs (`uuidv5(catalog_key + food_revision)`) with
immutable retained revisions for old-client safety, sync-only writes with
`DEPENDENCY_NOT_READY` retryable push failures + non-silent
`CATALOG_REVISION_UNSUPPORTED`, deterministic per-applier pull ordering,
tombstone soft-delete, a single `NUTRITION_CHANGE` audit action, and
forward-only pre-activation migrations that are data-safe but not purely
additive.

This acceptance authorizes Phase 15 Slice 4 to **proceed incrementally**,
starting with foundation slice **4A**; it does **not** itself implement anything.
All decisions and implementation constraints recorded in this ADR remain binding.

**`notes` free-text stays explicitly deferred and NON-blocking.** Notes are
**out of v1 scope**; their encryption/key-scope decision is a future,
non-blocking gate that does **not** gate Slice 4A or any part of this acceptance.

**Slice 4A implementation guards (binding).** Before and during Slice 4A the
implementer MUST:

1. **Verify no production data** exists in the dormant nutrition/catalog tables
   (`foods`, `nutrition_logs`, `meals`, `meal_items`) **before** replacing or
   re-basing any column; the "data-safe" claim depends on this being true at
   migration time.
2. Implement the conditional **`(catalog_key, food_revision)` uniqueness** rule
   via **reviewed forward-migration SQL** (a partial unique index with the
   `WHERE catalog_key IS NOT NULL` predicate), because **Prisma cannot represent
   the partial-index predicate** directly.
3. Surface **`CATALOG_REVISION_UNSUPPORTED`** as an **actionable sync failure**
   (persistent, user-visible) and **never silently discard** the local
   operation.
4. **Preserve old immutable catalog revisions** — never update nutritional values
   in place for an existing revision; corrections mint a new revision/UUID.
5. **Never edit historical migrations** — all changes are new forward migrations.
6. Keep the **deterministic `NutritionPlan` and `MealPlan` unchanged** — logging
   never recomputes or mutates the generated plan.

### Slice 4A Implementation Note (2026-07-10)

Slice 4A (foundation only) is **implemented and code-validated**; the write
path, sync handlers/appliers, API routes, and UI are intentionally **not** part
of it. What landed:

- Forward-only migrations with no-production-data **preflight guards** —
  Postgres `20260710120000_add_nutrition_change_audit_action` +
  `20260710120100_nutrition_catalog_serving_model_4a`, and SQLite
  `002-nutrition-catalog-4a.ts` (registered via an optional `preflight` hook).
  Historical migrations untouched.
- `Food` schema correction (catalog_key, food_revision, catalog_version,
  serving metadata, per-serving macro rebase) with the **partial** unique
  `(catalog_key, food_revision) WHERE catalog_key IS NOT NULL` created in
  reviewed raw SQL (Prisma cannot express the predicate); `meal_items`
  `quantity_grams` → `serving_count` + immutable per-serving snapshot columns.
- Deterministic revision-scoped identity `uuidv5(catalog_key:food_revision)`
  under the fixed namespace `b9f4d2a1-6c7e-5a83-9d0b-1e2f3a4c5d60`; normalized
  serving + server-derived snapshot helpers; byte-identical canonical seed
  artifacts (mobile `.ts`, api `.json`) with mobile/server parity, golden-UUID,
  uniqueness, and normalization tests. **No runtime UUID dependency on mobile**
  (static ids shipped; derivation is a test-only pure-JS SHA-1). `FoodItem.id`
  and meal-plan output are unchanged (the generator already tie-breaks on the
  slug, which is now `catalog_key`).
- Definitions only: `DEPENDENCY_NOT_READY`, `CATALOG_REVISION_UNSUPPORTED`
  (`SYNC_ERROR_CODES`), `NUTRITION_CHANGE` (`AuditAction`).

**Behavioral validation (2026-07-13) — DONE.** Migrations + seed were validated
against fresh disposable databases (an isolated throwaway Postgres 16 container
and ephemeral `node:sqlite`; the shared dev DB and unrelated containers were
never touched): Postgres `migrate deploy` applied all six migrations with the
expected enum/columns/dropped-`quantity_grams`/partial-unique index; `db:seed`
produced exactly 300 rows, was idempotent, preserved a tampered revision
(immutability), rejected a duplicate `(catalog_key, food_revision)`, and left
null-`catalog_key` custom foods unconstrained; the Postgres preflight guard
aborted atomically with `SLICE_4A_PREFLIGHT_ABORT`; and SQLite 001→002 verified
schema/indexes/partial-unique/`user_version` plus the preflight abort path. The
identity/schema/seed integrity risk (TECHDEBT-004 risk 1) is thereby **resolved**.

**Still open (NOT part of Slice 4A):** the logging write path / meal_items
sync handler that exercises the server-derived snapshot (Slice 4B, TECHDEBT-004
risk 2), and per-food gram-per-serving sourcing for the 192 non-gram foods
(deferred; `grams_per_serving` left null rather than fabricated — TECHDEBT-004
risk 3). TECHDEBT-004 therefore remains **Open** for risks 2 and 3.

### Slice 4B Implementation Note (2026-07-13)

The `meal_items` `EntitySyncHandler` is implemented and registered
(`api/src/modules/nutrition/`), backend only — **no logging UI, no REST write
endpoint, no mobile changes**. Behaviour (all covered by unit + pipeline tests):

- **Server-derived snapshot:** CREATE resolves the referenced immutable Food
  revision and derives the per-serving snapshot via the shared
  `deriveServingSnapshot`; client-supplied names/macros/snapshot values are
  never trusted. Only `serving_count` is mutable (UPDATE); a food change is
  soft-delete + create. DELETE is a soft-delete tombstone.
- **Ownership:** all reads/writes scoped to the authenticated `user_id`; the
  parent `meal` must exist and be owned by the same user (a cross-user or
  deleted parent is rejected).
- **Error semantics (minimal sync-pipeline extension, `SyncApplyError`):** a
  missing parent → retryable **`DEPENDENCY_NOT_READY`** (the op is NOT
  persisted, so a later retry re-processes — never `removeRejected`); an
  unknown/unsupported revision → non-retryable **`CATALOG_REVISION_UNSUPPORTED`**
  (recorded terminally, actionable). Plain errors remain `APPLY_FAILED`.
- **Conflict/privacy:** version conflicts are recorded, never overwritten;
  `redactForConflict` excludes the food-name snapshot (keeps minimal structured
  values); audit uses `NUTRITION_CHANGE` with operational metadata only (no
  names/quantities/dates/PHI).

This resolves TECHDEBT-004 **risk 2**; risk 3 (non-gram gram sourcing) stays
open. TECHDEBT-004 remains **Open** for risk 3 only.

### Slice 4C Implementation Note (2026-07-13)

The mobile food-logging **write path** is implemented
(`mobile/src/features/nutrition/`), consuming the Slice 4B handler — **mobile
only; no logging UI, no route/screen change, no backend, schema, or REST
change**. The logging UI + E2E are deferred to Slice 4D. Behaviour (covered by
unit tests):

- **Local-first, sync-only writes (ADR-0006).** `food-log.repository.logFood`
  get-or-creates the day's `nutrition_logs` + `meals` **locally only** — neither
  has a server handler in 4B, so enqueuing them would be `ENTITY_NOT_SUPPORTED`;
  they are structural local parents. It seeds the referenced canonical `foods`
  row (`INSERT OR IGNORE`, `sync_status='synced'`, never enqueued — the server
  already holds the byte-identical revision) so the `meal_items` FK resolves, then
  inserts the `meal_items` row with its immutable per-serving snapshot and
  enqueues **exactly one** `meal_items` op in the same transaction. Edit
  (`serving_count` only) and soft-delete follow the same enqueue-in-transaction
  discipline; `version` is never bumped locally (baseVersion = last server-acked).
- **Sensitive, minimal payloads.** Every `meal_items` op is `sensitive: true`
  (encrypted at rest in the queue). Payloads carry only the server contract —
  CREATE `{meal_id, food_id, serving_count}`, UPDATE `{serving_count}`, DELETE
  `{}` — never a food name, notes, or other PHI. `serving_count` is the editable
  quantity model; non-gram foods use fractional servings (no fabricated grams).
- **Identity.** The write path works in catalog keys/slugs; the persisted/synced
  identity is the Slice 4A UUIDv5 `food_id` + revision, resolved via a canonical
  lookup service. The local per-serving snapshot is display-only and
  **non-authoritative after reconciliation** (the pull applier upserts server
  state as `synced`).
- **Worker error semantics (mobile side).** `DEPENDENCY_NOT_READY` is treated as
  **retryable** (`markFailed` — kept queued with backoff, never dropped);
  `CATALOG_REVISION_UNSUPPORTED` is surfaced as an **actionable failure**
  (`markActionRequired` parks the op in `CONFLICT` so it stops auto-retrying yet
  stays visible, and the entity row is flagged) — **never silently discarded**,
  satisfying the binding Slice 4A guard #3.
- **Pull compatibility.** `registerNutritionSyncAppliers` registers the
  `meal_items` pull applier at the composition root (`_layout.tsx`, mirroring the
  profile/medical appliers); the applier upserts server rows as `synced` and
  flags version conflicts as action-required. `nutrition_logs`/`meals`/`foods`
  register no applier (no server handler).
- **Deterministic plan untouched.** The write path derives consumed totals from
  the immutable per-serving snapshot (`serving_count × snapshot`); it never reads,
  recomputes, or mutates the read-only iCoach `NutritionPlan`/`MealPlan`. No PHI
  in logs/audit/debug output.

**UI deferred to Slice 4D:** `FoodLogScreen`, add-food form, serving stepper,
`/food-log` route, the food-log store, the meal-plan entry point, and the
food-logging E2E.

TECHDEBT-004 remains **Open** for risk 3 only (per-food non-gram gram sourcing is
still not implemented; Slice 4C logs via fractional servings, no fabrication).

### Slice 4D Implementation Note (2026-07-13)

The food-logging **UI** on top of the merged Slice 4C write path is implemented
(`mobile/src/features/nutrition/`) — **UI + tests + E2E only; no backend,
schema, REST, or write-path change**.

- **Clean layering (ADR-0006, 06_MOBILE).** `FoodLogScreen` + `FoodLogAddForm`
  + `ServingStepper` render state and dispatch actions only; `useFoodLogStore`
  (Zustand) is orchestration-only and delegates ALL persistence to the Slice 4C
  `food-log.repository` and ALL macro math to the `food-log` domain — no SQL or
  business logic in components. Local-first: writes return immediately, the day
  re-reads from SQLite, sync is best-effort and never blocks a write.
- **Deterministic engine untouched (ADR-P006, ADR-0011).** The screen shows the
  read-only iCoach nutrition targets for context; daily totals are DERIVED from
  logged entries (`serving_count × immutable snapshot`) and the
  `NutritionPlan`/`MealPlan` is never recomputed or mutated (asserted by a store
  test). Serving entry is fractional only (ServingStepper 0.25 step) — no
  fabricated grams (TECHDEBT-004 risk 3 stays open).
- **Sync/error UX = the Slice 4C contract, surfaced (05_SECURITY).** Pending and
  retryable `DEPENDENCY_NOT_READY` render as "pending" (never data loss);
  terminal `CATALOG_REVISION_UNSUPPORTED` renders an actionable "Action needed"
  banner/chip (never silently discarded); offline/error are distinct. No food
  name/quantity/PHI/token is logged (store uses the sanitized logger).
- **Navigation.** `/food-log` is session-guarded like the other nutrition
  routes; the entry point is the 15-day meal-plan screen (`open-food-log`).
- **Tests.** RNTL component + store specs cover every state (incl.
  action-required + the no-recompute guarantee); a Maestro flow
  (`.maestro/food-log.yml`, wired into `mobile-e2e.yml` after
  `onboarding-loop.yml`) drives log → totals update → sync-attempt-keeps-entry
  → soft-delete. E2E runs only via the manual, `EXPO_TOKEN`-gated `mobile-e2e`
  workflow (EAS APK) — it cannot run in a plain dev checkout. The
  `CATALOG_REVISION_UNSUPPORTED` E2E surface is deliberately left to the
  component test (forcing it end-to-end needs a server-side bad revision — a
  backend hack — out of scope).

TECHDEBT-004 remains **Open** for risk 3 only; Slice 4D adds no gram sourcing.

### Risk-3 Normalization Note (2026-07-14) — split-risk, part 1 (count-unit foods)

TECHDEBT-004 risk 3 ("per-food non-gram gram sourcing") is **split** because the
192 non-gram foods are two different problems, only one of which can be resolved
without new external data:

- **Part 1 — count-unit foods with an already-authored gram weight (RESOLVED
  here).** 29 `piece` foods were authored with the one-piece gram weight sitting
  in `servingAmount` under a `piece` label — the exact `piece(182)`
  gram/piece conflation ADR-P012 flagged (e.g. `egg_whole = 50 piece / 71 kcal`;
  `apple = 182 piece`). These are corrected **at the authored source**
  (`food-catalog.data.ts`) to `{amount: 1, unit: 'piece', grams: <authored
  weight>}`; **no gram weight is invented** — the value is the weight the catalog
  already carried. Because catalog revisions are IMMUTABLE, each is shipped as a
  **new `food_revision` (2 → a new UUIDv5)**; the revision-1 rows stay FK-valid
  on any server that already seeded them. `CATALOG_VERSION` is bumped **1.0.0 →
  1.1.0**. The canonical artifacts (mobile `.ts` + api `.json`) are regenerated
  from the corrected source (parity test `CANONICAL === buildCanonicalCatalog(
  FOOD_CATALOG)` + cross-package golden ids/hash stay green); a new
  `FOOD_REVISIONS` map holds the per-food revision overrides. The `piece`→
  `1 piece` fix also corrects the meal generator's portion label (macros are
  unchanged — the generator never used `servingAmount` for macro math), e.g. a
  2-serving egg dish now reads `2 piece` instead of `100 piece`.
- **Part 2 — volumetric foods (STILL OPEN, gated).** 158 `cup`/`tbsp`/`tsp`/`ml`
  foods and 5 genuine `slice` counts keep `grams_per_serving = null`. A correct
  gram weight for these needs **per-food authoritative portion/density data**
  (e.g. USDA FoodData Central `foodPortion` gram weights) that **does not exist
  in the repo** — the only provenance is the generic string `USDA FoodData
  Central`. Inventing weights (assuming "1 cup rice ≈ 200 g") is forbidden.

**DATA-SOURCE GATE — recorded as ADR-P013 (Accepted 2026-07-14).** Resolving
part 2 requires adopting an authoritative dataset: import USDA FDC `foodPortion`
household-measure gram weights, matched per food with a recorded `fdcId` +
provenance, each corrected food shipped as a new revision with a
`CATALOG_VERSION` bump — see ADR-P013 for the full strategy. Until sourcing
batches actually land, gram-based entry stays unavailable for volumetric foods
and the log path uses fractional servings.

Seeding stays insert-new-revisions-only and idempotent (300 rows on a fresh DB:
271 rev-1 + 29 rev-2; a second run inserts 0; tampered revisions are not
overwritten). Note: because the seed no-ops on existing ids, a server previously
seeded at 1.0.0 keeps the unchanged foods' `catalog_version` stamp at 1.0.0
while accumulating the 29 new rev-2 rows; the stamp is traceability only (ids,
macros, and snapshots are unaffected, and the server re-derives snapshots on
reconciliation). No production server has been seeded (pre-activation).

### Related Documents

- .ai/01_ARCHITECTURE.md, .ai/04_DATABASE.md, .ai/05_SECURITY.md, .ai/06_MOBILE.md
- .ai/15_DATABASE_SCHEMA_DESIGN.md, .ai/16_SQLITE_SCHEMA_DESIGN.md
- .ai/13_MIGRATION_ROADMAP.md (Phase 15 Slice 4)
- ADR-0005, ADR-0006, ADR-0011, ADR-P001, ADR-P006, ADR-P011
- api/prisma/schema.prisma (Food, NutritionLog, Meal, MealItem, MealType, SyncOperation, SyncConflict, AuditLog)
- api/src/modules/sync/** (sync.service.ts sequential apply; sync.types.ts EntitySyncHandler + redactForConflict + SYNC_ERROR_CODES)
- mobile/src/shared/infrastructure/sync/sync-worker.ts (pushLoop `removeRejected`; per-applier `pullLoop` cursors; encrypted CONFLICT payloads)
- mobile/src/shared/infrastructure/sync/sync-queue.ts (`sensitive` `{__enc}` envelope)
- mobile/src/shared/infrastructure/database/** (SyncedRow rows; `order_index`↔`order`)
- mobile/src/features/nutrition/infrastructure/food-catalog.data.ts (Slice 1–3B bundled catalog; the `piece(182)` count-unit conflation is normalized as of 2026-07-14 — see Risk-3 Normalization Note)
- mobile/src/features/nutrition/domain/catalog-identity.ts (`FOOD_REVISIONS` per-food revision overrides; `normalizeServing`)

### Amendment — BUG-044: the parents sync (2026-10-27, owner decision)

ADR-P012 named three sync entities (`nutrition_logs`, `meals`, `meal_items`), but only `meal_items` was built. Every logged food therefore failed `DEPENDENCY_NOT_READY` forever. This amendment builds the other two as specified, with these decisions:

1. **Deterministic container ids.**
   - A day's log is `uuidv5("nutrition_log:<user>:<date>")`; a meal is `uuidv5("meal:<user>:<date>:<slot>")`, both under the fixed namespace `efc43af2-830e-42cd-b79e-c4e8ad19a403` (`food-log-ids.ts`).
   - Every device, and a reinstall, names the same day the same way, so the server's unique `(user_id, date)` can never be hit by two devices.
2. **Idempotent container CREATE.**
   - The sync pipeline gains one optional handler hook, `isEquivalentCreate`.
   - A CREATE that finds the same live day or slot under its id is recorded APPLIED, not as a conflict.
   - The same id naming a different day still conflicts.
   - Containers have no user-editable fields and stay out of the conflict review screen (no `readCurrentOwnedRow`, ADR-P030 §Decision 12).
3. **Order.**
   - The parents' CREATEs are queued in the same transaction as, and ahead of, the first food logged into them.
   - On pull, parents are applied before their foods (applier registration order).
   - A meal whose log has not arrived is a retryable `DEPENDENCY_NOT_READY`.
4. **No loss for foods logged before the fix.** A one-time repair runs as a pre-push hook, recorded per user in `app_metadata`. It:
   - renames earlier logs and meals to their deterministic ids, moving their foods with them;
   - rewrites the queued (encrypted) food payloads that named the old meal;
   - queues the missing parent CREATEs;
   - moves the waiting foods behind them with their backoff cleared.

   A pulled day that meets an unsynced local day under another id triggers the same rename instead of a second row.

### Addendum — the catalog seed runs on deploy (2026-11-03, owner decision, v8.1)

Slice 4A kept the catalog seed manual ("a human runs `npm run db:seed`"). v8.1 adds foods (casabe, queso blanco, cinnamon, and green banana when sourced), and a food logged on the phone fails to sync until its revision exists on the server. So the seed now runs on every deploy:

- `npm run db:deploy` — the documented Railway pre-deploy command — is `prisma migrate deploy` followed by `npm run db:seed:catalog` (the seed compiled to `dist/prisma/seed/`, reading `prisma/seed/food-catalog.canonical.json` in the image).
- The seed is unchanged otherwise: integrity preflight on every id, insert-new-revisions-only, never updates or deletes. A deploy with no new revisions inserts 0.
- A failing seed fails the pre-deploy step, so the new image never takes traffic without its catalog.
- `npm run db:migrate` is the migrations-only command for local use; `npm run db:seed` still runs the seed from source.
- api-ci runs the release step twice against the disposable Postgres: the first run must insert, the second must insert 0.

---

## ADR-P013 — USDA-FDC `foodPortion` Gram-Weight Sourcing for Volumetric & Slice Catalog Foods (TECHDEBT-004 risk 3, part 2)

Status: **Accepted**
Date: 2026-07-14
Accepted: **2026-07-14 by project owner** (as proposed, unamended)
Owner: Architecture / Data
Supersedes: none. Extends: ADR-P012 (catalog identity, serving normalization, immutable revisions).

> This ADR was drafted as a **documentation-only gate** and **Accepted 2026-07-14
> by the project owner, as proposed** (see **Acceptance Resolution**). Acceptance
> is documentation-only: nothing below has been implemented yet — no FDC data
> import, matching manifest, catalog/schema/seed change, or UI/sync/backend
> change accompanied this acceptance. Implementation of TECHDEBT-004 risk 3
> **part 2** is now **authorized to proceed incrementally** under the rules below;
> until a sourcing batch actually lands, the gated foods keep
> `grams_per_serving = null` (fractional-serving logging only) and the backlog
> item stays OPEN.

### Context

TECHDEBT-004 risk 3 was split (ADR-P012 "Risk-3 Normalization Note"). **Part 1**
is resolved (commit `8897c64`): the 29 count-unit `piece` foods whose authored
`servingAmount` was already a one-piece gram weight were normalized to
`{amount: 1, unit: 'piece', grams: <authored weight>}` as revision-2 records
(`CATALOG_VERSION` 1.1.0) — no fabricated data.

**Part 2 (this ADR) remains blocked on data.** 163 bundled foods still have
`grams_per_serving = null`:

- **158 volumetric:** `cup` (98), `tbsp` (31), `tsp` (6), `ml` (23).
- **5 `slice` counts:** 4 breads (`1 slice`) + `canadian_bacon` (`2 slice`).

Their macros are per canonical serving and correct for **serving-count** logging;
what is missing is a **gram weight per serving**, which needs per-food density /
household-measure data. Repository evidence: the only provenance in the catalog
is the generic string `source.ref = 'USDA FoodData Central'` — there is **no
per-food `fdcId`, no `foodPortion`/`gramWeight`, no density table**. A gram
weight cannot be computed from what is in the repo, and inventing one (e.g.
"1 cup cooked rice ≈ 200 g") is forbidden (ADR-0011 health-data integrity; iCoach
determinism/safety). Hence a formal external data-source decision is required.

### Decision drivers

- **No fabrication.** Every gram weight must trace to an authoritative record.
- **Auditability/reproducibility.** A third party must be able to re-derive each
  value from a recorded identifier + portion.
- **Immutability (ADR-P012).** Adding a gram weight changes a food's data → a new
  revision, never an in-place edit.
- **Minimal blast radius.** Catalog/data + tests only, mirroring part 1.

### Proposed decision

#### 1. Source strategy — USDA FoodData Central `foodPortion`

- Adopt **USDA FDC** (public-domain, U.S. government) as the authoritative source.
  Prefer **SR Legacy** / **Foundation Foods** data types (documented analytical
  values) over Branded/Survey where a choice exists.
- For each catalog food, use the FDC record's **`foodPortion[]`** entries, each of
  which carries a `gramWeight`, an `amount`, a `measureUnit` (or `modifier`, e.g.
  `"1 cup"`, `"1 slice"`, `"1 tbsp"`). The catalog serving's gram weight is the
  `gramWeight` of the matching portion (scaled to the authored `amount`).
- **`ml` (liquids, 23):** FDC portions are mass-based; derive grams from the
  authored millilitres × the food's **density**. Use an FDC portion that pairs a
  volume with a `gramWeight` (e.g. `"1 cup (240 ml)" → gramWeight`) to compute
  g/ml, or an FDC-published density; **never assume 1.0 g/ml** unless the source
  states it (water only).
- Acquire data via the **FDC bulk download / API**, pinned to a **specific FDC
  data release** (record the release date/version) so the mapping is frozen and
  reproducible. No runtime network dependency — values are baked into the bundle
  exactly like the existing catalog.

#### 2. Required per-food identifiers / provenance (schema-additive to the artifact)

Extend the authored `FoodSource` (and the derived canonical/snapshot only if
needed) to record, per sourced food:

- **`fdcId`** (integer) — the exact FDC record used.
- **`fdcDataType`** (e.g. `sr_legacy_food`, `foundation_food`).
- **`fdcReleaseDate`** (the pinned FDC release).
- **`portionRef`** — the chosen `foodPortion` (its `id`/`modifier` + `gramWeight`
  + `amount`/`measureUnit`) and, for `ml`, the derived g/ml.
- Keep the existing human-readable `source.ref`/`note`.

This provenance is additive metadata; it does **not** change catalog identity
(`id = uuidv5(catalog_key:food_revision)` is unaffected by provenance fields).

#### 3. Matching & validation rules

- **Deterministic, reviewed mapping.** Each of the 163 foods is matched to one FDC
  record + one portion by a **human-reviewed manifest** (slug → `fdcId` +
  `portionRef`), not by fuzzy auto-matching at build time. The manifest is the
  auditable artifact.
- **Macro-reconciliation gate (automated).** For each match, compute the FDC
  food's macros scaled to the chosen `gramWeight` and compare to the catalog's
  authored per-serving macros. Require agreement within a **documented tolerance**
  (proposed: calories within `max(15%, 25 kcal)`, mirroring the existing catalog
  integrity tolerance; protein/carbs/fat within a comparable band). A mismatch
  **fails the build** → the match is wrong or the portion is wrong; it must be
  corrected or the food left `null` (still gated), never force-fit.
- **Unit sanity.** The matched portion's unit must be consistent with the catalog
  serving unit (a `cup` food matches a volume portion; a `slice` food matches a
  slice/piece portion). `gramWeight` must be `> 0` and within a plausible range.
- **No partial fabrication.** A food with no acceptable FDC portion stays `null`
  and remains gated — the ADR does not require sourcing *all* 163 at once; it may
  land in reviewed batches (e.g. by unit), each batch its own revision bump.

#### 4. Revision & `CATALOG_VERSION` bump plan

- Each food that gains a gram weight is a **data change → new `food_revision`**
  (its next integer; a new UUIDv5 via the existing `FOOD_REVISIONS` map
  mechanism). Revision-1 rows stay retained/FK-valid.
- **`CATALOG_VERSION`** bumps once per sourcing release (e.g. `1.1.0 → 1.2.0`;
  further batches `1.3.0`, …). The parity test's "every food stamped with the
  current `CATALOG_VERSION`" invariant is preserved (all bundle rows re-stamped).
- Canonical artifacts (mobile `.ts` + api `.json`) regenerated from the corrected
  source via `buildCanonicalCatalog`; content hash + cross-package golden ids
  updated; `normalizeServing` already supports an authored non-gram `grams`
  weight (added in part 1), so no new normalization code is required.

#### 5. Seed / idempotency / immutability implications

- Seeding stays **insert-new-revisions-only** and idempotent: a sourcing release
  adds N new revision rows; a fresh DB seeds the current bundle (still one row per
  food = 300); a re-run inserts 0; tampered existing revisions are never
  overwritten. No seed code change.
- **Version-stamp drift** (as in part 1): a server previously seeded at an older
  `CATALOG_VERSION` keeps unchanged foods' stamp (seed no-ops on existing ids)
  while accumulating the new revisions. This is traceability-only — ids, macros,
  and MealItem snapshots are unaffected, and the server re-derives snapshots on
  reconciliation. No production server has been seeded (pre-activation).
- Immutable historical MealItem snapshots are unaffected: an item logged against
  a `null`-gram revision keeps its snapshot; only *new* logs after a food's new
  revision ships carry the gram weight.

#### 6. Explicitly OUT OF SCOPE until this ADR is Accepted

*(Historical pre-acceptance constraints. The ADR was Accepted 2026-07-14 — the
first bullet's sourcing work is now authorized; see the Acceptance Resolution
for what remains out of scope.)*

- No FDC data download/import, no `fdcId`/portion manifest, no catalog-data edits,
  no `FoodSource`/schema extension, no `CATALOG_VERSION` bump, no artifact
  regeneration.
- No gram-based **entry UI** (the food-log UI change to accept grams is a separate,
  later concern even after data lands).
- No Prisma/SQLite migration, no `meal_items` handler/sync-semantics change, no
  backend/REST change, no Railway/deployment change.
- No change to the 108 gram foods or the 29 part-1 `piece` foods.

### Consequences

- **Positive:** authoritative, auditable gram weights unlock gram-based logging
  and gram-accurate totals for the remaining foods; closes TECHDEBT-004 entirely
  once all batches land.
- **Cost/risk:** per-food FDC matching is manual and error-prone — the
  macro-reconciliation gate + human-reviewed manifest are the mitigations. `ml`
  density handling is the trickiest sub-case. Multiple `CATALOG_VERSION` bumps if
  batched.
- **If rejected / deferred:** status quo holds — those foods log via fractional
  servings; no correctness loss, only missing gram precision.

### Acceptance criteria (what "Accepted" would authorize)

Owner sign-off on: (a) USDA FDC as the source + pinned release, (b) the
provenance fields, (c) the macro-reconciliation tolerance, (d) batching strategy,
(e) the revision/`CATALOG_VERSION` plan. Only then does implementation begin,
incrementally, mirroring part 1's catalog/data-only discipline.

### Acceptance Resolution

**Accepted 2026-07-14 by the project owner, as proposed (unamended).** All five
acceptance-criteria points were approved as written: (a) USDA FDC as the
authoritative source, pinned to a specific FDC data release; (b) the per-food
provenance fields (`fdcId`, `fdcDataType`, `fdcReleaseDate`, `portionRef`, and
the derived g/ml for `ml` liquids); (c) the automated macro-reconciliation gate
with the documented tolerance (calories within `max(15%, 25 kcal)`,
protein/carbs/fat within a comparable band; a mismatch fails the build — never
force-fit); (d) batched sourcing via a human-reviewed slug → `fdcId` + portion
manifest, with any unmatched food left `null` and still gated; (e) a new
immutable `food_revision` per sourced food (via the existing `FOOD_REVISIONS`
mechanism) with one `CATALOG_VERSION` bump per sourcing release.

This acceptance authorizes TECHDEBT-004 risk 3 **part 2** implementation to
**proceed incrementally**; it does **not** itself implement anything. Binding
constraints carried forward from §6:

- **Still out of scope:** gram-based entry UI (a separate, later decision even
  after data lands); any Prisma/SQLite migration, `meal_items` handler or
  sync-semantics change, backend/REST change, or Railway/deployment change; any
  change to the 108 gram foods or the 29 part-1 `piece` foods.
- The backlog item (TECHDEBT-004 risk 3 part 2) stays **OPEN** until sourcing
  batches actually land and are validated; acceptance alone resolves nothing.

### Batch 1 Implementation Note (2026-07-14) — slice foods

The pilot batch (the 5 `slice` foods) is implemented per this ADR. **Catalog/
data + tests only — no schema, migration, UI, sync, backend, or deployment
change.**

- **Pinned source:** `sr_legacy_food_csv_2018-04` (USDA FDC SR Legacy CSV),
  `https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip`,
  6,074,592 bytes, sha256
  `b80817294b8850530aaedf2e515c02593b1824f763a0ff356e5c2081643e6fd0`,
  downloaded 2026-07-14. Public domain.
- **Matched (4), all passing the macro-reconciliation gate:**
  `whole_wheat_bread` → fdc 172688 "Bread, whole-wheat, commercially prepared",
  slice = 32 g (est. 80.6 kcal vs 73 authored); `rye_bread` → fdc 172684
  "Bread, rye", "slice, regular" = 32 g (82.9 vs 81); `ezekiel_bread` → fdc
  171850 "Bread, wheat, sprouted", slice = 38 g (71.4 vs 85); `canadian_bacon`
  → fdc 167869 "Canadian bacon, unprepared", 2 slices = 57 g (62.7 vs 75; the
  alternate 168383 "cooked, pan-fried" FAILED the gate at 40.3 vs 75 and was
  rejected — the gate arbitrated the candidate choice, as designed).
- **Unmatched (1), left null/gated — never force-fit:** `sourdough_bread`. SR
  Legacy's only sourdough-inclusive record (172675 "Bread, french or vienna
  (includes sourdough)") carries a 139 g "slice" portion → scaled estimate
  378.1 kcal vs the authored 97 kcal slice: catastrophic reconciliation
  failure. Revisit in a later batch (possibly a different pinned dataset).
- **Mechanics:** the 4 matched foods gained an authored full-serving `grams`
  (slice counts preserved — `canadian_bacon` stays a 2-slice serving, 57 g
  total), bumped to `food_revision` 2 (new UUIDv5s; rev-1 rows retained),
  `CATALOG_VERSION` → `food-catalog@1.2.0`; canonical artifacts/hash/goldens
  regenerated (a rye rev-2 golden added to both suites).
- **Provenance artifact:** `mobile/.../catalog/fdc-portion-manifest.json`
  (release pin + per-food `fdcId`/`fdcDataType`/`fdcDescription`/portion row/
  `gramWeight`/`fdcPer100g`/`derivedGramsPerServing`/review notes + the
  unmatched list), enforced by the `fdc-portion-manifest.spec.ts` gate: schema/
  provenance completeness, unit compatibility, `0 < gramWeight ≤ 1000`, macro
  reconciliation within the documented tolerance, authored grams ===
  derivation, manifest↔catalog lock, unmatched stay null/gated.
- **Validation:** mobile nutrition 17 suites / 137 tests, api catalog/nutrition
  25 tests, both typechecks + lint, seed preflight/idempotency/immutability sim
  (300 rows, second run inserts 0, 33 rev-2 ids no collision), macros unchanged
  0/300 vs prior release, `git diff --check` clean.


### Batch 2 Implementation Note (2026-07-14) - tablespoon foods

The second batch is implemented per this ADR. **Catalog/data + tests only - no
schema, migration, UI, sync, backend, or deployment change.** It reuses the same
pinned `sr_legacy_food_csv_2018-04` archive and checked-in provenance manifest.

- **Matched (13), all passing the macro-reconciliation gate:** `hummus` (30 g
  per 2 tbsp), `parmesan` (5 g per 1 tbsp), `peanut_butter` (32 g per 2 tbsp),
  `almond_butter` (32 g per 2 tbsp), `sesame_seeds` (18 g per 2 tbsp),
  `hemp_seeds` (20 g per 2 tbsp), `tahini` (30 g per 2 tbsp),
  `cashew_butter` (32 g per 2 tbsp), `sunflower_butter` (32 g per 2 tbsp),
  `flaxseed_oil` (13.6 g per 1 tbsp), `salsa` (36 g per 2 tbsp),
  `balsamic_vinegar` (16 g per 1 tbsp), and `soy_sauce_low_sodium` (14.2 g per
  1 tbsp). Each row has exact FDC id/portion-row/per-100 g macro provenance in
  `fdc-portion-manifest.json`.
- **Unmatched / still gated:** non-reconciling or missing SR Legacy portions
  (`cream_cheese_light`, `chia_seeds`, `flax_seeds`, `poppy_seeds`, several
  oils, `pesto`, `nutritional_yeast`, `tomato_paste`, etc.) remain null. The
  suspicious `tsp(5)`/`tsp(3)`/`tsp(2)` foods (`butter`, `mustard`, `hot_sauce`,
  `garlic`, `ginger`, etc.) are not force-fit because the authored amount likely
  encodes grams rather than teaspoon counts; they require a separate serving-
  semantics correction decision before gram sourcing.
- **Mechanics:** the 13 matched foods gained authored full-serving `grams`,
  bumped to `food_revision` 2 (new UUIDv5s; rev-1 rows retained),
  `CATALOG_VERSION` -> `food-catalog@1.3.0`; canonical artifacts/hash/goldens
  regenerated (a hummus rev-2 golden added to both suites). Macros are unchanged.


### Tsp Serving-Semantics Mini-Slice (2026-07-14) - corrected `tsp(N grams)` foods

Before continuing to the `cup` batch, the six ambiguous `tsp(N)` foods were
resolved because their authored amounts encoded gram weights rather than
teaspoon counts. **Catalog/data + tests only - no schema, migration, UI, sync,
backend, or deployment change.**

- **Corrected to gram servings (no FDC portion row force-fit):** `butter` and
  `ghee` now use `g(5)`. Their authored macros already describe a 5 g serving;
  SR Legacy has butter/ghee analytical records, but no exact ghee teaspoon
  portion row in the pinned archive, so the display semantics were corrected
  without inventing a `tsp` conversion.
- **Corrected to 1 tsp + FDC-sourced grams:** `mustard` (1 tsp = 5 g),
  `hot_sauce` (Tabasco pepper sauce, 1 tsp = 4.7 g), `garlic` (1 tsp = 2.8 g),
  and `ginger` (1 tsp = 2 g). Each row has exact FDC id/portion-row/per-100 g
  macro provenance in `fdc-portion-manifest.json` and passes the same manifest
  gate.
- **Mechanics:** all six foods bumped to `food_revision` 2 (new UUIDv5s; rev-1
  rows retained), `CATALOG_VERSION` -> `food-catalog@1.3.1`; canonical
  artifacts/hash/goldens regenerated (a butter rev-2 golden added to both
  suites). Macros are unchanged.

**Remaining after this mini-slice:** 140 foods (98 `cup` + 18 remaining `tbsp`
+ 23 `ml` + `sourdough_bread`) stayed `grams_per_serving = null`, gated pending
later batches.

### Batch 3A Implementation Note (2026-07-14) - cup grains, legumes, and staples

The first `cup` batch is implemented per this ADR. **Catalog/data + tests only -
no schema, migration, UI, sync, backend, or deployment change.** It reuses the
same pinned `sr_legacy_food_csv_2018-04` archive and checked-in provenance
manifest.

- **Matched (26), all passing the macro-reconciliation gate:** `edamame`,
  `brown_rice`, `white_rice`, `wild_rice`, `quinoa`, `barley`, `bulgur`,
  `buckwheat`, `millet`, `amaranth`, `popcorn_air`, `lentils_brown`,
  `chickpeas`, `black_beans`, `kidney_beans`, `pinto_beans`, `navy_beans`,
  `great_northern_beans`, `lima_beans`, `split_peas`, `green_peas`,
  `black_eyed_peas`, `mung_beans`, `adzuki_beans`, `fava_beans`, and
  `soybeans`. Each row has exact FDC id/portion-row/per-100 g macro provenance
  in `fdc-portion-manifest.json`.
- **Unmatched / still gated:** varietals or preparations without an exact
  reconciling SR Legacy row (`basmati_rice`, `jasmine_rice`, `farro`,
  `sorghum`, `polenta`, `couscous_whole`, `lentils_red`, `lentils_green`,
  `cannellini_beans`) remain null. Generic substitutes were rejected rather than
  force-fit.
- **Mechanics:** the 26 matched foods gained authored full-serving `grams`,
  bumped to `food_revision` 2 (new UUIDv5s; rev-1 rows retained),
  `CATALOG_VERSION` -> `food-catalog@1.4.0`; canonical artifacts/hash/goldens
  regenerated (a `brown_rice` rev-2 golden added to both suites). Macros are
  unchanged.

**Remaining after Batch 3A:** 114 foods (72 remaining `cup` + 18 remaining
`tbsp` + 23 `ml` + `sourdough_bread`) stayed `grams_per_serving = null` — see
Batch 3B below.

### Batch 3B Implementation Note (2026-07-14) — cup vegetables

The second `cup` batch is implemented per this ADR. **Catalog/data + tests only
— no schema, migration, UI, sync, backend, or deployment change.** It reuses
the same pinned `sr_legacy_food_csv_2018-04` archive (sha256 re-verified before
use) and the checked-in provenance manifest.

- **Matched (42 of 47 gated cup vegetables), all passing the
  macro-reconciliation gate** with without-salt (or unsalted-variant) SR
  records: `broccoli`, `spinach`, `kale`, `cauliflower`, `brussels_sprouts`,
  `asparagus`, `green_beans`, `zucchini`, `bell_pepper_red`, `carrots`,
  `tomato`, `cucumber`, `lettuce_romaine`, `cabbage`, `mushrooms`,
  `sweet_potato`, `butternut_squash`, `beets`, `eggplant`, `celery`,
  `bok_choy`, `swiss_chard`, `collard_greens`, `okra`, `snap_peas`, `corn`,
  `pumpkin`, `spaghetti_squash`, `turnip`, `parsnip`, `radish`, `arugula`,
  `watercress`, `fennel`, `kohlrabi`, `acorn_squash`, `bell_pepper_green`,
  `cherry_tomatoes`, `sauerkraut`, `spinach_raw`, `jicama`, `tomatillo`. Each
  row has exact FDC id/portion-row/per-100 g macro provenance in
  `fdc-portion-manifest.json`; every pick was re-verified against the archive
  (description + portion row + nutrients + derivation) before applying.
- **Unmatched / still gated (5), never force-fit:** `onion` and `leeks` (SR
  cooked records fail macro reconciliation), `snow_peas` (catalog food says
  *cooked* but only the RAW edible-podded record reconciles — semantic
  mismatch), `mixed_greens` (no SR record for a mix; single-lettuce analogs
  differ materially, 36–57 g/cup — ambiguous), `broccolini` (no SR record; the
  nearest name match, broccoli raab, is a different vegetable and fails the
  gate catastrophically). Reasons recorded in the manifest's `unmatched` list.
- **Mechanics:** the 42 matched foods gained authored full-serving `grams`
  (2-cup salad servings derive as cup weight × 2), bumped to `food_revision` 2
  (new UUIDv5s; rev-1 rows retained), `CATALOG_VERSION` →
  `food-catalog@1.5.0`; canonical artifacts/hash/goldens regenerated (a
  `broccoli` rev-2 golden added to both suites). Macros are unchanged (0/300).
- **Encoding fix (incidental):** the regenerated canonical `.ts` restores the
  proper em-dash in its GENERATED header comment; a later batch's generator had
  written it as literal `???` (mojibake). Comment-only, no data impact.

**Remaining after Batch 3B:** 72 foods (30 remaining `cup` + 18 remaining
`tbsp` + 23 `ml` + `sourdough_bread`) stayed `grams_per_serving = null` — see
Batch 3C below.

### Batch 3C Implementation Note (2026-07-14) — cup fruits

The third `cup` batch is implemented per this ADR. **Catalog/data + tests only
— no schema, migration, UI, sync, backend, or deployment change.** It reuses
the same pinned `sr_legacy_food_csv_2018-04` archive (sha256 re-verified before
use) and the checked-in provenance manifest.

- **Matched (14 of 16 gated cup fruits), all passing the macro-reconciliation
  gate:** `strawberries`, `blueberries`, `raspberries`, `blackberries`,
  `grapes`, `pineapple`, `mango`, `watermelon`, `cantaloupe`, `cherries`,
  `honeydew`, `papaya`, `guava`, `lychee`. Gate-arbitrated record choices:
  grapes → European/Thompson (the American slip-skin record fails), cherries →
  sweet (sour red fails), guava → common (strawberry guava fails), pineapple →
  the generic all-varieties record (catalog food is generic "Pineapple").
  Portion rule: among passing portions of the chosen record, the closest kcal
  reconciliation. Every pick re-verified against the archive (description +
  portion row + nutrients + derivation) before applying; full provenance in
  `fdc-portion-manifest.json`.
- **Unmatched / still gated (2), never force-fit:** `pomegranate` (the only SR
  cup portion, "0.5 cup arils" → 174 g/cup, passes calories but fails the
  carbs band: 32.5 g est vs 26 authored, delta 6.5 > max(20%, 3 g)) and
  `dragon_fruit` (SR Legacy 2018-04 has no dragon fruit/pitaya record at all).
  Reasons recorded in the manifest's `unmatched` list.
- **Mechanics:** the 14 matched foods gained authored full-serving `grams`,
  bumped to `food_revision` 2 (new UUIDv5s; rev-1 rows retained),
  `CATALOG_VERSION` → `food-catalog@1.6.0`; canonical artifacts/hash/goldens
  regenerated (a `strawberries` rev-2 golden added to both suites). Macros are
  unchanged (0/300).

**Remaining after Batch 3C:** 58 foods (16 remaining `cup` + 18 remaining
`tbsp` + 23 `ml` + `sourdough_bread`) stayed `grams_per_serving = null` — see
Batch 4 below.

### Batch 4 Implementation Note (2026-07-14) — remaining tbsp foods + Batch 2 erratum

The remaining-tablespoon batch is implemented per this ADR. **Catalog/data +
tests only — no schema, migration, UI, sync, backend, or deployment change.**
Same pinned archive (sha256 re-verified) and manifest process.

**Erratum — Batch 2 unmatched verdicts.** All 18 remaining tbsp foods had been
declared unmatched by Batch 2. Re-verification against the archive with
corrected search patterns disproved **8** of those verdicts (Batch 2's search
used name-order patterns like "olive oil" and missed SR Legacy's
`Oil, <name>` / `Cheese, cream, low fat` naming; its tomato-paste
reconciliation-failure claim does not reproduce — likely a missed ×2 serving
scaling). The Batch 2 note above is retained unmodified as history; this note
records the correction, and the 8 wrong `unmatched` manifest entries are
replaced by full provenance entries.

- **Matched (8), all passing the gate:** `olive_oil` → 171413 "Oil, olive,
  salad or cooking" (13.5 g/tbsp; no EVOO-specific SR record — identical
  100 %-fat profile, documented), `avocado_oil` → 173573 (14 g), `canola_oil`
  → 172336 (14 g), `walnut_oil` → 171030 (13.6 g), `sesame_oil` → 171016
  (13.6 g), `coconut_oil` → 171412 (13.6 g), `cream_cheese_light` → 169079
  "Cheese, cream, low fat" (plain tbsp 15 g; chosen over the regular whipped
  portion — closer kcal but a fat-level mismatch), `tomato_paste` → 170459
  no-salt record (2 tbsp = 32 g; est 26.2 vs 28 kcal).
- **Still gated (9), Batch 2 reasons re-verified accurate:** `chia_seeds`
  (record exists, no tbsp portion), `mct_oil` / `tzatziki` (no SR record),
  `pesto` (cup portions only), `nutritional_yeast` (baker's yeast is a source
  mismatch and fails), `flax_seeds` (ground portion fails; whole passes but is
  a preparation mismatch), `poppy_seeds` (fails badly — the authored macros
  look teaspoon-scale; possible future authored-data correction, out of
  scope), `greek_yogurt_dressing` (only unrelated commercial dressings pass —
  semantic mismatch), and `lemon_juice` — reason **corrected**: SR "Lemon
  juice, raw" (167747) EXISTS but has no tbsp portion (only cup/fl-oz/yields);
  deriving tbsp from the fl-oz pairing is the density method reserved for the
  `ml` batch — revisit there.
- **Policy-pending (1), deliberately NOT resolved here:** `apple_cider_vinegar`
  passes the gate trivially (3.1 kcal est vs authored 0), but Batch 2 recorded
  an explicit "zero-macro policy decision" gate; that owner decision is
  surfaced, not overturned.
- **Mechanics:** the 8 matched foods gained authored full-serving `grams`,
  bumped to `food_revision` 2 (new UUIDv5s; rev-1 rows retained),
  `CATALOG_VERSION` → `food-catalog@1.7.0`; canonical artifacts/hash/goldens
  regenerated (an `olive_oil` rev-2 golden added to both suites). Macros
  unchanged (0/300).

**Remaining after Batch 4:** 50 foods (16 `cup` + 10 `tbsp` + 23 `ml` +
`sourdough_bread`) stayed `grams_per_serving = null` — see Batch 5 below.

### Batch 5 Implementation Note (2026-07-14) — ml foods (density method)

The millilitre batch is implemented per this ADR using the **density method**
defined in §1: gram weights derived ONLY from volume-paired SR portion rows —
`density = gramWeight / sourceVolumeMl`, `derivedGramsPerServing = density ×
catalogServingMl` (US customary volumes: cup = 236.588 ml, fl oz = 29.5735 ml,
consistent with SR's own gram weights, e.g. milk 244 g/cup ≈ 1.031 g/ml).
**Never an assumed 1 g/ml.** Each manifest entry carries an explicit
`density: { sourceVolumeMl, gPerMl }` block, enforced by new gate-spec checks
(density present iff `ml` food; gPerMl === gramWeight/sourceVolumeMl;
plausibility band 0.5–1.6 g/ml; derivation to 0.1 g). **Catalog/data + tests
only — no schema, migration, UI, sync, backend, or deployment change.**

- **Matched (11), all gate-passing, densities 1.02–1.11 g/ml from cup
  portions:** `soy_milk_unsweet` → 175215 generic unsweetened soymilk
  (1.0271 → 246.5 g/240 ml), `milk_skim` → 171269 (1.0356 → 248.5 g),
  `milk_1pct` → 170872 (1.0313 → 247.5 g), `milk_2pct` → 171267
  vitamin-fortified for consistency with the other milks (1.0313 → 247.5 g),
  `kefir_plain` → 170904 LIFEWAY (SR's only plain kefir — branded, noted;
  1.0271 → 246.5 g), `almond_milk_unsweet` → 174832 (SR's 262 g/cup gives
  1.1074 — taken as sourced, not adjusted; 265.8 g), `buttermilk_lowfat` →
  170874 (1.0356 → 248.5 g), `tomato_juice_lowsodium` → 170545 no-salt
  (1.0271 → 246.5 g), `orange_juice` → 169098 raw = 100 % (1.0482 → 251.6 g),
  `vegetable_juice_lowsodium` → 167708 exact low-sodium record (1.0229 →
  245.5 g), `coconut_water` → 174831 RTD unsweetened (1.0356 → 248.5 g).
  fl-oz rows cross-check the cup-derived densities where present.
- **Unmatched (8), never force-fit:** `pea_milk_unsweet`, `oat_milk_unsweet`,
  `cashew_milk_unsweet`, `matcha_unsweet`, `kombucha_unsweet` (no SR record —
  categories post-date SR Legacy), `coconut_milk_beverage` (only the SWEETENED
  beverage record exists and fails the gate), `protein_shake_water` /
  `vegan_protein_shake` (prepared composites; only powders exist, fail
  catastrophically).
- **Zero-macro policy class (4), deliberately NOT resolved:** `green_tea`,
  `black_coffee`, `herbal_tea`, `sparkling_water` — authored macros all zero
  with trace-value SR records that pass the gate trivially: the same class as
  `apple_cider_vinegar`, which Batch 2 parked on an explicit owner policy
  decision (and which this batch was instructed to exclude). All four reasons
  name ready SR candidate records so the eventual policy resolution is a
  trivial mini-batch covering all five foods.
- **Mechanics:** the 11 matched foods gained authored full-serving `grams` via
  a new `mlFdc(amount, grams)` helper, bumped to `food_revision` 2 (new
  UUIDv5s; rev-1 rows retained), `CATALOG_VERSION` → `food-catalog@1.8.0`;
  canonical artifacts/hash/goldens regenerated (a `milk_skim` rev-2 golden
  added to both suites). Macros unchanged (0/300).

**Remaining after Batch 5:** 39 foods (16 `cup` + 10 `tbsp` + 12 `ml` +
`sourdough_bread`) — see Batch 6 below.

### Batch 6 Implementation Note (2026-07-14) — zero-macro policy resolution

**Policy decision (owner, 2026-07-14):** zero-macro catalog foods MAY carry
sourced gram weights. Rationale: gram-based entry scales the immutable
zero-macro snapshot, so logged totals stay zero regardless of grams — the
weight adds unit convenience with no correctness risk; provenance requirements
stay unchanged. This resolves the question Batch 2 first recorded for
`apple_cider_vinegar` and Batch 5 extended to four beverages.

All 5 policy-class foods are sourced from the SR candidates pre-recorded in
their unmatched reasons (every pick archive-re-verified by portion row):

- **Density path (4 ml beverages, fl-oz portions, 1.0009 g/ml):** `green_tea`
  → 171917 "tea, green, brewed, regular" (regular over decaf for the generic
  catalog food; the record's 245 g cup row disagrees with its own fl-oz
  density and physical water density, so the fl-oz portion was chosen —
  documented), `black_coffee` → 171890 "coffee, brewed, prepared with tap
  water", `herbal_tea` → 173232 "tea, herb, other than chamomile, brewed",
  `sparkling_water` → 173233 PERRIER (SR's carbonated-water record — branded,
  noted; non-carbonated bottled waters are preparation mismatches, club soda
  carries added sodium). Each derives 240.2 g per 240 ml serving.
- **Standard tbsp path (1):** `apple_cider_vinegar` → 173469 "Vinegar, cider",
  direct 1 tbsp = 14.9 g portion (the data Batch 2 originally identified).
- **Mechanics:** revision 2 for all 5 (new UUIDv5s; rev-1 retained),
  `CATALOG_VERSION` → `food-catalog@1.9.0`; artifacts/hash/goldens regenerated
  (a `green_tea` rev-2 golden added to both suites); the 5 policy `unmatched`
  entries replaced by provenance entries. Macros unchanged (0/300). **Catalog/
  data + tests only — no schema, migration, UI, sync, backend, or deployment
  change.**

**Remaining under this ADR:** 34 foods (16 `cup` + 9 `tbsp` + 8 `ml` +
`sourdough_bread`) stay `grams_per_serving = null` — none matchable under the
pinned SR Legacy archive. Closing them requires a different pinned source
(e.g. FNDDS) via a follow-up source decision, or the poppy-seeds
authored-data correction.

### SR Legacy Sourcing Track — Closure Note (2026-07-14)

The **SR Legacy + zero-macro-policy sourcing track is COMPLETE (exhausted)**
under this ADR's approved source rules. Across Batches 1–6 plus the tsp
semantics mini-slice (`food-catalog@1.2.0` → `1.9.0`), **156 of the 190
non-gram catalog foods carry sourced gram weights** (29 piece + 4 slice + 22
tbsp + 4 tsp + 82 cup + 15 ml), every value traceable to the pinned
`sr_legacy_food_csv_2018-04` archive via the checked-in
`fdc-portion-manifest.json` (127 provenance entries) and enforced by the gate
spec. Nothing was fabricated at any point.

The **34 remaining foods are INTENTIONALLY gated**, each with an
archive-re-verified `unmatched` reason (16 `cup`: 6 grain + 3 legume
varietals, 5 vegetables, 2 fruits; 9 `tbsp`; 8 `ml`; `sourdough_bread`).
No further sourcing is possible without a **separate owner decision**:

- **(a) FNDDS / second-source ADR amendment** — the general unblock for foods
  with no reconciling SR Legacy record (most of the 34, including
  `sourdough_bread`, which FNDDS's dedicated sour-dough record is expected to
  cover; a sourdough-specific source decision is only needed if FNDDS is
  rejected).
- **(b) Poppy-seeds authored-data correction — RESOLVED (correction slice,
  2026-07-14):** the teaspoon-scale hypothesis was proven from the pinned
  archive and the owner authorized the correction; the serving (not the
  macros) was the defect. See the poppy-seeds correction note below.
- **(c) One scoped exception — RESOLVED (Batch 7, 2026-07-14):**
  `food.lemon_juice` was closable under the ALREADY-approved density method
  and the owner authorized the scoped mini-batch; see the Batch 7 note below.

**TECHDEBT-004 risk 3 part 2 therefore remains OPEN (partially resolved):**
the track is closed under current approved sources, but full gram-entry
coverage is still blocked for the remaining gated foods, which log via
fractional servings. ADR-P013 itself remains Accepted and in force — any
future batch under a newly approved source follows the same
manifest/gate/revision discipline.

### Batch 7 Implementation Note (2026-07-14) — lemon_juice density mini-batch

Owner-authorized scoped mini-batch closing gate (c) of the Closure Note.
**Catalog/data + tests only — no schema, migration, UI, sync, backend, or
deployment change; no FNDDS, poppy, or other gated food touched.**

- `food.lemon_juice` (1 tbsp serving) → SR 167747 **"Lemon juice, raw"** —
  exact fresh-preparation match. Density from the cup volume pairing:
  244 g / 236.588 ml = **1.0313 g/ml**, independently cross-checked by the
  record's fl-oz row (30.5 g / 29.5735 ml = the identical 1.0313 g/ml).
  `derivedGramsPerServing = 1.0313 × 14.7868 ml (1 tbsp) = 15.25 g` (exact:
  244/16). Reconciliation: est 3.4 kcal vs authored 4 — passes.
- The manifest density block gains an explicit **`catalogServingMl`** field
  (required for density-derived non-`ml` foods, optional-and-equal-to-
  `servingAmount` for `ml` foods), with gate-spec checks extended accordingly;
  all prior entries untouched.
- Revision 2 (new UUIDv5; rev-1 retained), `CATALOG_VERSION` →
  `food-catalog@1.10.0`; artifacts/hash/goldens regenerated (a `lemon_juice`
  rev-2 golden added to both suites); the corrected unmatched reason replaced
  by full provenance. Macros unchanged (0/300).

### Poppy-Seeds Serving-Semantics Correction Slice (2026-07-14)

Owner-authorized correction slice closing gate (b) of the Closure Note.
**Catalog/data + tests only — no schema, migration, UI, sync, backend, or
deployment change; no FNDDS, sourdough, or other gated food touched.**

- **Proof of the defect (from the pinned archive, not assumed):** SR 171330
  **"Spices, poppy seed"** carries per-100 g kcal 525 / protein 17.99 / carbs
  28.13 / fat 41.56 and two portion rows: 1 tsp = 2.8 g (portionRowId 88449)
  and 1 tbsp = 8.8 g (portionRowId 88450). The authored macros (1/1/1 g,
  17 kcal Atwater) fail the tbsp portion (est 46.2 kcal, Δ29.2 > the 25-kcal
  gate — off ~2.7×) but reconcile cleanly at the tsp portion (est 14.7 kcal,
  Δ2.3; protein 0.50 vs 1; carbs 0.79 vs 1; fat 1.16 vs 1). The authored
  macros were correct for a teaspoon; the authored serving unit was the
  defect.
- **Correction:** serving corrected `tbsp(1)` → `tspFdc(1, 2.8)` — the exact
  pattern of the 1.3.1 tsp semantics mini-slice (mustard/hot_sauce/garlic/
  ginger). **Authored macros unchanged**; no grams invented — the 2.8 g weight
  is the SR tsp portion row.
- Revision 2 (new UUIDv5; rev-1 retained), `CATALOG_VERSION` →
  `food-catalog@1.10.1` (patch bump per the 1.3.1 semantics-correction
  precedent); artifacts/hash/goldens regenerated (a `poppy_seeds` rev-2 golden
  added to both suites); the unmatched reason replaced by full provenance with
  the correction documented in the reviewNote. Macros unchanged (0/300).

**Remaining under this ADR: 28 foods** (15 `cup` + 5 `tbsp` + 8 `ml`),
intentionally gated. Amendment A1 (**Accepted 2026-07-14**) pinned FNDDS
2021-2023; its matching track **F1–F4 is COMPLETE (2026-07-15)** with four
matches (`polenta`, `pesto`, `tzatziki`, `sourdough_bread` — the slice gated
set is now empty); all residues carry FNDDS-verified reasons and are blocked
solely on NON-matching owner decisions (class-4/product-variant correction
slices, the protein-shake composite policy, the mixed_greens proxy, or a
third-source amendment). See the F1–F4 notes and ledgers below.

### Amendment A1 (2026-07-14) — FNDDS Second-Source Gate

Status: **Accepted**
Date: 2026-07-14
Accepted: **2026-07-14 by project owner** (as proposed, unamended; see the
Acceptance resolution at the end of this amendment)
Extends: this ADR (ADR-P013). No new technology; FNDDS is another dataset of
the already-approved USDA FoodData Central source (same publisher, same
public-domain license, same CSV distribution channel) — this amendment gates
the *dataset*, not a stack change.

> This amendment was drafted as a **documentation-only gate** and **Accepted
> 2026-07-14 by the project owner, as proposed**. Acceptance is
> documentation-only: no FNDDS archive has been downloaded, no matching has
> been performed, and no catalog/manifest/artifact/test change has landed.
> Incremental FNDDS batches are now **authorized to proceed** under the rules
> below; until a batch actually lands, the 32 gated foods keep
> `grams_per_serving = null` with fractional-serving logging and TECHDEBT-004
> risk 3 part 2 stays OPEN.

#### Why SR Legacy is exhausted

The SR Legacy sourcing track is CLOSED (Closure Note above): Batches 1–7 plus
two semantics-correction slices sourced **158 of 190** non-gram foods from the
pinned `sr_legacy_food_csv_2018-04` archive. Every one of the **32 remaining
foods** (16 `cup` + 7 `tbsp` + 8 `ml` + `sourdough_bread`) has an
archive-re-verified unmatched reason in `fdc-portion-manifest.json`, falling
into four failure classes SR Legacy cannot resolve:

1. **No SR record at all** (category post-dates SR): pea/oat/cashew milk,
   matcha, kombucha, dragon_fruit, broccolini, mct_oil, tzatziki,
   greek_yogurt_dressing.
2. **Record exists, no usable portion row for the catalog serving**:
   chia_seeds (no tbsp row), pesto (cup rows only), sourdough (only a 139 g
   french/vienna "slice" that fails reconciliation).
3. **Varietal/preparation specificity missing** (generic rows rejected to
   avoid mislabeling): basmati/jasmine rice, farro, sorghum, polenta,
   couscous_whole, lentils_red/green, cannellini_beans, flax_seeds (ground).
4. **All candidates fail macro reconciliation** (possible authored-data
   disagreement): onion, leeks, pomegranate, snow_peas,
   coconut_milk_beverage, protein_shake_water, vegan_protein_shake,
   mixed_greens.

#### Candidate second source

**FNDDS (USDA Food and Nutrient Database for Dietary Studies)** — FDC data
type `survey_fndds_food` — is proposed as the single second source. Rationale:
same publisher/licensing/distribution as SR Legacy; strong coverage of
*prepared, composite, and recent-market* foods (survey foods include prepared
dishes, plant milks, dressings, and sourdough as-eaten), which is exactly
failure classes 1–3; portion rows carry household measures with gram weights,
the same shape our manifest gates already validate. **No other source is
approved by this amendment** — Branded Foods, Foundation Foods, or non-USDA
databases would each need a further amendment.

#### Dataset pinning requirements (acceptance blocker)

Exactly one FNDDS release is pinned before any matching starts, recorded in
the manifest with the same fields as the SR pin and verified before every use:

- `dataset` (e.g. "USDA FoodData Central — FNDDS (CSV)"), `releaseLabel`
  (exact survey cycle, e.g. `surveydownload_csv_<release>`), `archiveUrl`
  (fdc.nal.usda.gov), `archiveSha256`, `archiveBytes`, `downloadedAt`,
  `license` (public domain).
- The pin is chosen at implementation time (newest cycle covering the target
  foods), recorded in the implementation note, and NEVER changed within the
  track; a re-pin is a new amendment.

The manifest `source` block stays the SR pin (existing entries' provenance is
immutable); FNDDS lands as a `secondarySources` array, and each FNDDS-sourced
entry carries a `sourceRef` naming its pin. The manifest gate spec is extended
to validate both. Existing SR entries are byte-untouched.

#### Per-food provenance (same discipline as SR entries)

Every FNDDS-sourced food gets one manifest entry with: `catalogKey`, `fdcId`,
`fdcDataType: "survey_fndds_food"`, `fdcDescription` (verbatim), `sourceRef`,
`portion` (`portionRowId`, `amount`, `modifier`/portion description verbatim,
`gramWeight`), `fdcPer100g` (kcal/protein/carbs/fat), `derivedGramsPerServing`
(= authored grams, exactly), and a human `reviewNote` that **quotes and
supersedes the prior SR unmatched reason**.

#### Matching rules

- Exact food AND preparation semantic match (cooked vs raw, ground vs whole,
  unsweetened vs sweetened, whole-wheat vs refined) — the same standard that
  rejected force-fits in Batches 1–7. Varietal foods (basmati, jasmine, red/
  green lentils, cannellini) match only varietal-specific FNDDS rows; generic
  rows remain rejected.
- **Composite/prepared foods** (pesto, tzatziki, greek_yogurt_dressing,
  protein shakes, mixed_greens): FNDDS survey foods that represent the
  as-consumed dish ARE acceptable — this is FNDDS's purpose — subject to the
  same reconciliation gate. Multi-ingredient recipe assembly by us is NOT
  acceptable (no synthesized foods).
- **Branded rows are out of scope** (data type `branded_food` is not FNDDS
  and not approved).
- Portion selection: prefer the row matching the catalog serving unit;
  cup-row-to-tbsp/tsp conversion and fl-oz/cup density derivation for `ml`
  (and volume-served liquid) foods follow the EXISTING approved rules
  (Batch 5 / Batch 7): density = gramWeight / sourceVolumeMl with US
  customary volumes (cup 236.588 ml, fl oz 29.5735 ml, tbsp 14.7868 ml, tsp
  4.92892 ml), `catalogServingMl` required for non-`ml` volume servings,
  never an assumed 1 g/ml.
- The Batch-4 erratum discipline applies: prior unmatched claims are
  RE-VERIFIED against the FNDDS pin, never trusted from memory or notes.

#### Macro reconciliation rules

Unchanged from ADR-P013: FNDDS per-100 g macros scaled to
`derivedGramsPerServing` must agree with authored per-serving macros within
kcal `max(15%, 25)` and per-macro `max(20%, 3 g)`. The gate arbitrates
candidate rows; no reconciling row → the food STAYS gated with an updated
FNDDS-checked reason. Class-4 foods (onion, leeks, pomegranate, snow_peas,
coconut_milk_beverage, shakes, mixed_greens) are the likely failures here: if
FNDDS also fails, that is evidence of an authored-macro defect and each
becomes a per-food correction-slice decision (poppy precedent) — authored-data
corrections are NOT authorized by this amendment.

#### Superseding prior unmatched reasons

An FNDDS match moves the food from `unmatched` to `entries` exactly as SR
matches did; the prior SR reason is preserved verbatim inside the new entry's
`reviewNote` (auditable history, since the SR reason remains TRUE for the SR
pin). Foods failing under both pins keep ONE unmatched record whose reason
cites both pins.

#### Revision / CATALOG_VERSION / artifact plan

Identical mechanics to Batches 1–7: each sourced food ships as a NEW immutable
revision (rev-1 rows retained; new UUIDv5), batches bump `CATALOG_VERSION` one
MINOR each (first FNDDS batch: `1.11.0`), canonical artifacts + content hash +
mobile/API goldens regenerate per batch under the emitter
identity-check-then-transform discipline, and counts in the canonical/
integrity/manifest gate specs update per batch.

#### Seed / idempotency / immutability impact

None beyond the proven per-batch pattern: the seed remains insert-only (new
revision rows only), idempotent (second run inserts 0), and immutable
(existing rows never updated); each batch's validation includes the seed
simulation, the macros-unchanged-vs-HEAD proof (0/300 — this track sources
gram weights only), `git diff --check`, both test suites, typechecks, and
lint. No schema, migration, sync, or backend behavior change.

#### Proposed batch plan (indicative, not binding)

F1 `cup` varietals/vegetables/fruits (class 3 + class 4 cups) → F2 `tbsp` →
F3 `ml` (density method) → F4 `sourdough_bread` (slice). Foods with no
reconciling FNDDS row stay gated; a residue is EXPECTED (e.g. pea milk or MCT
oil may post-date even the pinned FNDDS cycle) and closing it needs either a
further source amendment or a menu/authored-data decision.

#### Acceptance criteria (what "Accepted" would authorize)

The owner accepts this amendment when satisfied that: (a) FNDDS is approved as
the sole second source, branded/other sources excluded; (b) the pin-before-use
requirement and manifest `secondarySources`/`sourceRef` structure are
approved; (c) the matching rules above — including composite-food eligibility
and the varietal/preparation standard — are approved; (d) the unchanged
reconciliation tolerances are approved; (e) the revision/version/artifact/seed
mechanics (reuse of the Batch 1–7 pattern) are approved; (f) it is understood
that class-4 authored-data corrections and any residue foods remain SEPARATE
owner decisions. Acceptance authorizes incremental FNDDS batches under these
rules; it does NOT itself change any data.

#### Out of scope until Accepted

FNDDS archive download/verification; any matching work; any change to catalog
data, the manifest, canonical artifacts, goldens, tests, schema, migrations,
UI, sync, backend behavior, dependencies, or deployment; any authored-data
correction; any third source.

#### Acceptance resolution (2026-07-14)

The project owner **accepted Amendment A1 as proposed, unamended**, explicitly
approving: (1) FNDDS as the **sole** approved second source for the remaining
ADR-P013 gated foods; (2) the pin-before-use requirements and the
`secondarySources` / `sourceRef` manifest structure; (3) the matching rules,
including composite-food eligibility and the varietal/preparation standard;
(4) the existing macro reconciliation tolerances (unless a later ADR changes
them); (5) reuse of the existing revision, `CATALOG_VERSION`, artifact
regeneration, seed/idempotency, and immutability mechanics; (6) that class-4
authored-data corrections and residue foods remain **separate owner
decisions**. Acceptance authorizes incremental FNDDS batches under these
rules; the "Out of scope until Accepted" list above is now the implementation
backlog, and each batch still requires its own scoped owner authorization to
land, consistent with how Batches 1–7 were executed. **No implementation has
started as of this acceptance.**

#### FNDDS pin record (2026-07-14) — pin batch (owner-authorized)

The owner authorized the **pin batch only** and the FNDDS release is now
pinned per the requirements above (manifest `secondarySources`, SR pin and all
existing entries byte-untouched):

- `sourceRef`: `fndds_survey_food_csv_2024-10-31`
- Dataset: USDA FoodData Central — FNDDS Survey Foods (CSV); survey cycle
  **FNDDS 2021-2023 (WWEIA)** — the newest cycle at pin time.
- `releaseLabel`: `survey_food_csv_2024-10-31`
- URL: `https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_survey_food_csv_2024-10-31.zip`
- SHA-256: `5ccc25ec2777a8982fbb61378a42f415316173eb11e48c9a8ba4cb19f5a4f29c`
- Bytes: 3,325,692 · downloaded 2026-07-14 · public domain (U.S. Government
  work).
- Verification: SHA-256 computed twice (reproducible); archive extracts
  cleanly; exactly 5,432 `survey_fndds_food` records, 22,046 `food_portion`
  rows, plus `food_nutrient`/`measure_unit` tables in the shapes the existing
  gates validate. The manifest gate spec now validates the secondary-source
  pin fields alongside the SR pin.

**Pin-only slice: NO food matching was performed, no manifest entries
reference the FNDDS pin yet, no catalog data / revisions / `CATALOG_VERSION` /
canonical artifacts changed.** Matching batches (F1–F4) each await their own
scoped owner authorization. Per the pinning rules, this pin is never changed
within the track — a re-pin is a new amendment.

#### Batch F1 implementation note (2026-07-15) — cup foods (owner-authorized)

The 16 gated `cup` foods were matched against the pinned FNDDS archive
(SHA-256 re-verified against the pin before use). **Catalog/data +
provenance/tests/docs only — no schema, migration, UI, sync, backend,
dependency, or deployment change; no tbsp/ml/sourdough foods touched.**

- **Matched (1):** `food.polenta` → FNDDS 2708374 **"Cornmeal mush, no added
  fat"** — FNDDS officially codes polenta as cornmeal mush (the record carries
  the additional description "polenta" in `food_attribute.csv`), and the
  no-added-fat variant matches the authored macros. Portion "1 cup, cooked" =
  **240 g**; reconciliation: est 139.2 kcal vs authored 141 (Δ1.8), protein
  2.69 vs 3, carbs 29.93 vs 30, fat 0.67 vs 1 — all pass. First entry carrying
  `sourceRef: fndds_survey_food_csv_2024-10-31`; the manifest gate now
  enforces that entry sourceRefs name a pinned secondary source and carry the
  `survey_fndds_food` data type (SR entries stay sourceRef-free).
- **Unmatched (15), reasons FNDDS-verified in the manifest:**
  - *No FNDDS record at all:* `farro`, `sorghum`.
  - *Generic-only folds (A1 varietal rule — generic rejected):*
    `basmati_rice`/`jasmine_rice` (FNDDS attribute-tags generic "Rice, white"
    as "basmati or jasmine rice" — deliberately not distinguished),
    `couscous_whole` (plain couscous only), `lentils_red`/`lentils_green`
    (generic lentils only), `cannellini_beans` (generic "White beans",
    attribute-tagged "Cannellini").
  - *Reconciliation failures under BOTH pins → class-4 authored-data
    disagreements:* `onion` (est 98.7 kcal vs 64), `snow_peas` (70.4 vs 40),
    `leeks` (149.6 vs 56 — the sole FNDDS record carries added fat),
    `pomegranate` (carbs 32.7 vs 26, same axis as SR), `dragon_fruit` (record
    now EXISTS — 2709234 — but est 122.4 kcal vs authored 56).
  - *Semantic rejections:* `broccolini` (FNDDS codes it to "Broccoli raab,
    cooked", which fails reconciliation and is a different vegetable),
    `mixed_greens` (no mix record; generic "Lettuce, raw" passes NUMERICALLY
    but a single-genus NFS code is not clearly acceptable — accepting that
    proxy is a separate owner decision).
- **Mechanics:** polenta ships as revision 2 (rev-1 retained, new UUIDv5),
  `CATALOG_VERSION` → `food-catalog@1.11.0`, artifacts/hash/goldens
  regenerated under the emitter identity-check discipline (identity verified
  byte-for-byte before the transform). Macros unchanged (0/300).

**Class-4 ledger after F1** (authored-data disagreements needing per-food
correction-slice decisions): `onion`, `snow_peas`, `leeks`, `pomegranate`,
`dragon_fruit` (+ the F3-pending `coconut_milk_beverage`, shakes, and the
`mixed_greens` proxy decision).

#### Batch F2 implementation note (2026-07-15) — tbsp foods (owner-authorized)

The 7 gated `tbsp` foods were matched against the pinned FNDDS archive
(SHA-256 re-verified against the pin before use). **Catalog/data +
provenance/tests/docs only — no schema, migration, UI, sync, backend,
dependency, or deployment change; no cup/ml/sourdough foods, no authored-data
corrections, no proxy decisions.**

- **Matched (2), both as-consumed prepared/composite survey foods (A1
  composite eligibility):**
  - `food.pesto` → FNDDS 2710175 **"Pesto sauce"**, direct "1 tablespoon"
    portion = **16 g**. Reconciliation: est 92.8 kcal vs authored 80 (Δ12.8);
    protein 1.38 vs 1; carbs 0.91 vs 1; fat 9.47 vs 8 (Δ1.47) — all pass.
  - `food.tzatziki` → FNDDS 2705448 **"Tzatziki dip"** (attribute "Greek
    dip"), "1 tablespoon" = 15 g → authored 2-tbsp serving = **30 g**.
    Reconciliation: est 27.3 kcal vs authored 21 (Δ6.3); macros all within
    0.8 g — pass.
- **Unmatched (5), reasons FNDDS-verified in the manifest:** `chia_seeds`
  (record exists, no tbsp portion; cup→tbsp conversion is liquid-only under
  A1 and would fail the kcal gate anyway at Δ25.9), `flax_seeds` (FNDDS record
  is whole-seed; catalog is ground — preparation mismatch persists),
  `mct_oil` (no FNDDS record at all), `nutritional_yeast` (the only yeast
  record is attribute-tagged "brewers yeast" — different product),
  `greek_yogurt_dressing` (the only yogurt-dressing-tagged record is a sweet
  "Fruit dressing" — semantic mismatch).
- **Mechanics:** pesto/tzatziki ship as revision 2 (rev-1 retained, new
  UUIDv5s), `CATALOG_VERSION` → `food-catalog@1.12.0`, artifacts/hash/goldens
  regenerated under the emitter identity-check discipline. Macros unchanged
  (0/300).

**Class-4 ledger is unchanged by F2.** The 5 tbsp residues are all
no-record/no-portion/semantic cases, NOT authored-data disagreements —
closing them needs either a third-source amendment or menu decisions.

#### Batch F3 implementation note (2026-07-15) — ml foods (owner-authorized)

The 8 gated `ml` foods were matched against the pinned FNDDS archive (SHA-256
re-verified before use). **Outcome: ZERO matches — manifest reasons + docs
only; no catalog data, revision, `CATALOG_VERSION`, or canonical-artifact
change.** Nothing force-fit; per the batch instructions, foods needing
product/composite/authored-data decisions were left gated with explicit
reasons:

- **No FNDDS record at all (3):** `pea_milk_unsweet`, `cashew_milk_unsweet`,
  `matcha_unsweet` — no approved source covers them; closing needs a
  third-source amendment or a menu decision.
- **Composite/product-policy cases (2):** `protein_shake_water`,
  `vegan_protein_shake` — FNDDS has only DRY nutritional powder mixes (EAS
  whey/soy powders, 2710731/2710732); no prepared-shake survey food. Defining
  the shake as a powder+water recipe would be a composite-policy decision,
  deliberately not taken in a matching batch.
- **Reconciliation failures on the carbs gate (3), density method applied
  correctly (cup/fl-oz volume pairings, never assumed 1 g/ml):**
  - `oat_milk_unsweet` → FNDDS "Oat milk" (2705412, 1.0313 g/ml): est 13.29 g
    carbs vs authored 9 (Δ4.29 > 3); est protein 1.63 vs authored 3 — the
    authored macros describe a protein-fortified unsweetened product.
    Product-variant/authored-data decision.
  - `coconut_milk_beverage` → FNDDS "Coconut milk" (2705413, 1.0313 g/ml):
    est 76.7 kcal / 7.23 g carbs vs authored 49 / 1 — the sweetened-typical
    NFS beverage. **Failure under BOTH pins → class 4 CONFIRMED.**
  - `kombucha_unsweet` → FNDDS "Tea, kombucha" (2710509, 1.0482 g/ml): est
    10.01 g carbs vs authored 7 (Δ3.01, marginally over the 3 g gate) — the
    NFS record is regular kombucha (~4 g sugar/100 g) vs the authored
    low-sugar variant. Product-variant decision; not force-fit.

**Updated ledgers after F3:**
- *Class-4 / authored-data–product-variant decisions:* `onion`, `snow_peas`,
  `leeks`, `pomegranate`, `dragon_fruit`, **`coconut_milk_beverage`
  (confirmed)**, `oat_milk_unsweet`, `kombucha_unsweet` (+ the
  `mixed_greens` proxy decision).
- *Composite/product-policy decisions:* `protein_shake_water`,
  `vegan_protein_shake`.
- *No-source residue (third-source amendment or menu decision):*
  `pea_milk_unsweet`, `cashew_milk_unsweet`, `matcha_unsweet`, plus the F2
  tbsp residues (`chia_seeds`, `flax_seeds`, `mct_oil`, `nutritional_yeast`,
  `greek_yogurt_dressing`) and the F1 varietal/no-record cup residues.

#### Batch F4 implementation note (2026-07-15) — sourdough_bread (owner-authorized)

`food.sourdough_bread` was matched against the pinned FNDDS archive (SHA-256
re-verified before use). **Catalog/data + provenance/tests/docs only; no
other food touched.**

- **Matched:** `food.sourdough_bread` → FNDDS 2707646 **"Bread, sour dough"**
  (FNDDS spells sourdough as two words — why the original A1 draft grep found
  nothing; the untoasted record matches the catalog food). Portion "1 medium
  or regular slice" = **31 g** — the semantic and numeric match for the
  authored 1-slice serving. Reconciliation: est 84.3 kcal vs authored 97
  (Δ12.7); protein 3.33 vs 4; carbs 16.08 vs 18 (Δ1.92); fat 0.75 vs 1 — all
  pass. The large-slice row (43 g) fails carbs and the small-slice row (24 g)
  fails kcal — not chosen.
- **Mechanics:** revision 2 (rev-1 retained, new UUIDv5), `CATALOG_VERSION` →
  `food-catalog@1.13.0`, artifacts/hash/goldens regenerated under the emitter
  identity-check discipline; the prior SR unmatched reason (139 g
  french/vienna slice failure) is preserved verbatim in the entry's
  reviewNote. Macros unchanged (0/300). **The slice-unit gated set is now
  EMPTY.**

**The Amendment A1 matching track (F1–F4) is COMPLETE.** Four matches total
(polenta, pesto, tzatziki, sourdough_bread); **28 foods remain gated**
(15 `cup` + 5 `tbsp` + 8 `ml`), every one blocked on a NON-matching owner
decision: per-food class-4/product-variant correction slices, the
protein-shake composite policy, the mixed_greens proxy, or a third-source
amendment for the no-record residue. No further matching batch can make
progress under the current pins.

#### Amendment A1 Matching Track — Closure Note (2026-07-15)

The **Amendment A1 / FNDDS matching track is COMPLETE (exhausted)** under the
pinned `fndds_survey_food_csv_2024-10-31` archive. Across the pin batch and
Batches F1–F4 (`food-catalog@1.11.0` → `1.13.0`), 4 of the 32 foods gated at
acceptance were sourced (`polenta`, `pesto`, `tzatziki`, `sourdough_bread`);
combined with the SR Legacy track, **162 of the 190 non-gram catalog foods
carry sourced gram weights** (29 piece + 5 slice + 25 tbsp + 5 tsp + 83 cup +
15 ml). The **28 remaining foods (15 `cup` + 5 `tbsp` + 8 `ml`; the slice set
is empty) are intentionally gated** with reasons verified against BOTH pinned
archives; they log via fractional servings meanwhile.

**TECHDEBT-004 risk 3 part 2 therefore remains OPEN (partially resolved).**
No further sourcing is possible under the two approved pins without a
**separate explicit owner decision**; nothing below is authorized or implied
by this closure note:

- **(a) Class-4 / product-variant correction slices** (per-food
  authored-data decisions; both pins fail reconciliation). Originally eight;
  **`onion`, `snow_peas`, `leeks`, `pomegranate`, and `dragon_fruit`
  RESOLVED by slices 1–5 (2026-07-15, see notes below; pomegranate and
  dragon_fruit via owner-approved Option A authored-macro corrections)**;
  **`coconut_milk_beverage`, `oat_milk_unsweet`, and `kombucha_unsweet`
  RE-CLASSIFIED to gate (d) by owner Option B (2026-07-15, see notes above)**
  — each has correct authored unsweetened/low-sugar data while the pins carry
  only an incompatible (sweetened-typical / regular-NFS) variant, so their
  resolution path is a third-source (not an authored-data correction).
  **Gate (a) is now EMPTY — all eight original class-4 foods resolved
  (3 raw-label renames, 2 Option-A macro corrections, 3 Option-B
  re-classifications).**
- **(b) Protein-shake composite policy** (`protein_shake_water`,
  `vegan_protein_shake`): **RESOLVED by owner Option B (2026-07-15) — both
  RE-CLASSIFIED to gate (d) third-source residue** (authored lean
  powder-in-water values correct; prepared RTD records exist but fail
  reconciliation as fattier meal-replacements, and powder+water recipe
  synthesis is A1-forbidden and was not authorized). **Gate (b) is now
  EMPTY.**
- **(c) Mixed-greens decision** (`mixed_greens`): **RESOLVED by owner
  Option A (2026-07-15) — sourced directly** from the exact-name FNDDS record
  2709792 "Mixed salad greens, raw" (missed in F1), 2 cup = 70 g, macros
  unchanged, revision 2, `food-catalog@1.13.6`. **Gate (c) is now EMPTY**;
  gated count 23 → 22. See the Gate-(c) Decision Note above.
- **(d) Optional third-source amendment** for the no-record/varietal/
  unavailable-variant/composite residue (22 foods): `basmati_rice`,
  `jasmine_rice`, `farro`, `sorghum`, `couscous_whole`, `lentils_red`,
  `lentils_green`, `cannellini_beans`, `broccolini` (varietal folds / no
  acceptable record — cup), `chia_seeds`, `flax_seeds`, `mct_oil`,
  `nutritional_yeast`, `greek_yogurt_dressing` (tbsp), `pea_milk_unsweet`,
  `cashew_milk_unsweet`, `matcha_unsweet`, `coconut_milk_beverage`,
  `oat_milk_unsweet`, `kombucha_unsweet` (ml — re-classified from gate (a) by
  Option B: authored data correct, only an incompatible sweetened-typical /
  regular-NFS variant is pinned), and `protein_shake_water`,
  `vegan_protein_shake` (ml — re-classified from gate (b) by Option B: lean
  powder-in-water composites; no pinned RTD reconciles and recipe synthesis
  is A1-forbidden; each needs a lean whey-/pea-isolate RTD source). Any new
  source (Foundation Foods, branded, or non-USDA) requires its own
  pinned-source amendment. Gate arithmetic at closure: 8 (a) + 2 (b) + 1 (c)
  + 17 (d) = 28 gated foods; after correction slices 1–5 (onion, snow_peas,
  leeks, pomegranate, dragon_fruit), the coconut_milk_beverage +
  oat_milk_unsweet + kombucha_unsweet gate-(a) Option B re-classifications,
  the protein-shake gate-(b) Option B re-classification, and the
  gate-(c) mixed_greens direct FNDDS match (sourced, not re-classified —
  `food-catalog@1.13.6`): 0 (a) + 0 (b) + 0 (c) + 22 (d) = **22 gated**.
  Gates (a), (b), and (c) are all now EMPTY; only the gate-(d) third-source
  residue remains.

ADR-P013 and Amendment A1 remain Accepted and in force — any future slice
under (a)–(d) follows the same manifest/gate/revision discipline.

#### Per-Food Gate Work — Closure Note (2026-07-16)

**Gates (a), (b), and (c) are CLOSED.** All per-food decision work resolvable
under the two pinned sources (SR Legacy `sr_legacy_food_csv_2018-04` + FNDDS
`survey_food_csv_2024-10-31`) is complete:

- **(a) Class-4 / product-variant — 8 foods, all resolved (2026-07-15):**
  onion, snow_peas, leeks (raw-label renames, SR raw cups); pomegranate,
  dragon_fruit (owner Option A authored-macro corrections); and
  coconut_milk_beverage, oat_milk_unsweet, kombucha_unsweet (owner Option B —
  authored data correct, only incompatible sweetened/regular variants pinned;
  re-classified to gate (d)).
- **(b) Composite-policy — 2 foods, resolved (2026-07-15):**
  protein_shake_water, vegan_protein_shake (owner Option B — lean
  powder-in-water composites; prepared RTD records exist but fail
  reconciliation, and powder+water recipe synthesis is A1-forbidden;
  re-classified to gate (d)).
- **(c) Mixed-greens — 1 food, resolved (2026-07-16):** mixed_greens (owner
  Option A — sourced directly from the exact-name FNDDS record 2709792 that
  F1 had missed; `food-catalog@1.13.6`).

**Final gate arithmetic: 0 (a) + 0 (b) + 0 (c) + 22 (d) = 22 gated foods**
(9 `cup` + 5 `tbsp` + 8 `ml` + 0 `slice`); **168 of 190 non-gram catalog
foods are now sourced.**

**The remaining 22 foods are NOT resolvable under the current pinned SR
Legacy and FNDDS sources** — each is a no-record, varietal-fold,
unavailable-variant, or composite case verified against BOTH pins (see the
gate-(d) list above and the per-food unmatched reasons in
`fdc-portion-manifest.json`). No further catalog sourcing is possible without
a NEW pinned source.

**TECHDEBT-004 risk 3 part 2 remains OPEN**, now blocked SOLELY on a future
**third-source amendment decision** (gate (d)) — e.g. USDA Foundation Foods,
Branded Foods, or a non-USDA database, each of which would require its own
pinned-source amendment with the same manifest/gate/revision discipline.
Nothing below authorizes or implies that work. Until it lands, the 22 gated
foods keep `grams_per_serving = null` and log via fractional servings.

#### Gate-(a) Correction Slice 1 (2026-07-15) — food.onion (owner-authorized)

**Root cause proven from both pinned archives before any change** (the
poppy-seeds investigate-then-correct pattern):

- The authored macros (64 kcal / P2 / C14 / F0 / fiber 3 per 1 cup) are
  **RAW-onion chopped-cup values**: SR **170000 "Onions, raw"** (40 kcal /
  9.34 C / 1.1 P / 0.1 F per 100 g; portion row 85855 "cup, chopped" =
  **160 g**) reconciles at **64.0 kcal EXACTLY** (carbs 14.94 vs 14, protein
  1.76 vs 2, fat 0.16 vs 0). FNDDS "Onions, raw" (2709795) independently
  cross-checks: 1 cup = 160 g **identical**, est 60.8 kcal — also passes.
- Both pins' COOKED records fail (SR 170001/170100: 88–92 kcal, 20–21 g
  carbs; FNDDS 2709950: 98.7 kcal, 23.0 g carbs) — the class-4 verdict was
  correct; the **name** was the defect, not the macros.
- **Correction (smallest possible):** renamed **"Onion, cooked" →
  "Onion, raw"**; gram weight sourced from the SR raw cup-chopped row via
  `cupFdc(1, 160)`; **macros unchanged**. Revision 2 (rev-1 retained, new
  UUIDv5), `CATALOG_VERSION` → `food-catalog@1.13.1` (patch bump per the
  semantics-correction precedent), artifacts/hash/goldens regenerated
  (identity-checked emitter), the unmatched record replaced by full SR
  provenance (primary pin — no `sourceRef`). Catalog/data +
  provenance/tests/docs only.

**Remaining after this slice: 27 foods** (14 `cup` + 5 `tbsp` + 8 `ml`),
gated on the decisions above. 163/190 non-gram foods sourced.

#### Gate-(a) Correction Slice 2 (2026-07-15) — food.snow_peas (owner-authorized)

Same defect class and pattern as slice 1, **proven from both pinned archives
before any change**:

- The authored macros (40 kcal / P3 / C7 / F0 / fiber 3 per 1 cup) are
  **RAW snow-pea chopped-cup values**: SR **170010 "Peas, edible-podded,
  raw"** (42 kcal / 7.55 C / 2.8 P / 0.2 F per 100 g; portion row 85890
  "cup, chopped" = **98 g**) reconciles near-exactly (est 41.2 kcal vs 40;
  carbs 7.40 vs 7; protein 2.74 vs 3; fat 0.20 vs 0). FNDDS "Snowpeas, raw"
  (2709806) carries the **identical per-100 g values**; its whole-pod cup
  (65 g ≈ SR "cup, whole" 63 g) reconciles only loosely, confirming the
  chopped cup as the authored basis.
- Both pins' COOKED records fail (SR cooked 160 g cup: 67.2 kcal / 11.3 g
  carbs; FNDDS cooked: 70.4 / 12.5) — the class-4 verdict was correct; the
  **name** was the defect.
- **Correction (smallest possible):** renamed **"Snow peas, cooked" →
  "Snow peas, raw"**; gram weight from the SR raw cup-chopped row via
  `cupFdc(1, 98)`; **macros unchanged**. Revision 2 (rev-1 retained, new
  UUIDv5), `CATALOG_VERSION` → `food-catalog@1.13.2` (patch), artifacts/
  hash/goldens regenerated (identity-checked emitter), unmatched record
  replaced by full SR provenance (primary pin).

**Remaining after this slice: 26 foods** (13 `cup` + 5 `tbsp` + 8 `ml`),
gated on the decisions above. 164/190 non-gram foods sourced.

#### Gate-(a) Correction Slice 3 (2026-07-15) — food.leeks (owner-authorized)

Same defect class and pattern as slices 1–2, **proven from the pinned
archives before any change**. The prior "authored values sit between raw and
cooked" concern dissolved once the RAW record was tested with its actual cup
weight:

- The authored macros (56 kcal / P1 / C13 / F0 / fiber 2 per 1 cup) are
  **RAW-leek cup values**: SR **169246 "Leeks, (bulb and lower
  leaf-portion), raw"** (61 kcal / 14.15 C / 1.5 P / 0.3 F per 100 g;
  portion row 84503 "cup" = **89 g**) reconciles near-exactly (est 54.3 kcal
  vs 56; carbs 12.59 vs 13; protein 1.34 vs 1; fat 0.27 vs 0).
- The SR cooked records fail (32.2 kcal / 7.9 g carbs per cup) and the sole
  FNDDS "Leeks" record carries added fat and fails (149.6 kcal) — the
  class-4 verdict was correct; the **name** was the defect. FNDDS has no
  raw-leek code, so the SR raw record is the single exact-preparation
  source (no FNDDS cross-check exists, unlike slices 1–2).
- **Correction (smallest possible):** renamed **"Leeks, cooked" →
  "Leeks, raw"**; gram weight from the SR raw cup row via `cupFdc(1, 89)`;
  **macros unchanged**. Revision 2 (rev-1 retained, new UUIDv5),
  `CATALOG_VERSION` → `food-catalog@1.13.3` (patch), artifacts/hash/goldens
  regenerated (identity-checked emitter), unmatched record replaced by full
  SR provenance (primary pin).

**Remaining after this slice: 25 foods** (12 `cup` + 5 `tbsp` + 8 `ml`),
gated on the decisions above. 165/190 non-gram foods sourced.

#### Gate-(a) Decision Note (2026-07-15) — food.pomegranate (RESOLVED: Option A)

Status: **Owner chose Option A (2026-07-15); implemented as slice 4 — see the
implementation note below.** Original decision gate as drafted:
Unlike slices 1–3, this is NOT a label defect; the correction requires an
authored-macro change, which is not covered by any existing authorization.

**Evidence (both pins re-verified; they carry IDENTICAL per-100 g values):**
SR 169134 "Pomegranates, raw" / FNDDS 2709267 "Pomegranate, raw" = 83 kcal /
18.7 carbs / 1.67 protein / 1.17 fat / 4.0 fiber per 100 g; SR portion row
84309 "0.5 cup arils" = 87 g → **174 g per cup** (FNDDS cup = 175 g).
Scaled to 174 g: **kcal 144.4 / P 2.91 / C 32.54 / F 2.04 / fiber 6.96** vs
authored **134 / 3 / 26 / 2 / 6**. Protein, fat, and fiber match the 174 g
cup well; **carbs is the sole failing axis** (Δ6.5 > the 5.2 tolerance).

**Root cause: the authored carbs is a NET-carbs figure.** 32.54 total −
6.96 fiber = **25.6 ≈ the authored 26**, while the catalog convention is
TOTAL carbs; the authored kcal (134 = Atwater(3, 26, 2) exactly) inherited
the error. No serving-size reinterpretation can fix it — the authored macros
imply mutually inconsistent gram weights (carbs → 139 g, kcal → 161 g,
protein → 180 g).

**Owner decision required — choose one:**

- **(A) RECOMMENDED — approve the authored-macro correction** to the
  source-scaled 1-cup (174 g) values under the catalog's integer rounding:
  **kcal 134 → 144 (+10), protein 3 → 3, carbs 26 → 33 (+7), fat 2 → 2,
  fiber 6 → 7 (+1)**, with the gram weight sourced from SR row 84309
  (174 g/cup) and full provenance. Reconciliation then passes by
  construction (est 144.4 / 32.5 / 2.91 / 2.04). Mechanics would follow the
  standard slice pattern: revision 2 (rev-1 retained — historical logs keep
  their 134-kcal snapshots), patch `CATALOG_VERSION` bump,
  artifacts/goldens, manifest provenance. Downstream effect: future 1-cup
  pomegranate logs record +10 kcal / +7 g carbs / +1 g fiber (~7% kcal
  increase for this food); generated meal plans using it recalc marginally.
- **(B) Keep the authored values** (treat 26 g as an intentional net-carbs
  presentation): the food stays gated forever under the total-carbs
  reconciliation gate; logging continues via fractional servings.
- **(C) Reject both** and leave gated pending a future decision.

Until a decision is recorded here, `food.pomegranate` remains gated and
counted under gate (a).

#### Gate-(a) Slice 4 Implementation Note (2026-07-15) — food.pomegranate (Option A applied)

The owner **chose Option A** and the correction is implemented — the first
authored-MACRO change in the catalog's history (slices 1–3 changed only
labels/serving weights):

- **Applied:** carbs 26 → **33** (total-carbs convention), fiber 6 → **7**,
  protein/fat unchanged; serving sourced via `cupFdc(1, 174)` from SR 169134
  row 84309 ("0.5 cup arils" = 87 g → 174 g/cup; FNDDS 2709267 cross-checks
  at 175 g with identical per-100 g values).
- **Deviation from the draft, documented:** the draft stated kcal 134 → 144
  (the measured source value), but every catalog kcal is derived as
  `Math.round(4P + 4C + 9F)` (Atwater) — no explicit-kcal field exists in the
  authored shape. Under Option A's macros the derived kcal is **162**
  (134 → 162). Introducing an explicit-kcal override for one food would be a
  catalog-shape change outside this slice's scope. Reconciliation still
  passes (|est 144.4 − 162| = 17.6 ≤ 25); the Atwater-vs-measured gap is the
  same fiber-driven divergence every catalog food carries. If the owner
  prefers measured-kcal semantics, that is a separate catalog-wide
  convention decision.
- **Mechanics:** revision 2 (rev-1 retained — historical logs keep the old
  134/26/6 snapshots), `CATALOG_VERSION` → `food-catalog@1.13.4` (patch),
  artifacts/hash/goldens regenerated (identity-checked emitter), the
  unmatched record replaced by full SR provenance citing this decision.
- **Downstream:** future 1-cup pomegranate logs record 162 kcal / 33 g
  carbs / 7 g fiber (+28 kcal / +7 g carbs / +1 g fiber vs rev 1); generated
  meal plans using pomegranate recalc accordingly.

**Remaining after this slice: 24 foods** (11 `cup` + 5 `tbsp` + 8 `ml`),
gated on the decisions above. 166/190 non-gram foods sourced.

#### Gate-(a) Decision Note (2026-07-15) — food.dragon_fruit (RESOLVED: Option A)

Status: **Owner chose Option A (2026-07-15); implemented as slice 5 — see the
implementation note below.** Original decision gate as drafted:
Tested the pomegranate net-carbs hypothesis: it does NOT apply here. The
defect is a serving-scale/source ambiguity.

**Evidence (SR has no dragon-fruit record — re-confirmed; FNDDS 2709234
"Dragon fruit", attribute "pitaya", is the only pinned source):** per 100 g:
68 kcal / 16.24 carbs / 0.68 protein / 0.21 fat / 1.8 fiber; portions
"1 fruit" = 75 g, "1 cup" = 180 g. Authored: 1 cup, kcal 56 (= Atwater of
P1/C13/F0), fiber 3.

- *Net-carbs test:* at the 180 g cup, net carbs = 26.0 g ≠ authored 13 —
  NOT the pomegranate pattern.
- *Serving-scale test:* authored carbs and kcal cohere at an implied ~80 g
  portion (C → 80.0 g, kcal → 82.4 g) ≈ the FNDDS **"1 fruit" = 75 g** row,
  where reconciliation PASSES every gate (est 51.0 kcal vs 56; carbs 12.18
  vs 13; protein 0.51 vs 1; fat 0.16 vs 0).
- *But* the authored fiber (3 g) fits FNDDS at NO scale (1.35 g at 75 g /
  1.8 g at 100 g) — it matches the commercial pitaya label convention
  (~3 g/100 g), so the authored macros likely came from a non-pinned label
  source. And at 100 g of FNDDS, carbs fails (16.24 vs 13, Δ3.24 > 3).
- The serving label "1 cup" (= 180 g) is wrong under every reading — the
  authored macros describe roughly ONE FRUIT, not a cup.

**Owner decision required — choose one:**

- **(A) RECOMMENDED — keep the 1-cup serving, adopt FNDDS-sourced cup
  macros** (authored-macro change): serving `cupFdc(1, 180)` from FNDDS row
  306141; **protein 1 (unchanged), carbs 13 → 29, fat 0 (unchanged), fiber
  3 (unchanged — FNDDS cup-scale fiber is 3.24), kcal 56 → 120
  (ATWATER-DERIVED: 4·1 + 4·29 + 9·0 — stated per the catalog convention,
  not the measured 122.4)**. Post-correction reconciliation passes (est
  122.4 vs 120, Δ2.4; carbs 29.23 vs 29). Every authored value including
  fiber becomes pinned-source-consistent. Downstream: future 1-cup logs
  +64 kcal / +16 g carbs vs rev 1 — large, but honest for a 180 g cup.
- **(B) Re-scope the serving to one fruit, keep the macros**
  (serving-semantics change): `piece1(75)` from FNDDS row 306139
  ("1 fruit" = 75 g); macros/kcal unchanged (56 / P1 / C13 / F0 / fiber 3);
  reconciliation passes at 75 g. Preserves the numbers users see, but the
  serving changes from "1 cup" to "1 piece", and the authored fiber 3
  remains ~2.2× the pinned source's 1.35 g at that serving (unsupported by
  any approved source).
- **(C) Keep as-is** — stays gated; fractional-serving logging continues.
- **(D) Defer.**

Until a decision is recorded here, `food.dragon_fruit` remains gated and
counted under gate (a).

#### Gate-(a) Slice 5 Implementation Note (2026-07-15) — food.dragon_fruit (Option A applied)

The owner **chose Option A** and it is implemented exactly as drafted (the
kcal was stated Atwater-derived in the draft this time — no deviation):

- **Applied:** serving kept at 1 cup, sourced via `cupFdc(1, 180)` from
  FNDDS 2709234 row 306141 ("1 cup" = 180 g); carbs 13 → **29** (cup-scaled
  29.23); protein 1, fat 0, fiber 3 unchanged (FNDDS cup-scale fiber 3.24 —
  the authored fiber is now pinned-source-consistent); kcal Atwater-derives
  56 → **120**. Post-correction reconciliation: est 122.4 kcal vs 120
  (Δ2.4); carbs 29.23 vs 29; protein 1.22 vs 1; fat 0.38 vs 0 — passes.
- **Mechanics:** revision 2 (rev-1 retained — historical logs keep the old
  56/13 snapshots), `CATALOG_VERSION` → `food-catalog@1.13.5` (patch),
  artifacts/hash/goldens regenerated (identity-checked emitter), the
  unmatched record replaced by full FNDDS provenance
  (`sourceRef: fndds_survey_food_csv_2024-10-31`) citing this decision.
- **Downstream:** future 1-cup dragon-fruit logs record 120 kcal / 29 g
  carbs (+64 kcal / +16 g carbs vs rev 1) — the largest correction in the
  gate-(a) track, reflecting what a 180 g cup actually contains; generated
  meal plans using it recalc accordingly.

**Remaining after this slice: 23 foods** (10 `cup` + 5 `tbsp` + 8 `ml`),
gated on the decisions above. 167/190 non-gram foods sourced.

#### Gate-(a) Decision Note (2026-07-15) — food.coconut_milk_beverage (RESOLVED: Option B)

Status: **Owner chose Option B (2026-07-15) — the authored unsweetened
values are KEPT unchanged and the food is RE-CLASSIFIED from gate (a) to
gate (d) third-source residue. Docs/ledger only; no catalog data, revision,
`CATALOG_VERSION`, artifact, or manifest change. `grams_per_serving` stays
null (gated) pending an unsweetened-product source under a future
third-source amendment.** Original investigation:

Unlike pomegranate and dragon_fruit, the investigation shows the AUTHORED
DATA IS CORRECT for the named product — the pinned sources are what
mismatch.

**Evidence (both pins re-verified):** FNDDS 2705413 "Coconut milk"
(plant-milk beverage category) carries per-100 g values IDENTICAL to SR
174116 "Beverages, coconut milk, **sweetened**, fortified with calcium,
vitamins A, B12, D2": 31 kcal / 2.92 carbs / 0.21 protein / 2.08 fat /
**2.5 g sugar**. Both pins cover ONLY the sweetened-fortified variant.
Scaled to the authored 240 ml serving (cup 244 g → 1.0313 g/ml → 247.5 g):
est 76.7 kcal / 7.23 C / 0.52 P / 5.15 F / 6.19 sugar vs authored 49
(Atwater of P0/C1/F5) / 1 / 0 / 5.

- **Fat matches (5.15 vs 5)** — fat content is variant-independent.
- **Carbs minus sugar = 7.23 − 6.19 = 1.04 ≈ the authored 1 g** — the
  entire carbs gap is the record's added sugar; the kcal gap (27.7) matches
  the sugar's caloric contribution (~24.8) plus rounding.
- The authored values match real unsweetened coconut-milk beverages (e.g.
  ~45–50 kcal / 1 g carb / 5 g fat per cup). The authored data describes
  the named product correctly; no approved source covers it.

**Owner decision required — choose one:**

- **(A) Adopt the pinned sweetened-variant values** (authored-macro + name
  change): rename to "Coconut milk beverage" (dropping "unsweetened"),
  serving `mlFdc(240, 247.5)` (density 1.0313 g/ml from the FNDDS cup row),
  protein 0 → 1 (rounded 0.52), carbs 1 → 7, fat 5 unchanged, **kcal
  Atwater-derives 49 → 77**. Deltas per 240 ml logged: +28 kcal / +6 g
  carbs / +1 g protein. Mechanics: revision 2, `CATALOG_VERSION` →
  `food-catalog@1.13.6` (patch), artifacts/goldens, manifest provenance.
  NOT RECOMMENDED: it silently converts a deliberately-unsweetened catalog
  food into the sweetened-typical product, changing its dietary character.
- **(B) RECOMMENDED — keep the authored unsweetened values and re-classify
  the gate:** the food keeps its correct data and stays gram-gated (no
  approved source), and moves from gate (a) "authored-data correction" to
  gate (d) "third-source residue" — its true resolution path is an
  unsweetened-product source (e.g. Foundation Foods or a branded record)
  under a future third-source amendment. Docs-only ledger change; gated
  count unchanged (a: 3 → 2, d: 17 → 18, total still 23).
- **(C) Defer** — stays in gate (a) as-is.

Until a decision is recorded here, `food.coconut_milk_beverage` remains
gated and counted under gate (a).

#### Gate-(a) Decision Note (2026-07-15) — food.oat_milk_unsweet (RESOLVED: Option B)

Status: **Owner chose Option B (2026-07-15) — the authored unsweetened/
higher-protein values are KEPT unchanged and the food is RE-CLASSIFIED from
gate (a) to gate (d) third-source residue. Docs/ledger only; no catalog
data, revision, `CATALOG_VERSION`, artifact, or manifest change.
`grams_per_serving` stays null (gated) pending an unsweetened/fortified
oat-milk source under a future third-source amendment.** Original
investigation:

Same shape as coconut_milk_beverage (authored data describes a real product
the pins don't carry), with an EXTRA divergence that reinforces it.

**Evidence (both pins re-verified):** SR Legacy has NO oat-milk record.
FNDDS 2705412 "Oat milk" is the sole pinned source — a single NFS
(not-specified-as-to-sweetening) record: per 100 g 45 kcal / 5.37 carbs /
0.66 protein / 2.33 fat / **2.04 g sugar** / 0.5 fiber; cup = 244 g →
density 1.0313 g/ml → 247.5 g per the authored 240 ml serving. Scaled to
247.5 g: est **111.4 kcal / 13.29 C / 1.63 P / 5.77 F / 5.05 sugar** vs
authored **93 (Atwater of P3/C9/F5) / 9 / 3 / 5**.

- **Carbs fail the gate** (13.29 vs 9, Δ4.29 > 3) — but carbs minus the
  record's sugar = 13.29 − 5.05 = **8.24 ≈ authored 9**, so the carbs gap is
  the record's added sugar (the same unsweetened-vs-sweetened signature as
  coconut_milk_beverage). Fat matches (5.77 vs 5).
- **Protein diverges the OTHER way** (est 1.63 vs authored 3): sweetening
  cannot lower protein, so the authored product is a genuinely different,
  higher-protein formulation than the FNDDS generic blend. This is a
  stronger "different product" signal than coconut milk had — the authored
  3 g protein matches real unsweetened/fortified oat-milk SKUs (e.g. Planet
  Oat / Oatly Original ≈ 2–4 g/cup), which the single NFS survey record
  does not represent.

Conclusion: **product-variant issue — the authored unsweetened profile is
defensible and the sole pinned record is an incompatible (sweetened-typical,
lower-protein) variant.** Not a net-carbs convention error, not a
serving-scale error.

**Owner decision required — choose one:**

- **(A) Adopt the pinned FNDDS values** (authored-macro change): serving
  `mlFdc(240, 247.5)` (density 1.0313 g/ml from the FNDDS cup row), protein
  3 → 2 (1.63), carbs 9 → 13 (13.29), fat 5 → 6 (5.77), fiber none → 1
  (1.24), **kcal Atwater-derives 93 → 114**. Deltas per 240 ml: +21 kcal /
  +4 g carbs / −1 g protein / +1 g fat / +1 g fiber. Mechanics: revision 2,
  `CATALOG_VERSION` → next patch, artifacts/goldens, manifest provenance.
  NOT RECOMMENDED: it converts a deliberately-unsweetened, higher-protein
  catalog food into the sweetened-typical NFS blend AND lowers its protein —
  changing the product's dietary character away from what the name states.
- **(B) RECOMMENDED — keep the authored unsweetened values and re-classify
  the gate:** the food keeps its correct data and stays gram-gated (no
  approved source), moving from gate (a) "authored-data correction" to gate
  (d) "third-source residue"; its resolution path is an
  unsweetened/fortified oat-milk source (Foundation Foods or a branded
  record) under a future third-source amendment. Docs-only ledger change;
  gated count unchanged (a: 2 → 1, d: 18 → 19, total still 23). Mirrors the
  coconut_milk_beverage Option B outcome.
- **(C) Defer** — stays in gate (a) as-is.

Until a decision is recorded here, `food.oat_milk_unsweet` remains gated and
counted under gate (a).

#### Gate-(a) Decision Note (2026-07-15) — food.kombucha_unsweet (RESOLVED: Option B)

Status: **Owner chose Option B (2026-07-15) — the authored low-sugar values
are KEPT unchanged and the food is RE-CLASSIFIED from gate (a) to gate (d)
third-source residue. Docs/ledger only; no catalog data, revision,
`CATALOG_VERSION`, artifact, or manifest change. `grams_per_serving` stays
null (gated) pending a low-sugar-specific kombucha source under a future
third-source amendment. This EMPTIES gate (a) — all eight original class-4
foods are now resolved.** Original investigation:

Same product-variant shape as coconut_milk_beverage and oat_milk_unsweet:
the authored low-sugar profile is defensible; the sole pinned record is an
incompatible higher-sugar variant. This is the LAST class-4 candidate.

**Evidence (both pins re-verified):** SR Legacy has NO kombucha record.
FNDDS 2710509 "Tea, kombucha" is the sole pinned source — an NFS
(not-specified) regular kombucha: per 100 g 16 kcal / 3.98 carbs (essentially
all sugar: 3.99 g) / 0.1 protein / 0.01 fat / 0 fiber; fl-oz row = 31 g →
density 1.0482 g/ml (12-fl-oz row 372 g cross-checks identically) → 251.6 g
per the authored 240 ml serving. Scaled to 251.6 g: est **40.3 kcal /
10.01 C / 0.25 P / 0.03 F / 10.04 sugar** vs authored **28 (Atwater of
P0/C7/F0) / 7 / 0 / 0**.

- **Carbs fail the gate** (10.01 vs 7, Δ3.01 — over the 3 g floor by 0.01;
  kcal passes on its own at Δ12.3). Kombucha carbs are essentially all
  sugar, so the gap is a pure sugar-content difference: the authored food is
  ~2.9 g sugar/100 g (low-sugar) vs the FNDDS NFS record's 3.99 g/100 g
  (regular). Real kombucha sugar varies widely by product (regular
  ~4–8 g/100 g, low/reduced-sugar ~1–3 g/100 g), so the authored low-sugar
  profile is a defensible real product the survey NFS record does not
  represent.
- Not a net-carbs error (no fiber; carbs are all sugar). Not a clean
  serving-scale fix either (the FNDDS record would only reconcile at an
  arbitrary ~168 ml, not a standard beverage serving).

Conclusion: **product-variant issue — the authored low-sugar profile is
defensible and the sole pinned record is the incompatible regular/NFS
variant.**

**Owner decision required — choose one:**

- **(A) Adopt the pinned FNDDS NFS values** (authored-macro change): serving
  `mlFdc(240, 251.6)` (density 1.0482 g/ml from the FNDDS fl-oz row), protein
  0 (unchanged), carbs 7 → 10 (10.01), fat 0 (unchanged), **kcal
  Atwater-derives 28 → 40**. Deltas per 240 ml: +12 kcal / +3 g carbs.
  Mechanics: revision 2, `CATALOG_VERSION` → next patch, artifacts/goldens,
  manifest provenance. NOT RECOMMENDED: it converts a deliberately low-sugar
  catalog food into the regular/NFS higher-sugar product — changing the
  food's dietary character away from what the name states.
- **(B) RECOMMENDED — keep the authored low-sugar values and re-classify the
  gate:** the food keeps its correct data and stays gram-gated (no approved
  source), moving from gate (a) "authored-data correction" to gate (d)
  "third-source residue"; its resolution path is a low-sugar-specific
  kombucha source (Foundation Foods or a branded record) under a future
  third-source amendment. Docs-only ledger change; gated count unchanged
  (a: 1 → 0, d: 19 → 20, total still 23). **Empties gate (a)** — mirrors the
  coconut_milk_beverage and oat_milk_unsweet Option B outcomes and completes
  the gate-(a) track.
- **(C) Defer** — stays in gate (a) as-is.

Until a decision is recorded here, `food.kombucha_unsweet` remains gated and
counted under gate (a).

#### Gate-(b) Decision Note (2026-07-15) — protein shakes (RESOLVED: Option B)

Status: **Owner chose Option B (2026-07-15) — the authored lean
powder-in-water values are KEPT unchanged and BOTH protein-shake foods are
RE-CLASSIFIED from gate (b) to gate (d) third-source residue. Docs/ledger
only; no catalog data, revision, `CATALOG_VERSION`, artifact, or manifest
change. `grams_per_serving` stays null (gated) pending a lean
whey-isolate / pea-protein-isolate RTD record from a future third-source
amendment. This EMPTIES gate (b). No powder+water recipe convention was
authorized.** Original investigation:

Covers both gate-(b) foods: `food.protein_shake_water` ("Whey protein shake
(water)", 300 ml, P25/C3/F2, Atwater 130 kcal) and `food.vegan_protein_shake`
("Plant protein shake (water)", 300 ml, P24/C4/F2, Atwater 130 kcal). Both
are the same policy question.

**Correction to the prior gated reason.** The Batch F3 manifest reason said
FNDDS "has only DRY nutritional powder mixes; no prepared-shake survey food
exists." **That is inaccurate** — this re-verification found FNDDS category
7208 carries many prepared ready-to-drink (RTD) shake records (Boost, Ensure,
Carnation Instant Breakfast, Muscle Milk, Slim Fast incl. a HIGH-PROTEIN RTD
2710724, Glucerna). A1's composite-eligibility rule already permits matching
an as-consumed RTD record if it reconciles — so the true blocker is not
"no prepared record" but "no prepared record reconciles." (The manifest
reason should be corrected to this when an option below is implemented; not
touched in this docs-only slice.)

**Evidence (both pins re-verified):**

- **Prepared RTD records exist but FAIL reconciliation** against the lean
  powder-in-water authored profile — they are sweetened/fattier
  meal-replacement composites. Best protein-forward candidates at the
  authored 300 ml: *Slim Fast high-protein RTD* (2710724) → est 192 kcal /
  P20.7 / C2.7 / **F10.6** vs authored 130/25/3/2 (fails kcal + fat);
  *Muscle Milk RTD* (2710720) → est 169 kcal / P19.1 / C7.4 / F7.0 (fails
  kcal, P, C, F). All RTD records carry far more fat/calories than a lean
  isolate-in-water shake.
- **Powder records exist but are the DRY ingredient** (EAS Whey Powder
  2710731 = 66.67 g protein/100 g, "1 scoop" = 19.5 g; EAS Soy Powder
  2710732). Matching a 300 ml *prepared beverage* to a dry-powder record
  requires assembling powder + water at a chosen scoop count — **recipe
  synthesis, which A1 explicitly forbids** ("Multi-ingredient recipe
  assembly by us is NOT acceptable"). Even if allowed, 37.5 g EAS whey in
  water yields C6.7 vs authored 3 — the authored lean-isolate profile does
  not match the EAS blend either.

Conclusion: **composite-policy issue — the authored "protein powder + water"
foods are lean isolate-in-water composites the catalog authored from
product-style data; no pinned record represents that exact preparation (RTD
records are fattier meal-replacements; powder records are the dry
ingredient).**

**Owner decision required — choose one:**

- **(A) Allow prepared-RTD composite matching (already A1-eligible) — but no
  pinned RTD reconciles.** Tested: every category-7208 RTD candidate fails
  the gate on fat and/or calories (see above). So Option A sources NOTHING
  under the current pin; both foods stay gated. Recorded here so the
  "did we check prepared records?" question is closed. Not implementable now.
- **(B) RECOMMENDED — keep the authored lean powder-in-water values and
  re-classify both foods from gate (b) to gate (d) third-source residue.**
  Their resolution path is a lean whey-isolate / pea-protein-isolate RTD
  record from a future approved source (Foundation Foods or branded).
  Docs-only ledger change; **empties gate (b)**; gated count unchanged
  (b: 2 → 0, d: 20 → 22, total still 23). No macro/serving/gram/revision/
  version change; grams stay null. Mirrors the milk-family Option B outcome.
- **(C) Authorize a powder + water recipe convention** — an explicit
  exception to A1's no-recipe-synthesis rule, letting us assemble
  grams/macros from a pinned powder record + water. NOT RECOMMENDED: it is a
  broad policy change, and even the EAS powder does not cleanly reconcile to
  the authored lean-isolate macros (carbs 6.7 vs 3), so it would also require
  an authored-macro change.
- **(D) Defer** — both stay in gate (b) as-is.

**Impact if Option B is later accepted:** foods `protein_shake_water` and
`vegan_protein_shake`; serving unchanged (`ml(300)`); `grams_per_serving`
stays null; NO macro deltas; NO new revisions and NO `CATALOG_VERSION` bump
(docs/ledger only); gated count stays 23 (moves b→d). Gate (b) becomes empty.

Until a decision is recorded here, both protein-shake foods remain gated and
counted under gate (b).

#### Gate-(c) Decision Note (2026-07-15) — food.mixed_greens (RESOLVED: Option A)

Status: **Owner chose Option A (2026-07-15) — mixed_greens sourced directly
from the exact-name FNDDS record 2709792 "Mixed salad greens, raw" as a
normal A1 match (no proxy). Serving kept at 2 cup, `cupFdc(2, 70)` (35 g/cup
× 2); macros UNCHANGED; new immutable revision 2; `CATALOG_VERSION` →
`food-catalog@1.13.6`; artifacts/hash/goldens regenerated; the inaccurate F1
unmatched reason replaced with full FNDDS provenance. Gated count 23 → 22;
gate (c) is now EMPTY.** Original investigation:

The investigation OVERTURNS the premise of this gate: a direct exact-name
FNDDS record exists, so no lettuce-NFS proxy or A1 exception is needed.

**Correction to the F1 finding.** The Batch F1 manifest reason said "No SR
Legacy record exists for a salad-greens mix … FNDDS has no mixed/spring-mix
record either; generic 'Lettuce, raw' passes numerically but is single-genus,
not a greens mix." **That is inaccurate** — FNDDS carries **2709792 "Mixed
salad greens, raw"** (WWEIA category 6410), an exact-name match for the
catalog's "Mixed salad greens." F1's search missed it. (The manifest reason
should be corrected when an option below is implemented; not touched in this
docs-only slice.)

**Evidence (both pins re-verified):** SR Legacy has no salad-greens-mix
record (accurate). FNDDS **2709792 "Mixed salad greens, raw"**: per 100 g
21 kcal / 3.43 C / 1.31 P / 0.21 F / 1.4 fiber; portion "1 cup" = 35 g →
authored 2-cup serving = **70 g**. Reconciliation at 70 g: est 14.7 kcal vs
authored 12 (Δ2.7); protein 0.92 vs 1; carbs 2.40 vs 2; fat 0.15 vs 0; fiber
0.98 vs 1 — **passes every gate comfortably.** This is a normal Amendment A1
FNDDS match (like the F1–F4 batches), NOT a proxy or exception.

Conclusion: **mixed_greens is directly matchable under existing A1 rules** —
the "proxy decision" framing is moot. The generic "Lettuce, raw" (2709789,
also 35 g/cup) was the inferior fallback F1 considered; it is no longer
relevant now that the exact-name mix record is confirmed.

**Owner decision required — choose one:**

- **(A) RECOMMENDED — source mixed_greens directly from FNDDS 2709792 "Mixed
  salad greens, raw"** (a normal A1 match, no proxy/exception): serving kept
  at 2 cup, `cupFdc(2, 70)` (35 g/cup × 2), `sourceRef:
  fndds_survey_food_csv_2024-10-31`. Macros UNCHANGED (all reconcile within
  tolerance). Mechanics: revision 2 (rev-1 retained, new UUIDv5),
  `CATALOG_VERSION` → next patch, artifacts/hash/goldens regenerated,
  manifest entry replaces the (inaccurate) unmatched reason. **Gated count
  decreases 23 → 22**; mixed_greens leaves gate (c), which then EMPTIES.
- **(B) Accept generic "Lettuce, raw" as a documented proxy** — now
  unnecessary and inferior (single-genus vs the exact mix record). Not
  recommended; listed only for completeness.
- **(C) Reject sourcing and re-classify to gate (d) third-source residue** —
  not warranted, since a reconciling same-pin record exists.
- **(D) Defer.**

**Impact if Option A is later accepted:** food `mixed_greens`; serving 2 cup
unchanged; `grams_per_serving` null → **70**; NO macro deltas (est within
tolerance, authored values kept); new immutable revision 2 + patch
`CATALOG_VERSION` bump + regenerated artifacts/goldens; **gated count 23 →
22** (10 cup → 9 cup); gate (c) empties, leaving only gate (d).

Until a decision is recorded here, `food.mixed_greens` remains gated and
counted under gate (c).

### Amendment A2 — Third-Source Gate for the Gate-(d) Residue (22 foods)

Status: **Accepted — A2a (Foundation Foods) only** (2026-07-17, by project
owner; the "split by subgroup" recommendation, A2a leg only). **A2b (Branded
Foods) is NOT accepted** and remains a separate future decision (see the
Acceptance resolution at the end of this amendment).
Date drafted: 2026-07-17
Date accepted: 2026-07-17
Extends: ADR-P013 + Amendment A1 (does not supersede either; both remain
Accepted and in force). **ADR-P014 is unrelated and untouched by this gate.**

> Acceptance is **documentation-only**. As of acceptance, **no Foundation
> Foods archive has been downloaded/pinned, no matching has been performed,
> and no catalog/manifest/artifact/golden/test/data/`FOOD_REVISIONS`/
> `CATALOG_VERSION` change has landed.** Acceptance authorizes the A2a
> Foundation-Foods sourcing track to *begin* under the rules below; the next
> authorized step is a **Foundation Foods pin batch only** (archive
> download + SHA-256/bytes/license/date pin in the manifest as a
> `tertiarySources` entry), with matching **still blocked** until that pin
> lands and is separately authorized. Until foods are actually sourced, the
> 22 gate-(d) foods keep `grams_per_serving = null` (9 `cup` + 5 `tbsp` +
> 8 `ml` + 0 `slice`) and log via fractional servings; **TECHDEBT-004 risk 3
> part 2 stays OPEN.**

#### Problem statement

Gates (a), (b), and (c) are **CLOSED** (see the Per-Food Gate Work Closure
Note, 2026-07-16). The **22 remaining gate-(d) foods (9 `cup` + 5 `tbsp` +
8 `ml` + 0 `slice`)** are unresolvable under BOTH pinned USDA sources —
SR Legacy `sr_legacy_food_csv_2018-04` and FNDDS `survey_food_csv_2024-10-31`
— each re-verified against both archives. They are the SOLE remaining blocker
on TECHDEBT-004 risk 3 part 2. Catalog stays `food-catalog@1.13.6`; 168 of 190
non-gram foods are sourced.

#### The 22 gate-(d) foods (catalog key · unit · why still gated)

Grouped by failure mode (reasons summarized from `fdc-portion-manifest.json`
`unmatched`, verified against both pins):

**G1 — Varietal fold, `cup` (8):** the catalog food is a specific varietal;
both pins carry only generic rows, rejected to preserve varietal specificity.
- `basmati_rice` · cup · no basmati-specific cooked-rice cup row.
- `jasmine_rice` · cup · no jasmine-specific cooked-rice cup row.
- `farro` · cup · no cooked-farro cup row (no wheat-grain substitute).
- `sorghum` · cup · no cooked-sorghum cup row (only syrup/flour candidates).
- `couscous_whole` · cup · whole-wheat couscous; only generic cooked couscous.
- `lentils_red` · cup · no red-lentil-specific cooked cup row.
- `lentils_green` · cup · no green-lentil-specific cooked cup row.
- `cannellini_beans` · cup · no cannellini-specific cooked cup row.

**G2 — No record / wrong species, `cup` (1):**
- `broccolini` · cup · no broccolini record; nearest "Broccoli raab, raw" is a
  different vegetable and fails reconciliation.

**G3 — Record exists, no usable portion row, `tbsp` (3):**
- `chia_seeds` · tbsp · SR chia record has no tbsp portion (only oz); FNDDS none.
- `mct_oil` · tbsp · no MCT / medium-chain-oil tbsp row in either pin.
- `nutritional_yeast` · tbsp · no nutritional-yeast tbsp; baker's yeast mismatches.

**G4 — Preparation / product mismatch, `tbsp` (2):**
- `flax_seeds` · tbsp · ground flaxseed; SR ground-tbsp row fails reconciliation.
- `greek_yogurt_dressing` · tbsp · no matching Greek-yogurt herb-dressing tbsp.

**G5 — Category post-dates pins / no record, `ml` (3):**
- `pea_milk_unsweet` · ml · no pea-milk record in either pin.
- `cashew_milk_unsweet` · ml · no cashew-milk record in either pin.
- `matcha_unsweet` · ml · no matcha record in either pin.

**G6 — Only an incompatible variant pinned, `ml` (3):** (re-classified from
gate (a) by owner Option B — authored unsweetened/low-sugar data is correct.)
- `coconut_milk_beverage` · ml · only a SWEETENED SR record; fails unsweetened.
- `oat_milk_unsweet` · ml · FNDDS oat-milk variant mismatches the unsweetened.
- `kombucha_unsweet` · ml · FNDDS kombucha is a flavored/sweetened variant.

**G7 — Prepared composite RTD, `ml` (2):** (re-classified from gate (b) by
owner Option B — lean powder-in-water; recipe synthesis is A1-forbidden.)
- `protein_shake_water` · ml · only powders exist; RTD records fail as fattier
  meal-replacements; needs a lean whey-isolate RTD source.
- `vegan_protein_shake` · ml · nearest soy-protein candidates are unrelated;
  needs a lean pea-/plant-isolate RTD source.

#### Realistic third-source options (evaluated)

1. **USDA Foundation Foods** (`foundation_food`) — same publisher, public
   domain, same CSV channel as SR/FNDDS. Highest-quality analytically-measured
   data. **Plausibly covers** some G1/G3/G4 whole commodities (farro, sorghum,
   lentils, chia, flax, possibly MCT oil, broccolini). **Unlikely to cover**
   plant milks, matcha, kombucha, dressings, RTD shakes, or brand-specific rice
   varietals. Foundation is a small curated set with sparser household portions,
   so `ml`/volume foods would still need source-backed density derivation.
2. **USDA Branded Foods** (`branded_food`) — same publisher/public-domain
   license/channel. **Covers the most residue** (unsweetened plant milks,
   matcha, kombucha, RTD protein shakes, MCT oil, nutritional yeast, dressings,
   varietal rice). BUT records are per-product, label-derived (rounded,
   as-labeled), so choosing one brand as the catalog value is a
   representativeness decision. **A1 explicitly excluded branded.** Needs an
   explicit brand-selection/label-tolerance policy before use.
3. **Newer/alternative SR** — none exists; SR Legacy is frozen (2018-04),
   superseded by Foundation/FNDDS. Not viable.
4. **Non-USDA open datasets (e.g. Open Food Facts)** — broad coverage but
   crowd-sourced, variable quality, and **ODbL-licensed (attribution/
   share-alike), not public domain** — a licensing obligation the project has
   not accepted. Not recommended without a provenance/licensing review.
5. **Manual authored-data correction** — **not applicable.** Unlike the
   gate-(a) Option-A foods, these 22 are NOT authored-macro defects; the
   authored macros are believed correct and the gap is a MISSING gram-weight
   source. Inventing a gram weight is exactly what the whole track forbids.
6. **Density derivation for `ml` foods** — a method, not a source: it still
   requires a source-backed density (g/ml); an assumed 1 g/ml is forbidden
   (ADR-P013). Only unlocks G5/G6 if a pinned source supplies the density.
7. **Leave the residue gated** — fully acceptable indefinitely. The 22 foods
   log via fractional servings today; the only cost is no whole-serving gram
   display/scaling for them. No user-facing breakage.

#### Gate definition (what an acceptance would authorize)

- **Allowed source(s):** USDA **Foundation Foods** for track **A2a**; USDA
  **Branded Foods** ONLY if track **A2b** is separately accepted with a brand
  policy. **No** non-USDA source; **no** SR re-pin. A further/other source =
  a further amendment.
- **Pinning:** exactly one release per new source, pinned before any matching,
  with the same fields as the SR/FNDDS pins (`dataset`, `releaseLabel`,
  `archiveUrl`, `archiveSha256`, `archiveBytes`, `downloadedAt`, `license`);
  recorded as a new `tertiarySources` array in the manifest; each entry carries
  a `sourceRef`. The pin is chosen at implementation time and NEVER changed
  within the track (a re-pin is a new amendment). Existing SR/FNDDS entries stay
  byte-immutable.
- **Licensing / provenance:** USDA public domain only. Per-food entry provides
  `catalogKey`, `fdcId`, `fdcDataType`, `fdcDescription` (verbatim),
  `sourceRef`, `portion` (row id, amount, modifier verbatim, gramWeight),
  `fdcPer100g`, `derivedGramsPerServing` (= authored grams exactly), and a
  `reviewNote` that quotes and supersedes BOTH prior pins' unmatched reasons.
- **Matching rules:** exact food AND preparation semantic match (cooked/raw,
  ground/whole, unsweetened/sweetened, whole-wheat/refined); varietal foods
  match only varietal-specific rows (generics stay rejected); composite/
  as-consumed rows acceptable only if the source represents the dish — **no
  recipe synthesis**; prefer the serving-unit portion row; `ml`/volume via
  source-backed density (US customary volumes; never assumed 1 g/ml); all prior
  unmatched claims RE-VERIFIED against the new pin, never trusted from notes.
- **Reconciliation tolerances:** UNCHANGED — kcal within `max(15%, 25)`,
  per-macro within `max(20%, 3 g)`. No reconciling row → the food STAYS gated
  with an updated reason citing all pins.
- **Product/brand records:** **NOT allowed** under A2a (Foundation only).
  Allowed ONLY under a separately-accepted A2b that first defines brand
  selection (neutrality/representativeness) and label-rounding handling.
- **Proxy records:** **NOT allowed.** Generic substitutes for varietals remain
  rejected — that rejection is precisely why these foods are gated.
- **Manual corrections:** **NOT allowed / not applicable** (missing-source, not
  authored-macro defects; fabricating a gram weight is forbidden).
- **Batching the 22:** track **A2a** batches by unit group (cup grains/legumes,
  then tbsp seeds/oil), one MINOR `CATALOG_VERSION` bump per batch, residue
  EXPECTED; track **A2b** (if ever accepted) runs as its own separate track.
  Any food no source reconciles STAYS gated.
- **Immutable revision / version mechanics:** identical to Batches 1–7 / A1 —
  each sourced food ships as a NEW immutable revision (prior revision rows
  retained; new UUIDv5), one MINOR `CATALOG_VERSION` bump per batch, canonical
  artifacts + content hash + mobile/API goldens regenerate under the emitter
  identity-check-then-transform discipline, and canonical/integrity/manifest
  gate-spec counts update per batch. Seed stays insert-only, idempotent, and
  immutable; per-batch validation includes the seed simulation, the
  macros-unchanged-vs-HEAD proof (0/300 — this track sources gram weights
  only), `git diff --check`, both test suites, typecheck, and lint. **No**
  schema, migration, sync, backend, dependency, or deployment change.

#### Recommendation

**Split by subgroup.** Pursue **A2a (Foundation Foods)** as the next
third-source amendment — it is the same-publisher, public-domain, highest-
quality option and can shrink the residue for the whole-commodity grains/
legumes/seeds (G1/G3/G4) under the exact A1 discipline, with an expected
residue. **Defer A2b (Branded Foods)** as a separate future decision, because
the modern packaged items (G5/G6/G7 plant milks, matcha, kombucha, RTD shakes,
dressing) can only come from branded records, which need a representativeness/
label policy the project has not adopted. Everything A2a/A2b do not resolve
**stays gated (Option 7)** — acceptable indefinitely. If the owner prefers
minimal effort, **"no further sourcing for now" (Option 7 alone)** is fully
acceptable: the 22 keep fractional-serving logging and this gate stays a
documented, ready-to-activate plan.

#### Out of scope until Accepted

Archive download/verification; any matching; any change to catalog data, the
manifest, canonical artifacts, goldens, tests, `FOOD_REVISIONS`,
`CATALOG_VERSION`, schema, migrations, UI, sync, backend, dependencies, or
deployment; branded/non-USDA sourcing (absent a specifically-accepted A2b);
authored-data corrections; and anything touching ADR-P014.

#### Acceptance criteria (owner records ONE choice here)

1. **A2a only** — authorize the Foundation Foods third source for the
   whole-commodity residue (grains/legumes/seeds), branded deferred.
2. **Split** — A2a now + A2b (branded) explicitly deferred to a later decision
   (the recommended path).
3. **No further sourcing** — leave all 22 gated; keep this gate as a documented
   plan; TECHDEBT-004 risk 3 part 2 stays OPEN by choice.
4. **Full third-source amendment** — accept A2a AND A2b together, including a
   branded-record selection/label policy defined at acceptance.

Until a choice is recorded, the 22 foods stay gated and no implementation is
authorized.

#### Acceptance resolution (2026-07-17)

The project owner **accepted choice (2) "Split" — A2a leg only**: USDA
**Foundation Foods** is approved as a third pinned source for the eligible
**whole-commodity** foods among the 22 gate-(d) residues (the grains/legumes/
seeds/oil that a curated USDA analytical set can plausibly carry). Explicitly:

- **A2a (Foundation Foods) is ACCEPTED.** Foundation Foods may be used under
  the unchanged ADR-P013/A1 mechanics: pin-before-use; `tertiarySources` +
  per-entry `sourceRef` provenance; SHA-256/bytes/license/downloadedAt
  recording; exact food/preparation/varietal matching (generics/proxies stay
  rejected); unchanged reconciliation tolerances (kcal `max(15%, 25)`, macro
  `max(20%, 3 g)`); each sourced food as a NEW immutable UUIDv5 revision (prior
  revisions retained); one MINOR `CATALOG_VERSION` bump per sourced batch;
  canonical artifact + content-hash + mobile/API golden regeneration under the
  emitter identity-check-then-transform discipline; and the insert-only /
  idempotent / immutable seed rules.
- **A2b (Branded Foods) is NOT accepted** and remains blocked behind a
  separate future representativeness / brand-selection / label-rounding policy
  decision. Branded records may not be used until that decision is recorded.
- **Open Food Facts and all other non-USDA datasets are NOT accepted.**
- **Manual authored-data corrections, synthetic/recipe assembly, proxy
  records, and any source-free estimate are NOT authorized.**
- **Any residue food not cleanly matched under Foundation Foods stays gated**
  with an updated reason citing all three pins; a further source would need a
  further amendment.

**Scope of this acceptance is documentation-only.** No archive has been
pinned, no matching performed, and no catalog/manifest/artifact/revision/
version change has landed. The **next authorized implementation step is a
Foundation Foods pin batch ONLY** (download + manifest `tertiarySources` pin
with SHA-256/bytes/license/date); **matching remains blocked** until that pin
batch lands and is separately authorized. The gated count is unchanged at
**22** (9 `cup` + 5 `tbsp` + 8 `ml` + 0 `slice`) and **TECHDEBT-004 risk 3
part 2 remains OPEN**.

#### ADR-P013 Sourcing — Closure / Status Note (2026-07-17)

**All three accepted USDA sources are now exhausted for the gate-(d)
residue.** Gram-weight sourcing under ADR-P013 (and Amendments A1/A2a) is
complete to the limit of what the accepted public-domain USDA datasets can
provide:

- **SR Legacy `sr_legacy_food_csv_2018-04` — CLOSED** (SR Legacy Sourcing
  Track Closure Note): 158/190 non-gram foods sourced across Batches 1–7 plus
  the semantics-correction slices.
- **FNDDS `survey_food_csv_2024-10-31` (Amendment A1) — EXHAUSTED** (A1
  Matching Track Closure Note): Batches F1–F4 + the mixed_greens direct match;
  per-food gates (a)/(b)/(c) all closed.
- **Foundation Foods `foundation_food_csv_2025-12-18` (Amendment A2a) —
  EXHAUSTED for the eligible residue**: the A2a pin batch landed (2026-07-17),
  and the **A2a-1 matching batch (whole-commodity grains/legumes/seeds) found
  ZERO clean matches** — Foundation Foods carries per-100g analytical data with
  **no household cup/tbsp portion rows** for these commodities, and no
  cooked/varietal-specific rows for the grains/legumes; each eligible residue
  stays gated with a Foundation-checked reason in `fdc-portion-manifest.json`.

**Net catalog state: 168/190 non-gram foods sourced; 22 remain gated** (9 `cup`
+ 5 `tbsp` + 8 `ml` + 0 `slice`); `food-catalog@1.13.6`. The 22 stay gated
because **every accepted source (SR Legacy, FNDDS, Foundation Foods) lacks an
acceptable household-portion row and/or an acceptable exact food/preparation/
varietal match** for each — and proxy/generic-varietal substitution, recipe
synthesis, and source-free/assumed volume→gram conversions are all forbidden.
The 22 log via fractional servings meanwhile (no fabricated data; no
user-facing breakage).

**No further sourcing is authorized under the accepted sources.** Shrinking the
residue further requires a NEW owner decision — most plausibly **A2b Branded
Foods** (currently **NOT accepted**; it needs a brand-representativeness /
label-rounding policy) or another source-policy amendment. **Nothing in this
note accepts A2b or authorizes any further matching, pinning, or catalog
change.** ADR-P013 and Amendments A1/A2 remain Accepted and in force.
**TECHDEBT-004 risk 3 part 2 remains OPEN** as accepted residual debt: the
*sourcing tracks are exhausted under the accepted sources*, and the 22-food
residue is intentionally gated pending a future source-policy decision.

### Related Documents

- .ai/12_DECISIONS.md — ADR-P012 (catalog identity, serving normalization, Risk-3 Normalization Note), ADR-0011 (health-data integrity)
- .ai/11_BACKLOG.md — TECHDEBT-004 (risk 3 part 1 resolved; part 2 gated here)
- .ai/13_MIGRATION_ROADMAP.md — Phase 15 Slice 4E / risk-3 status
- mobile/src/features/nutrition/infrastructure/food-catalog.data.ts — authored catalog + `FoodSource`
- mobile/src/features/nutrition/domain/catalog-identity.ts — `FOOD_REVISIONS`, `normalizeServing`
- USDA FoodData Central — https://fdc.nal.usda.gov (foodPortion / gramWeight)

---

## ADR-P014 — Dietary Preferences, Allergies, and Food Exclusions

Status: **Accepted** — **Option A** (2026-07-16, by project owner, as
proposed/recommended). Acceptance is documentation-only: it authorizes the
implementation slices below but changes no code, schema, or catalog by
itself; nothing has been implemented as of this acceptance. See the
Acceptance resolution at the end of this ADR.
Date: 2026-07-16
Supersedes the Proposed gate; the Options and Recommendation below are
retained as the decision record.
Relates to: ADR-P012 (food-logging / catalog identity / conflict semantics),
ADR-0011 (health data highly sensitive), ADR-P001 + ADR-P006 (SQLite +
server field-level encryption), ADR-0006 (offline-first sync). Independent of
ADR-P013 / TECHDEBT-004 risk 3 (gram-sourcing), which stays paused/open.

### Context

Users need to indicate foods or food categories they cannot or will not eat.
The catalog and meal generator ALREADY support exclusion mechanically — the
only gaps are a user-facing data source and per-food exclusion:

- `FoodItem.avoidFor?: AvoidTag[]` with a closed vocabulary of six tags
  (`nut_allergy`, `shellfish_allergy`, `gluten_sensitive`,
  `lactose_sensitive`, `high_sodium_sensitive`, `high_purine`) —
  `mobile/src/features/nutrition/domain/food-catalog.ts`.
- `generateMealPlan` excludes any food whose `avoidFor` intersects the
  excluded set, built from `restrictionsToAvoidTags(activeRestrictions)` ∪
  `input.excludeAvoidTags` — `meal-generator.ts`.
- `restrictionsToAvoidTags` currently returns `[]` for every restriction and
  is the **documented integration point** (`restriction-map.ts`): the current
  clinical model (INJURY / CONDITION / DOCTOR_RESTRICTION + bodyArea/severity)
  carries NO structured dietary/allergy signal.
- The generator has **no per-food (catalogKey) exclusion** — only tag-based.
  Custom "I don't eat this specific food" needs a new mechanism in
  `buildPools`.

So today there is no entity, persistence, sync, or UI for preferences or
allergies, and clinical restrictions do not map to nutrition avoid tags.

### Decision drivers

- **Safety.** Allergies are health-relevant; a missed exclusion in a meal
  plan or an un-warned logged food is a real-world harm, not a cosmetic bug.
- **Determinism.** Meal plans are pure and seed-stable (ADR-P012); exclusions
  must feed the plan input in a versioned way so changing them regenerates
  deterministically rather than drifting.
- **Reuse.** The `avoidFor` / `excludeAvoidTags` path already exists — the
  cheapest correct design routes user data into it rather than inventing a
  parallel filter.
- **Sensitivity + sync.** Health data is highly sensitive (ADR-0011) and
  free-text is encrypted (ADR-P001/P006); offline-first sync needs defined
  conflict semantics (ADR-0006).

### Sensitivity classification (explicit decision — task item 4)

**Proposed: split by kind, not one blanket label.**
- **Allergies / intolerances** → treated as **health-sensitive** (ADR-0011):
  any free-text (e.g. an "other allergy" note) is encrypted like medical
  free-text; structured allergy flags are handled with health-data care
  (never logged, deletable under ADR-P011). They are SAFETY exclusions.
- **Dietary preferences** (e.g. vegan, dislikes, "avoid pork") → **wellness
  preferences**, lower sensitivity, still user-private but not clinical.

This split lets the UI and copy distinguish "I'm allergic" (safety, strong
warnings) from "I prefer not to" (preference, soft) without forcing all
preference data through the heavier medical pipeline.

### Options

- **Option A — Nutrition-domain `DietaryPreference` entity (RECOMMENDED).**
  A new nutrition-owned entity holding: (1) selected `avoidFor` tags, (2)
  explicit per-food `catalogKey` exclusions, and (3) a per-entry `kind`
  (`allergy` | `preference`) driving sensitivity + warning strength. Feeds
  the meal generator through the existing `excludeAvoidTags` plus a new
  catalogKey-exclusion input; `restrictionsToAvoidTags` stays clinical.
  Offline-first: local SQLite table + a versioned sync entity mirroring the
  profile/restriction pattern. Most extensible; reuses the built-in exclusion
  path; keeps clinical vs dietary concerns separate.
- **Option B — Profile-owned preference fields only.** Add
  `avoidTags: AvoidTag[]` (and maybe `excludedFoodKeys: string[]`) to the
  existing single-row `Profile` (versioned, LWW sync — already wired). Cheap
  and fast, no new sync entity. But: no per-entry `kind`/sensitivity split,
  no allergy-specific handling, coarse LWW conflict semantics, and it
  overloads the profile row. Less extensible.
- **Option C — Medical-domain allergies/restrictions.** Extend the clinical
  restriction model (or add an allergy restriction type) so allergies live
  with evaluations/restrictions. Safest framing for allergies, inherits
  encryption + conflict handling. But heavy, conflict-sensitive (append-only
  evaluations / versioned restrictions), and conflates clinical injuries with
  dietary preferences; preferences don't belong in the medical domain.
- **Option D — Defer.** Keep exclusions test-only via `excludeAvoidTags`; no
  user data. Rejected as the standing state, not a resolution.

### Recommendation

**Option A**, with the sensitivity split above. Rationale: it plugs into the
exclusion machinery that already exists (`avoidFor` / `excludeAvoidTags`),
keeps the clinical model clean, and the per-entry `kind` handles the
allergy-vs-preference distinction that Options B and C cannot express well.
It follows the established versioned offline-first entity pattern
(profile/restriction) rather than the append-only evaluation pattern, since
preferences are mutable current-state, not an immutable history.

### Consequences / behaviors the gate commits to (if Option A is accepted)

- **Entity shape & ownership:** nutrition domain owns `DietaryPreference`
  (one row per user, or a small set of exclusion rows) with `avoidTags`,
  `excludedCatalogKeys`, and per-item `kind`. Not under profile or medical.
- **Persistence:** local SQLite table (new forward-only migration) + backend
  Postgres table; free-text (if any) encrypted per ADR-P001/P006.
- **Sync:** offline-first via a new versioned sync entity + handler mirroring
  the profile/restriction handlers; version-based conflict → `conflict`
  status surfaced to the user (never silent overwrite of an allergy).
- **Meal-plan determinism:** exclusions become part of the plan input and the
  meal seed (alongside `CATALOG_VERSION` / `MEAL_RULE_VERSION`), so changing
  exclusions deterministically regenerates the plan; the plan already reports
  `excludedAvoidTags` and would also report excluded catalog keys.
- **Food logging of an excluded food:** ALLOWED but flagged — a non-blocking
  warning (stronger wording for `allergy` kind), never a hard block and never
  a silent drop. Users may knowingly log; the app informs, doesn't refuse.
- **UI surfaces:** a preferences/allergies editor (likely profile- or
  nutrition-settings-adjacent), an exclusions summary on the nutrition
  surfaces, and the log-time warning. Copy distinguishes allergy (safety) vs
  preference (choice).
- **Generator change:** add per-food catalogKey exclusion to `buildPools`
  (currently tag-only); extend/replace `restrictionsToAvoidTags` with a
  `preferencesToAvoidTags` source at the documented integration point.
- **Migration strategy:** additive forward-only migrations only; no change to
  existing evaluation/restriction/profile tables; default = no exclusions
  (behavior identical to today for existing users).
- **Test/E2E strategy:** deterministic generator tests for tag + catalogKey
  exclusion and plan regeneration on change; repository/sync unit tests incl.
  conflict; a log-time warning component test; one E2E covering
  set-exclusion → plan reflects it → logging an excluded food warns.

### Acceptance criteria (what accepting Option A authorizes)

The owner accepts when satisfied with: (a) nutrition-domain ownership and the
`DietaryPreference` shape incl. per-item `kind`; (b) the allergy=sensitive /
preference=wellness split; (c) offline-first versioned sync + conflict
surfacing; (d) meal-plan determinism via seed/version; (e) non-blocking
log-time warning behavior; (f) additive-migration + test/E2E strategy.
Acceptance authorizes the implementation slices below; it changes no code by
itself.

### Out of scope until Accepted

Any schema/migration, SQLite table, mobile UI/repository/store, backend
route/sync handler, generator change, catalog change, or dependency. This ADR
adds no runtime behavior. ADR-P013 third-source / gram-sourcing work remains
independently paused.

### Acceptance resolution (2026-07-16)

The project owner **accepted Option A as proposed/recommended**, confirming:
(1) a **nutrition-domain** dietary preference/exclusion model; (2) support
for both **avoid-tag** exclusions and **explicit catalogKey** food
exclusions; (3) **allergies/sensitivities are privacy-sensitive** and handled
with appropriate care (ADR-0011), while **non-medical preferences are
wellness** data; (4) **offline-first** local SQLite persistence + backend
sync with versioned conflict surfacing; (5) meal-plan generation stays
**deterministic** and reflects exclusions through the existing `avoidFor` /
`excludeAvoidTags` path plus a new catalogKey-exclusion input, fed into the
seed so changes regenerate deterministically; (6) food logging of an excluded
food is **not hard-blocked** but shows a clear, actionable warning (stronger
for the `allergy` kind), never a silent drop.

Acceptance authorizes the four implementation slices (see FEATURE-006);
**each slice still requires its own scoped owner authorization to land**,
consistent with how prior multi-slice work was executed. **No implementation
is included in this acceptance checkpoint.** ADR-P013 third-source /
gram-sourcing work and TECHDEBT-004 risk 3 part 2 remain separate, paused,
and unchanged.

### Related Documents

- .ai/12_DECISIONS.md — ADR-P012 (food logging / catalog identity / conflict), ADR-0011 (health-data sensitivity), ADR-P001 / ADR-P006 (encryption), ADR-0006 (offline-first sync)
- .ai/11_BACKLOG.md — FEATURE: Dietary preferences & allergies (slices 1–4, blocked on this ADR)
- mobile/src/features/nutrition/domain/food-catalog.ts — `AvoidTag`, `FoodItem.avoidFor`
- mobile/src/features/nutrition/domain/restriction-map.ts — documented avoid-tag integration point
- mobile/src/features/nutrition/application/meal-generator.ts — `excludeAvoidTags`, `buildPools`
- mobile/src/features/medical/domain/medical.types.ts — clinical restriction model (kept separate)

---

# Rejected Decisions

No rejected decisions documented yet.

---

# Superseded Decisions

No superseded decisions documented yet.

---

# ADR Maintenance Rules

* Never delete accepted ADRs.
* Never rewrite historical ADRs to hide previous decisions.
* If a decision changes, create a new ADR and mark the previous one as Superseded.
* Every major architectural change requires an ADR.
* Every new dependency with architectural impact requires an ADR.
* Every security-sensitive change requires an ADR.
* Every database strategy change requires an ADR.
* Every iCoach behavior change requires documentation and, when significant, an ADR.

---

## ADR-P015 — Workout Module (Phase 16)

Status: **Accepted** (2026-07-17, by project owner, as drafted). Acceptance is
documentation-only: it authorizes the Phase 16 slice plan and decisions
D1–D5 below, but changes no schema, code, or data. Implementation stays blocked
until each slice gets its own scoped authorization; the **next authorized slice
is Slice 1 only** (schema audit + `sync_seq` trigger verification +
movement-pattern mapping decision). See the Acceptance resolution at the end of
this ADR.
Date drafted: 2026-07-17
Date accepted: 2026-07-17
Relates to: the deterministic iCoach `TrainingPlan` engine, ADR-0006
(offline-first sync), ADR-0011 (health-data sensitivity), ADR-P001/P006
(field-level encryption), and ADR-P012 (catalog-identity precedent). Does not
touch ADR-P013 (nutrition sourcing) or ADR-P014 (dietary preferences).

> Documentation-only planning gate. No schema, migration, backend module,
> mobile UI, sync handler, exercise-catalog data, or dependency change has
> landed or is authorized. This gate defines the Phase 16 slice plan and the
> decisions to resolve before implementation; acceptance authorizes only the
> first slice, and each later slice needs its own scoped authorization.

### Context

Phase 15 (nutrition) is complete and stabilized (ADR-P014/FEATURE-006 done and
E2E-verified; ADR-P013 sourcing tracks closed/exhausted; `food-catalog@1.13.6`;
168/190 sourced, 22 gated residual). Phase 16 delivers the **Workout Module**:
an exercise catalog, user routines, and workout logging, all offline-first and
consuming the existing deterministic iCoach `TrainingPlan` — without recomputing
it or overriding medical restrictions.

### Current-state audit (findings)

**Postgres/Prisma schema — dormant, sync-shaped tables already exist:**
- `exercises` — global catalog (`createdBy = null`) + user custom
  (`createdBy = userId`); `name` unique, `muscleGroup`, `category`
  (`ExerciseCategory`: STRENGTH / CARDIO / FLEXIBILITY / BODYWEIGHT),
  `instructions`; SYNCED columns (`version`/`deletedAt`/`syncSeq`); reference
  data intended to sync to devices.
- `routines` — user-owned, client-generatable UUID, `name`/`description`; SYNCED.
- `routine_exercises` — denormalized `userId`, `routineId`, `exerciseId`,
  `order` (unique per routine), `targetSets`/`targetReps`/`targetWeightKg`;
  `exercise` `onDelete: Restrict`; SYNCED.
- `workout_logs` — user-owned, optional `routineId` (`onDelete: SetNull`),
  `name`/`notes`/`startedAt`/`finishedAt`; SYNCED.
- `workout_sets` — denormalized `userId`, `workoutLogId`, `exerciseId`,
  `setNumber`, `reps`, `weightKg`, `rpe`, `completed`, `notes`; SYNCED.
- All mirror the nutrition sync pattern: client-generatable UUIDs, denormalized
  `userId` for sync scoping, `version`/`deletedAt`/`deletedBy`/`syncSeq`, and
  `[userId, syncSeq]` indexes.

**iCoach training engine (`mobile/src/features/icoach/domain/training.ts`):**
`planTraining(fitnessLevel, goal, restrictionAnalysis, recovery?, daysPref?)`
→ `TrainingPlan { blocked, requiresMedicalClearance, intensity
(LOW/MODERATE/HIGH), rpeCap, daysPerWeek, excludedMovements: string[] }`.
`excludedMovements` is a sorted, deduped movement-token vocabulary (e.g.
`heavy_hinge`, `deep_squat`, `running`, `jumping`, `max_effort_lifts`) derived
from active restrictions; **medical caps have absolute priority** over goal and
recovery nudges. Deterministic; already the single source of truth.

**Key gap:** `exercises` carries only `muscleGroup` + `category` — there is **no
structured `movementPattern` / `equipment` / `bodyArea` / contraindication
field** to map catalog exercises onto the engine's `excludedMovements` tokens.
Wiring exercises to the `TrainingPlan` needs either (a) new additive `exercises`
columns (schema change) or (b) a bundled mobile-side exercise→movement-pattern
mapping (no schema change). **This is the central decision (D1/D2).**

**Sync-seq triggers must be audited:** the nutrition Slice 2A work found a
dormant table shipped without its `assign_sync_seq` trigger. All five workout
tables' triggers must be verified before pull/push works (a Slice 1 item).

### Decisions to resolve (the gate)

- **D1 — Schema sufficiency.** Are the dormant tables sufficient as-is, or is an
  ADR-approved **forward-only additive migration** needed to (i) add the
  movement-pattern/equipment/body-area/contraindication mapping to `exercises`
  and (ii) attach any missing `assign_sync_seq` triggers? *Recommendation:*
  Slice 1 audits and decides; expect a small additive migration only if the
  mapping is stored server-side.
- **D2 — Exercise catalog strategy.** A curated **built-in global catalog**
  (`createdBy = null`, synced read-only reference data) plus **user custom
  exercises** (`createdBy = userId`, user-scoped, synced). A controlled
  vocabulary for **movement patterns / equipment / body areas**, and a
  **contraindication mapping** linking each built-in exercise to zero-or-more
  engine movement tokens. Custom exercises are allowed but carry **no medical
  authority** — they default to "unmapped", are never auto-excluded, and show
  only a generic caution. The built-in catalog is a versioned in-repo artifact
  (like the food catalog); it is NOT an external-source sourcing problem (no
  USDA-style pinning needed).
- **D3 — Sync/conflict semantics.** `routines` / `routine_exercises` /
  `workout_logs` / `workout_sets` (and custom `exercises`) sync via the existing
  offline-first protocol (ADR-0006: client-UUID, `version`, per-entity
  conflict handling) using the same handler/registry pattern as
  `meal_items`/`dietary_preferences`. Global exercises are server-owned
  reference data pulled to devices (device-read-only). FK ordering on push:
  exercises → routine_exercises/workout_sets; routines → routine_exercises/
  workout_logs; workout_logs → workout_sets — unmet parents return the existing
  `DEPENDENCY_NOT_READY` retryable status (the `meal_items` precedent), never
  data loss.
- **D4 — Privacy / sensitivity stance.** Workout data (routines, logs, sets,
  RPE, workout notes) is **wellness data** — synced normally, **not**
  field-encrypted. **Injury/restriction and any medical data stay owned by the
  medical domain** (ADR-0011); the workout module never duplicates raw medical
  data — it consumes only the derived, redaction-safe `TrainingPlan`
  (`excludedMovements` are movement tokens, not diagnoses). Workout notes carry
  no medical claims; if scope later adds medical detail, follow the nutrition
  note-encryption precedent.
- **D5 — `TrainingPlan` consumption.** The workout module **reads** the
  deterministic `TrainingPlan` from the existing assessment (single source of
  truth) and **never** recomputes `intensity`/`rpeCap`/`daysPerWeek`/
  `excludedMovements` or overrides medical restrictions. The routine builder
  **flags (non-blocking, allergy-warning precedent)** exercises whose movement
  pattern ∈ `excludedMovements`, treats `rpeCap`/`daysPerWeek` as guidance, and
  **hard-surfaces** the `blocked` / `requiresMedicalClearance` states when the
  engine sets them.

### Proposed slice plan (indicative; each its own scoped authorization)

- **Slice 1 — Workout/exercise schema audit + ADR:** verify the dormant tables
  and `assign_sync_seq` triggers; resolve D1 (movement-pattern mapping location);
  forward-only additive migration only if required. *(Recommended first slice.)*
- **Slice 2 — Exercise catalog strategy + built-in catalog:** curated global
  exercises + movement-pattern/equipment/body-area vocabulary +
  contraindication→`excludedMovements` mapping; versioned in-repo artifact.
- **Slice 3 — Backend sync handlers** for routines / routine_exercises /
  workout_logs / workout_sets (+ custom exercises), registered like the
  nutrition handlers, with FK-ordering/dependency retry.
- **Slice 4 — Mobile repository/store foundation** (offline-first; no UI).
- **Slice 5 — Routine builder UI** (build/edit routines; exercise search/select;
  `excludedMovements` warnings).
- **Slice 6 — Workout logging UI** (start from a routine or ad-hoc; log
  sets/reps/weight/RPE; finish).
- **Slice 7 — iCoach `TrainingPlan` integration** surfaced in the workout UI
  (intensity/rpeCap/daysPerWeek guidance; blocked/clearance states).
- **Slice 8 — E2E validation** (Maestro: build routine → log workout → sync →
  training plan reflected), wired into `mobile-e2e.yml`.

### Out of scope until Accepted

Any schema/migration/backend/mobile/sync/exercise-catalog/dependency/deployment
change; exercise data import; and the implementation of the D1 mapping decision.

### Recommended first slice

**Slice 1** — the schema audit + trigger verification + movement-pattern mapping
decision. It resolves D1, unblocks every later slice, and is the lowest-risk
(audit plus, at most, one forward-only additive migration).

### Acceptance criteria (owner records the decision here)

Owner accepts the slice plan and: (a) the audit-first schema-sufficiency
approach (D1); (b) the built-in + custom exercise-catalog strategy (D2); (c) the
sync/conflict semantics reusing the nutrition pattern (D3); (d) the
wellness-vs-medical privacy stance — workout data is wellness, medical stays in
the medical domain, the module consumes only the derived `TrainingPlan` (D4);
and (e) the `TrainingPlan`-consumption rule — no recompute, no medical override
(D5). Acceptance authorizes **Slice 1 only**; each later slice needs its own
authorization. Until accepted, Phase 16 stays unimplemented.

#### Acceptance resolution (2026-07-17)

The project owner **accepted ADR-P015 as drafted**, explicitly approving the
Phase 16 Workout Module slice plan and all five decisions:

- **D1 — Schema sufficiency / audit-first:** ACCEPTED. The dormant tables are
  treated as sufficient pending a Slice 1 audit; a forward-only additive
  migration is authorized only if that audit requires it (movement-pattern
  mapping and/or missing `assign_sync_seq` triggers).
- **D2 — Exercise catalog + movement-pattern strategy:** ACCEPTED. Built-in
  global catalog + user custom exercises; controlled movement-pattern /
  equipment / body-area vocabulary; contraindication→`excludedMovements`
  mapping; custom exercises carry no medical authority.
- **D3 — Offline-first sync/conflict semantics:** ACCEPTED. Reuse the ADR-0006
  protocol and the nutrition handler/registry pattern; global exercises are
  device-read-only reference data; FK-ordered push with `DEPENDENCY_NOT_READY`
  retry.
- **D4 — Privacy/sensitivity stance:** ACCEPTED. Workout data is wellness
  (synced, not field-encrypted); medical/restriction data stays owned by the
  medical domain (ADR-0011); the module consumes only the derived,
  redaction-safe `TrainingPlan`.
- **D5 — Read-only `TrainingPlan` consumption:** ACCEPTED. The module reads the
  deterministic plan and never recomputes it or overrides medical restrictions;
  excluded-movement flags are non-blocking; blocked/clearance states are
  hard-surfaced.

**Scope of this acceptance is documentation-only** — no schema, migration,
backend, mobile, sync, exercise-catalog, dependency, or deployment change has
landed. **Phase 16 implementation is authorized but NOT started.** The **next
authorized slice is Slice 1 only** (schema audit + `sync_seq` trigger
verification + the movement-pattern mapping decision), and it does not begin
until it receives its own explicit go-ahead. Each subsequent slice (2–8)
likewise needs separate authorization. ADR-P013 is untouched.

#### Slice 1 Audit Resolution (2026-07-17)

Slice 1 (read-only schema audit + `sync_seq` trigger verification +
movement-pattern mapping decision) is complete. **No schema or migration change
resulted; this resolution is documentation-only.**

- **Postgres trigger audit — PASS.** All five workout tables (`exercises`,
  `routines`, `routine_exercises`, `workout_logs`, `workout_sets`) are in the
  init-migration (`20260703181824_init`) `assign_sync_seq()` trigger loop, so
  each already carries its `trg_<table>_sync_seq` BEFORE INSERT/UPDATE trigger
  and `chk_<table>_version` CHECK. **No missing trigger** — unlike nutrition's
  later-added `dietary_preferences`, these shipped in the init migration.
  **No forward-only migration is required.**
- **Mobile SQLite audit — PASS.** `001-initial.ts` creates all five tables:
  `exercises` on `CATALOG_COLS` (device-read reference data, `sync_status`
  default `synced`); `routines`/`routine_exercises`/`workout_logs`/
  `workout_sets` on `SYNCED_COLS` (id PK, `user_id` FK → `local_user`,
  `created_at`/`updated_at`, `version` CHECK ≥ 1, `deleted_at`/`deleted_by`,
  `sync_status` CHECK). Entity indexes + per-table dirty indexes present; row
  types in `types.ts` match. The mobile `order_index` ↔ Postgres `order`
  divergence is intentional and documented in the migration.
- **Consistency — PASS.** Shape matches the established nutrition/medical/
  profile pattern (mobile `sync_status` ↔ Postgres `sync_seq` trigger;
  client-generatable UUIDs; denormalized `user_id` scoping).

**D1 resolved: the dormant tables are sufficient as-is — no schema change or
migration in Phase 16 for sync mechanics.**

- **Movement-pattern mapping — Option C (hybrid) adopted**, concretizing the
  already-accepted D2: built-in exercises get their movement-pattern /
  equipment / body-area attributes and their contraindication →
  `excludedMovements` mapping from a **versioned, in-repo bundled artifact**
  (the food-catalog precedent), matched to the engine's `excludedMovements`
  tokens by a pure/deterministic function; **custom exercises are neutral by
  default** (unmapped, never auto-excluded, generic caution only — they carry
  no medical authority). **No columns are added to `exercises`.** (Option A —
  structured `exercises` columns — is explicitly NOT taken; it remains a future
  additive option only if server-side movement-pattern querying is ever needed,
  and would not block Option C.)

**No Slice 1B is required** (no migration). The next authorized slice is
**Slice 2** (exercise catalog strategy + built-in catalog + the bundled
movement-pattern/contraindication mapping artifact), pending its own explicit
go-ahead. No backend handler, mobile repository/store, UI, or catalog data was
created in Slice 1.

#### Slice 3B Resolution — Custom-exercise push + owner-scoped name uniqueness (2026-07-21)

Slice 3B (custom user-owned exercise push) is implemented, resolving the item
deferred by Slice 3. It required the **one schema decision** left open at
Slice-1 audit — the `exercises.name` uniqueness policy — which the project owner
resolved by **accepting Option 1** (owner-scoped uniqueness via a forward-only,
data-safe migration). This resolution is code + a single additive migration; it
does **not** touch ADR-P013, the nutrition catalog, dependencies, or deployment.

- **Name-uniqueness policy (accepted).** The former **global** `uq_exercises_name`
  is replaced by owner-scoped uniqueness:
  - built-in / global names (`created_by IS NULL`) stay globally unique among
    the catalog — **partial** unique index `uq_exercises_global_name`
    (`(name) WHERE created_by IS NULL`);
  - custom names are unique **per owner** — composite unique
    `uq_exercises_created_by_name` (`(created_by, name)`);
  - different users may use the same custom name, and a custom exercise may
    reuse a built-in name. Names are normalized (trim + collapse internal
    whitespace, case preserved) identically on client and server so a name
    unique locally is unique on the server.
- **Migration (forward-only, additive, data-safe).**
  `20260721120000_workout_custom_exercise_name_scope`: drops `uq_exercises_name`;
  adds `uq_exercises_created_by_name`, the partial `uq_exercises_global_name`,
  and `idx_exercises_created_by_syncseq` (custom incremental-pull cursor). Not
  destructive — it only re-scopes uniqueness; existing rows are built-ins with
  globally-unique names, so no new index can conflict. The partial unique is
  reviewed raw SQL (Prisma cannot express the `WHERE` predicate — same pattern
  as `uq_foods_catalog_key_revision`); `schema.prisma` carries the
  Prisma-expressible composite unique + index and drops the `@unique` on `name`.
  **`deleted_by` is intentionally NOT added** (the `exercises` catalog table has
  never carried it — soft-delete records only `deleted_at`, consistent with the
  mobile SQLite catalog shape). The `sync_seq` trigger already covers
  `exercises` (init migration), so no trigger change.
- **Backend.** New `ExerciseSyncHandler` (`entityType = "exercises"`) registered
  in `WorkoutModule`; repository CRUD scoped by `created_by = userId` (writes use
  `updateMany` with `created_by` scoping as defense-in-depth). `created_by` is
  always assigned from the authenticated user on CREATE (never the payload), so
  cross-user writes are impossible; owner-scoped `getServerState` makes any
  UPDATE/DELETE of a built-in or another user's exercise a pipeline `NOT_FOUND`.
  Free-text `instructions` are redacted from conflict snapshots
  (`redactForConflict`). The `routine_exercises`/`workout_sets` handlers already
  accepted an owner's custom exercise and return retryable `DEPENDENCY_NOT_READY`
  for a not-yet-synced custom exercise — unchanged.
- **Mobile.** New `exercise.repository.ts` (local-first write + `exercises`
  enqueue in the same transaction, per-owner duplicate validation, soft-delete
  via `deleted_at` only, pull applier + `markConflict`), wired through
  service/store; the `exercises` applier is registered. The child-FK guard
  (`ensureExerciseReference`) now seeds a built-in **or** verifies an owned
  active custom exercise, rejecting an unknown id so a missing custom exercise
  fails safely. No SQLite migration was needed — the local `exercises` table
  already carries `created_by`.
- **Privacy / iCoach.** Workout data stays wellness (synced, not
  field-encrypted); custom exercises carry **no medical authority** and remain
  neutral/unmapped in the deterministic exclusion matcher (D2/D4/D5 unchanged) —
  no `TrainingPlan` recompute.
- **No UI** was added (persistence + sync only). A custom-exercise builder UI,
  if wanted, is a separate future slice.

**Validation:** `prisma validate` PASS; API typecheck/lint PASS; API workout +
sync tests PASS; mobile typecheck PASS; mobile workout tests PASS. Live-Postgres
application of the migration (and the DB-enforced cross-user / built-in-reuse
allowances) should be run on a disposable database before merge. **ADR-P013 is
untouched.**

### Slice 9 UI Resolution (2026-07-21) — custom-exercise library + picker integration

**Status:** Implemented as a UI-only follow-up to Slice 3B; no schema/backend
sync protocol/dependency/ADR-P013/nutrition change.

**Decision applied:** custom exercises are exposed through a dedicated
session-guarded **Exercise library** surface plus inline quick-create from the
routine-builder and workout-log pickers. This keeps user-owned exercise
management in one place while allowing users to stay in flow when building a
routine or logging a set.

**Accepted UI behavior:**

- `/exercises` shows a user-owned custom-exercise manager and a read-only view
  of the built-in exercise catalog.
- Routine and workout-log pickers now group options as **Built-in** and **My
  exercises**. Pending custom exercises are usable immediately because writes
  remain local-first and sync asynchronously.
- Custom exercises remain **iCoach-neutral**: they are not mapped to movement
  restrictions, are never auto-excluded, and never recompute or override the
  deterministic `TrainingPlan`. The UI surfaces a non-medical caution directing
  the user to follow provider guidance.
- Duplicate-name UX mirrors Slice 3B's owner-scoped uniqueness: the form
  normalizes names before submit, catches in-memory owner duplicates inline, and
  still relies on the repository/database as the authoritative race-condition
  guard.
- Delete remains non-destructive soft-delete. Existing routines/logs keep their
  references; deleted or not-yet-loaded custom exercises render the accepted
  `"(removed exercise)"` fallback. No name snapshot is added in this slice.

### Slice 10 E2E Coverage (2026-07-21) — custom-exercise UI flow

**Status:** Authored, wired, and **cloud E2E verified green (2026-08-03)**.
GitHub `mobile-e2e` run `30821179350` (PR head `52fdaf1`) ran the latest
finished EAS `e2e` APK — build `b31e7c6d-1e26-4d82-8253-15f828ed4883`, built
from commit `52fdaf1` (== PR head) — on the CI Android emulator against a
disposable Postgres + live NestJS API. The full chain
`registration → onboarding-loop → medical-management → workout-training-plan →
workout-custom-exercise` passed with zero FAILED steps, superseding the earlier
LOCAL-only run (2026-07-22). PR #8 remains unmerged pending owner review/merge.

**Coverage authored:** `mobile/.maestro/workout-custom-exercise.yml` runs after
`workout-training-plan.yml` on the persisted onboard session. It covers
Dashboard → Exercise library, create/edit of a user-owned custom exercise, use
from both the routine-builder and workout-log pickers, non-medical
iCoach-neutral copy, soft-delete with active-routine warning, and the accepted
`"(removed exercise)"` fallback for historical routine references.

**Scope:** the Maestro flow + `mobile-e2e` wiring, plus two E2E-surfaced product
fixes carried on the PR branch — `AppButton` 44×44 minimum touch target and
`FormField` opt-in `selectTextOnFocus` (used by `CustomExerciseForm`) — and an
SDK 57 package alignment (`package.json`/lock) that restored the Expo doctor +
bundle-export CI gate. No schema, backend, sync protocol, nutrition/catalog, or
ADR-P013 change.

**Expo doctor exclusions (2026-08-03):** the ten SDK-57 packages whose upstream
patch recommendations later drifted ahead of the installed set (`expo`,
`expo-router`, `expo-constants`, `expo-system-ui`, `@expo/ui`, `jest-expo`,
`react-native`, `react-native-reanimated`, `react-native-worklets`,
`eslint-config-expo`) are listed under `expo.install.exclude` in
`mobile/package.json`. These exclusions are intentional: they preserve the exact
dependency/runtime set already cloud-verified by `mobile-e2e` run `30821179350`
(APK `b31e7c6d` from `52fdaf1`), with no `package-lock.json` or runtime change.
Full SDK-57 patch re-alignment is deferred because npm cannot upgrade these
packages minimally — it requires a from-scratch lockfile regeneration that also
moves unrelated dependencies. This note records an intentional gate exclusion
only; it does **not** assert any new runtime verification and leaves the existing
cloud verification above unchanged.

**Amendment (S3, 2026-11-17, owner scope "stay on SDK 57, `expo install
--check`"):** the deferred SDK-57 patch re-alignment is done. `npm audit fix`
moved `expo` (57.0.33) and `expo-router` (57.0.31) within their ranges. The rest
of the set was raised to the versions SDK 57 bundles: `@expo/ui`,
`expo-constants`, `expo-image`, `expo-linking`, `expo-system-ui`,
`react-native-reanimated` 4.5.1, `react-native-worklets` 0.10.1 and
`eslint-config-expo`. `react-native` 0.86.3 and `jest-expo` already matched.
`expo.install.exclude` now lists only `expo-sqlite`, which BUG-052 keeps
pinned at exactly 57.0.4. `expo install --check` and the pinned expo-doctor
both pass. Runtime evidence is on the S3 PR.

**Still deferred:** richer custom-exercise medical mapping remains a separate
future decision. Built-in catalog mappings remain the only source used for
deterministic excluded-movement warnings.

---

## ADR-P016 — Progress Monitoring (Phase 17)

Status: **Accepted** (2026-08-03, by project owner, as drafted with D1–D6
accepted). Acceptance is documentation-only: it authorizes the Phase 17 slice
plan and decisions D1–D6 below, but changes no schema, code, package, or data.
Implementation stays blocked until each slice gets its own scoped authorization;
the **next authorized slice is Slice 1 only** (audit — see the Acceptance
resolution at the end of this ADR). All six decisions are accepted = Option A.
**No schema, migration, backend module, mobile code, sync handler, UI,
dependency, or charting library has landed or is authorized by this acceptance.**
Date drafted: 2026-08-03
Date accepted: 2026-08-03
Date D1 accepted: 2026-08-03
Date D2 accepted: 2026-08-03
Date D3 accepted: 2026-08-03
Date D4 accepted: 2026-08-03
Date D5 accepted: 2026-08-03
Date D6 accepted: 2026-08-03
Relates to: ADR-0006 (offline-first sync), ADR-0011 (health-data sensitivity),
ADR-P001/P006 (field-level encryption), ADR-P010 (monitoring), and the
deterministic iCoach engine (`mobile/src/features/icoach/domain`). Reuses the
Phase 15/16 sync precedents (client-generatable UUIDs, denormalized `userId`,
`version`/`deletedAt`/`syncSeq`, `EntitySyncHandler` backend + `EntityApplier`
mobile). Does not touch ADR-P013/P014 (nutrition sourcing/preferences) or
ADR-P015 (workout module) beyond read-only consumption of workout volume.

> Documentation-only planning gate. No code or schema change is authorized. This
> gate defines the Phase 17 slice plan and the decisions to resolve before
> implementation.

### Context

Phase 16 (Workout Module, ADR-P015) is complete, cloud-verified, and merged.
Phase 17 delivers **Progress Monitoring**: user body metrics over time, weekly
progress snapshots, and trend/dashboard views — offline-first, deterministic,
and privacy-respecting. The constitution lists "physical progress monitoring"
and "dashboard analytics" as core v1 scope.

### Current-state audit (findings)

**Dormant, sync-shaped tables already exist in BOTH stores** — no new tables are
required for the base metrics:
- **`body_weights`** (Postgres `BodyWeight` + mobile SQLite): `weight_kg` (>0),
  `date`, `notes`; SYNCED columns; `UNIQUE(user_id, date)`; mobile has a
  `sync_status` dirty index → **user-entered, client-push** metric.
- **`body_measurements`** (Postgres `BodyMeasurement` + mobile SQLite): `date`,
  `body_fat_pct`, `waist_cm`, `hip_cm`, `chest_cm`, `left_arm_cm`,
  `right_arm_cm`, `neck_cm`, `notes`; SYNCED; `UNIQUE(user_id, date)`; mobile
  dirty index present → **user-entered, client-push**.
- **`progress_snapshots`** (Postgres `ProgressSnapshot` + mobile SQLite):
  `week_start`, `avg_weight_kg`, `total_volume_kg`, `avg_calories`,
  `workout_count`, `is_deload_week`; SYNCED; `UNIQUE(user_id, week_start)`.
  Postgres id is `@default(uuid())` (server-side) and the mobile table has **no**
  dirty index → the dormant design implies a **server-computed weekly rollup**,
  pull-only to devices. This conflicts with offline-first + on-device
  determinism and is the central decision (D2).

**Sync-seq triggers present:** the backend `init` migration's dynamic trigger
loop already includes `body_weights`, `body_measurements`, and
`progress_snapshots`, so `assign_sync_seq` fires on all three (unlike the
dietary-preferences dormant-table gap). Slice 1 should still verify against a
disposable Postgres, but evidence shows coverage.

**Overlap with the medical domain (ADR-0011):** `MedicalEvaluation` (highest
sensitivity, encrypted doctor notes/conditions/medications, append-only) already
captures `weight_kg`, `body_fat_pct`, `muscle_mass_kg` as part of a periodic
*clinical* evaluation. The dormant `body_weights`/`body_measurements` tables are
plaintext wellness tables for *high-frequency* self-tracking. The relationship
(duplication vs. distinct sources; whether trends read wellness data,
medical data, or both) is a central decision (D1).

**iCoach + dashboard:** the deterministic engine already emits a `TrainingPlan`
and the schema carries a `recommendations` table (rule-versioned outputs). No
charting library is present in the mobile app today.

### Decisions to resolve (owner)

- **D1 — Body-metric source of truth & medical overlap (KEY / likely
  escalation).** Today the dashboard iCoach adapter
  (`mobile/src/features/dashboard/application/icoach-adapter.ts`) already reads
  weight/body-fat from the **medical** `medical_evaluations` table — the dormant
  `body_weights`/`body_measurements` tables are unused. Phase 17 must decide
  whether to (a) **activate** the dedicated wellness tables as the source of
  truth for self-tracked trends (roadmap dependency intent; plaintext/synced like
  workout data), keeping `MedicalEvaluation` medical/encrypted and untouched with
  no automatic copying (trends may optionally overlay clinical points read-only),
  or (b) **reuse** `medical_evaluations` for trends (adapter precedent, but
  medical/encrypted/append-only and clinically framed). Proposed: (a), with a
  clear wellness-vs-medical privacy boundary. Confirm classification and whether
  body composition is wellness (plaintext) or medical/encrypted (defers to
  ADR-P001).
- **D2 — Snapshot computation locus.** Server-computed rollup (as the dormant
  design implies) vs **on-device deterministic** weekly rollup. Proposed:
  compute snapshots **on-device deterministically** (mirroring the `TrainingPlan`
  engine — offline-first, reproducible, versioned), persisted to
  `progress_snapshots` and pushed; the server may recompute identically for
  verification. Requires adding a mobile dirty index for the table (forward-only
  migration).
- **D3 — Charting approach.** Prefer a **lightweight/native** renderer
  (`react-native-svg`-based, hand-rolled sparklines/line charts) over a heavy
  charting framework. Any new dependency needs its own ADR note.
- **D4 — v1 trend metric scope.** Proposed v1: body-weight trend, body-fat/waist
  trend, weekly training volume (from `workout_sets` `reps × weight_kg`), average
  daily calories (from nutrition logs), and workout frequency. Confirm the set.
- **D5 — iCoach interaction.** Progress data may *feed* the deterministic engine
  (e.g., `is_deload_week`, plateau detection) but progress monitoring must never
  recompute the `TrainingPlan` or override medical restrictions; any progress
  recommendations are deterministic, rule-versioned, and explainable.
- **D6 — Conflict/duplicate semantics.** `UNIQUE(user_id, date)` /
  `(user_id, week_start)` — define offline conflict handling (last-write-wins by
  `version`, or reject/merge duplicate-date entries) consistent with ADR-0006.
  - **Resolved (implementation, 2026-08-07 — Phase 20 B6 / BUG-005):** repeated
    same-`(user_id, date)` `body_weights` / `body_measurements` entries **merge
    via id-stable upsert** — the existing active row is UPDATED in place (same
    client UUID, `version+1`, enqueue an `UPDATE` op), never a duplicate INSERT.
    This is **last-write-wins by `version`** per ADR-0006 and matches the already-
    shipped `progress_snapshots` `(user_id, week_start, rule_version)` upsert
    precedent. No schema/migration change (the `UNIQUE` constraint stays; the
    repository resolves same-date rows before writing). The check is owner-scoped,
    so it never overwrites another user's data.

### D1 decision gate — body-metric source of truth (drafted 2026-08-03; owner acceptance PENDING)

> ADR-P016 remains **Proposed**. This subsection records the recommended
> resolution of D1 for owner review. It is **not accepted** and authorizes **no
> implementation**; the owner sign-off line below is intentionally unchecked.

**Question.** Where do self-tracked body metrics (weight, body-fat, waist/hip/
chest/arm/neck) live for Progress Monitoring, given that today the dashboard
iCoach adapter reads weight/body-fat from the **medical** `medical_evaluations`
table and the dedicated wellness tables (`body_weights`, `body_measurements`) sit
dormant?

**Option A — Activate the dormant wellness tables as the Progress source of
truth; keep `medical_evaluations` medical-only. (RECOMMENDED.)**
- *Tradeoffs:* clean domain separation and a purpose-built model for frequent
  self-tracking (one row per date, cheap trend queries via `[user_id, sync_seq]`
  + `UNIQUE(user_id, date)`); the one-time cost is wiring a new `progress`
  feature. The dashboard adapter's current weight read stays on
  `medical_evaluations` and is unaffected until a later, separately-authorized
  slice optionally overlays wellness points read-only.
- *Privacy boundary:* body metrics are classified **wellness** (plaintext,
  synced like workout data), kept out of the encrypted medical domain
  (ADR-0011/P006). This preserves least-privilege and a crisp HIPAA/GDPR boundary
  — routine weigh-ins are not commingled with doctor notes / conditions /
  medications, and are not subject to the medical append-only + erasure semantics
  (ADR-P011).
- *Offline-first:* `body_weights`/`body_measurements` already carry `SYNCED_COLS`
  and per-table dirty indexes — local-first writes + `pending` sync + soft-delete
  drop straight into the established ADR-0006 pipeline; no new mechanism.
- *iCoach:* the deterministic progress engine reads wellness body metrics +
  workout volume + calories; medical restrictions continue to come from the
  medical domain unchanged and retain absolute priority. Cleanest input boundary.
- *Migration impact:* **none required to activate** — both stores already have
  the tables with triggers/indexes present. (A `progress_snapshots` mobile dirty
  index is a separate D2 concern, not D1.)

**Option B — Reuse `medical_evaluations` for progress. (NOT recommended.)**
- *Tradeoffs:* no new tables, and the adapter already reads it — but the model is
  a periodic *clinical* evaluation (BP, HR, sleep, stress, encrypted notes),
  append-only, and ill-suited to frequent weigh-ins.
- *Privacy boundary:* **widens exposure of medical-classified data** into
  progress/dashboard trend surfaces and couples wellness trends to encryption and
  medical-erasure semantics — the opposite of least-privilege. Main reason to
  reject.
- *Offline-first / iCoach:* workable but forces routine self-tracking through the
  heavier encrypted medical path and blurs domain ownership.
- *Migration impact:* none, but leaves the dormant wellness tables as permanent
  dead schema.

**Option C — Hybrid: mirror `medical_evaluations` body fields into the wellness
tables. (Possible later, not v1.)**
- *Tradeoffs:* a single trend view spanning clinical + self-tracked points, at
  the cost of a copy/derivation path, dedup, and source-of-truth ambiguity
  (which row wins on the same date?).
- *Privacy/iCoach:* re-introduces medical→wellness data flow that must be
  explicitly justified; defer until the base wellness path (A) exists.
- *Migration impact:* needs a deterministic mirror/derivation mechanism — extra
  complexity not warranted for v1.

**Option D — Defer.** Leaves Phase 17 without a data source; only choose if the
wellness-vs-medical classification itself is contested.

**Recommendation: Option A.** It is the only option that keeps the wellness and
medical domains cleanly separated, honors privacy-by-design/least-privilege, uses
the offline-first pipeline as-is with zero migration to activate, and gives the
deterministic iCoach a clean input boundary while leaving medical restrictions
authoritative. Options C/D remain open for a future decision; B is rejected on
privacy/domain-coupling grounds.

**Scope of accepting D1=A (when authorized):** classifies `body_weights`/
`body_measurements`/`progress_snapshots` as the wellness Progress source of truth
and `medical_evaluations` as medical-only; it does **not** resolve D2–D6, change
any code/schema, or authorize a slice. Slice 1 (audit) remains the first
separately-authorized step.

- [x] **Owner accepts D1 = Option A** (accepted 2026-08-03 by project owner;
      records the decision in this ADR; implementation still gated per-slice).

**D1 ACCEPTED (2026-08-03, by project owner) = Option A.** The wellness tables
`body_weights` / `body_measurements` / `progress_snapshots` are the Progress
Monitoring source of truth; `medical_evaluations` remains the medical/doctor
evaluation source of truth and is untouched. This records the source-of-truth
and wellness-vs-medical classification only. **ADR-P016 overall remains
Proposed** pending D2–D6; D2–D6 are unresolved; no code/schema change is made and
no slice is authorized (Slice 1 audit remains the first separately-authorized
step).

### D2 decision gate — snapshot computation locus (drafted 2026-08-03; owner acceptance PENDING)

> ADR-P016 remains **Proposed**. This subsection records the recommended
> resolution of D2 for owner review. It is **not accepted** and authorizes **no
> implementation**; the owner sign-off line below is intentionally unchecked.
> Builds on the accepted D1 = Option A (wellness tables are the source of truth).

**Question.** Where are the weekly `progress_snapshots` rollups (`avg_weight_kg`,
`total_volume_kg`, `avg_calories`, `workout_count`, `is_deload_week`) computed —
on-device, on the server, or both? The dormant schema hints at server-side
(`ProgressSnapshot.id` is server-`@default(uuid())` and the mobile table has no
dirty index), but that predates D1 and conflicts with offline-first + on-device
determinism.

**Option A — On-device deterministic computation, persisted locally, then
synced. (RECOMMENDED for v1.)** The mobile app computes each snapshot
deterministically from the D1 wellness source tables plus on-device workout
volume (`workout_sets`) and calories (`sumDailyTotals`); rows are written to
`progress_snapshots` and synced through the existing offline-first pipeline. The
backend accepts synced snapshots and may validate shape/`version`/rule-version
but does **not** recompute them in v1.
- *Offline-first:* full functionality with no connectivity — snapshots appear
  immediately, consistent with the 48-hour offline mandate.
- *Determinism:* identical local inputs + rule version → identical snapshot
  (mirrors the `TrainingPlan` engine); reproducible and explainable.
- *Sync/conflict:* snapshots flow through ADR-0006 like any owned row; needs a
  `progress_snapshots` mobile dirty index (forward-only migration) and a push
  applier. Same-`week_start` conflicts resolve by the D6 rule; because outputs
  are deterministic from synced inputs, divergence is unlikely.
- *Privacy/security:* stays within the wellness domain; no medical data crosses
  into the computation; least-privilege preserved.
- *iCoach boundary:* the deterministic progress engine owns the rollup; medical
  restrictions remain authoritative and are never recomputed here.
- *Testability:* pure rollup function unit-tested to icoach-domain thresholds
  with fixed-input/fixed-output vectors — the strongest determinism story.
- *Migration/schema impact:* additive only — a mobile dirty index for
  `progress_snapshots`; backend Prisma model + triggers already exist; no
  destructive change.
- *UX responsiveness:* instant, local; no round-trip.
- *Future scalability:* server-side reconciliation/analytics can be added later
  as a separate amendment without reworking the client contract.

**Option B — Server-computed snapshots only. (Not recommended for v1.)**
- *Offline-first:* breaks the mandate — no trends until the device syncs and the
  server computes; poor first-run/offline UX.
- *Determinism:* centralized, but requires the server to hold an identical rule
  engine; client/server rule-version drift risk.
- *Privacy/iCoach:* pushes the analytics engine server-side, away from the
  on-device deterministic model the project centers on.
- *Migration/schema:* needs a backend compute job/worker (BullMQ) — heavier,
  and leaves the mobile pipeline unused for this entity.
- *Scalability:* good for heavy cross-user analytics, but premature for v1.

**Option C — Hybrid: device computes provisional snapshots; server reconciles
canonical later. (Possible later, not v1.)**
- Best long-term story (fast local UX + authoritative server rollups) but doubles
  the compute surface, adds provisional-vs-canonical reconciliation and
  conflict/versioning complexity, and requires the same server engine as B.
  Defer until a concrete need (e.g. cross-device canonical analytics) exists.

**Option D — Defer.** Leaves the snapshot pipeline undefined; only choose if the
compute-locus question is genuinely contested.

**Recommendation: Option A for v1.** It is the only option that honors
offline-first and the on-device deterministic model end-to-end, keeps the
wellness/medical and iCoach boundaries clean, is additive-only in schema (a
single mobile dirty index), and gives the strongest testability. The backend
still validates and stores; server-side recomputation/reconciliation (Option C)
remains open as a future amendment if cross-device canonical analytics is needed.

**Scope of accepting D2=A (when authorized):** fixes the snapshot compute locus
as on-device deterministic with sync + server validation (no server recompute in
v1); it does **not** resolve D3–D6, change any code/schema, or authorize a slice.
D6 (duplicate/conflict semantics) and the deterministic date-boundary definition
(`week_start`, timezone) must still be resolved before Slice 4.

- [x] **Owner accepts D2 = Option A** (accepted 2026-08-03 by project owner;
      records the decision in this ADR; implementation still gated per-slice).

**D2 ACCEPTED (2026-08-03, by project owner) = Option A.** Progress snapshots are
computed **on-device deterministically** for v1 from the accepted D1 wellness
source tables and allowed local inputs, persisted to `progress_snapshots`, and
synced offline-first; the backend validates shape/`version` and accepts synced
snapshots but does **not** recompute v1 snapshots. Future server
reconciliation/hybrid behavior (Option C) is deferred to a future amendment. This
records the compute-locus decision only. **ADR-P016 overall remains Proposed**
pending D3–D6; D3–D6 are unresolved; no code/schema change is made and no slice is
authorized (Slice 1 audit remains the first separately-authorized step). D6
(duplicate/conflict semantics) and the deterministic `week_start`/timezone
boundary must still be resolved before Slice 4.

### D3 decision gate — Progress charting approach (drafted 2026-08-03; owner acceptance PENDING)

> ADR-P016 remains **Proposed**. This subsection records the recommended
> resolution of D3 for owner review. It is **not accepted** and authorizes **no
> implementation**; the owner sign-off line below is intentionally unchecked.

**Question.** How does Progress Monitoring v1 render trends (body-weight,
body-fat/waist, weekly volume, calories, workout frequency)? The mobile app has
**no charting dependency today** — the only presentation primitives are
`AppText`, `Card`, `Banner`, `AppButton` from `@/shared/presentation`, and the
roadmap risk note already calls for "charting without adding a heavy UI
framework."

**Option A — Lightweight in-house/native chart primitives for v1. (RECOMMENDED.)**
Build simple deterministic trend visuals (line / bar / sparkline) from existing
React Native primitives and design-system tokens; no new charting dependency;
accessible text labels/summaries so content is never visual-only; keep the visual
set limited to what body metrics and weekly snapshots need.
- *Tech stack / dependency policy:* no new dependency — honors "avoid unnecessary
  dependencies" and needs no ADR dependency approval (`02_TECH_STACK.md`).
- *Offline-first:* renders purely from local data with no runtime asset/network
  need.
- *Accessibility:* first-class — every chart pairs with an accessible
  label/summary and the underlying values are available as text (supports the
  light/dark + a11y mandates in `08_UI_UX.md`); not visual-only.
- *Performance:* minimal footprint, no heavy render engine; small datasets
  (weekly points) render trivially.
- *Design-system consistency:* built from tokens/primitives, so visuals match the
  rest of the app by construction.
- *Testability:* pure, deterministic components (fixed data → fixed output);
  unit/component-testable with RNTL like other presentation code.
- *Maintenance risk:* low external risk (no third-party upgrade/deprecation
  treadmill); the cost is owning a small amount of drawing code.
- *E2E reliability:* Maestro asserts on the accessible text summaries/values, not
  fragile pixel canvases — more robust flows.
- *Future extensibility:* if advanced charting is later needed, a third-party
  dependency can be proposed then via its own ADR (Option B as a future step),
  without blocking v1.

**Option B — Add a third-party charting dependency now. (Not recommended for v1.)**
- *Tradeoffs:* rich chart types out of the box, but adds a dependency (approval +
  `02_TECH_STACK.md`/ADR), bundle weight, and upgrade/deprecation risk; many RN
  charting libs pull native modules (Skia/SVG/Reanimated) that complicate the
  managed-Expo build and EAS/E2E. Premature for the small v1 visual set.
- *Accessibility/E2E:* canvas-based renderers are often screen-reader-opaque and
  hard to assert in Maestro without extra labeling work anyway.

**Option C — Text/table-first trends only; defer charts. (Fallback.)**
- *Tradeoffs:* simplest and fully accessible, but weaker UX for trend perception;
  acceptable as a stop-gap if visuals slip, though Option A already delivers
  accessible visuals at low cost.

**Option D — Defer.** Leaves the trend-presentation approach undefined; only
choose if the visualization approach is genuinely contested.

**Recommendation: Option A for v1.** It respects the dependency policy (no new
dep), is fully offline-first and accessible (values exposed as text, not
visual-only), matches the design system, is deterministic and testable, and
yields more reliable E2E than a canvas library — while leaving the door open to a
separate third-party charting ADR (Option B) if advanced needs emerge. Option C
remains a fallback; D only if contested.

**Scope of accepting D3=A (when authorized):** fixes the v1 charting approach as
lightweight in-house/native primitives with accessible summaries and **no new
charting dependency**; it does **not** resolve D4–D6, change any code/schema, add
any package, or authorize a slice.

- [x] **Owner accepts D3 = Option A** (accepted 2026-08-03 by project owner;
      records the decision in this ADR; implementation still gated per-slice).

**D3 ACCEPTED (2026-08-03, by project owner) = Option A.** Progress Monitoring v1
renders trends with **lightweight in-house/native React Native chart primitives**
built from existing primitives and design-system tokens; **no new charting
dependency** is added in v1. Charts are limited to simple line/bar/sparkline
visuals for body metrics and snapshots, and each pairs with accessible text
summaries/labels so progress information is never visual-only. Advanced charting,
if later needed, requires a separate dependency decision/ADR. This records the
charting approach only. **ADR-P016 overall remains Proposed** pending D4–D6;
D4–D6 are unresolved; no code/schema/package change is made and no slice is
authorized (Slice 1 audit remains the first separately-authorized step).

### D4 decision gate — v1 trend metric scope (drafted 2026-08-03; owner acceptance PENDING)

> ADR-P016 remains **Proposed**. This subsection records the recommended
> resolution of D4 for owner review. It is **not accepted** and authorizes **no
> implementation**; the owner sign-off line below is intentionally unchecked.

**Question.** Which metrics ship in Progress Monitoring v1? All must be
computable **deterministically, offline, from existing local data** (per accepted
D1 wellness tables + D2 on-device snapshots), rendered with D3 lightweight
visuals + accessible summaries.

**Option A — Focused v1 metric set. (RECOMMENDED.)**
- *Required / primary:* **body-weight trend**, **waist trend**, and the **weekly
  progress snapshot summary** (`avg_weight_kg`, `total_volume_kg`, `avg_calories`,
  `workout_count`, `is_deload_week`).
- *Optional, shown only when the data exists:* **body-fat %**; other
  `body_measurements` already in the table (**chest / hip / arm / neck**);
  **workout volume/adherence** summary from `workout_sets` (`Σ weight×reps`) +
  `workout_logs`; **nutrition adherence** summary **only if** existing local
  nutrition logs/targets provide deterministic inputs (`sumDailyTotals` over
  synced `meal_items`).
- *Explicitly excluded from v1:* medical-evaluation trend charts; diagnostic/
  clinical interpretation; predictive body-composition claims; complex analytics
  needing new dependencies or backend ML/AI; and any metric that cannot be
  computed deterministically offline from existing local data.
- *Rationale by criterion:* **user value** — the metrics users check most, up
  front, with more shown as data accrues; **data availability** — every primary
  metric maps to an existing column/source; **offline determinism** — all
  computable on-device from local data (honors D2); **privacy** — stays wellness,
  medical-evaluation trends explicitly excluded (honors D1 boundary); **iCoach**
  — feeds only deterministic snapshot fields (`is_deload_week` etc.), never
  overrides medical (defers detail to D5); **UI complexity** — small, bounded set
  fits D3 primitives; **testability** — each metric a pure fixed-input/output
  function; **E2E reliability** — few, stable, text-summarized surfaces;
  **launch readiness** — smallest coherent set that delivers the Phase 17 value.

**Option B — Broad metric dashboard now. (Not recommended.)** Maximizes surface
area but inflates UI/test/E2E scope, risks metrics without deterministic local
inputs, and delays launch; better delivered incrementally after v1.

**Option C — Body metrics only; defer workout/nutrition adherence. (Fallback.)**
Simplest, but omits the volume/adherence signal that makes progress actionable
and that `progress_snapshots` already models; acceptable as a reduced fallback if
workout/nutrition inputs prove non-deterministic in the Slice 1 audit.

**Option D — Defer.** Leaves v1 scope undefined; only if the metric set is
genuinely contested.

**Recommendation: Option A.** It is the smallest coherent set that delivers real
progress value while every metric stays deterministic, offline-capable, and
within the wellness/privacy boundary — with optional metrics gated on data
availability and clear v1 exclusions to protect launch readiness. Option C is the
reduced fallback if the audit finds workout/nutrition inputs non-deterministic; B
and D are not recommended.

**Scope of accepting D4=A (when authorized):** fixes the v1 metric set (primary +
data-gated optional + explicit exclusions); it does **not** resolve D5–D6, change
any code/schema, add any package, or authorize a slice. Whether the optional
workout/nutrition summaries make v1 depends on the Slice 1 audit confirming
deterministic local inputs.

- [x] **Owner accepts D4 = Option A** (accepted 2026-08-03 by project owner;
      records the decision in this ADR; implementation still gated per-slice).

**D4 ACCEPTED (2026-08-03, by project owner) = Option A.** The v1 metric set is
focused: **primary/required** = body-weight trend, waist trend, and the weekly
progress-snapshot summary; **optional (only when deterministic local data
exists)** = body-fat %, other `body_measurements` (chest/hip/arm/neck), workout
volume/adherence from `workout_logs`/`workout_sets`, and nutrition adherence
only if existing local logs/targets provide deterministic inputs; **excluded from
v1** = medical-evaluation trend charts, diagnostic/clinical interpretation,
predictive body-composition claims, analytics needing new dependencies or backend
ML/AI, and any metric not deterministically computable offline from existing
local data. The optional workout/nutrition summaries are gated on the Slice 1
audit confirming deterministic local inputs (else the reduced Option C fallback).
This records the v1 metric scope only. **ADR-P016 overall remains Proposed**
pending D5–D6; D5–D6 are unresolved; no code/schema change is made and no slice is
authorized (Slice 1 audit remains the first separately-authorized step).

### D5 decision gate — iCoach interaction (drafted 2026-08-03; owner acceptance PENDING)

> ADR-P016 remains **Proposed**. This subsection records the recommended
> resolution of D5 for owner review. It is **not accepted** and authorizes **no
> implementation**; the owner sign-off line below is intentionally unchecked.

**Question.** How does Progress Monitoring interact with the iCoach engine?
`07_ICOACH.md` mandates that the Deterministic Engine is the primary decision
maker, its outputs never vary for identical inputs, everything on the dashboard
originates from deterministic outputs, every rule is versioned/explainable, and
**medical restrictions can never be overridden**.

**Option A — Feed-not-override deterministic signals. (RECOMMENDED.)** Progress
Monitoring produces deterministic, rule-versioned progress **signals** from the
accepted D1 wellness sources and D2 snapshots. iCoach may consume these as
**inputs** to future deterministic rules (plateau hints, deload suggestions,
adherence summaries, coaching explanations). Progress Monitoring **never**
recomputes `TrainingPlan`, nutrition targets, medical restrictions, or doctor
evaluation state; medical restrictions and safety blockers remain authoritative
and higher priority. Any iCoach rule using progress signals must be
rule-versioned (`ENGINE_RULE_VERSION` bump), explainable, deterministic, and
test-covered. v1 may expose **read-only** explanations/summaries before any
plan-affecting rule is enabled.
- *Determinism:* signals are pure functions of local inputs + rule version —
  identical inputs → identical signals (honors the engine invariant).
- *Safety / medical priority:* progress is strictly an input; medical caps and
  the `TrainingPlan` retain absolute authority — nothing here can relax a
  restriction.
- *Explainability:* every signal and any consuming rule carries a versioned,
  human-readable basis, consistent with the recommendations model.
- *Rule versioning:* new/changed behavior bumps `ENGINE_RULE_VERSION` for
  traceability (`07_ICOACH.md` §Rule Versioning).
- *Offline behavior:* signals compute on-device from local data (aligns with
  D2); no connectivity needed.
- *Privacy boundary:* consumes only wellness data (D1); medical-evaluation trends
  stay excluded (D4); no medical data crosses into progress signals.
- *Testability:* signals + rules are deterministic units testable to
  icoach-domain thresholds with fixed vectors.
- *User trust:* deterministic, explainable coaching (no opaque/AI-authored plan
  changes) builds trust.
- *Future extensibility:* plan-affecting deterministic rules can be added later,
  each behind its own version bump and scoped authorization, without reworking
  the signal contract.

**Option B — Progress module recomputes or directly changes iCoach plans. (NOT
recommended / prohibited.)** Violates the core invariants: it would let a
non-engine module mutate `TrainingPlan`/nutrition/medical state, breaking the
single-source-of-truth engine and risking override of medical restrictions.
Rejected on safety and determinism grounds.

**Option C — Trends only; no iCoach input in v1. (Acceptable minimal fallback.)**
Progress displays trends with zero engine coupling in v1. Safest-simplest and a
valid starting point, but forgoes the coaching value that deterministic signals
enable; Option A already preserves all safety guarantees while leaving the door
open, so A is preferred. (A's v1 read-only posture is effectively C plus a
defined signal contract.)

**Option D — Defer.** Leaves the interaction model undefined; only if contested.

**Recommendation: Option A.** It preserves every iCoach invariant — deterministic,
explainable, versioned, medical-authoritative — while defining a clean
feed-not-override signal contract that unlocks future deterministic coaching. v1
stays read-only (summaries/explanations) until any plan-affecting rule is
explicitly authorized; B is prohibited; C is the minimal fallback; D only if
contested.

**Scope of accepting D5=A (when authorized):** fixes the interaction model as
feed-not-override deterministic signals with medical/`TrainingPlan` authority
preserved and v1 read-only; it does **not** resolve D6, enable any plan-affecting
rule, change code/schema, or authorize a slice. Enabling any progress-driven
engine rule remains a separate future step behind an `ENGINE_RULE_VERSION` bump.

- [x] **Owner accepts D5 = Option A** (accepted 2026-08-03 by project owner;
      records the decision in this ADR; implementation still gated per-slice).

**D5 ACCEPTED (2026-08-03, by project owner) = Option A.** Progress Monitoring
produces deterministic, rule-versioned progress **signals** that iCoach may
consume as **inputs** (explanations, plateau hints, deload/adherence summaries,
or future deterministic rules); Progress Monitoring **never** recomputes or
directly mutates `TrainingPlan`, nutrition targets, medical restrictions, or
doctor evaluation state. Medical restrictions and safety blockers remain
authoritative and highest priority. Any future iCoach rule using progress signals
must be rule-versioned (`ENGINE_RULE_VERSION` bump), explainable, deterministic,
and test-covered. v1 remains **read-only** (summaries/explanations) unless a
separate plan-affecting rule is explicitly authorized. This records the
interaction model only. **ADR-P016 overall remains Proposed** pending D6; D6 is
unresolved; no code/schema change is made and no slice is authorized (Slice 1
audit remains the first separately-authorized step).

### D6 decision gate — duplicate-date & conflict semantics (drafted 2026-08-03; owner acceptance PENDING)

> ADR-P016 remains **Proposed**. This subsection records the recommended
> resolution of D6 for owner review. It is **not accepted** and authorizes **no
> implementation**; the owner sign-off line below is intentionally unchecked.
> D6 is the last open decision; accepting it does **not** by itself make the ADR
> fully Accepted (see the ADR status line).

**Question.** How do `body_weights`, `body_measurements`, and `progress_snapshots`
handle duplicate-date entries and offline sync conflicts? The tables carry
`UNIQUE(user_id, date)` / `UNIQUE(user_id, week_start)`, and the project rule is
that **health/wellness history is never silently overwritten** (ADR-0006 +
`00_PROJECT.md` Data Philosophy). The existing sync machinery already models
version mismatch → `sync_conflicts` row with `redactForConflict` (ADR-P012).

**Option A — Deterministic per-user local-date uniqueness + explicit conflict
handling. (RECOMMENDED.)**
- *User-entered body metrics:* one **active** `body_weight` per user per
  local-date; one **active** `body_measurement` per user per local-date (the
  table is one row per date carrying all measurement fields); editing a same-day
  entry **updates the existing record** (version bump) rather than creating
  silent duplicates.
- *Snapshots:* one **active** `progress_snapshot` per user per
  period + `period_start` (local-date) + rule version; snapshots are
  deterministic rollups (D2) and may be **regenerated** from accepted source
  records when inputs or the rule version change.
- *Date boundary:* use the **user-local calendar date** for entry and snapshot
  periods; **never** UTC day boundaries for user-facing grouping. If the current
  schema lacks a stored offset/derivation rule, defining the deterministic
  local-date rule (and any additive column) is a **Slice 1 audit** item.
- *Conflict behavior:* same-device sequential edits update the existing
  record/`version`; cross-device concurrent edits that cannot be safely merged
  become **explicit `sync_conflicts`** for user resolution (reusing the ADR-P012
  machinery) — **never a silent overwrite** of wellness history.
- *Backend:* validates uniqueness/conflict shape and `version`; does **not**
  recompute v1 snapshots (consistent with D2).
- *Rationale by criterion:* **offline-first correctness** — deterministic local
  keys let each device write without coordination; **user expectation** — one
  weigh-in per day, editable; **data integrity** — no silent history loss;
  **sync-conflict safety** — reuses proven conflict/version machinery; **
  determinism** — snapshot keys include rule version, so regeneration is
  reproducible (D2); **timezone** — explicit local-date rule avoids off-by-one
  day bugs; **privacy** — wellness-only, conflicts redact per existing rules;
  **testability** — uniqueness + conflict paths are deterministic units;
  **migration/schema** — likely additive-only (the unique constraints exist);
  confirming/adding a local-date/offset field is a Slice 1 item.

**Option B — Allow unlimited same-day duplicates, aggregate later. (Not
recommended.)** Simplifies entry but breaks the `UNIQUE(user_id, date)`
contract, makes "today's weight" ambiguous, complicates deterministic snapshots,
and pushes reconciliation into every read. Rejected.

**Option C — Server canonicalizes duplicates silently. (Not recommended.)**
Violates the no-silent-overwrite rule and the D2 on-device/offline-first model
(server would need authority over user history); rejected on data-integrity and
determinism grounds.

**Option D — Defer.** Leaves conflict semantics undefined and blocks safe sync
design; only if genuinely contested.

**Recommendation: Option A.** It upholds no-silent-overwrite, reuses the existing
version/`sync_conflicts` machinery, keeps snapshots deterministically
regenerable (D2), and fixes user-local-date grouping — while confining any schema
question (a stored local-date/offset rule) to the Slice 1 audit. B and C break
core integrity/determinism guarantees; D only if contested.

**Scope of accepting D6=A (when authorized):** fixes duplicate-date and conflict
semantics (per-user local-date uniqueness, edit-not-duplicate, explicit
conflicts, user-local-date boundaries, deterministic regenerable snapshots,
backend validates-not-recomputes); it does **not** change code/schema or
authorize a slice. The exact local-date/offset representation is resolved in the
Slice 1 audit (additive-only if a change is needed).

- [x] **Owner accepts D6 = Option A** (accepted 2026-08-03 by project owner;
      records the decision in this ADR; implementation still gated per-slice).

**D6 ACCEPTED (2026-08-03, by project owner) = Option A.** Duplicate-date and
conflict semantics: one active `body_weight` per user per local-date and one
active `body_measurement` per user per local-date (all measurement fields on that
row); same-day edits update the existing record/`version` rather than creating
silent duplicates; `progress_snapshots` are unique per user + period type +
`period_start` (local-date) + rule version and are deterministic, regenerable
rollups from accepted source records; the **user-local calendar date** is the
grouping boundary (never UTC day); unmergeable cross-device concurrent edits
become **explicit `sync_conflicts`** (reusing the ADR-P012 machinery), never
silent overwrites of wellness history; the backend validates uniqueness/`version`
shape but does not recompute v1 snapshots. The exact local-date/offset
representation is resolved in the Slice 1 audit (additive-only if a change is
needed). This records the conflict semantics only.

**All decisions D1–D6 are now accepted (2026-08-03).** **ADR-P016 nonetheless
remains Proposed** until a separate, explicit owner **full-acceptance step**
flips the ADR status; this per-decision acceptance changes no code/schema and
authorizes no slice (Slice 1 audit remains the first separately-authorized step).

### Proposed slice plan (each slice separately authorized)

1. **Schema/sync audit + decisions.** Verify triggers/columns on the three
   tables against disposable Postgres and mobile SQLite; resolve D1–D6. No code.
2. **Backend sync handlers.** `BodyWeightSyncHandler` + `BodyMeasurementSyncHandler`
   (owner-scoped, SYNCED); `ProgressSnapshot` handler per D2. Handler tests +
   `app.module` registration.
3. **Mobile persistence.** `progress` feature (domain/application/infrastructure/
   presentation) — repositories, Zustand store, pull/push appliers for weights &
   measurements; local-first writes + pending-sync hints.
4. **Deterministic progress engine (iCoach domain).** Pure, versioned weekly
   rollup (avg weight, total volume, avg calories, workout count, deload flag) +
   trend derivation; identical-input-identical-output tests at the icoach-domain
   coverage thresholds.
5. **UI surfaces.** Progress screen (weight/measurement entry + history), trend
   charts (D3), and a dashboard trend card; light/dark, accessible, no hardcoded
   values.
6. **E2E (Maestro).** Enter weigh-ins → view trends → offline-first behavior;
   wired into `mobile-e2e.yml`; cloud dispatch per ADR-P007/P008 with explicit
   authorization.

### Architecture references (for implementers)

- Backend sync registry: `api/src/modules/sync/domain/sync-entity-registry.ts`;
  handler interface `api/src/modules/sync/domain/sync.types.ts`; reference handler
  `api/src/modules/workout/infrastructure/exercise-sync.handler.ts`; per-module
  `onModuleInit` registration (mirror `workout.module.ts` → new `ProgressModule`).
- Mobile pull appliers: `mobile/src/shared/infrastructure/sync/appliers.ts`;
  per-feature `sync-appliers.ts` with a `register…SyncAppliers()` wired in the
  composition root `mobile/src/app/_layout.tsx`. Push = repository writes as
  `sync_status='pending'` + `enqueue(...)` in the same transaction (see
  `mobile/src/features/workout/infrastructure/workout.repository.ts`).
- Table columns: `SYNCED_COLS`/`CATALOG_COLS` in
  `mobile/src/shared/infrastructure/database/migrations/001-initial.ts`
  (all three progress tables already use `SYNCED_COLS`).
- Data sources: training volume = `SUM(weight_kg × reps)` over `workout_sets`
  (no aggregation exists yet); daily calories via `sumDailyTotals()` in
  `mobile/src/features/nutrition/domain/food-log.ts` over synced `meal_items`.
  Both inputs are available on-device, supporting D2's on-device computation.
- iCoach: pure domain in `mobile/src/features/icoach/domain/` with
  `ENGINE_RULE_VERSION` in `rule-versions.ts`; deload/volume/trend logic is
  greenfield (`is_deload_week` is unused today) — a new `progress-analysis.ts`
  module + a rule-version bump would be required.
- Feature layout to mirror: `mobile/src/features/workout/`
  (`domain`/`application`/`infrastructure`/`presentation` + `index.ts`).

### Test / E2E strategy

Deterministic rollup engine unit-tested to the icoach-domain thresholds
(≈95/95/95/90); repository/store/component tests per existing feature norms;
offline-first verified (local-first write → pending → sync). Maestro E2E is
manual `workflow_dispatch` (ADR-P007), dispatched only with authorization and a
fresh EAS `e2e` APK.

### Risks / open items

- D1 medical-overlap ambiguity (wellness vs. encrypted) — resolve before any
  table is wired.
- D2 client/server snapshot determinism (timezone/`week_start` boundaries must be
  defined so both sides compute identical rollups).
- Charting performance and dependency footprint over long histories (D3).
- Historical-data volume/perf for trend queries.
- No runtime verification is asserted by this gate.

### Acceptance resolution (2026-08-03)

The project owner **accepted ADR-P016 as drafted**, with all six decisions
resolved = **Option A**:
- **D1** — wellness tables (`body_weights`/`body_measurements`/
  `progress_snapshots`) are the Progress source of truth; `medical_evaluations`
  stays medical-only.
- **D2** — snapshots are computed **on-device deterministically**, synced;
  backend validates but does not recompute in v1.
- **D3** — **lightweight in-house/native** charting with accessible summaries; no
  new charting dependency in v1.
- **D4** — **focused v1 metric set** (body-weight/waist trends + weekly snapshot
  primary; body-fat/other measurements + workout/nutrition adherence optional
  when deterministic; medical-trend/diagnostic/predictive/ML excluded).
- **D5** — **feed-not-override** deterministic, rule-versioned iCoach signals;
  medical/`TrainingPlan` authority preserved; v1 read-only.
- **D6** — per-user **local-date** uniqueness, edit-not-duplicate, explicit
  `sync_conflicts` (never silent overwrite), deterministic regenerable snapshots.

**Implementation is authorized but not started.** Acceptance is
documentation-only and changes no schema, code, package, or data. The **next
authorized implementation step is Slice 1 (audit) ONLY**:
1. schema/table audit of `body_weights`/`body_measurements`/`progress_snapshots`
   (both stores);
2. sync trigger/index audit (verify `assign_sync_seq` triggers + add the
   `progress_snapshots` mobile dirty index needed by D2, forward-only);
3. local-date/timezone representation audit (define the deterministic
   `week_start`/entry-date rule per D2/D6; additive-only if a column is needed);
4. progress source/input audit for D4's optional workout/nutrition summaries
   (confirm deterministic local inputs; else the D4 Option C reduced fallback).

Slice 1 produces findings/decisions and any additive-only migration proposal; it
writes no feature code. **Every later slice (2–6) requires its own separate,
explicit authorization.** No implementation has started in this acceptance.

### Slice 1 audit resolution (2026-08-03)

Read-only audit against the actual repository. **No feature code, schema, or
migration changed.**
- **Schema/tables — PASS.** `body_weights`, `body_measurements`,
  `progress_snapshots` exist in both Postgres and mobile SQLite with the expected
  sync envelope (`user_id`/ownership, `version`, `deleted_at`/`deleted_by`
  soft-delete, `sync_status`/`sync_seq`). Dormant — no repository/applier/handler/
  UI references them yet.
- **Triggers/indexes — PASS.** Backend `assign_sync_seq` triggers and
  `[userId, syncSeq]` indexes cover all three (init-migration trigger loop).
- **M1 (mobile dirty-index gap).** `progress_snapshots` lacks a
  `sync_status` dirty index (`body_weights`/`body_measurements` have theirs) —
  needed for D2 on-device snapshot push. **Additive-only, forward-only** mobile
  migration in Slice 2.
- **M2 (D6/rule-version gap).** `progress_snapshots` has **no `rule_version`
  column** (only `week_start`), yet D2/D6 require rule-versioned, deterministic,
  regenerable snapshots. `period_type` is **not** required for v1 (weekly-only
  uses `week_start`) and can be deferred to a future multi-period amendment. See
  the M2 micro-decision gate below.
- **Local-date — structurally sufficient, rule pending.** `date`/`week_start`
  columns can hold user-local calendar dates, but the deterministic derivation
  rule (local entry-date + `week_start` boundary) must be defined before Slice 4
  (D2/D6). No column strictly required (offset persistence optional).
- **D4 sources — PASS (deterministic).** Workout volume/adherence
  (`workout_sets` `Σ weight×reps` over completed; `routine_exercises` targets) and
  nutrition consumed (`sumDailyTotals` over synced `meal_items`) vs iCoach
  `NUTRITION:calorie_target`/`macro_targets` are all computable offline.
- **Recommended next:** Slice 2 = additive-only schema activation (M1 required;
  M2 per the gate below) + the deterministic local-date rule; separately
  authorized. No hard blockers.

### M2 micro-decision gate — `progress_snapshots.rule_version` (drafted 2026-08-03; owner acceptance PENDING)

> ADR-P016 is Accepted; this gate resolves an implementation detail surfaced by
> the Slice 1 audit. It is **not accepted** and authorizes **no migration**; the
> sign-off below is intentionally unchecked.

**Question.** How is the snapshot rule version represented so D2/D6 deterministic
regeneration is keyed and traceable, given the table has only `week_start` today?

- **Option A (RECOMMENDED).** Add `progress_snapshots.rule_version` as an
  **additive** column in Slice 2 (both stores); use weekly-only uniqueness for v1
  keyed on **`(user_id, week_start, rule_version)`**; **defer `period_type`** to a
  future multi-period (monthly/quarterly) amendment. Keeps v1 minimal, makes
  regeneration deterministic and version-traceable, and is additive/forward-only.
- **Option B (Not recommended).** Keep `rule_version` outside the table (derived/
  side-tracked). Breaks D6's per-snapshot version keying and makes regeneration
  provenance ambiguous.
- **Option C (Possible, broader than v1).** Add both `rule_version` **and**
  `period_type` now. Future-proofs multi-period but exceeds the D4 weekly-only v1
  scope and widens the migration.
- **Option D (Defer).** Leaves snapshot versioning unrepresentable; only if
  contested.

**Recommendation: Option A** — smallest additive change that satisfies D2/D6
determinism/regeneration for the weekly v1, with `period_type` cleanly deferred.
Note: extending the unique key to include `rule_version` changes the existing
`(user_id, week_start)` constraint — the exact constraint form is a Slice 2
migration detail (additive/forward-only), not decided here.

**Scope of accepting M2=A (when authorized):** authorizes the Slice 2 additive
`rule_version` column + v1 uniqueness approach; it does **not** create a
migration, write code, or authorize other slices.

- [x] **Owner accepts M2 = Option A** (accepted 2026-08-03 by project owner;
      records the decision; Slice 2 migration still separately authorized).

**M2 ACCEPTED (2026-08-03, by project owner) = Option A.** Slice 2 will add
`progress_snapshots.rule_version` as an **additive** schema column (both stores);
v1 remains **weekly-only** using `week_start` as the period boundary, with v1
uniqueness `(user_id, week_start, rule_version)`; `period_type` is **deferred** to
a future multi-period (monthly/quarterly) amendment. This records the decision
only — **no migration is created and Slice 2 is not started**; the exact
additive/forward-only constraint form is a Slice 2 detail. Slice 1 remains
docs-only; ADR-P016 and D1–D6 are unchanged.

### Slice 2 — additive schema activation (2026-08-04)

Schema foundation only — **no repository/store/backend sync handler/UI/charting/
iCoach rule/E2E**, and no `period_type`. Forward-only; historical migrations
untouched.
- **Backend (Prisma):** `ProgressSnapshot` gains `ruleVersion String
  @map("rule_version")` (NOT NULL); `@@unique([userId, weekStart])` replaced by
  `@@unique([userId, weekStart, ruleVersion], map:
  "uq_progress_snapshots_user_week_rule")`. One new forward-only migration
  (`<date>_progress_snapshot_rule_version`) adds the column, drops
  `uq_progress_snapshots_user_week`, and creates the new 3-column unique —
  data-safe because the table is dormant/empty.
- **Mobile (SQLite):** new forward-only migration `004-progress-schema-activation`
  (M1) adds `idx_progress_snapshots_dirty` and (M2) rebuilds `progress_snapshots`
  to add `rule_version` (NOT NULL) and `UNIQUE(user_id, week_start,
  rule_version)`. The rebuild is **guarded by a `preflight`** that aborts if the
  table is non-empty (ADR-P012 pattern; dormant → empty everywhere).
  `ProgressSnapshotRow` gains `rule_version`.
- **Deterministic local-date rule (v1, documented; no code this slice).**
  User-facing grouping uses the **user-local calendar date**: the entry `date` is
  the device-local date at entry time, and `week_start` is the **ISO-Monday** of
  that date in the **same user-local timezone**. **Never** a UTC day boundary.
  Consumed by the Slice 4 rollup engine.
- **Still deferred:** `period_type` (future multi-period amendment); all feature
  wiring (Slices 3–6). No feature behavior is introduced by this slice.

### Slice 3a — backend body-metric sync handlers (2026-08-04)

Backend sync runtime for the user-entered wellness metrics — **backend only**
(the recommended 3a/3b split; mobile is Slice 3b). New `api/src/modules/progress/`
mirrors the workout module: `ProgressRepositoryPort` + `PrismaProgressRepository`,
payload parsers, mapper, and `EntitySyncHandler`s for **`body_weights`** and
**`body_measurements`**, registered by `ProgressModule` (`onModuleInit`) and wired
into `app.module`.
- **Owner-scoped** reads/writes; `user_id` is server-assigned (never trusted from
  payload). CREATE payload includes `id`; UPDATE omits it. DELETE is a
  soft-delete (`deleted_at`/`deleted_by`). Version conflicts handled by the sync
  pipeline (`getServerState` + `baseVersion`).
- **Wellness classification (D1):** no field encryption and **no audit** (matches
  the workout module); `medical_evaluations` untouched.
- **D6:** a duplicate `(user_id, date)` CREATE hits the DB unique constraint and
  surfaces as an apply failure — never a silent overwrite. Free-text `notes` is
  redacted from `sync_conflicts`; pull payloads are not redacted (owner-only over
  TLS). `date` travels as a `YYYY-MM-DD` user-local calendar string.
- **No schema/migration change** (Slice 2 already shipped the columns/indexes);
  no `DEPENDENCY_NOT_READY` (metrics depend only on user ownership).
- **`progress_snapshots` NOT implemented** — its handler ships with the Slice 4
  deterministic engine (ADR-P016 D2). No mobile files in this slice.

### Slice 3b — mobile progress feature (2026-08-04)

Mobile-only runtime consuming the Slice 3a backend handlers. New
`mobile/src/features/progress/` mirrors the workout feature:
`domain/progress.ts` (types + `rowTo*` mappers), `infrastructure/progress.repository.ts`
(local-first CRUD + pull appliers), `infrastructure/sync-appliers.ts`
(`registerProgressSyncAppliers`), `application/progress.store.ts` (Zustand;
resolves `userId` via the session, delegates all persistence to the repo), and
`index.ts`; registered at the composition root (`app/_layout.tsx`).
- **Local-first:** create/update/delete write the row `sync_status='pending'` and
  `enqueue` the sync op in the **same transaction**; client-minted UUIDs;
  soft-delete tombstones; `list*` returns active rows (date DESC).
  `bodyWeightForDate`/`bodyMeasurementForDate` support same-date check-then-edit.
- **Wire payloads match Slice 3a exactly** (snake_case; `date` as `YYYY-MM-DD`;
  CREATE includes `id`, UPDATE omits it). Pull appliers use
  `INSERT OR REPLACE … sync_status='synced'`; `mark*Conflict` sets `'conflict'`.
  Duplicate same-date CREATE hits the local `UNIQUE(user_id, date)` — surfaced,
  never a silent overwrite.
- **No UI/charts**, no iCoach rule, no E2E, no `progress_snapshots`, no backend/
  schema/migration/package change. Per the workout precedent, `features/progress`
  is **not** added to the jest coverage config (no `package.json` change).

### Slice 4a — deterministic progress-snapshot engine (2026-08-04)

Pure engine only, in the iCoach domain — **no persistence, backend, mobile
repo/store/applier, UI, or E2E**. New `mobile/src/features/icoach/domain/progress-analysis.ts`:
`computeWeeklyProgressSnapshots(input)` + `isoWeekStart(localDate)`.
- **Pure/deterministic** (07_ICOACH): no `Date.now`/argless `new Date()`/IO;
  identical inputs → identical outputs; input carries **pre-resolved user-local
  `YYYY-MM-DD` dates** (workout timestamp→local-date resolution is the Slice 4c
  gathering layer's job, device tz at gather time; stored offset deferred — D6).
- **Output per week present in inputs** (ascending): `weekStart` (ISO-Monday),
  `avgWeightKg` (null if none), `totalVolumeKg` (Σ, 0 if none), `avgCalories`
  (null if none), `workoutCount`, `isDeloadWeek`, `ruleVersion`.
- **`is_deload_week`** (accepted 4a rule): false unless there are ≥3 prior
  nonzero-volume weeks and the current week's volume is >0 and
  `< 0.6 × mean(3 most-recent prior nonzero weekly volumes)`. Descriptive signal
  only — feed-not-override (D5): no `TrainingPlan`/nutrition/medical mutation.
- **`ENGINE_RULE_VERSION` bumped `icoach-rules@1.0.0 → 1.1.0`**; every snapshot
  stamps it; `(user, week_start, rule_version)` uniqueness lets a future bump
  regenerate without clobbering history. Existing specs assert the imported
  constant, so they auto-follow (no literal-version test updates needed).
  **Superseded on 2026-09-10 by ADR-P031 §Decision 11 (policy V-2):** snapshots
  now stamp a dedicated **`PROGRESS_SNAPSHOT_RULE_VERSION`**, frozen at
  `icoach-rules@1.1.0` — the same literal, so no stored row changes — while
  `ENGINE_RULE_VERSION` continues to track assessment-rule changes
  (`@1.2.0` with W-4B). The two families are now independent, precisely because
  of the `rule_version` uniqueness above: stamping the assessment version here
  would insert a second, identical row for every already-computed week on every
  assessment-rule bump. Snapshot specs assert the snapshot constant.
- Exhaustively unit-tested at the icoach-domain coverage thresholds. Backend
  `ProgressSnapshot` sync = Slice 4b; mobile repo/applier/store + gathering +
  `recomputeSnapshots` trigger = Slice 4c.

### Slice 4b — backend `ProgressSnapshot` sync (2026-08-04)

Backend-only, in the existing `api/src/modules/progress/` module (mirrors the 3a
body-metric handlers). Adds `ProgressSnapshotSyncHandler` (entityType
`progress_snapshots`) + repository methods (`findOwned/create/update/softDelete/
changedSince`) + Prisma impl (`prisma.progressSnapshot`) + payload parsers +
`progressSnapshotToWire`/`…RowToRecord`, registered in
`ProgressModule.onModuleInit`.
- **Validate-not-recompute (D2):** the handler validates payload shape/ranges
  (`week_start` YYYY-MM-DD; `avg_weight_kg`/`total_volume_kg`/`avg_calories`
  optional non-negative; `workout_count` non-negative int; `is_deload_week`
  boolean; `rule_version` non-empty) and stores the client-computed values
  verbatim — it never runs the 4a engine server-side.
- **Client-supplied `id` honored** on CREATE; `user_id` server-assigned/owner-
  scoped; DELETE soft-deletes; version conflicts via the pipeline. A duplicate
  `(user_id, week_start, rule_version)` CREATE hits the unique constraint and
  surfaces as an apply failure — never a silent overwrite (D6); a rule-version
  bump writes a new tuple (history preserved). **Numeric + version-string only →
  no `redactForConflict`, no encryption/audit.** Feed-not-override (D5).
- **No schema/migration change** (Slice 2 shipped the columns + unique); no
  `app.module` change (`ProgressModule` already registered in 3a); no mobile/UI/
  package change. Mobile persistence + gathering + `recomputeSnapshots` = Slice 4c.

### Slice 4c — mobile snapshot recompute runtime (2026-08-04)

Mobile-only, in `mobile/src/features/progress/` — the on-device persistence +
deterministic recompute trigger for `progress_snapshots` (closes the 4a→4b loop
on the client). No backend/schema/migration/UI/E2E/package change.
- **Domain:** `ProgressSnapshot` type + `rowToProgressSnapshot` mapper +
  `toSqlBool` (SQLite stores `is_deload_week` as 0/1; the wire carries a boolean).
- **Repository (local-first, ADR-0006):** `upsertProgressSnapshot` keyed by
  `(user_id, week_start, rule_version)` — an existing active row is UPDATED in
  place (**id STABLE**, `version+1`, enqueue `UPDATE`) so the 4b backend never
  sees a duplicate-tuple CREATE; otherwise a new client-UUID row is created
  (enqueue `CREATE`). Local write + enqueue happen in **one transaction**. Wire
  payload matches the 4b parser **exactly** (`id, week_start, avg_weight_kg,
  total_volume_kg, avg_calories, workout_count, is_deload_week` boolean,
  `rule_version`). Plus `listProgressSnapshots`, `applyServerProgressSnapshot`
  (pull → `synced`, boolean→0/1 coercion), `markProgressSnapshotConflict`. Third
  pull applier registered (`body_weights`, `body_measurements`,
  `progress_snapshots`).
- **Gathering service (`application/progress.gathering.ts`):** reads the local
  wellness sources via their **public APIs** (body weights; workout logs+sets;
  nutrition daily calorie totals) — never their infrastructure — resolves each
  workout `started_at` to a **device-local** `YYYY-MM-DD` (v1 decision; a
  persisted per-row tz offset is a future refinement), sums **completed-set**
  volume `Σ(weight_kg × reps)`, runs the pure 4a `computeWeeklyProgressSnapshots`,
  and upserts each result. Feed-not-override (D5): reads other domains, writes
  only `progress_snapshots`.
- **Store:** `snapshots` slice loaded in `reload()`; `loadSnapshots` +
  `recomputeSnapshots` actions (the latter delegates to the gathering service via
  the shared `mutate` → reload path). No SQL/business rules in the store.
- **Authorized read-only cross-feature surfaces:** `workout` exports
  `listRecentWorkoutLogs`/`listWorkoutSets` (+ `WorkoutLog`/`WorkoutSet` types);
  `nutrition` adds/exports `listDailyCalorieTotals(userId)` (+ `DailyCalorieTotal`)
  — enumerates non-deleted `nutrition_logs` dates and sums each day via the pure
  `sumDailyTotals`. Coverage config unchanged (`features/progress`/`workout` not
  in the jest coverage set — existing precedent).

### Slice 5a — progress entry UI + navigation (2026-08-04)

Mobile-only, first Progress UI surface (of the 5a/5b split; charts/visualization
deferred to 5b). Pure presentation over the Slice 3b/4c store — no backend,
schema, migration, package, iCoach-engine, chart, or E2E change; coverage config
unchanged.
- **Route:** `mobile/src/app/progress.tsx` — session-guarded (mirrors
  `food-log.tsx`), renders `<ProgressScreen/>` inside `<Screen>`.
- **`ProgressScreen`** binds only to the `useProgressStore` public API (no
  SQLite/repository imports from presentation): `load()` on mount; loading/error/
  ready states; a latest-entry text summary; the two entry forms; and a manual
  **"Update weekly insights"** button → `recomputeSnapshots()`. A **placeholder**
  weekly-insights text stands in for the real visualization (5b).
- **Entry forms (RHF + Zod + shared `FormField`):** `BodyWeightForm` (date,
  `weightKg`, optional notes) and `BodyMeasurementForm` (date, **waist required**;
  hip/chest/body-fat % optional — arms/neck deferred to keep v1 focused, D4).
  Validation + submit + reset-on-success; persistence delegated to the caller's
  `onSubmit` (store action). Zod uses `z.preprocess` + `z.coerce.number` (matches
  the evaluation form; keeps `z.input` `unknown` so the RHF `Control` stays
  assignable to the shared `FormField`); numeric mapping lives in the `to…Input`
  mappers.
- **Recompute trigger (D-choice):** explicit "Update weekly insights" button
  **plus** an auto-`recomputeSnapshots()` after a successful **body-weight** add
  (weight feeds the weekly snapshot). Measurement adds do **not** recompute.
- **Navigation:** a **"Progress"** `AppButton` on the dashboard → `/progress`
  (nav button only; a dashboard progress *card* is deferred to 5b). `ProgressScreen`
  exported from the feature public surface.
- **Accessibility/theme:** design-system components only; every control has
  `accessibilityLabel`/`testID`; light/dark via theme tokens; no hardcoded colors.
  Feed-not-override (D5): records the user's own metrics + recomputes the
  deterministic snapshot; never mutates plan/nutrition/medical.

### Slice 5b — progress trend visualizations + dashboard card (2026-08-04)

Mobile-only, completes the Progress UI (charts deferred from 5a). Pure
presentation over the Slice 3b/4c store — no backend, schema, migration, package,
chart library / `react-native-svg`, iCoach-engine, or E2E change; coverage config
unchanged.
- **`TrendBars` (D3, in-house):** React Native `View`/`Text` only — bars are
  **min-normalized `<View>` heights** (guards `max === min` and empty). Never
  visual-only: always renders a **text summary** (latest, min–max range, and
  direction + delta: up/down/flat) and a **per-bar `accessibilityLabel`**
  (`"{label}: {value}{unit}"`); color is never the sole signal (latest bar uses
  the `accent` token). Empty/single-point series → text-first fallback, no bars.
  Shows the most recent `maxBars` (default 12).
- **Trends wired (D4 focused):** **body weight** (from `bodyWeights`) and **weekly
  training volume** (from `snapshots.totalVolumeKg`), both re-sorted ascending in
  `ProgressScreen`. **No avg-calories trend chart** — avg calories is shown
  numerically in the summary.
- **`WeeklySnapshotSummary`:** latest `progress_snapshots` row (avg weight, total
  volume, avg calories, workout count) + a short earlier-weeks list. **Deload flag
  as text** ("Yes"/"No"), never color-only; nulls render as "—"; empty state.
- **`ProgressSummaryCard`** (dashboard): reads the public `useProgressStore`,
  loads on mount, shows latest weight + latest weekly volume/deload, and is
  pressable via an `onPress` prop (router stays in `DashboardScreen` → `/progress`,
  keeping the card router-free/testable). Rendered on the dashboard above the
  feature-nav buttons (the 5a "Progress" nav button remains).
- **Integration:** `ProgressScreen` replaces the 5a placeholder with the two
  `TrendBars` + `WeeklySnapshotSummary`, keeping the recompute button. Only
  `ProgressScreen` + `ProgressSummaryCard` are exported from the feature; the
  chart/summary primitives stay feature-internal. Presentation still imports only
  the public progress API — no SQLite/repository. Wellness data only; no
  `medical_evaluations` (D1). Feed-not-override (D5): read-and-display.

### Slice 6 — Progress Monitoring E2E (2026-08-04)

Final Phase 17 slice. Adds a Maestro flow and wires it into the existing manual
E2E workflow — **no app/backend/schema/package change** (all testIDs/labels were
already shipped by 5a/5b).
- **Flow (`mobile/.maestro/progress-monitoring.yml`):** reuses the persisted
  `onboard` session (sequenced after `workout-custom-exercise.yml`). Dashboard →
  `dashboard-progress-card` → record body weight `83` (`field-weightKg` /
  `body-weight-submit`; the save auto-recomputes) → assert the Latest card
  (`.*83 kg on.*`) and the accessible single-reading trend text
  (`1 reading: 83 kg`) → record waist `82` (`field-waistCm` /
  `body-measurement-submit`) → `progress-recompute` → assert
  `weekly-snapshot-summary` + "Week of"/"Total volume"/"Workouts"/"Deload week"
  (deload as TEXT, not color-only) → back to dashboard, card reflects `83 kg`.
  Wellness tables only (D1); the added body weight guarantees a current-week
  snapshot independent of workout history. Dynamic dates matched via
  substrings/regex; the flow never edits the date field (whose testID is shared
  across both entry forms).
- **Workflow wiring:** one `maestro test .maestro/progress-monitoring.yml` step
  added to `mobile-e2e.yml` after the workout flows (before the offline journey),
  plus the job `name:` extended. **`on:` remains `workflow_dispatch` only**
  (ADR-P007/P008) — no trigger broadening, no new secrets/services.
- **Cloud-run prerequisite (operator):** a green `mobile-e2e` run needs a fresh
  EAS `e2e` APK that includes the Progress UI (≥ Slice 5b). The workflow
  downloads the "latest finished" APK; if that predates Progress, the flow fails
  at `dashboard-progress-card`. Building/dispatching the APK is **out of scope
  here** (no EAS build, no `mobile-e2e` dispatch performed).

---

## ADR-P017 — Public-v1 Wellness Scope and Reversible Medical-Domain Dormancy

Status: Accepted
Date: 2026-08-10
Owner: Product / Architecture

### Context

The implemented application contains a medical domain (doctor notes, medical
conditions, medications, blood pressure, professional restrictions, medical
clearance states, and rehabilitation-oriented rules). The owner has clarified
that the public launch is intended to be a fitness, nutrition, and wellness
product: users enter their own physical-evaluation results, and iCoach provides
goal-oriented meal suggestions and workout routines.

Removing the medical implementation or its schema now would create unnecessary
data-integrity and rollback risk, especially while Production has no automated
backup/PITR. Leaving the medical flows visible would contradict the intended
product, increase onboarding burden, and expand the initial legal/compliance
surface. The product must also support Spanish and English before publication.

### Decision

1. **Public-v1 positioning.** AppFitness is a fitness, nutrition, physical-
   progress, and wellness application. It is not a medical service, medical
   device, diagnostic tool, treatment service, or substitute for professional
   advice.
2. **Public-v1 inputs.** The active experience may collect the minimum inputs
   needed for deterministic fitness guidance: profile/age/sex inputs required by
   approved formulas, height, weight, body composition and measurements,
   activity/fitness level, goal, recovery context, schedule, available
   equipment, dietary preferences/exclusions, and self-declared injuries or
   physical limitations.
3. **Excluded public-v1 inputs.** Doctor notes, medications, medical conditions,
   blood pressure, professional medical restrictions, diagnoses, treatments,
   medical clearance, and rehabilitation are not collected, displayed, or used
   by public-v1 iCoach rules.
4. **Reversible dormancy.** Existing medical code, tables, migrations, encrypted
   fields, and historical ADRs are preserved. They are first disconnected from
   public navigation, onboarding, writes, sync registration, dashboard inputs,
   and iCoach composition. No destructive schema or data removal is authorized
   by this ADR.
5. **Retained-data protection.** Any existing medical rows remain subject to
   ADR-0011, ADR-P001, ADR-P006, ADR-P011, encryption, access control, deletion,
   and log/Sentry redaction. Dormant does not mean unprotected.
6. **iCoach contract.** Public-v1 iCoach consumes structured wellness inputs and
   produces structured, deterministic, versioned outputs. User-declared physical
   limitations may conservatively exclude movements or lower workload; they
   must not be interpreted as diagnoses or professional medical restrictions.
7. **Product output.** Public v1 must provide goal-oriented suggestions for
   breakfast, lunch, dinner, and optional snacks, plus a complete deterministic
   workout routine including schedule, exercises, sets, repetitions, rest,
   progression, and equipment compatibility.
8. **Localization.** Spanish and English are launch requirements. Domain and
   catalog identifiers remain language-neutral; presentation translates labels,
   explanations, validation, accessibility, dates, numbers, food names, and
   exercise names. Language changes must not change deterministic calculations.
9. **Future reactivation.** Medical capabilities may return only through a new
   approved ADR plus explicit owner authorization, product justification, legal
   review, consent, privacy/Data Safety updates, security review, migration/data
   plan, and dedicated validation/release gates.
10. **Release reset.** Previous Phase 20 evidence remains valid for the build it
    tested, but that build is no longer the publication candidate. Store
    submission remains blocked until the public-v1 rebaseline is implemented,
    localized, re-tested, and re-gated.
11. **Store-policy accuracy.** Reducing the medical surface does not make
    AppFitness a non-health app. Nutrition, weight management, body metrics,
    exercise routines, and fitness progress must still be declared truthfully in
    Google Play Health Apps, Data Safety, and the public privacy policy.

### Options Considered

1. Delete the medical domain immediately.
2. Keep the current medical experience in public v1.
3. Preserve the domain but reversibly disconnect it from public v1.

### Rationale

Option 3 matches the intended launch, reduces unnecessary onboarding and policy
surface, preserves future optionality, and avoids a destructive migration. It
also supports incremental, independently tested slices instead of a broad
rewrite.

### Consequences

Positive:

- Clear fitness/wellness positioning for public v1.
- Smaller public data-collection surface.
- Existing medical investment and encrypted historical model preserved.
- Safer rollback and no destructive database operation.
- A clean, language-neutral boundary for Spanish/English iCoach output.

Negative:

- Dormant code and schema remain temporarily and must be kept secure.
- Dashboard, sync, routes, tests, legal drafts, release notes, and Data Safety
  require a coordinated rebaseline.
- The existing iCoach training output is insufficient for the complete-routine
  requirement and needs separate implementation.
- Release evidence must be rerun after implementation.

### Rollout Boundaries

1. Documentation/ADR rebaseline only.
2. Spanish/English localization foundation.
3. Public physical-assessment contract and reversible medical decoupling.
4. Goal-oriented nutrition-plan completion.
5. Complete deterministic workout-routine generation.
6. Bilingual accessibility, unit/integration/E2E, physical-device, privacy, and
   release revalidation.

Each boundary requires its own authorization, focused branch, validation, and
review. No slice may silently delete medical data or historical migrations.

### Slice 2 Implementation Record — Localization Foundation

The mobile localization boundary uses the approved `i18next` engine with
`expo-localization` for supported device-language detection. English (`en`) is
the explicit missing/unsupported-language fallback and Spanish (`es`) is a
first-class resource. The user may select Device language, Español, or English;
the preference is persisted under a dedicated Expo SecureStore key and restored
at the composition root. Shared `Intl` number/date formatters receive the
resolved presentation language explicitly. Translation and formatting remain in
the presentation/shared boundary and do not alter domain inputs, calculations,
rule versions, or catalog identifiers.

Slice 2 intentionally translates only the authentication proof surface and its
accessible language selector. Remaining screens, validation, iCoach prose, food
and exercise catalogs, dates, units, and accessibility strings remain work for
the later bilingual product audit; this record is not a whole-app localization
claim.

### Slice 3 Implementation Record — Wellness Baseline and Medical Dormancy

Public v1 now resolves the iCoach baseline from the existing wellness Progress
source of truth (`body_weights` plus optional `body_measurements.body_fat_pct`)
and the non-medical profile/goal contracts. The dashboard no longer imports or
reads medical evaluations or restrictions, and it never supplies blood pressure
or retained medical restrictions to public-v1 iCoach. Missing weight routes to
the existing local-first Progress surface; dev sample data also writes only
wellness Progress entities. The public goal form excludes rehabilitation; any
retained rehabilitation goal is conservatively presented and evaluated as
general health without altering the historical stored row.

The three medical route adapters and dashboard actions were removed, and the
medical sync appliers are no longer registered at the **mobile** composition
root. Because pull is scoped to registered entity appliers, that client neither
pulls nor writes the dormant medical entities.
*(Scope correction 2026-09-08: as written this record read as a system-wide
claim. It was accurate about the mobile client only — `registerMedicalSyncAppliers`
is exported and never called, and no `app/` route renders a medical surface — but
the **API** still imported `MedicalModule`, so `/medical/*` stayed routed and the
two medical handlers stayed registered in `SyncEntityRegistry`. A crafted client
could therefore still reach them. Slice 0 below closes that server-side gap; the
client-side facts in this paragraph are unchanged.)* The medical feature implementation,
repository tests, SQLite/PostgreSQL tables, historical migrations, encryption,
authorization, redaction, and account-deletion behavior remain unchanged. This
is reversible wiring dormancy, not deletion or reclassification.

Public onboarding and workout E2E definitions now consume wellness weight and
do not invoke the retained medical-management journey. Self-declared physical
limitations remain contract/UI work for a later focused slice; they must use a
wellness-owned model and must not reuse medical tables. Until then public-v1
iCoach receives no limitation input, which is safer than silently treating
historical medical records as wellness declarations.

### Slice 3B-1 Implementation Record — Wellness Muscle-Mass Capture

Public v1 extends the existing wellness-owned `body_measurements` record with
optional `muscle_mass_kg`; the similarly named dormant medical-evaluation field
is not read, migrated, or reused. PostgreSQL and SQLite receive forward-only,
nullable, range-constrained columns. The existing local-first repository and
sync contract carry the field through create/update/pull, with an explicit
compatibility rule: an older client's UPDATE that omits `muscle_mass_kg`
preserves the server value, while an explicit `null` clears it.

The Progress measurement form and muscle-mass trend use English/Spanish
presentation keys. At least one visible body metric is required, allowing a
muscle-mass-only entry without requiring a waist measurement. Muscle mass is
recorded as user-entered wellness progress only: it does not replace lean body
mass, alter iCoach formulas, or change nutrition/training recommendations in
this slice. Self-declared physical limitations remain separately deferred.

### Slice 4A Implementation Record — Bilingual Meal-Plan Presentation

The existing deterministic 15-day nutrition plan is now presented in English
and Spanish without changing its domain contract or generation. The route,
meal-slot labels, portions and serving units, macro/target summaries, applied
preference categories, baseline-gap actions, loading/error states, wellness
disclaimer, and accessibility labels resolve through the shared localization
boundary. Structured targets are rendered locally instead of displaying the
engine's English rationale prose, so changing locale cannot alter plan inputs,
selection, calculations, rule versions, or stable catalog identifiers.

This slice intentionally does not translate canonical food names, the food
catalog browser, food logging, dietary-preference management, or workout
surfaces. Food names remain stable English catalog data until Slice 4B adds
locale-ready catalog presentation. Focused English/Spanish component tests
prove the same selected plan is rendered under both locales.

### Slice 4B Implementation Record — Bilingual Food-Catalog Presentation

All 300 bundled catalog IDs now have an authored Spanish presentation label in
a dedicated locale resource. The canonical `FoodItem.name`, catalog ID,
revision, version, serving data, macros, persisted snapshot, plan seed, and sync
payload remain unchanged. A presentation service resolves English to the
canonical name and Spanish to the authored label with a canonical fallback for
future/unmapped IDs.

Meal-plan foods and explicit exclusions, food-log search/selection and logged
rows, and specific-food dietary-preference selection now use that resolver.
Spanish catalog search is accent-insensitive and matches both Spanish and
canonical English text, returning the original `FoodItem` in stable catalog
order. Tests enforce exact 300/300 translation-key coverage and prove locale
changes display/search only while submitted and stored catalog identities stay
identical. General food-log and preference-screen copy remains part of the
later whole-product bilingual audit.

### Slice 4C Implementation Record — Bilingual Nutrition UI Completion

The remaining general nutrition presentation now resolves through the shared
English/Spanish localization boundary: nutrition targets and structured goal
explanations, dietary-exclusion management, food-log sync/empty/error states,
meal and macro labels, add-food controls, serving accessibility, preference
warnings, and wellness disclaimers. Raw store errors are not rendered directly;
each locale receives a stable, non-technical recovery message.

Locale selection remains presentation-only. The same deterministic target and
macro values, stable catalog keys, canonical snapshots, dietary-preference
inputs, local-first writes, and sync actions are used in both languages. The
previous preference-screen statement that meal-plan integration was pending is
removed because preferences already shape deterministic plan selection. This
slice adds no dependency, schema, migration, backend, iCoach-rule, catalog-data,
or persistence change. It completes the nutrition-feature copy audit, not the
whole-app bilingual audit.

### Owner Clarification (2026-09-08) — Wellness Safety Profile Boundary

The owner re-confirmed the public-V1 contract and fixed the boundary of the
future replacement for the retired medical inputs. This clarification is
**normative product scope**; it authorizes no implementation.

**Positioning is unchanged.** AppFitnessRD public V1 is a fitness, nutrition,
progress and general-wellness product — not a medical service and not a
diagnostic tool.

**Intended future experience.** After registration, onboarding *recommends*
obtaining an appropriate physical evaluation from a qualified professional. The
app may then record only minimal, **wellness-owned** structured information:

| Permitted input | Notes |
|---|---|
| Whether an evaluation was completed, and its date | A flag plus a date. **No** result values, findings, provider identity, document, or clearance status |
| Existing Progress body metrics | The wellness `body_weights` / `body_measurements` contract already shipped — no new metric |
| Fitness level, recovery context, schedule, equipment | Already collected by the non-medical profile contract |
| Self-declared physical limitations, affected areas, movements to avoid | **Wellness-owned model, never the retained medical tables.** Still deferred (see the slice plan) |
| Allergies, sensitivities, dietary exclusions | Through the **existing** ADR-P014 nutrition contract — no parallel model |

**Excluded from public V1, without exception.** Diagnoses, named medical
conditions, medications, doctor notes, treatment, blood pressure, rehabilitation
instructions, and professional medical-clearance records are neither collected
nor exposed. Recording *that* an evaluation happened is not recording its
contents.

**Authority split.** The deterministic, versioned iCoach engine owns every
plan-affecting decision. Generative AI may explain, educate and encourage; it
may never diagnose, override a safety rule, or independently produce an
authoritative nutrition or training decision (consistent with
`.ai/07_ICOACH.md` §AI Layer). A self-declared limitation may conservatively
exclude movements or lower workload; it is never reinterpreted as a diagnosis or
a professional restriction (Decision 6).

**Supplements — future, educational, food-first only.** The boundary, if this
is ever built:

- **No dosage of any kind.** Not therapeutic dosing, not "typical" or "general"
  amounts, not ranges, not per-kilogram figures — no individualized dosage
  advice in any form.
- **No product or brand recommendation.** No brands, no specific products, no
  comparisons between them, and no purchasing guidance.
- **Educational, food-first information only.** Whole-food sources come first;
  any supplement content is general education, never a plan input and never a
  substitute for the deterministic iCoach output.
- **No therapeutic claims**, no disease treatment or prevention claims, and no
  medication-interaction decisions.
- **Defer, don't guess.** Any uncertainty, data limitation, allergy,
  sensitivity, health concern, symptom or medication question **must** produce
  the conservative "consult a qualified professional" outcome instead of
  content — silence plus a referral, never a hedged recommendation.

**W-5 stays optional** and is authorized by nothing here: it requires its own
accepted ADR **and** legal review before any implementation begins. The legacy
`supplements` surface described in `.ai/14_CURRENT_MVP_BASELINE.md` is
historical MVP evidence and confers no authorization.

**Not implemented.** Neither the Wellness Safety Profile nor any supplement
capability exists. This clarification defines their boundary and sequences the
work; each slice below needs its own authorization.

### Slice 0 Implementation Record — Public Medical API and Sync Disconnection

**Implemented 2026-09-08.** Decision 4 requires the retained medical domain to
be disconnected from public writes and **sync registration**. Slice 3 achieved
that in the mobile client; the **API** had not been disconnected —
`app.module.ts` imported `MedicalModule`, which

1. mounted `MedicalController` — `GET`/`POST` `/medical/evaluations`,
   `DELETE /medical/evaluations/:id`, `GET`/`POST` `/medical/restrictions`,
   reachable by any authenticated user; and
2. registered `EvaluationSyncHandler` / `RestrictionSyncHandler` in
   `SyncEntityRegistry` from `onModuleInit` — the **only** gate on
   `/sync/push` and `/sync/pull`.

That contradicted Decision 4 and `.ai/00_PROJECT.md`, which states the medical
domain must not be "exposed in the public v1 experience".

**The change is one line of wiring:** `MedicalModule` is no longer imported by
`AppModule`. Consequently the controller is not mounted (routes answer `404`),
`onModuleInit` never runs, and `sync.service.ts` rejects both medical entity
types with `ENTITY_NOT_SUPPORTED` while `/sync/pull` cannot emit them because
pull iterates only `registry.all()`.

**Preserved, deliberately and verifiably:** every medical source file, DTO,
service, repository, sync handler and field cipher; the `MedicalModule`
declaration itself; all medical tests; the PostgreSQL and SQLite tables; every
historical migration; all encrypted retained rows; ADR-0011 / P001 / P006 / P011
protection; and the account-deletion cascade. Nothing was deleted, migrated or
rewritten.

**Reactivation rule.** The retained code remains *technically* available — it
still compiles and `MedicalModule` still declares its own wiring. That is a
statement about reversibility, **not** about permission, and it must not be
read as "one import line away". **Public reactivation is prohibited** without
all of: a **new accepted ADR**; explicit **owner authorization**; **legal,
privacy, consent and security review**; and **complete release validation**
(ADR-P017 Decision 9). Re-adding the import without that gate is a
product-scope and compliance violation, not a configuration change.

**Account deletion is unchanged.** The cascade is declared in
`prisma/schema.prisma` (`MedicalEvaluation.user` / `MedicalRestriction.user`),
not in module wiring, so removing the module cannot weaken it. The existing
`test/account-deletion.e2e-spec.ts` proof is retained; it now seeds the retained
evaluation through Prisma — the same technique it already used for `Goal` —
because no public write path exists any more. The assertion is thereby
*stronger*: retained medical data is still erased with the account even though
nothing public can create, read or sync it.

**Evidence:** `src/app.module.spec.ts` asserts against the real Nest metadata
graph that `MedicalModule` is absent from the transitive closure, no medical
controller is mounted, neither handler is provided, the wellness modules remain
composed, and the medical module is still loadable and self-contained.
`test/medical-dormancy.e2e-spec.ts` proves the behaviour against the assembled
app and a disposable PostgreSQL: all five medical routes return `404` for an
**authenticated** user, both medical pushes are `REJECTED` /
`ENTITY_NOT_SUPPORTED`, an explicit medical pull returns nothing, and a wellness
push and `PUT /users/me/profile` still succeed for the same token. Both suites
were shown to fail when the import is restored.

**Scope held.** No dependency, schema, migration, medical UI, supplement logic,
Wellness Safety Profile implementation, or unrelated cleanup.

### Slice W-1 Implementation Record — Wellness Safety Profile Contract and Storage

**Implemented.** W-1 provides the **contract and storage only**. One
wellness-owned, per-user, synchronizable aggregate now exists on both sides —
`WellnessSafetyProfile` / `wellness_safety_profiles` — and nothing consumes it
yet.

**What it holds.** A UUID id, the authenticated owner, `evaluation_completed`,
a nullable `evaluation_date` calendar date, `affected_areas`,
`movements_to_avoid`, and the standard created/updated/version/soft-delete/sync
metadata. Nothing else: no provider identity, evaluation result or finding, no
clearance, diagnosis, named condition, medication, treatment, blood pressure,
rehabilitation instruction, symptom, severity, dosage, supplement data,
document or free-text note. Recording *that* an evaluation happened is not
recording its contents. There is no free-text column, and the two token columns
are allowlisted in both databases, so a clinical narrative cannot be collected
by accident or smuggled in as a token — that is enforced storage, not
guidance.

**It is not the retained medical model.** `MedicalEvaluation`,
`MedicalRestriction`, their enums, tables, columns and rows are untouched, and
`BODY_AREA_EXCLUSIONS` — which is keyed off `MedicalRestriction.bodyArea` — is
not reused. Medical dormancy is unchanged: Decision 4 and the W-0 record still
hold, and the retained data keeps ADR-0011 / P001 / P006 / P011 protection and
its account-deletion cascade.

**Token contracts** live in
`mobile/src/features/wellness/domain/wellness-safety-profile.ts`, pinned as
`wellness-safety-profile@1.0.0`:

- `movements_to_avoid` uses the **existing built-in exercise movement-pattern
  vocabulary** rather than a parallel identifier system. The canonical set is
  the union of `movementPatterns` declared by the shipped catalog — 18 tokens:
  `bridging`, `deep_squat`, `dips`, `front_rack_loading`, `good_morning`,
  `heavy_hinge`, `heavy_pressing`, `high_impact_cardio`, `jumping`,
  `loaded_carries`, `loaded_spinal_flexion`, `lunge`, `max_effort_lifts`,
  `overhead_press`, `running`, `skull_crushers`, `sprinting`,
  `valsalva_heavy_lifts`. `behind_neck_press` exists in the `MovementPattern`
  type but no shipped exercise declares it, so offering it could exclude
  nothing; it is deliberately absent. A contract audit recomputes the union and
  fails on divergence, so a catalog change forces a deliberate vocabulary
  decision.
- `affected_areas` is a new, fixed **wellness-owned** anatomical vocabulary —
  18 tokens: `abdomen`, `ankle`, `chest`, `elbow`, `foot`, `forearm`, `groin`,
  `hand`, `hip`, `knee`, `lower_back`, `lower_leg`, `neck`, `shoulder`,
  `thigh`, `upper_arm`, `upper_back`, `wrist`. These are **anatomical regions,
  not diagnoses**, and they cover the regions the shipped exercise catalog can
  actually load, so a user need not approximate. `head` is deliberately
  **excluded**: a head-related concern belongs with a qualified professional,
  not in a deterministic exercise mapping.
- Both are stable, lowercase, language-neutral tokens. Presentation labels
  (EN/ES) belong to W-3 and never reach storage.
- **Both vocabularies are closed at the storage boundary, in both databases.**
  PostgreSQL requires each array to be contained by its explicit allowed-token
  array (`<@`) beside the existing structural checks; SQLite adds two named
  validation triggers — `trg_wellness_safety_profiles_tokens_insert` and
  `..._tokens_update` — which walk `json_each` and reject any element that is
  not JSON text or falls outside the allowed set. So an unknown token, an
  uppercase variant, a blank string, a number, a boolean, `null`, a nested
  array/object, and any lowercase clinical sentence are all refused. Each
  migration writes its vocabulary out as a self-contained snapshot, and a
  cross-layer audit asserts both allowlists equal the TypeScript contract
  exactly; changing a vocabulary therefore needs a **new forward-only
  migration** on both sides.

**Representation.** Tokens are stored inline — PostgreSQL `text[]`, SQLite
JSON-array `TEXT` (the shipped `user_profiles.equipment` precedent, since
SQLite has no array type) — so the profile stays **one atomic sync entity**: a
device can never publish the evaluation flag and the limitations as two
independently ordered changes. Per-token child entities were rejected: they
would multiply the sync surface for tokens that carry no state of their own.
The PostgreSQL column type also enforces element typing, which no SQLite CHECK
can express.

**Invariants the databases enforce.** At most one **live** profile per user (a
partial unique index on `(user_id) WHERE deleted_at IS NULL`, so tombstones may
still sync); flag/date consistency in both directions; both token lists
non-null, defaulting to empty, single-dimension, bounded at 64, with no NULL,
empty or uppercase element, valid JSON-array shape on SQLite, and **every
element drawn from its closed vocabulary on both sides**; `version >= 1`; owner
FK with `ON DELETE CASCADE` on both sides, so account deletion erases the
profile. The SQLite dirty-row index is composite and user-scoped —
`idx_wellness_safety_profiles_user_dirty (user_id, sync_status) WHERE
sync_status != 'synced'` — because every W-2 scan is per authenticated
account, so a status-only index would invite an unscoped scan.

**Ownership, stated precisely.** Ownership is **structurally represented and
cascade-protected**: `user_id` is `NOT NULL`, references the account, and the
row is erased with it. That is *not* access control — a foreign key proves the
owner exists, but a query by `id` alone would still read another user's row.
**W-2 must apply the authenticated `user_id` predicate to every read, write,
delete, dirty-row scan, push and pull, and must ship explicit cross-user
denial/isolation tests.** W-1 deliberately implements none of that repository
behaviour.

**Deliberately application-owned, not database-enforced.** "The evaluation date
is not in the future" is clock-dependent, so a CHECK would let a stored row
change validity over time; PostgreSQL still guarantees a real calendar date
through its `DATE` type, while SQLite validates the `YYYY-MM-DD` shape with a
deterministic `GLOB` and leaves calendar validity (e.g. 2026-02-31) to the same
boundary. Deterministic normalization — trim, lowercase, deduplicate, sort — is
stated in the contract and owned by W-2/W-3: the databases reject an invalid
token but neither reorder nor de-duplicate a valid list. W-1 introduces no
repository behaviour.

**Sensitivity.** Self-declared limitations are wellness data of the same class
as an ADR-P014 `dietary_preferences` allergy token and an ADR-P016 body metric,
both of which already ship as structured plaintext tokens/values with only free
text encrypted. W-1 follows that precedent and goes further by having no
free-text column at all. These tokens are user content, never operational
metadata: they must not be logged, sent to Sentry, or placed in an audit
payload (`.ai/05_SECURITY.md` Logging). This does **not** reclassify the
dormant medical information, which keeps its own encrypted columns and
protections.

**Migrations.** Forward-only and purely additive on both sides; no historical
migration is edited. PostgreSQL:
`20260908120000_add_wellness_safety_profiles` (table, reviewed CHECKs including
the two vocabulary allowlists, the partial unique index, the FK, and the shared
`assign_sync_seq()` trigger reusing the existing `sync_seq_global` sequence — no
earlier trigger changed). SQLite: `007-wellness-safety-profile` (table, CHECKs,
the partial unique live index, the user-scoped dirty index and the two
vocabulary triggers), registered so the versions are exactly
`[1,2,3,4,5,6,7]`; migration 006 shipped with ADR-P030 C-1 and is immutable, so
W-1 takes 007 as that record requires.

**Scope held.** No repository, store, sync handler or entity registration (W-2),
no API module, DTO or endpoint, no composition-root wiring, no UI, localization
copy or onboarding (W-3), no iCoach consumption or rule-version change (W-4), no
supplement capability (W-5), no dependency and no medical-domain change.
**W-2 through W-5 remained unimplemented and unauthorized at the time of this
record**; each needed its own authorization. *(Since: **W-2**, **W-3** and
**W-4** have shipped — see their own records below and ADR-P031. **W-5**
remains unimplemented and unauthorized, and still requires its own accepted ADR
and qualified legal/domain review.)*

### Slice W-2 Implementation Record — Wellness Safety Profile Read/Write and Sync

**Implemented.** W-2 adds the offline-first runtime for the W-1 contract:
persistence, deterministic validation and two-way synchronization. It adds no
UI, no copy and no iCoach behaviour.

**Mobile.** A wellness repository and application boundary provide get,
save/upsert and soft-delete. Each write lands in SQLite as `pending` **and
enqueues its user-scoped sync operation in the same transaction**, so a device
can never hold a row the server will never hear about, or a queued operation
for a row that does not exist; a forced failure on either half rolls back the
other. Validation runs before the transaction opens.

**Deterministic normalization** — trim, lowercase, validate membership,
deduplicate, sort — runs on both token arrays, and the API mirrors the same
algorithm. Both sides fail closed: an unknown token, a blank entry, a
non-string element or an over-long list is rejected rather than dropped, since
silently discarding a declared limitation would understate what the user
reported. Flag/date consistency is strict in both directions, `evaluation_date`
must be a real calendar date (`2026-02-31` is refused), and a device-local
future date is rejected against an **injected** calendar date rather than a
wall clock.

**The singleton id is the authenticated user's UUID** (`id === userId`). The
aggregate is one row per user, so letting each device mint a UUID would make two
offline first-writes two sync identities for one logical row — the second would
be an unreconcilable CREATE that the partial unique index rejects outright.
Deriving the id from the owner makes independent offline creations converge:
the second push meets the pipeline's existing CREATE-over-existing-state rule
and returns CONFLICT with the server snapshot, exactly like a stale update.

**Pull applier.** `wellness_safety_profiles` is registered exactly once in the
mobile composition root. `EntityApplier` was extended minimally — the sync
worker now passes the active `userId` as the final argument to
`applyServerChange` and `markConflict`. Existing appliers are untouched and
ignore it (a function declared with fewer parameters still satisfies the
signature); the **wellness applier requires it** and verifies that the pulled
row's owner *and* id match the active user before any statement runs. Its
conflict marking is owner-scoped rather than by id alone. The older
progress/profile appliers write whatever owner the payload carries; that shape
was deliberately not copied.

**Inbound rows are decoded strictly, never coerced.** Both inbound edges — a
row read back from SQLite and a row pulled from the server — go through pure
decoders that validate ownership and the singleton id, both token lists against
the closed vocabularies (exact membership, no trim/lowercase repair), a
positive-integer version, both required timestamps — complete RFC 3339
instants, seconds and timezone designator included — the flag/date pairing and
the tombstone, and **throw** on anything else. Booleans are decoded **per
boundary**: a stored row may only carry SQLite's 0/1 (migration 007's column
type), a pulled row only JSON true/false, so a row from the wrong side of the
boundary is refused instead of interpreted. Nothing turns malformed JSON
into an empty list, a missing timestamp into "now", a truthy value into a
boolean or an arbitrary value into a string: for a safety profile the
plausible-looking repair is the dangerous outcome, because an empty
`movements_to_avoid` reads as "no limitations declared". A rejected token is
never echoed in the error. Decoding runs before any statement, so an invalid
pull leaves the local row exactly as it was and — because the worker does not
swallow the throw — the entity's pull cursor is not advanced, so the page is
retried rather than skipped. An **inbound** evaluation date is checked for
calendar validity but deliberately NOT against the device's own "not in the
future" rule: a device west of the writer can legitimately see a server date one
day ahead of its local today, and that rule belongs to creation only.

**API.** A new wellness module contributes domain types, a repository port, a
strict payload parser, a Prisma repository, a mapper and one `EntitySyncHandler`
registered for `wellness_safety_profiles` alone. There is **no REST controller
and no new endpoint** — `/sync/push` and `/sync/pull` are the transport.
Ownership is derived only from the authenticated `userId`: a client-supplied
`id` or `user_id` is not read at all, so it cannot influence what is written,
and `entityId === userId` is required. Every get, create, update, delete, state
lookup and pull query carries the authenticated user; mutations use owner-scoped
`updateMany` and treat a zero-row result as an explicit failure instead of a
silent no-op. Optimistic-version conflicts, idempotent replay by operation id
and tombstone delivery through incremental pull are the existing pipeline's
behaviour, unchanged.

Server-side time comes only from the **injected clock**, read **once per
operation** in the handler and passed down: the same instant bounds the
evaluation date and, for a delete, becomes `deleted_at`, so a tombstone is
deterministic and the persistence layer holds no time source of its own. A
completed evaluation may not be dated later than **UTC-today + one day**. The bound is deliberately
loose because the server stores no user timezone — a hard UTC bound would reject
an honest same-day entry from a device up to UTC+14 — and it exists to catch a
tampered client, not to replace the device rule.

**Ownership, restated.** The foreign key still only proves the owner exists.
What W-2 adds is the predicate: every statement on both sides carries the
authenticated `user_id`, and the tests assert isolation from the other account's
session rather than from SQL inspection.

**Sensitivity.** The token arrays are user-declared wellness content: they are
never logged, never attached to an error message (a rejected token is not
echoed), and no audit entry is written. The handler deliberately implements no
`redactForConflict`, because the row has no free text to strip.

**Scope held.** No UI, localization copy or onboarding (W-3); no iCoach input or
rule-version change (W-4); no supplement capability (W-5); no dependency; and
**no schema change** — W-1's migrations already carry everything W-2 needs.
Medical dormancy is unchanged: no medical handler is registered and the retained
medical tables are neither read nor written.

### Slice W-3 Implementation Record — Onboarding Recommendation and Capture UI

**Implemented.** W-3 is the first slice a user can see. It adds one
session-guarded route, a dashboard recommendation, a persistent dashboard
navigation entry and **109** EN/ES localization keys over the shipped W-2
boundary. It adds no API, schema, migration, dependency or sync-policy change,
and nothing consumes the profile yet.

**The product is named AppFitnessRD** in every W-3 user-facing string, per
ADR-P028. Older copy elsewhere still says "AppFitness"; that is historical
evidence and was deliberately not touched by this slice.

**Recommends, never requires.** A dashboard card recommends a professional
physical evaluation and routes straight to the capture surface. It gates
nothing: navigation, the assessment, nutrition, exercise, workout logging,
progress and offline operation behave identically whether or not a profile
exists. It is deliberately **not** a fourth first-run checklist step —
ADR-P027's three steps are prerequisites the assessment cannot compute without,
and its "n of 3 complete" line is unchanged — so it renders as its own card and
`onboarding-checklist-card.tsx` is untouched. The card **hides itself** once
anything is recorded, and while loading, on Web and on a read failure, so it
never becomes permanent dashboard furniture or a second error treatment. The
durable way back in is a dashboard navigation entry that is present in every
state, recorded or not.

**What the surface asks, and nothing more.** Whether a professional physical
evaluation was completed; its date **only if** it was (a conditional field that
disappears on "not yet", which always persists a null date); and the two
closed W-1 vocabularies as multi-selects. Limitations stay selectable with no
evaluation at all (W-1 invariant 4). There is **no free-text input of any
kind** — a spec counts the rendered `TextInput` host nodes and requires exactly
one (the date) and **zero** when no evaluation is reported — so no provider
identity, finding, diagnosis, condition, medication, treatment, rehabilitation
instruction, document, clearance, severity, dosage or supplement can be
entered. Decision 3 is now enforced by the absence of an input as well as by
W-1's column set.

**Labels are presentation, tokens are storage.** Each vocabulary token maps to
a localization key **one way** — token → label. No label ever maps back, so a
translated string cannot become stored data, and switching language cannot
change what is persisted or normalized. Both maps are keyed by the token
union, so adding a vocabulary token without authoring both labels fails
`tsc`; a spec additionally proves every token has a non-empty, distinct label
in **both** catalogs. Chip order is token order, so the layout is identical in
both languages.

**Safety copy is enforced, not reviewed.** A dedicated spec
(`wellness-safety-copy.spec.ts`) asserts the positive statements — fitness and
general-wellness software, does not diagnose or treat, does not decide whether
exercise is safe, recommends a qualified professional, states what is never
asked for — and the prohibitions: **no string describes the user as safe,
cleared, approved or medically fit** unless the same string carries a negation;
no string diagnoses, prescribes or promises supervision; none asks for a
provider, a finding or a document; none promises a conflict-resolution
destination; and none leaks a system word or a raw token. Selecting nothing is
explicitly a declaration of no limitations and explicitly **not** a clearance,
because that is the dangerous misreading of an empty list.

**Write outcomes are exhaustive over the sync state.** A confirmation has two
inputs — what the user did and where that change stands — so the screen picks
copy from a `Record` keyed by **both** unions: `saved` / `removed` ×
`synced` / `pending` / `conflict`, six worded pairs, and a missing pair fails
`tsc`. The first implementation treated everything that was not `pending` as
synchronized, which let a parked **conflict** render a `success` "up to date"
banner directly above the Conflict warning — a contradiction, and a claim the
repository cannot support. Now `synced` may claim completion, `pending` says
the change is stored on this device and awaiting synchronization, and
`conflict` acknowledges the **local** action only and states that the existing
difference remains: never complete, current everywhere, up to date or
resolved. The report-only Conflict banner still renders beneath the
confirmation and **no resolution behaviour is added** (BUG-012), nor is the
"both versions preserved" claim made (BUG-014).

**Removal is from the active profile, not erasure.** W-2 removal is a soft
delete: it sets `deleted_at` / `deleted_by`, bumps the version and queues the
tombstone, and it does **not** blank the stored field values. Copy that
promised "the app will stop keeping your evaluation date and the limitations
you declared" was therefore false and is replaced: the details **stop being
part of the active profile** and are no longer shown or used, a **record of
the removal stays on this device** and synchronizes to the other devices, and
**account deletion is named as the whole-account erasure path** (ADR-P011).
No retention period and no legal or regulatory promise is stated, and the
pending and conflict arms describe their synchronization status honestly. A
spec rejects the erasure vocabulary across the whole family.

**Pending copy is factual, not absolute.** The queued-write wording opened
with "Nothing is lost." — a guarantee the product cannot make, because the
queue lives on a device that can be lost before it drains. It now states only
that the answers are stored on this device and are waiting to synchronize; a
spec rejects absolute wording anywhere in the family. Distinction 4 is about
not alarming the user, not about promising the impossible.

**States.** Six canonical states, bound per trigger in
`.ai/18_SCREEN_STATE_MATRICES.md` §11: Loading (no form, so a blank form is
never mistaken for "nothing declared"), Empty (the same form, prefilled
blank), Error, Pending sync (reassuring — the write **is** on the device),
Conflict (`warning`, report-only, with no "both versions preserved" claim
given BUG-014) and Web unavailable (`info`, no retry, no unsaveable form).
**Data-gap and Offline are not applicable** and carry their reasons there.
Error has four distinct treatments: the load failure, which ships **the first
retry control in the product** and hides the form because an edit over an
unknown read would be an uninformed overwrite; the save failure; the removal
failure; and a refused stored row.

**A refused stored row is replaced, never repaired.** W-2 decodes stored rows
strictly and throws instead of returning a degraded profile. The store maps
that throw to a discriminant, the screen renders safe localized copy with **no
reason, field or token value**, and the reason is **not logged** either — a
decoder detail is not something to emit to a console or a crash reporter. The
stored row is left exactly as it is: no repair write, no delete, no overwrite.
The offered recovery is re-entering the answers, which is an ordinary save.

**The store carries a discriminant, not a sentence.** `.ai/08_UI_UX.md`
distinction 8 says the store `error` field is a discriminant and the
presentation layer supplies localized copy; this store is the first to
implement that literally, with a five-member union instead of the English
strings the older stores hold. Every publish is gated by the ADR-P030 C-1
session guard, and the cached profile is dropped on any account transition.

**Pending and Conflict are told apart without touching W-2.** The shipped
dirty probe is true for both a queued write and a parked conflict, so a small
application module reads conflict presence from the existing user-scoped
`sync_conflicts` store and gives conflict precedence. The conflict rows carry
the local and server token lists in their payloads; that query's result is
reduced to a boolean immediately and **only the boolean leaves the application
layer**, so no token can reach a component, a log or Sentry. Nothing is
resolved **on this surface**, which offers no resolution path by design.
*(BUG-012 was open when this was written; it is **Done** as of 2026-09-15, and
resolution now lives on its own `/sync-conflicts` route — not here.)*

**Removal is confirmed and privacy-preserving.** A soft delete behind an
explicit two-step confirmation (the shipped `EvaluationHistory` idiom):
cancelling changes nothing, and a failed removal leaves the confirmation open
rather than implying success.

**Accessibility, stated at code level only.** Field groups carry a visible
legend and hint; each chip carries a `checkbox` role, `accessibilityState`, a
group-qualified accessible name and a 48pt target; **selection is never colour
alone** (ADR-P022 Decision 7) — a marker glyph and a heavier border carry it,
and the glyph is hidden from assistive technology because it duplicates the
state the chip already exposes. The multi-select is a new component rather than
a change to the shared `FormSelect`, and it does not reproduce that component's
recorded dark-theme contrast defect (`.ai/08_UI_UX.md` §Finding 1,
FEATURE-010): it uses the shipped `primaryContainer` pair, measured at
**13.79:1** light and **6.87:1** dark for the label, with selected/unselected
borders at **3.12:1 / 8.13:1** and **3.96:1 / 4.69:1** against
`surfaceVariant` — all above their WCAG 2.2 AA thresholds, and it decides no
token value.

**The conditional date field is deliberately not announced.** ADR-P024
Decision 3 authorizes `aria-live` on exactly one node — the localized
validation-error message `FormField` already renders — and on nothing else. An
earlier revision of this slice put `aria-live="polite"` on the container that
reveals the date field; that is a second announcement mechanism W-3 has no
authorization to add, so it was removed. The field is visible and keyboard
reachable, its *appearance* is not programmatically announced, and
`FormField`'s shipped validation-error behaviour is untouched. **No VoiceOver,
TalkBack or browser-AT outcome is claimed anywhere in this slice**; that
remains the UX-4C manual pass.

**Documentation contradictions W-3 exposed, and reconciled.** Three records
stopped being true and were corrected rather than left to drift:

- `.ai/08_UI_UX.md` §Current implementation evidence read "Retry-related
  localization keys: **0** — no retry affordance exists anywhere". The 0 stays
  as `2692e589`'s evidence, and the row and a new note record **2** keys on
  **one** surface with ADR-P017 W-3 (TARGET). The announcement evidence is
  corrected in the same note: native `accessibilityLiveRegion` and imperative
  `announceForAccessibility` remain **0**, while **two** production
  `aria-live` props already exist — on `AuthTextField`'s and `FormField`'s
  validation-error messages — and **W-3 adds none**.
- `.ai/17_PRODUCT_FLOWS.md` §Flow 1 read "PROPOSED in its entirety … no
  onboarding surface exists on `main`", which UX-4B falsified at `552f4b7`
  when it shipped the advisory checklist card and its seven keys. Flow 1 is now
  SHIPPED in that advisory form, and it states explicitly that W-3 is a
  separate TARGET surface and not a checklist step.
- `.ai/11_BACKLOG.md` §3 read "The Wellness Safety Profile itself is **not**
  implemented", untrue since W-1. It now records W-1/W-2 as shipped, W-3 as
  the current TARGET candidate, and W-4 as unimplemented.

**Scope held.** No API, schema, migration, dependency, medical-domain,
retained-medical-data or sync-policy change; no W-4 iCoach consumption and no
W-5 supplement functionality. A spec walks the wellness feature and the iCoach,
nutrition and workout features in both directions to prove it: no wellness
file imports an engine, plan or routine module, and no consumer names the
profile at all. **W-4 and W-5 remain unimplemented and unauthorized**, and W-5
additionally requires its own accepted ADR and legal review.

### Wellness Safety Profile — Slice Plan

Sequenced so no consumer ships before its contract. Each needs its own
authorization, branch, validation and review.

| # | Slice | Depends on | Notes |
|---|---|---|---|
| **W-0** | **Public medical API/sync disconnection** — this record | — | **Implemented** |
| **W-1** | **Wellness Safety Profile contract**: a wellness-owned schema for the evaluation-completed flag + date and self-declared limitations (affected areas, movements to avoid). Forward-only PostgreSQL + SQLite migrations, **never** reusing a medical table or column | W-0 | **Implemented** — contract + storage only (record above). No repository, sync, UI or iCoach input |
| **W-2** | **Offline-first read/write + sync**: repository, sync handler and entity registration on both sides, under the existing conflict/versioning contract | W-1 | **Implemented** — record above. Registers the **wellness** entity type; still no UI or iCoach input |
| **W-3** | **Onboarding recommendation + capture UI**, EN/ES, accessible: recommends a professional evaluation, records only the flag/date, and captures limitations. Explicitly non-diagnostic copy | W-2 | **Implemented** — record above. One route, a dashboard recommendation and entry, 109 EN/ES keys; still no iCoach input |
| **W-4** | **Deterministic iCoach consumption**: limitations conservatively exclude movements or lower workload, versioned and explainable, never reinterpreted as diagnosis or clearance (Decision 6) | W-3 | **Contract frozen by ADR-P031 (Proposed)** in slice **W-4A**; implementation slices W-4B … W-4E are unauthorized until it is accepted. Rule-version bump; deterministic tests |
| **W-5** | **Supplement education boundary** — **optional**: food-first educational information only; **no dosage of any kind**, no product or brand recommendation, no therapeutic claims, no medication-interaction decisions; any uncertainty, limitation, allergy, health concern or medication question defers to a qualified professional | W-4 | **Requires its own accepted ADR and legal review before any implementation** |

### Supersedes / Preserves

- Supersedes the **public-product-scope** portions of ADR-0007 and the original
  Phase 20 commercial-v1 feature-completeness verdict.
- Preserves ADR-0011, ADR-P001, ADR-P006, and ADR-P011 for all retained medical
  structures and data.
- Preserves the deterministic/offline-first architecture of ADR-0006/0007.

### Related Documents

- `.ai/00_PROJECT.md`
- `.ai/06_MOBILE.md`
- `.ai/07_ICOACH.md`
- `.ai/08_UI_UX.md`
- `.ai/11_BACKLOG.md`
- `.ai/13_MIGRATION_ROADMAP.md`
- `docs/RELEASE_READINESS.md`

---

## ADR-P018 — Web Platform Storage and Authentication

Status: Accepted
Date: 2026-08-13
Owner: Architecture / Security

### Context

AppFitness ships React Native / Expo builds for Android and iOS, where sensitive
material (access tokens, refresh tokens, session payloads, and the AES-256
medical field-encryption key of ADR-P006) is held exclusively in the device
keystore through `expo-secure-store` (SECURITY-001, `.ai/05_SECURITY.md`).

Expo Web has no `expo-secure-store` backend. On the web target the SecureStore
calls reject at runtime (`ExpoSecureStore.getValueWithKeyAsync is not a
function`), which previously crashed app startup. The startup crash itself was
already resolved defensively: session restoration now fails safe to
`unauthenticated` when secure storage is unavailable, and language
initialization already falls back to the system locale. Those guards keep the
app from crashing, but they do not define how — or whether — Web is allowed to
store data or authenticate. Doing that safely requires a recorded decision,
because the naive fix (a generic `localStorage` fallback for everything that
used SecureStore) would place tokens, sessions, and the medical key in
JS-readable web storage and directly violate SECURITY-001 and ADR-P006.

This ADR is documentation-only. It records the approved target architecture for
Web storage and authentication and authorizes a sequence of small,
independently reviewed implementation slices. It does not change any runtime,
API, CORS, cookie, or storage behavior, and it does not declare Web a supported
platform.

### Decision

1. **Platform status.** Android and iOS remain the primary, supported platforms.
   Web is a future target that stays gated until its security and compatibility
   requirements are met. No offline-first parity is claimed for Web; the
   offline-first guarantees of ADR-0006/0007 continue to describe native only.

2. **Language preference on Web.** Web may persist only the non-sensitive UI
   language preference in `localStorage`. This is the sole value approved for
   JS-readable persistent web storage. Native platforms keep their existing
   approved storage (the SecureStore-backed language preference) unchanged.

3. **Interim Web authentication.** Access tokens, refresh tokens, session
   payloads, credentials, and encryption keys must never be written to
   `localStorage` or `sessionStorage`. An interim Web session may hold a Bearer
   access token in memory only. Reloading the page or closing the tab ends the
   interim Web session by design. No persistent authenticated Web session may be
   claimed or advertised for the interim adapter.

4. **Dormant medical encryption on Web.** No ephemeral Web encryption key may be
   created. An ephemeral or regenerated key would render previously encrypted
   medical data unreadable after reload and could silently corrupt the
   protection model of ADR-P006. The retained medical functionality (dormant per
   ADR-P017) remains inaccessible on Web. If dormant medical encryption is
   invoked on Web, it must fail safely and deterministically rather than
   fabricate a key or degrade protection.

5. **Production Web authentication (future, owner-gated).** The approved
   persistent design for production Web is backend-issued, HttpOnly, Secure,
   `SameSite` session cookies. That design additionally requires refresh-token
   rotation, cookie clearing on logout, explicit-origin credentialed CORS, and
   CSRF protection. It is a separate, owner-gated effort and is explicitly not
   part of the interim adapter work.

6. **CORS.** The backend must never use wildcard origins. Only explicitly
   configured Web origins are allowed. Interim Bearer-based Web calls require
   `Authorization`-header support; the later cookie-based design additionally
   requires credentialed CORS plus CSRF protection. Development and production
   origins are configured separately; no origin values are established by this
   ADR.

7. **Explicitly rejected approaches.** The following are rejected and must not be
   introduced:
   - `localStorage` for tokens or session payloads.
   - `sessionStorage` for tokens or session payloads.
   - Any JS-readable persistent storage of authenticated session state.
   - `localStorage` (or any JS-readable storage) for encryption keys.
   - A single generic `localStorage` fallback shared by all SecureStore
     consumers.
   - Permissive wildcard (`*`) CORS.

8. **Planned implementation slices.** This ADR authorizes, but does not
   implement, the following separately reviewed slices:
   - **Slice 2A** — a Web adapter for the non-sensitive language preference
     only (`localStorage`), with native behavior unchanged.
   - **Slice 2B** — a memory-only Web session adapter plus safe rejection of
     dormant medical-encryption invocation on Web.
   - **Slice 3** — explicit-origin backend CORS supporting interim Bearer Web
     authentication.
   - **Slice 4** — future HttpOnly-cookie Web authentication with refresh
     rotation, logout clearing, credentialed CORS, and CSRF protection
     (owner-gated).
   - **Separate cleanup** — diagnose and fix the dormant `/evaluation-edit`
     typed-route error without exposing medical navigation. Tracked
     independently of this ADR and of the slices above.

### Options Considered

1. **Generic `localStorage` fallback for all SecureStore consumers.** Simplest to
   implement, but places tokens, session payloads, and the medical key in
   JS-readable storage. Rejected: violates SECURITY-001 and ADR-P006.
2. **Memory-only interim Web auth now, HttpOnly cookies for production later
   (selected).** Keeps sensitive material out of JS-readable storage, permits an
   interim signed-in Web experience, and reserves a secure persistent design for
   a dedicated future slice.
3. **Block Web entirely until cookie auth ships.** Safe but delays any Web
   progress and provides no incremental, reviewable path. Rejected in favor of
   the gated slice sequence.

### Rationale

Option 2 satisfies the security constraints while allowing incremental,
independently reviewed progress. Memory-only interim tokens keep sensitive data
out of JS-readable storage and accept a deliberate limitation (session ends on
reload) instead of weakening the security model. Persisting only the
non-sensitive language preference is a bounded, low-risk exception. Deferring
persistent Web auth to an HttpOnly-cookie design keeps tokens unreachable from
JavaScript and aligns with OWASP API/Mobile guidance. Refusing to create an
ephemeral Web encryption key preserves the integrity of previously encrypted
medical data under ADR-P006.

### Consequences

Positive:

- Sensitive material (tokens, sessions, credentials, encryption keys) never
  enters JS-readable web storage; SECURITY-001 and ADR-P006 remain intact.
- Provides a clear, small-slice implementation path (2A, 2B, 3, 4) that can each
  be reviewed and merged independently.
- Preserves native behavior unchanged; no platform is downgraded.
- Records an explicit, secure target for production Web authentication.

Negative:

- The interim Web session does not survive reload or tab close; no persistent
  authenticated Web session is available until the cookie-based slice ships.
- Retained medical functionality stays inaccessible on Web.
- Full secure Web authentication requires backend work (cookies, credentialed
  CORS, CSRF) that is deferred and owner-gated.

### Supersedes / Preserves

- Preserves SECURITY-001, ADR-P006 (medical field encryption), and the
  SecureStore-only token/key policy for all platforms.
- Preserves ADR-P017 medical-domain dormancy: this ADR does not reactivate any
  medical functionality on any platform.
- Preserves the deterministic, offline-first native architecture of
  ADR-0006/0007; it adds no offline-first claim for Web.

### Related Documents

- `.ai/00_PROJECT.md`
- `.ai/01_ARCHITECTURE.md`
- `.ai/05_SECURITY.md`
- `.ai/06_MOBILE.md`
- `.ai/10_DEPLOYMENT.md`
- `.ai/11_BACKLOG.md`
- `docs/RELEASE_READINESS.md`

---

## ADR-P019 — Interim Web Local-Data Dormancy

Status: Accepted
Date: 2026-08-14
Owner: Architecture / Security

### Context

Native (Android/iOS) uses a local Expo SQLite database as the offline-first
operational store (ADR-0006/0007, `.ai/04_DATABASE.md`): every session-establishing
path mirrors the account into `local_user` (so FK-checked local writes succeed),
and all feature repositories (profile, goal, nutrition, workout, progress, the
sync/offline queue, and the dormant medical module) read and write through it.

`expo-sqlite` has no working Web backend in this build (its Web WASM path needs
cross-origin isolation that is not configured). Database initialization is lazy,
so the Web app boots and the signed-out screen renders, but the first database
access — `ensureLocalUser()` during sign-up/sign-in — throws. Because the auth
screen catches every error as a generic failure, a registration that already
succeeded on the server is presented to the user as "authentication failed," and
the authenticated shell is unreachable on Web. Dashboard hydration would fail at
the next database access regardless.

ADR-P018 already established the Web posture for the adjacent concerns: language
preference in `localStorage`, memory-only Web sessions, and fail-safe dormant
medical encryption. This ADR extends that posture to the local database so Web
authentication can establish a session and render an honest, limited shell —
without persisting sensitive data in the browser and without changing native.

### Decision

1. **Native unchanged.** Native remains SQLite-backed and offline-first. Native
   repositories, migrations, the synchronization queue, and offline behavior are
   untouched by this decision.

2. **Web auth needs no local SQLite user.** On Web, authentication may use the
   existing memory-only session (ADR-P018) without creating a local SQLite
   `local_user` row. `ensureLocalUser()` is a safe no-op on Web because there is
   no local database to satisfy.

3. **No sensitive Web persistence.** Web must not persist fitness, nutrition,
   workout, progress, or other sensitive user data in `localStorage`,
   `sessionStorage`, IndexedDB, OPFS, files, or any plaintext store. (The only
   Web persistence approved anywhere remains the non-sensitive language
   preference in `localStorage`, per ADR-P018.)

4. **Local database is dormant/unsupported on Web.** Until a separately approved
   full Web-data architecture exists, the local-database capability is
   unsupported and dormant on Web.

5. **DB-backed Web features fail visibly.** Every database-backed feature must,
   on Web, render an explicit bilingual (EN/ES) "unavailable on Web" state. It
   must never crash, never silently no-op, never fabricate or sample data, and
   never imply full parity.

6. **Account deletion still deletes the server account.** On Web, account
   deletion must still delete the server-side account; the local-database
   cleanup step (`wipeDatabase`) is an explicit safe no-op on Web because Web
   stores no local database.

7. **Medical/encryption dormancy preserved.** The dormant medical domain
   (ADR-P017) and fail-safe dormant field encryption on Web (ADR-P018 Slice 2B2)
   are unchanged and remain unavailable on Web.

8. **Honest interim goal.** The interim goal is safe authentication plus an
   honest, limited shell — not full Web product support and not offline
   capability on Web.

### Options Considered

1. **Web-only `ensureLocalUser` no-op alone.** Unblocks login but the dashboard
   and every feature screen still fail at their first database read. Rejected as
   insufficient on its own — it would present a broken shell.
2. **Fail-safe dormant Web database boundary + explicit "unavailable on Web"
   features (selected).** A `database.web.ts` boundary makes database operations
   fail deterministically; the auth path no-ops `ensureLocalUser`; DB-backed
   screens degrade to an explicit unavailable state. Consistent with ADR-P018's
   dormant pattern; no sensitive persistence; native untouched.
3. **Ephemeral in-memory Web database.** Could make features function against
   throwaway data, but depends on the (currently non-functional) expo-sqlite Web
   runtime and risks implying parity for data that is silently lost on reload.
   Deferred.
4. **Browser-persistent database (OPFS / expo-sqlite Web).** Would persist
   health-adjacent data in the browser, conflicting with the memory-only session
   model and requiring cross-origin-isolation headers plus a security/privacy
   review. Deferred to a separate ADR.
5. **API-first Web repositories.** Real parity from the server with no local
   persistence, but requires substantial new backend endpoints and a repository
   rewrite. Deferred to a separate ADR.

### Rationale

Option 2 is the smallest change that unblocks Web authentication while remaining
truthful about capability. It reuses the established `.web.ts` platform-file seam
(as with session storage, field encryption, and language storage), keeps all
sensitive data out of browser storage, preserves native behavior byte-for-byte,
and fails visibly rather than silently. Options 3–5 either depend on unproven Web
runtime support or introduce persistence/architecture changes that require their
own ADR and security review.

### Consequences

Positive:

- Web authentication can establish a session and render a shell instead of
  falsely reporting a successful registration as a failure.
- No sensitive user data is persisted in the browser; native and offline-first
  behavior are unchanged.
- Web limitations are explicit and honest (no implied parity).

Negative:

- Web has no working data features in the interim — DB-backed screens show an
  "unavailable on Web" state.
- No offline capability on Web.
- Full Web product support requires a future, separately approved architecture.

### Implementation Sequence (separately reviewed slices)

1. **2B3A** — Web database boundary + authentication unblock: add the Web
   database adapter (deterministic "unsupported on Web" for DB operations; safe
   no-op `closeDatabase`/`wipeDatabase`) and the Web `ensureLocalUser` no-op so a
   successful server auth establishes the memory-only session.
2. **2B3B** — centralized Web capability / route degradation, beginning with the
   dashboard: DB-backed surfaces detect the dormant Web database and render the
   explicit bilingual "unavailable on Web" state, without touching protected
   Progress work.
3. **Additional feature-specific Web degradation slices** (profile/goal,
   nutrition, workout, progress) as needed, each separately reviewed.
4. **2B4** — distinguish credential errors from unexpected post-auth failures on
   the sign-in surface, so a successful server auth is never mislabeled and
   non-credential errors are reported distinctly (and logged, not swallowed).
5. **Future full Web parity** (browser-persistent database or API-first Web
   repositories) only under a new ADR with a security/privacy review and an
   implementation plan.

### Supersedes / Preserves

- Extends ADR-P018 (Web storage & authentication) to the local database; adds no
  new sensitive Web persistence.
- Preserves ADR-0006/0007 native offline-first SQLite architecture, ADR-P017
  medical-domain dormancy, and ADR-P006 field-encryption policy.
- Preserves `.ai/04_DATABASE.md` and `.ai/06_MOBILE.md` for native; this ADR only
  scopes Web behavior as dormant.

### Related Documents

- `.ai/00_PROJECT.md`
- `.ai/04_DATABASE.md`
- `.ai/06_MOBILE.md`
- `.ai/05_SECURITY.md`
- `.ai/11_BACKLOG.md`
- `docs/RELEASE_READINESS.md`

---

## ADR-P020 — API Rate Limiting and Brute-Force Protection

Status: Accepted
Date: 2026-08-20
Owner: Architecture / Security

### Context

`.ai/05_SECURITY.md` requires rate limiting on every endpoint ("API Security"),
and `.ai/10_DEPLOYMENT.md` lists rate limiting as a mandatory backend runtime
requirement. The NestJS API (the migration-target backend) currently enforces
**no** rate limiting: `api/src/main.ts` wires only `ValidationPipe`, CORS, and
Swagger; the global guards (`api/src/modules/auth/auth.module.ts`) are
`JwtAuthGuard` then `RolesGuard`, neither of which throttles. The only precedent
in the repository is the retired Express MVP (`server/src/middlewares/rateLimiter.ts`,
`express-rate-limit`: auth 20/15 min, general 120/60 s), which does not run in
the NestJS API.

The public auth surface is the primary brute-force target: `POST /auth/register`,
`POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout` are all `@Public()`
(`api/src/modules/auth/presentation/auth.controller.ts`). `login` is already
uniform-failure / non-enumerating (`auth.service.ts` — "Invalid credentials" for
every failure mode), and refresh-token reuse already revokes the session family;
but nothing bounds request volume, so online password guessing, account-farming
registration, and refresh/sync flooding are unmitigated.

Infrastructure reality (`api/DEPLOYMENT.md`, `api/docker-compose.yml`,
`api/package.json`): hosting is Railway with a **single instance per
environment** (Development and Production each one service), the edge proxy
terminates TLS and forwards `X-Forwarded-For`, and **no Redis is provisioned or
depended upon** (no `redis`/`ioredis`/`bullmq` in the API; only PostgreSQL + `pg`).
Redis and BullMQ appear in the aspirational stack but are not deployed.

### Decision

1. **Library.** Adopt `@nestjs/throttler` `6.5.x` (latest 6.x; its
   `peerDependencies` include `@nestjs/common`/`@nestjs/core` `^11.0.0`, matching
   the API's NestJS 11). No new infrastructure dependency: throttler ships an
   in-memory storage backend; no Redis is added by this decision.

2. **Single unnamed/default throttler.** Configure exactly one default throttler
   (`ThrottlerModule.forRoot([{ ttl: seconds(60), limit: 120 }])`) and apply
   per-route caps with route-level `@Throttle({ default: { limit, ttl } })`
   overrides. **No named global buckets** are configured — named buckets emit
   `-{name}`-suffixed headers and risk unintended application to routes that were
   never meant to carry them; a single default throttler avoids both.

3. **Per-handler, per-IP keys (not one API-wide counter).** In `@nestjs/throttler`
   6.5.0 the guard computes
   `generateKey = sha256("${class}-${handler}-${name}-${tracker}")`, so each
   (controller class + handler + client IP) pair has its **own independent
   counter**. There is no single aggregate API-wide counter: exhausting one
   route's budget for one IP never affects a different route or a different IP.

4. **Client-IP tracking (corrected 2026-08-21).** The original decision keyed on
   `req.ip` with Express `trust proxy = 1` (trusting one Railway hop as the
   right-most `X-Forwarded-For` entry). **The 2026-08-21 Development live test
   disproved that assumption:** login requests fragmented across multiple tracker
   keys (non-monotonic `X-RateLimit-Remaining`/`-Reset`, request 21 never `429`),
   because Railway's proxy depth does not match a single hop and `req.ip`
   resolved to a *varying* internal address. A fixed-`X-Forwarded-For` control
   reproduced the fragmentation, proving the cause was tracker-key fragmentation
   — **not** multiple replicas and **not** a failure of in-memory storage.
   **Corrected design:** a small, pure, Railway-aware `getTracker`
   (`api/src/config/throttler.config.ts`) supplied through the ThrottlerModule's
   supported module-level `getTracker` option (no `AuthModule`/guard change).
   Per Railway's current platform contract, its edge sanitizes `X-Forwarded-For`
   and places the real connecting client IP in the FIRST (left-most) entry:
   - **On Railway** (detected by the auto-injected `RAILWAY_ENVIRONMENT_ID`
     marker): use the first XFF entry, strictly validated with Node's `net.isIP`.
   - **Off Railway:** use `req.ip`; never trust arbitrary client XFF directly.
   - **Fail closed:** if Railway's XFF is missing, non-string, empty, array-valued,
     or its first entry is not a valid IPv4/IPv6, return ONE deterministic shared
     key — never a varying proxy address. Raw IPs are never logged or exposed.
   No `X-Real-IP`, no Fastly-specific header, no numeric-hop assumption, no new
   dependency, no Redis, no env kill switch.

5. **No `trust proxy` hop assumption.** `app.set('trust proxy', 1)` (introduced
   solely for the original C-1A tracker) is **removed** — it was disproven above.
   Client attribution now comes from the Railway-aware `getTracker` (Decision 4),
   not from an Express proxy-hop count. The corrected behavior **passed the
   Development-first live test on 2026-08-21** (Implementation step 3): one stable
   sanitized client reached `429` at request 21 across varying trailing/spoofed
   `X-Forwarded-For` values; distinct-client bucket independence remains covered
   by the validated unit/E2E suite (the live IPv6 sub-proof did not run — no IPv6
   connectivity from the test client).

6. **Limits (per route, per IP).** Brute-force protection is prioritized for the
   guessable-secret routes (login/register); refresh and sync carry high-entropy,
   single-use / authenticated tokens, so their caps are abuse/DoS ceilings set
   generously to tolerate shared-NAT traffic:

   | Route | Limit / Window | Basis |
   |---|---|---|
   | `POST /auth/login` | 20 / 15 min | brute-force cap; matches retired legacy MVP; Argon2 is the deeper backstop |
   | `POST /auth/register` | 10 / 60 min | anti-account-farming; one signup + validation retries |
   | `POST /auth/refresh` | 120 / 15 min | 1 refresh/device per ~15 min (15 m access TTL) ⇒ ~120 devices per IP; reuse already self-revokes |
   | `POST /sync/push`, `GET /sync/pull` | 240 / 60 s | reconnect drains queue (≤100 ops/req, `@ArrayMaxSize(100)`; paged pulls) — a single-device reconnect ≈ 15–30 req, leaving headroom for a few concurrent devices per IP |
   | default (all other routes) | 120 / 60 s | normal authed navigation/reads |

   Limits are compile-time constants. **Sync stays IP-keyed in this decision**
   (see Decision 8).

7. **Exemptions.** `GET /health` is exempt via `@SkipThrottle()` (Railway's
   liveness probe hits it continuously). For CORS preflight: `app.enableCors()`
   registers the `cors` middleware, which runs **before** guards and terminates a
   preflight (`preflightContinue: false` default) so `ThrottlerGuard` never sees
   an `OPTIONS` request. **An explicit `OPTIONS` guard skip is added only if a
   C-1A test proves preflight reaches the guard.**

8. **IP-based only; user-keyed sync deferred.** `ThrottlerGuard` runs as a global
   guard ordered **before** authentication so unauthenticated `/auth/*` is
   protected and Argon2/JWT work is gated behind the limiter. Because the
   throttler runs before JWT, `req.user` is unset inside the tracker, so
   **per-user keying is not possible in this ordering and is explicitly not
   claimed to work**. User-keyed sync limiting is deferred to a future slice
   (C-1B) that must first design an explicit guard order (e.g. a second throttler
   ordered after `JwtAuthGuard` for sync routes, or independent JWT identity
   extraction).

9. **Always enabled; no kill switch.** Rate limiting is enabled by default in
   every deployed environment with compiled secure defaults. There is **no
   environment flag that disables the control and no runtime override of the
   limit values**. Rollback is a previous-image redeployment (expand-first; this
   slice adds no schema change), never a runtime disable.

10. **Storage.** In-memory (per-instance) throttler storage is accepted **only
    while each environment runs a single instance** (current Railway topology).
    The consequences — counters reset on container restart, and per-IP limits do
    not aggregate legitimate users behind a shared CGNAT — are **explicitly
    accepted** for v1. Moving to shared (Redis) storage is a separate future
    slice, required before any environment scales beyond one instance.

11. **429 behavior + headers.** Allowed / below-limit responses carry
    `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `X-RateLimit-Reset`.
    Over-limit requests receive a generic, **non-enumerating** `429 Too Many
    Requests` (identical body regardless of whether an account exists) with
    `Retry-After`. This is the verified default behavior of `@nestjs/throttler`
    6.5.0: on a blocked request the guard sets `Retry-After` and immediately
    throws the throttling exception, so the normal `X-RateLimit-*`
    header-setting block (which runs after that throw) is not reached for the 429
    response. 429 is an `HttpException`, so the existing `SentryGlobalFilter` does
    not report the expected 429 as an application error.

12. **Guard-order is proven by test, not assumed.** A required C-1A test must
    prove `ThrottlerGuard` executes **before** costly authentication work — i.e.
    an over-limit unauthenticated request to `/auth/login` returns `429` without
    performing password hashing / JWT verification. `APP_GUARD` registration order
    is **not** assumed to guarantee this; it is asserted by the test.

13. **Out of scope (separate future slices).** Registration-response enumeration
    remediation (`register` distinguishing email vs username collision),
    429/abuse logging and monitoring, user-keyed sync limiting, and Redis-backed
    shared storage are each deferred to their own separately-reviewed slices.

### Options Considered

1. **`@nestjs/throttler` single default throttler, IP-keyed, in-memory
   (selected).** Nest-native, no new infrastructure, per-route/per-IP counters,
   clean headers, minimal surface.
2. **Multiple global named buckets.** Rejected — suffixed headers and the risk of
   a bucket applying to routes it was not intended for; per-route `@Throttle`
   overrides on a single default throttler achieve the same segmentation safely.
3. **Custom / hand-rolled limiter.** Rejected — reinvents a maintained, official
   Nest package; higher risk, no benefit (`.ai/05_SECURITY.md` dependency-review
   bar favors the official module).
4. **`express-rate-limit` (the legacy MVP approach).** Rejected — not Nest-native;
   bypasses guard/DI integration and per-route decorators.
5. **Email/username-keyed login lockout.** Rejected — lets an attacker lock a
   victim out by guessing their email (targeted denial of service); IP-keying
   avoids victim-targeted lockout.
6. **Redis-backed storage now.** Rejected for v1 — no Redis is provisioned and
   each environment is single-instance, so in-memory is correct until scaling;
   introducing Redis prematurely adds unjustified infrastructure.

### Rationale

`@nestjs/throttler` with one default throttler and per-route overrides is the
smallest change that satisfies the standing `.ai/05_SECURITY.md` /
`.ai/10_DEPLOYMENT.md` mandate without adding infrastructure. Correct per-client,
per-route limiting is achieved by the Railway-aware `getTracker` (Decision 4,
corrected 2026-08-21 after the `trust proxy = 1` approach was disproven live);
the design fails secure (always on, no disable path; unresolved client → one
shared fail-closed key). The accepted limitations (per-instance counters, CGNAT
coarseness) are bounded by the current single-instance topology — **in-memory
single-instance storage was not disproven and remains accepted; Redis stays
deferred until scaling** — and are carried as explicit future slices rather than
hidden.

### Consequences

Positive:

- The standing security/deployment mandate for rate limiting is satisfied on the
  target backend; brute-force, registration-farming, and flood traffic are bounded.
- No new infrastructure (no Redis); additive, no schema change; one-click rollback.
- Per-route/per-IP isolation; generic non-enumerating 429s; standard rate-limit
  headers.

Negative / accepted:

- Per-instance in-memory counters reset on container restart and are correct only
  while each environment runs one instance (accepted; not disproven by the
  2026-08-21 live test — Redis stays deferred until scaling).
- IP-keying can throttle legitimate users sharing a CGNAT IP (worst for
  refresh/sync); resolved only by the future user-keyed slice.
- Correct client attribution depends on Railway's platform contract that its edge
  sanitizes `X-Forwarded-For` and puts the real client first; if that contract
  changes, the Railway-aware `getTracker` (Decision 4) must be revisited. The
  corrected tracker **passed** the Development-first live test on 2026-08-21
  (Implementation step 3), whereas the earlier `trust proxy = 1` approach **failed**
  it on the same day.

### Implementation Sequence (separately reviewed slices)

1. **ADR-P020 (this document, documentation-only).**
2. **C-1A** — add `@nestjs/throttler` `6.5.x`; configure the single default
   throttler with IP-based auth/sync route overrides; the Railway-aware
   `getTracker` (Decision 4, corrected 2026-08-21 — no `trust proxy`);
   `@SkipThrottle()` on `/health`; unit + e2e tests, including: guard-runs-before-
   auth (Decision 12), the Railway sanitized-first-XFF tracker tests
   (stable client → `429` at 21 across varying trailing hops; distinct clients →
   independent buckets; fail-closed on invalid XFF), the non-enumerating-429
   test, and the OPTIONS-preflight probe (Decision 7).
3. **Development live verification — SATISFIED (2026-08-21).** The corrected
   C-1A runtime at commit `78f350940356083bcf672c2b77514299b615bbcc` passed the
   Railway Development-first gate through the real edge (Development deployment
   `8e3e495d-f2f3-4ed3-bc7b-1e85fc9398fd`): 125/125 `/health` requests returned
   200; 25/25 CORS preflights returned 204 without consuming login capacity;
   allowed login responses produced a single **monotonic** `X-RateLimit-Remaining`
   sequence from 19 down to 0 **despite varied client-supplied `X-Forwarded-For`**
   (Railway sanitizes the header, so all requests shared one server-side client
   bucket); request 21 returned the generic **429 with `Retry-After`**; handler
   isolation held (a malformed registration returned 400, not 429) and **no
   account/session/token/database row was created**. Genuine IPv4-vs-IPv6 source
   independence was **not** exercised in the live environment because the test
   client lacked IPv6 connectivity (that sub-proof did **not** run); distinct-client
   bucket independence remains covered by the validated unit/E2E suite. **The
   Development-first gate is `SATISFIED`.** Production rollout remains pending the
   separately authorized PR merge and normal `main` deployment.
4. **C-1B** — 429/abuse logging and monitoring, and — **only after** an explicit
   guard-order design — optional user-keyed sync limiting.
5. **Future** — Redis-backed shared throttler storage, required before any
   environment scales beyond one instance.

### Supersedes / Preserves

- Fulfills the rate-limiting requirement in `.ai/05_SECURITY.md` (API Security)
  and `.ai/10_DEPLOYMENT.md` (Backend Runtime Requirements) for the NestJS API.
- Preserves the retired Express MVP limiter (`server/`) as historical precedent
  only; it is not reactivated.
- Adds no new ADR-level dependency on Redis; the aspirational Redis/BullMQ stack
  is untouched and remains a future slice.

### Related Documents

- `.ai/00_PROJECT.md`
- `.ai/05_SECURITY.md`
- `.ai/10_DEPLOYMENT.md`
- `api/DEPLOYMENT.md`
- `.ai/11_BACKLOG.md`

---

## ADR-P021 — API HTTP Hardening and Graceful Shutdown

Status: Accepted
Date: 2026-08-21
Owner: Architecture / Security

### Context

`.ai/05_SECURITY.md` (API Security) and `.ai/02_TECH_STACK.md` (API Security:
Helmet, Rate Limiting, CORS) require HTTP security headers; `.ai/10_DEPLOYMENT.md`
lists request validation and graceful runtime behavior as backend runtime
requirements. Audit finding **H-1** flagged three gaps in the NestJS API
(`origin/main` `ac2df31`):

1. **No security headers.** Verified on the live Development `/health`: the API
   returns `X-Powered-By: Express` (a framework info-leak) and **none** of the
   standard security headers (`X-Content-Type-Options`, `X-Frame-Options`,
   `Strict-Transport-Security`, `Referrer-Policy`, `Cross-Origin-*`, etc.).
2. **No explicit body-parser limit.** `api/src/main.ts` sets no parser options.
   **Correction:** this is not "unlimited" — the stack is Express `5.2.1` under
   NestJS 11, whose adapter registers `json`/`urlencoded` parsers at Express's
   **default `100kb`** limit, already in effect. `body-parser` is already
   lockfile-resolved to the patched `2.3.0`.
3. **No graceful shutdown.** `app.enableShutdownHooks()` is absent;
   `PrismaService implements OnModuleDestroy` with `onModuleDestroy()` →
   `$disconnect()`, and connect is lazy (no `onModuleInit`).

H-1 also raised **API versioning** (unversioned routes `/auth/*`, `/users/me/*`,
`/medical/*`, `/sync/{push,pull}`, `/health`). That is a breaking change and is
explicitly **out of H-1A** (see Decision 5).

### Decision

**1. Scope.** H-1A is **one non-breaking security slice** covering (a) Helmet
security headers, (b) explicit request-parser limits that preserve current
behavior, and (c) NestJS graceful-shutdown hooks. It **excludes** API
versioning, rate-limit changes (C-1A/ADR-P020), authentication/email work,
sync-protocol changes, health-readiness work (H-7), mobile code, UI/UX, Redis,
migrations, Railway settings, and deployment-topology changes.

**2. Helmet.**
- Add the already-approved `helmet` package in the later implementation, target
  **`helmet` 8.3.0** (MIT, zero runtime dependencies), following the repo's
  normal manifest/lockfile convention (no separate ADR — Helmet is already in
  `02_TECH_STACK.md` §API Security; this ADR records the H-1A decision by the
  same precedent as ADR-P020 for the pre-approved rate limiter).
- Register Helmet **before** CORS, the body parsers, Swagger setup, and routes.
- Preserve Helmet's applicable default security headers (e.g.
  `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`,
  `Referrer-Policy: no-referrer`, `Cross-Origin-Opener-Policy`,
  `Cross-Origin-Resource-Policy`, `X-DNS-Prefetch-Control`, `X-Download-Options`,
  `X-Permitted-Cross-Domain-Policies`, `X-XSS-Protection: 0`) and **remove
  `X-Powered-By`**.
- The app **cannot** remove Railway's infrastructure-provided `Server` header;
  H-1A makes no claim about it.
- **CSP** stays **enabled** whenever API docs are disabled. CSP is disabled
  **only** when the existing exact gate `API_DOCS_ENABLED === 'true'` enables
  local Swagger, reusing `isApiDocsEnabled` (`api/src/config/api-docs.config.ts`)
  rather than duplicating the flag contract — Helmet's default CSP would
  otherwise break the local Swagger UI's inline assets. Hosted Development and
  Production leave docs disabled, so **CSP remains enabled there**.
- **HSTS** uses an explicit conservative policy: `maxAge: 31536000`,
  `includeSubDomains: false`, `preload: false`. Browsers honor HSTS only when it
  is received over HTTPS (Railway terminates TLS and 301-redirects HTTP→HTTPS;
  the header is inert on local HTTP). `includeSubDomains` remains disabled as a
  conservative policy so HSTS is not automatically extended to future subdomains
  of whichever API hostname or custom domain is in use; `preload` remains
  disabled to avoid an external preload commitment.
- Helmet does **not** supply `Permissions-Policy`; H-1A does not claim it.

**3. Request-body limits.**
- Nest/Express already enforces Express's default **`100kb`** JSON and
  URL-encoded limit. H-1A makes that existing limit **explicit and testable**;
  it introduces **no new, smaller** limit.
- Configure via `NestExpressApplication.useBodyParser`: JSON `limit: '100kb'`;
  URL-encoded `limit: '100kb', extended: true`. Do **not** add direct
  `express.json()` or `body-parser` middleware (avoids a double parser / an
  ineffective post-parser limit). `body-parser` is already lockfile-resolved to
  `2.3.0` — no separate dependency update.
- Oversized bodies return **413**; malformed JSON returns **400** without
  internal-detail leakage.
- `@ArrayMaxSize(100)` on `PushSyncDto.operations` limits the operation **count**
  but does **not** prove that every possible 100-operation payload fits below
  `100kb` (each `payload` is an unbounded object). H-1A **preserves today's
  effective payload ceiling**; changing that ceiling requires measured evidence
  and a **separate** decision.

**4. Graceful shutdown.**
- Call `app.enableShutdownHooks()` during bootstrap.
- Reuse the existing `PrismaService.onModuleDestroy()` (`$disconnect()`); add
  **no** custom signal handlers, **no** duplicate Prisma cleanup, and **no** new
  shutdown dependency.
- Note: `app.close()` exercises Nest lifecycle cleanup but does **not** by
  itself prove OS-signal (SIGTERM/SIGINT) listeners were registered; the two are
  verified separately (Validation).

**5. API versioning — deferred.** H-1A introduces **no** `/v1`, global prefix,
header versioning, or route aliases. Current mobile builds, the Web preview,
Railway health checks, Swagger, CORS, and tests all depend on the **unversioned**
paths. Versioning is a future breaking API-evolution slice requiring its **own
ADR** and a coordinated client migration. No silent route migration.

**6. Implementation shape.** The later implementation is expected to use a
small, reusable security/bootstrap configuration boundary so E2E tests exercise
the **same** Helmet and parser configuration as production bootstrap (no
duplicated security config in tests). Do not introduce an unnecessary
abstraction or move unrelated bootstrap logic.

**7. Validation contract (for the later implementation).**
- Security headers present on normal API responses; **`X-Powered-By` absent**.
- Hosted-mode **CSP present**; local Swagger mode usable with CSP omitted **only**
  under the exact `API_DOCS_ENABLED === 'true'` gate; `/docs` and `/docs-json`
  remain **404** when the flag is unset.
- Oversized **JSON and URL-encoded** bodies return **413**; malformed JSON
  returns **400**.
- Representative **below-limit** payloads continue reaching the expected
  route/guard pipeline. Do **not** claim a test proves that *all* possible
  100-operation sync payloads fit under `100kb`.
- **CORS preflight** stays **204** with the existing allow-origin behavior.
- Existing throttling, authentication, health, CORS, sync, account-deletion,
  unit, and disposable-Postgres E2E suites remain green; type-check, lint,
  format, build, dependency audit, production Docker build, and the Prisma
  runtime guard pass.
- Verify **shutdown-hook registration separately** from Prisma lifecycle
  cleanup; avoid a fragile process-signal test unless repository evidence makes
  it deterministic.

**8. Rollout & rollback (topology-safe, Development-first).** Both hosted
services follow `main`, so the sequence is:
- **Before merge**, deploy the exact candidate commit to **Development only**
  using the proven commit-specific mechanism
  `serviceInstanceDeployV2(commitSha)` (or its verified equivalent). Do **not**
  use `railway up` (CLI-upload deployments previously failed at Metal-builder
  scheduling — see ADR-P020's live history).
- Verify Development health, critical headers, absence of `X-Powered-By`, hosted
  CSP present, `/docs` remaining 404, normal below-limit behavior, and 413 for an
  oversized **synthetic** request. Do **not** send authentication,
  account-creation, destructive, or sensitive-data traffic merely to validate
  H-1A.
- **Only after** the Development gate passes, authorize merge separately. The
  normal `main` triggers then deploy the merge commit to **both** Development and
  Production; verify CI, deployment success, `/health`, and non-sensitive
  response headers.
- **Rollback** is revert/redeploy of the previous image; there is **no** database
  rollback (H-1A is additive, no schema/migration change).

### Options Considered

1. **Helmet (CSP conditional) + explicit `100kb` parity limits + shutdown hooks
   (selected).** Smallest non-breaking slice; one pre-approved MIT zero-dep
   package; behavior-preserving parser limits.
2. **Global lower body limit (e.g. 10kb, as the retired Express MVP used).**
   Rejected — it would reduce the current effective 100 KB request envelope and
   could reject requests currently accepted between 10 KB and 100 KB, including
   larger valid sync batches. No measured evidence supports narrowing the
   existing ceiling.
3. **Per-route body limits only.** Rejected for H-1A — more surface for no
   security gain over an explicit global parity limit; can be revisited with
   measured evidence.
4. **Bundle API versioning (`/v1`) into H-1A.** Rejected — breaking for all
   current clients, no immediate security benefit; deferred to its own ADR.
5. **Custom SIGTERM handlers / manual Prisma disconnect.** Rejected — Nest
   lifecycle hooks + the existing `onModuleDestroy` are sufficient; custom
   signals would duplicate cleanup.

### Rationale

Helmet is the approved, Nest-native way to add standard security headers and
strip `X-Powered-By`; conditioning CSP on the existing docs gate keeps local
Swagger usable while keeping CSP on in both hosted tiers. Making the already-in-
effect `100kb` parser limit explicit satisfies H-1 without any behavior change
or regression risk. Enabling shutdown hooks lets Nest drive the existing Prisma
`$disconnect` cleanly on Railway deployment replacement. Versioning is separated
because it is breaking and orthogonal to security.

### Consequences

Positive:
- Standard security headers on every response; `X-Powered-By` removed; the
  standing security/deployment header mandate is satisfied.
- Body-parser limit is explicit, documented, and testable; oversized/malformed
  requests fail cleanly (413/400).
- Cleaner shutdown on SIGTERM via existing Prisma cleanup; additive, one-click
  rollback.

Negative / accepted:
- CSP is intentionally omitted only in the local docs mode; the app cannot remove
  Railway's `Server` header; `Permissions-Policy` is not provided by Helmet.
- The `100kb` ceiling is preserved as-is; if a legitimate `>100kb` `/sync/push`
  batch is ever needed, it requires measured evidence and a separate decision.

### Implementation Sequence (later slice, separately authorized)

1. **ADR-P021 (this document, documentation-only).**
2. **H-1A implementation** — Helmet (CSP gated by `isApiDocsEnabled`, explicit
   HSTS), `useBodyParser` `100kb` json/urlencoded, `enableShutdownHooks()`, via a
   small reusable bootstrap/security boundary; add `helmet@^8.3.0`; unit + E2E
   per the Validation contract.
3. **Development-first live verification** (§Decision 8) before merge; then merge
   → normal `main` deploy to both tiers.
4. **API versioning** — a separate future ADR/slice (breaking; coordinated client
   migration), not part of H-1A.

### Supersedes / Preserves

- Fulfills the security-header requirement in `.ai/05_SECURITY.md` /
  `.ai/02_TECH_STACK.md` for the NestJS API; records the H-1A hardening decision.
- Preserves ADR-P018/P019 (Web posture), **ADR-P020** (rate limiting — Helmet
  registers before the ThrottlerGuard chain; no rate-limit/tracker change), and
  the **H-2** fail-closed Swagger gate (`API_DOCS_ENABLED`), which this ADR
  reuses rather than modifies. No CORS, auth, or deployment-topology change.

### Related Documents

- `.ai/05_SECURITY.md`
- `.ai/02_TECH_STACK.md`
- `.ai/10_DEPLOYMENT.md`
- `.ai/11_BACKLOG.md` (H-1)
- `api/src/main.ts`, `api/src/config/api-docs.config.ts`,
  `api/src/modules/database/prisma.service.ts`,
  `api/src/modules/sync/presentation/dto/push-sync.dto.ts`

---

## ADR-P022 — AppFitness V1 Visual Direction and Design-System Evolution

Status: Accepted — **partially superseded 2026-10-22** by ADR-P035 (Decisions 1, 5a for the filled CTA, 10, 11, 12 and Addendum C Decisions 1–3) and ADR-P037 (Decisions 8, 9 and 12 as to dependencies). Every other decision stands.
Date: 2026-08-24
Owner: Product / Design / Architecture

### Context

`ADR-0010` established Material Design 3 as the base design language and recorded
its own accepted negative: MD3 "requires customization to avoid generic
appearance" and the result "must still feel polished and premium". That
customization was never decided, so the shipped mobile UI is an unstyled MD3
skeleton.

A read-only UI/UX audit of the `origin/main` tree at
`9dbe22588326530ee88ba575a86e1b5f99ad4504` established the visual baseline. All
figures below were verified with `git show origin/main:<path>` and
`git grep … origin/main -- mobile/src`:

- **Token modules exist and are complete in shape**
  (`mobile/src/shared/theme/`): 27 semantic colour roles in light and dark, a
  six-step type scale, an 11-step 8-point spacing scale, five radius steps, six
  elevation levels, three motion durations.
- **The palette is largely unexercised.** The `secondary`, `onSecondary`,
  `tertiary`, `onTertiary`, and `primaryContainer` roles have **zero** consumers
  in any `.tsx` file.
- **No visual identity has been applied.** Across `mobile/src` there are **zero**
  matches for icon imports, `expo-image`/`<Image`, `expo-haptics`,
  `react-native-reanimated`/`Animated.`, and `useFonts`/`expo-font`.
  `mobile/src/shared/theme/motion.ts` has **zero** consumers.
  `mobile/src/shared/theme/typography.ts` states in its own header comment that
  "Inter is not yet bundled — tokens use the platform default"; it also documents
  a tabular-figures intent that no code implements (`fontVariant` appears
  nowhere).
- **Elevation is shadow-only.** `elevation.ts` expresses every level as a black
  `shadowColor` with `shadowOpacity` 0.08–0.16, which is effectively invisible
  against the dark-theme surfaces `#101416`/`#191C1F`/`#24282C`.
- **Accessibility scaffolding is partial.** 142 `accessibilityLabel`, 18
  `accessibilityRole`, 8 `accessibilityState`, and **0** `accessibilityHint`
  across 6,685 lines of non-spec UI; `AppText` sets `allowFontScaling`;
  `AppButton` enforces a 44×44 minimum target. There are **zero** matches for
  `AccessibilityInfo`, reduce-motion detection, `Appearance`/`setColorScheme`,
  `useWindowDimensions`/`Dimensions`/`maxWidth`, or `Platform.OS` in `mobile/src`.
- **Bilingual delivery is complete for public v1.** `resources/en.ts` and
  `resources/es.ts` each hold 696 entries with byte-identical sorted key sets.
  The only remaining literals in public-v1 UI are the `"AppFitness"` brand name
  and code that is dormant under ADR-P017.
- **Contrast is unverified and partly failing.** A reproducible WCAG 2.2
  relative-luminance audit of the shipped palette (method, sRGB linearization
  breakpoint `0.04045`, and full table in `.ai/08_UI_UX.md`) shows the dark theme
  passing throughout, and the light theme failing AA in **five pairs across four
  semantic roles**: `warning` on `surface` (4.24:1), `primary` on `surface`
  (3.53:1), `onPrimary` on `primary` (3.53:1), `primary` on `surfaceVariant`
  (3.12:1), and `accent` on `surface` (2.998:1 — below even the 3:1 non-text
  threshold).

The product therefore needs a recorded visual direction before any component or
token code is written, so that the component work has a specification to satisfy
rather than inventing one implicitly. This ADR is **documentation-only**.

### Decision

**1. Visual direction — `Confident Clarity`.** The approved V1 visual direction
is `Confident Clarity`: a restrained, data-trusting foundation with a strictly
bounded energy accent. The product must feel **modern, trustworthy, energetic,
bilingual, accessible, fitness-focused, and data-driven**. It must **not** look
clinical, medical, sterile, or diagnostically authoritative. Trustworthiness is
carried by explainability, typographic precision, and honest states — never by
adopting a clinical aesthetic.

**2. Relationship to ADR-0010 — extends, does not supersede.** Material Design 3
remains the base design language. `Confident Clarity` is expressed by *assigning
meaning to MD3 semantic roles that already exist in
`mobile/src/shared/theme/colors.ts`*, not by replacing the role model. ADR-0010
stays Accepted and unmodified; this ADR discharges ADR-0010's recorded
"requires customization" consequence.

**3. V1 platforms — mobile-first iOS and Android.** Web remains the honest,
capability-limited surface defined by ADR-P018 and ADR-P019. **No Web parity is
authorized by this ADR.** Web renders the design system, but the local database
stays dormant on Web, Web sessions stay memory-only, and every database-backed
surface keeps its explicit bilingual "unavailable on Web" state. Visual
responsiveness must never be presented as evidence of Web feature parity.

**4. Wellness-not-medical posture (visual and content).** Consistent with
ADR-P017 and `00_PROJECT.md` §Non-Goals, the visual language and its copy must
read as fitness and wellness guidance. Forbidden: chart-review/clinical-record
aesthetics, diagnostic framing, risk-score presentation, and any visual
treatment that implies medical authority, clearance, or supervision. The dormant
medical domain gains no visual surface from this ADR.

**5. Energy accent — strict permitted list.** The energy accent is permitted
**only** for:

1. achievements,
2. positive progress deltas,
3. the primary action — **as subordinate, non-exclusive emphasis only** (see
   Decision 5a),
4. selected navigation.

**5a. `primary` versus `accent` — no ambiguity about the filled CTA.** The
owner-approved rule that the accent may emphasize the primary action stands, but
it is subordinate and non-exclusive, never a substitution:

- **`primary` / `onPrimary` is the canonical semantic pair for a filled primary
  CTA** — `primary` background, `onPrimary` label. It is the only approved
  pairing for that component.
- **`accent` never replaces `primary` / `onPrimary`** — not as background, label,
  border, or pressed state.
- **`accent` must never become the CTA label colour or the filled CTA background
  merely because the action is primary.** Being "primary" is a role assignment,
  not an accent trigger.
- Accent emphasis, where used, is an **additional** signal and requires an
  explicitly approved, contrast-safe foreground/background pairing.
- **The primary action must remain fully recognizable without any accent.**
- **There is no shipped `onAccent` role.** `accent` is the only one of the 27
  shipped roles without a matching `on*` foreground, so no approved foreground
  exists for an accent-filled surface. **This ADR neither introduces nor approves
  an `onAccent` token.**
- **Status: accent emphasis on primary actions is BLOCKED in both themes** until
  (a) the light-theme `accent` value is approved — it measures 2.998:1 on
  `surface`, below even the 3:1 non-text threshold — and (b) an accessible
  foreground/background pairing for accent is approved. The block covers both
  themes deliberately, even though the shipped dark `accent #4DD0D0` measures
  9.17:1, so the semantic rule is identical in light and dark and the themes
  cannot drift apart.

**6. Energy accent — strict forbidden list.** The accent is **forbidden** on
neutral information, ordinary containers, warnings, and errors. It is likewise
forbidden as the background or label of a filled primary CTA (Decision 5a).
Semantic state colours (`success`, `warning`, `error`, `info`) keep their own
roles and must never be replaced by, or blended with, the accent. Where the
accent would collide with a semantic state on the same element, the semantic
state wins.

**7. Non-colour redundancy.** Selected, success, warning, and error states must
never be conveyed by colour alone. Each requires at least one non-colour signal —
shape, weight, border, position, icon fill, or text. This applies specifically to
selected navigation (accent **plus** icon fill **plus** label weight) and
restates the existing `08_UI_UX.md` anti-pattern "Depend on color alone" as a
testable requirement. It also underwrites Decision 5a: because the primary action
must stay recognizable without accent, its prominence can never rest on accent
colour alone.

**8. Typography direction.** Inter is the approved target typeface. Metrics use
tabular figures so digits do not shift between readings. Layouts must remain
readable in both Spanish and English, and must survive OS dynamic-type scaling
without clipping or truncating meaning. **Inter font assets and their runtime
integration are a separate, separately authorized implementation slice; no font
asset, `expo-font` wiring, or `fontVariant` change is authorized here.** Until
that slice lands, the platform default face remains in effect.

**9. Icon direction.** Icons are outlined by default; filled only for selection
or active state; always meaningful, never decorative. Icons that convey meaning
require an accessible text equivalent; purely decorative marks must be hidden
from assistive technology.

**Material Symbols remains the approved V1 visual icon vocabulary/family**, as
already specified in `.ai/08_UI_UX.md` §Icons and listed in `02_TECH_STACK.md`
§Design System. This ADR confirms it; it does not reopen it, and no alternative
visual vocabulary is under consideration.

**The cross-platform React Native delivery mechanism remains unresolved and is
separately gated. UX-1B1 selects no package, asset format, dependency, or
per-platform mapping.** Per current official Expo and Google documentation, none
of the available routes is a free choice, and none is selected here:

- `@expo/vector-icons` is referenced by `02_TECH_STACK.md`, but Expo's current
  documentation states it "will be deprecated and is not recommended", and it
  bundles legacy/popular icon sets (Ionicons, FontAwesome, Glyphicons and
  similar) rather than Material Symbols. **That `02_TECH_STACK.md` entry must be
  reconciled during the future icon-delivery slice and must not be silently
  treated as the selected solution.**
- `expo-symbols`, already present in `mobile/package.json`, is **not
  automatically the selected solution**: it uses SF Symbols on iOS and Material
  Symbols on Android and Web, so it does **not** provide one identical Material
  Symbols family across every platform.
- Current Expo alternatives such as `@expo/ui`'s universal `Icon` with
  `@expo/material-symbols` are platform-specific (SF Symbol on iOS, Material
  Symbol on Android, documented as not rendering on Web) and must be evaluated in
  the later slice for Web support, stability, accessibility, tree-shaking, bundle
  size, and native parity.
- Google also distributes Material Symbols directly as variable/static font,
  SVG/PNG, Android vector drawable, and Apple Symbols assets under the Apache
  License 2.0, but **bundling or generating those assets is not authorized by
  UX-1B1**.

The future icon-delivery slice must: compare the currently supported Expo
mechanisms; determine whether AppFitness renders identical Material Symbols on
every platform or platform-native equivalents behind a shared semantic mapping;
reconcile `.ai/02_TECH_STACK.md`; and request an ADR / technology update if the
selected mechanism falls outside or supersedes the approved stack.

No icon runtime of any kind is currently used in `mobile/src` — zero icon imports
at `origin/main` `9dbe2258`.

**10. Surface hierarchy — low shadow, tinted dark.** Hierarchy is communicated
primarily by surface colour, border, and spacing, with shadow used sparingly.
The approved target for dark mode is a **surface-tint** strategy: dark elevation
raises a surface by lightening it, because the shipped shadow-only elevation
scale is effectively invisible on dark surfaces. **This is a target; no change to
`elevation.ts` is authorized here.**

**11. Motion — functional only, with reduced-motion equivalence.** Motion must
communicate state change, navigation, feedback, hierarchy, or continuity, and
must never delay input. Decorative motion is not permitted in V1. Every animated
affordance must have a reduced-motion equivalent that conveys the same
information without movement. **The three shipped duration tokens currently have
no consumers; adopting them, and any Reanimated usage, is a later slice.**

**12. Imagery — no photography or exercise-illustration pipeline in V1.** V1
ships no photographic or per-exercise illustrative asset pipeline: there is no
licensing path, no asset budget, and no bundle allowance for one. Data and
typography carry the visual interest. Small empty-state illustrations may be
**separately evaluated** later; they are not approved here.

**13. Distinctiveness must come from typography, numerics, and one
data-visualization signature** — not from imagery or from widening the accent.
This is the mitigation for ADR-0010's "generic appearance" risk and for the
`Confident Clarity` guardrail against sterility.

**14. Scope — what this ADR does NOT authorize.** No dependency addition, font
asset, icon delivery mechanism or icon asset, token-code change, component
implementation, navigation or IA change, mockup, screen change, or any
mobile/API/schema/sync/CI/EAS/Railway/deployment change. This ADR authorizes
documentation only. Nothing in it may be read as a claim that proposed token
values, Inter, an icon runtime, motion, navigation, or shared components already
exist in code.

**15. Implementation ladder.** Each rung requires its own scoped authorization:

- **UX-1B1** — visual-foundation documentation (this ADR + the
  `08_UI_UX.md` visual foundation + the backlog stream item).
- **UX-1B2** — state-pattern and component contracts (component anatomy,
  variants, states, props, accessibility, test hooks; the canonical
  loading/empty/error/offline/pending-sync/web-unavailable contracts).
- **UX-1C** — shared component implementation against the frozen UX-1B2
  contracts.
- **UX-2** — low-fidelity product flows.
- **UX-3** — high-fidelity specifications.
- **UX-4** — authentication / onboarding / dashboard pilot.
- **UX-5** — progressive feature migration.

### Options Considered

1. **Restrained data-trust foundation with no accent allowance.** Maximally safe
   for contrast and for the non-medical posture, but leaves ADR-0010's
   "generic appearance" risk unmitigated and reads as sterile — precisely the
   outcome the owner excluded.
2. **Energetic, dark-first, performance-led direction with photography.**
   Strong emotional pull and store presence, but requires an imagery pipeline
   (licensing, asset budget, per-exercise art) that does not exist, and its
   directive tone risks implying prescriptive authority, which conflicts with
   ADR-P017.
3. **Warm, habit-friendly direction.** Approachable, but weakest at presenting
   dense metrics, and a warm dark palette is the hardest of the three to keep
   accessible.
4. **`Confident Clarity` — restrained foundation plus a strictly bounded energy
   accent (selected).** Keeps option 1's accessibility and posture advantages,
   repairs its sterility with a rule-bounded accent, and needs no imagery
   pipeline.

### Rationale

Option 4 is the shortest distance from the code that already exists: the shipped
palette is already a blue/neutral MD3 set with unused `secondary`, `tertiary`,
and `primaryContainer` roles into which a bounded accent can be assigned without
inventing tokens or amending ADR-0010. It carries no asset-licensing dependency.
A low-chroma base with a single accent keeps WCAG 2.2 AA tractable in both
themes, and the restrained type scale and generous line-heights tolerate Spanish
strings that typically run longer than their English source — which the shipped
696/696 bilingual catalogue makes a first-class constraint rather than an
afterthought. Bounding the accent by *meaning* rather than by *component* is what
prevents drift back toward option 2 and keeps the accent legible as a signal.

### Consequences

Positive:

- ADR-0010's recorded "requires customization" consequence is finally
  discharged, with a named direction and enforceable rules.
- The accent rules are testable, so accent creep can be caught in review rather
  than argued about, and `primary` versus `accent` cannot be resolved differently
  by two implementers.
- Non-colour redundancy converts an existing anti-pattern into a verifiable
  requirement, improving accessibility for colour-vision deficiency.
- No dependency, asset, or licensing commitment is incurred by the decision
  itself; every cost-bearing step stays separately gated.
- The component work in UX-1B2/UX-1C inherits a specification instead of
  improvising one.

Negative / accepted:

- Distinctiveness now depends on typographic and numeric craft plus one
  data-visualization signature. If those are not executed well, the result will
  still look like default MD3.
- The light theme has verified AA failures: **five failing pairs across four
  semantic roles** — `primary`, `onPrimary`, `warning`, and `accent` (`primary`
  fails against both `surface` and `surfaceVariant`). Fixing them requires a
  later token-value change that will shift the app's visual tone slightly; this
  ADR records the failures honestly rather than adjusting values it is not
  authorized to change.
- "Selected navigation" presupposes a navigation shell that does not exist; that
  accent role is specified now and applied only in UX-4.
- Accent emphasis on the primary action is specified but blocked in both themes
  (Decision 5a), so V1 primary CTAs will use `primary` / `onPrimary` alone until
  the accent value and an accessible pairing are approved. Accepted: the CTA must
  be recognizable without accent anyway.
- No photography or exercise illustration in V1 forgoes some aspirational appeal
  relative to competing products.
- Inter, the icon runtime, motion, and surface-tint elevation remain
  unimplemented after this slice, so the shipped app's appearance does not
  change.

### Supersedes / Preserves

- **Extends ADR-0010** (Material Design 3 base). Does not supersede, amend, or
  weaken it; MD3 semantic roles, theming, and accessibility foundation are
  retained.
- **Preserves ADR-P017** — public-v1 wellness scope and reversible
  medical-domain dormancy. No dormant medical surface is exposed or restyled.
- **Preserves ADR-P018 and ADR-P019** — Web storage/authentication posture and
  interim Web local-data dormancy. No Web parity, no new Web persistence, and no
  change to any shipped "unavailable on Web" state.
- **Preserves ADR-P020 and ADR-P021** — API rate limiting and API HTTP
  hardening/graceful shutdown. This ADR touches no `api/` file and makes no
  backend claim; H-1A stays closed.
- **Preserves ADR-P016 D3** — no new charting dependency in v1. The
  data-visualization signature must be achievable with in-house primitives and
  keep its accessible text summary.
- **Preserves ADR-0005/0006/0007** — native offline-first architecture and
  deterministic iCoach behaviour; this is a presentation decision only.

### Related Documents

- `.ai/00_PROJECT.md`
- `.ai/02_TECH_STACK.md` (§Design System — Material Design 3, Material Symbols,
  Inter, 8px grid)
- `.ai/06_MOBILE.md` (§Theme, §Design System, §Accessibility)
- `.ai/08_UI_UX.md` (the visual foundation this ADR authorizes)
- `.ai/11_BACKLOG.md` (FEATURE-010 — UX stream and the UX-1B1…UX-5 ladder)
- `mobile/src/shared/theme/` (`colors.ts`, `typography.ts`, `spacing.ts`,
  `radius.ts`, `elevation.ts`, `motion.ts`, `use-theme.ts`) — the shipped token
  values quoted by this decision

---

### Addendum A — Accessible colour foundation (UX-1C-4)

Status: Accepted
Date: 2026-09-16
Owner: Product / Design / Architecture
Amends: this ADR's Decision 14 (documentation-only scope) for the colour tokens
and foreground pairings named below, and nothing else.

#### Why an addendum rather than a new ADR

This decision changes no principle. `Confident Clarity`, the calm blue `primary`,
the restrained teal `accent`, the MD3 role model, the accent allowed/forbidden
matrix, Decision 5a, and non-colour redundancy all stand exactly as accepted on
2026-08-24. What changes is the **numeric value** of four light-theme tokens that
this ADR itself recorded as failing, plus the **role pairing** at a handful of
call sites. ADR-P022 is the decision that owns those values and named the gap
("Fixing them requires a later token-value change"), so the resolution belongs
with it. The repository already uses dated in-ADR addenda for exactly this shape
of follow-up (ADR-P030 §Decision 8 addendum).

This addendum **does** authorize runtime change, which Decision 14 did not. That
is its only expansion of scope, and it is bounded to the files listed under
§What changed.

#### The audit this rests on

Every ratio below was recomputed from the shipped token modules with the method
in `.ai/08_UI_UX.md` §Audit method (sRGB linearization breakpoint `0.04045`).
The audit enumerated **every** foreground/background pairing the code actually
renders in **both** themes — not only the pairs earlier revisions listed — by
walking each of the 27 roles to its consumers and each consumer to the ground it
is drawn on.

It reproduced all previously recorded figures exactly, and found **three
pairings no prior revision had measured**:

1. **`success` on `background` — 4.38:1 (light, FAIL).** v1.2 measured `success`
   on `surface` only (4.58:1, "narrow pass"); v1.5 added `surfaceVariant`
   (4.04:1). The `Screen` ground was never measured.
2. **`warning` on `background` — 4.05:1 (light, FAIL).** Same omission.
3. **`AppButton` `secondary` and `text` labels rendered no theme colour at
   all** — see §Finding 4, the most severe item in this addendum and the only
   one whose worst case is in the **dark** theme.

It also found that the **`warning` candidate `.ai/08_UI_UX.md` proposed
(`#A05F00`) does not work**: it measures 5.08:1 on `surface` but **4.486:1 on
`surfaceVariant`**, where the warning Banner title actually lives. The candidate
table measured `#FFFFFF` only. Preferring a documented candidate is right; it is
right only when the candidate clears **every real ground**, and this one does
not.

#### Decision 1 — four light-theme token values

Dark values are unchanged: the dark theme passed every pairing before this
change and still does. No role is added, removed, renamed or re-scoped.

| Role (light) | Was | Now | Basis |
|---|---|---|---|
| `primary` | `#208AEF` | **`#0F62B8`** | The documented `.ai/08_UI_UX.md` candidate. Clears 4.5:1 on all three grounds *and* as the ground under `onPrimary #FFFFFF` |
| `warning` | `#B26A00` | **`#8F5500`** | The documented candidate. The lighter documented alternative `#A05F00` fails on `surfaceVariant` at 4.486:1 |
| `accent` | `#00A6A6` | **`#007A79`** | The documented candidate. The alternative `#00807F` reaches only 4.22:1 on `surfaceVariant` |
| `success` | `#1B873F` | **`#187737`** | **Derived**, no candidate existed. A hue- and saturation-preserving darkening (each channel × 0.88) of the shipped value — the smallest correction that clears the worst real ground with margin |

Measured outcome, every real light-theme pairing:

| Pairing (light) | Was | Now | Threshold |
|---|---|---|---|
| `primary` on `surface` | 3.53:1 | **6.07:1** | 4.5:1 |
| `primary` on `background` | 3.38:1 | **5.80:1** | 4.5:1 |
| `primary` on `surfaceVariant` | 3.12:1 | **5.36:1** | 4.5:1 |
| `onPrimary #FFFFFF` on `primary` | 3.53:1 | **6.07:1** | 4.5:1 |
| `warning` on `surface` | 4.24:1 | **6.06:1** | 4.5:1 |
| `warning` on `background` | 4.05:1 | **5.79:1** | 4.5:1 |
| `warning` on `surfaceVariant` | 3.74:1 | **5.35:1** | 4.5:1 |
| `success` on `surface` | 4.58:1 | **5.63:1** | 4.5:1 |
| `success` on `background` | 4.38:1 | **5.38:1** | 4.5:1 |
| `success` on `surfaceVariant` | 4.04:1 | **4.97:1** | 4.5:1 |
| `accent` on `surface` | 2.998:1 | **5.17:1** | 4.5:1 |
| `accent` on `background` | 2.87:1 | **4.94:1** | 4.5:1 |
| `accent` on `surfaceVariant` | 2.65:1 | **4.57:1** | 4.5:1 |

`success` was previously described as passing "with a narrow margin" and as a
value that "must not be lightened". Both remain true in spirit: it is
**darkened**, never lightened, and it now clears its worst real ground by 0.47
rather than failing it by 0.46.

**Compatibility.** No API, prop, token name, role count, type or export changes.
`ColorTokens` still declares 27 roles in both themes. No spec asserted a literal
hex — every existing assertion resolves through `lightTheme.colors.*` /
`lightColors.*` — so no test needed rewriting to accommodate a value. The visual
tone shifts slightly: blues, ambers, greens and the teal accent each become
somewhat deeper in the light theme. That was the cost this ADR recorded in
advance ("a later token-value change that will shift the app's visual tone
slightly") and it is accepted.

#### Decision 2 — five foreground and boundary corrections

These are usage defects. No token value fixes them, and they are corrected by
changing the pairing, exactly as `.ai/08_UI_UX.md` §Usage-level contrast findings
predicted. Findings 1 and 2 were already recorded there; Findings 3, 4 and 5 are
new, and 4 and 5 are both **dark-theme-inclusive** failures that four prior
documentation audits did not catch, because each measured the pair a component
*intended* rather than the colour it produced.

**Finding 1 — selected-chip foreground (4 sites).** `FormSelect`,
`DietaryPreferences`'s `Chip`, `NutritionPlanScreen`'s day selector and
`FoodLogAddForm`'s meal chips each fill with `primary` but labelled through the
default tone, which resolves to `onSurface`: 4.84:1 light (passing, which is why
it survived review) and **1.42:1 dark**. All four now use `onPrimary` — the
canonical filled pair from Decision 5a, and what `language-selector` and
`AppButton` already did. Dark rises to 6.95:1; light is 6.07:1 after Decision 1.

To express this without a raw colour and without repeating a call-site override,
`AppText` gains an **`onPrimary` tone**. That introduces **no colour role** —
`onPrimary` is one of the 27 shipped tokens — and adds no prop; `TextTone` gains
one member. It is what makes the correct pairing available *by name*, so the
next chip cannot reach for the default tone by accident.

**Finding 2 — placeholder role (6 sites).** `outline` is a boundary role at the
3:1 non-text threshold. As placeholder **text** it measures 4.49:1 on `surface`
and 3.96:1 on `surfaceVariant` — failing, and WCAG ratios are not rounded upward.
The six sites in `DietaryPreferences` (×2), `RoutineBuilder` (×1) and
`WorkoutLogScreen` (×3) now use `onSurfaceVariant`, the canonical placeholder
role the `AppTextInput` contract already requires (9.33:1). `outline` remains in
use, unchanged, on every border.

**Finding 3 — `AppButton` destructive label.** The `destructive` variant fills
with `error` but took its label from `onPrimary`. In the light theme both are
`#FFFFFF`, so the defect was invisible; in the dark theme `onPrimary` is the blue
`#06345C` — a blue label on a red button. It now uses `onError`. Both measured
pairings pass either way (7.48:1 vs 7.72:1 dark), so this is a **semantic
correctness fix, not a contrast fix**, and it is recorded as such.

**Finding 4 — `AppButton` `secondary` and `text` labels rendered no theme
colour. NEW, and the most severe item here.** `AppText` composes
`[typography, { color: tone }, style]`. `AppButton` passed
`style={{ color: <filled> ? onPrimary : undefined }}`, and a trailing
`{ color: undefined }` **overwrites** the resolved tone when the style array is
flattened. So `tone="primary"` never reached the label: every `secondary` and
`text` button rendered React Native's default black, on both themes.

| Pairing | Measured | Threshold |
|---|---|---|
| RN default `#000000` on dark `surface #191C1F` | **1.23:1** | 4.5:1 |
| RN default `#000000` on dark `background #101416` | **1.13:1** | 4.5:1 |
| RN default `#000000` on dark `surfaceVariant #24282C` | **1.42:1** | 4.5:1 |

This was verified against the base commit `ddac0120`, not inferred: rendering the
unmodified shipped component resolves the `text` variant's label colour to
`undefined`. It affects **16 shipped `text` usages** plus every `secondary`
button, and it is why the earlier claim that the dark theme "passes throughout"
was wrong — that audit measured the token pairs the component *intended*, never
the colour it actually produced. The fix omits the style entirely for the
unfilled variants, so the `primary` tone applies: 9.37:1 on the dark `surface`,
6.07:1 on the light `surface` after Decision 1.

**Finding 5 — `divider` bounding an interactive element. NEW.**
`.ai/08_UI_UX.md` already stated the rule and the escape: "`divider` is exempt
only while it remains decorative. If a divider ever becomes the sole boundary of
an interactive element, it must meet 3:1 or an `outline` must be used instead."
`FoodLogAddForm`'s food-result `Pressable` had exactly that boundary — its
border was the only thing delimiting the control, and it used `divider`, which
measures **1.27:1 light / 1.29:1 dark**. It now uses `outline` (4.49:1 light /
5.41:1 dark). `divider` is unchanged on `Card`, which is a passive grouping
container and stays exempt. A source guard forbids `divider` on the border of any
`Pressable`, and asserts that `Card` still uses it, so the guard cannot pass
vacuously.

#### Decision 3 — what this unblocks, and what it does not

**Unblocked.**

- The **light-theme `accent` value** is approved. `Confident Clarity`'s energy
  accent may now be used in the light theme for achievements, positive progress
  deltas and selected navigation, as a graphical mark **and** as text — it clears
  4.5:1 on all three grounds, not merely the 3:1 non-text threshold.
- The **`FormSelect` selected chip** is no longer gated by a contrast decision.
- **Owner-gated decision 3** in `.ai/08_UI_UX.md` §Change Control is CLOSED.

**Still blocked — explicitly.**

- **Accent emphasis on a primary action remains BLOCKED in both themes.**
  ADR-P022 Decision 5a required *both* (a) an approved light `accent` value and
  (b) an approved accessible foreground/background pairing for an accent-filled
  surface. This addendum satisfies **(a) only**. There is still **no `onAccent`
  role**, this addendum **neither introduces nor approves one**, and adding a
  colour role is outside its authority. Condition (b) is untouched.
- **UX-1C-3 (`FormSelect`) remains blocked** on its *other* recorded
  obstruction — the unresolved required / invalid / group accessibility outcomes
  (ADR-P023, ADR-P025). Only the contrast half of its blocker is cleared.
- **ADR-P027's navigation decision is NOT reopened.** One supporting clause of
  its rationale — that activating the selected-navigation accent would land V1 on
  an unresolved 2.998:1 failure — no longer holds. Hub-and-spoke is retained,
  bottom tabs stay deferred, and no revisit trigger fires. This is an evidence
  correction to rationale, not a change of decision.

#### Decision 4 — the values are gated, not just recorded

`mobile/src/shared/theme/contrast.spec.ts` measures every approved pairing in
both themes on every run. It **computes** WCAG relative luminance from the live
token objects rather than asserting hex equality, so editing a token changes the
arithmetic and the gate fails by name and measured ratio. It carries a negative
control: the pre-addendum palette replayed through the same evaluation must fail
on precisely the twelve pairings listed above, and `#A05F00` must fail on
`surfaceVariant` — so a vacuous or tautological gate cannot pass unnoticed. A
coverage assertion requires every one of the 27 roles to be either measured or
explicitly declared unconsumed.

`mobile/src/shared/theme/color-usage.source.spec.ts` guards the pairings, which
no palette check can: `outline` is never a text colour, a `primary` fill always
carries an `onPrimary` foreground (with `TrendBars`, the one text-free fill,
named as the sole exception), `destructive` maps to `onError`, no
`color: undefined` can clobber a tone again, and no raw hex enters a component.

#### What changed

Token values: `mobile/src/shared/theme/colors.ts` (4 light values).
Foreground and boundary consumers: `app-text.tsx` (new `onPrimary` tone),
`app-button.tsx`, `form/FormSelect.tsx`, `DietaryPreferences.tsx`,
`NutritionPlanScreen.tsx`, `food-log/FoodLogAddForm.tsx`, `RoutineBuilder.tsx`,
`WorkoutLogScreen.tsx`.
Stale measured ratios in a doc comment: `wellness-token-group.tsx`.
Tests: two new theme specs plus targeted regressions in `app-text.spec.tsx`,
`app-button.spec.tsx`, a new `FormSelect.spec.tsx`, and the four feature specs.

#### Explicitly NOT in this addendum

Material Symbols delivery; Inter and `fontVariant`; motion adoption; the
dark-mode surface-tint elevation ramp; `FormSelect` required/invalid semantics;
the `FormField` → `AppTextInput` migration (ADR-P025, still deferred and
blocked); UX-4B-1 native identity; UX-4C manual AT and large-text verification;
and Web parity. No dependency, asset, package, icon mechanism, platform-specific
palette, new colour role, navigation change, copy or localization key changed.
`api/`, schema, sync, CI, EAS, Railway and deployment are untouched.

#### What is NOT claimed

Contrast arithmetic is not an accessibility outcome. **No VoiceOver, TalkBack,
browser-AT, large-text or on-device visual result is claimed**, and **UX-4C
remains open and unrun**. **FEATURE-010 remains In Progress** and **dark-mode
verification across every shipped surface remains unverified** — this addendum
closes a computed WCAG gap in the palette and its pairings, which is a
precondition for those passes, never a substitute. The five V1 accessibility
release-review gates (ADR-P023 / ADR-P024 / ADR-P025) are all untouched and all
remain open.

#### Preserves

ADR-0010 (MD3 base), ADR-P017 (wellness scope; no dormant medical surface gains
anything), ADR-P018 / ADR-P019 (Web posture; every "unavailable on Web" state is
byte-identical), ADR-P020 / ADR-P021 (API), ADR-P023 / ADR-P024 / ADR-P025
(input accessibility staging, unchanged in meaning), ADR-P027 (navigation),
ADR-P028 (identity), ADR-P031, ADR-P032, and ADR-0005/0006/0007 (offline-first
and deterministic iCoach — this is a presentation change only).

---

### Addendum B — Bounded dark Card hierarchy (UX-1C-5)

Status: Accepted
Date: 2026-09-21
Owner: Product / Design / Architecture

#### Decision

The first dark surface-tint implementation is deliberately bounded to the only
production consumer of an elevation token: the shared passive `Card`.

- Light `Card` is unchanged: `surface` fill plus `elevations.level1`.
- Dark `Card` uses the existing lighter neutral `surfaceVariant` fill plus
  `elevations.level0`; it does not cast a black shadow that cannot be perceived
  on the dark surface.
- The caller's `style` stays last and may override these defaults. Border,
  radius, padding, `ViewProps`, passive semantics and accessibility behaviour
  remain unchanged.
- `surfaceVariant` is reused asymmetrically because it is the only existing
  neutral role lighter than dark `surface`. No new colour role, raw colour,
  component variant, prop, dependency or platform branch is introduced.

This ships **one mapping, not the complete dark elevation ramp**. Levels 2–5,
transient overlays and any future raised surface remain TARGET and require a
separate decision. The decorative `divider` boundary remains below 3:1 and may
not become the sole indicator of interaction, selection or state.

#### Rationale and evidence boundary

The mapping is the smallest implementation of Decision 10 that produces a
**code-level lighter surface hierarchy** today: `Card` is the only production
elevation-token consumer. Existing foregrounds remain strongly legible on dark
`surfaceVariant`; focused contrast tests continue to gate the approved pairings.
Unit tests freeze the light/dark mapping and caller precedence.

**No visual outcome is claimed.** The hierarchy asserted here is the one the
repository can prove — which token each theme resolves to — not a verified
on-device appearance. **There is no native visual verification of this change**:
the existing gate-6 native captures predate it, so they cannot evidence it.
Final visual confirmation must additionally review **content nested inside a
dark Card**, where a child now sits on `surfaceVariant` rather than `surface`.

This addendum claims a repository implementation only. It does not claim a
manual iOS/Android visual outcome, close UX-4C, select Material Symbols or
Inter, adopt motion, or complete FEATURE-010.

### Addendum C — AppFitnessRD brand identity surface

Status: Accepted (owner authorization, 2026-10-21, Draft PR #227)
Date: 2026-10-21
Owner: Product / Design / Architecture
Amends: Decision 12 and `.ai/08_UI_UX.md` §Imagery policy (for the identity
header only), Decision 13 (identity may contribute alongside typography and
numerics), and Decision 14 (five new colour roles). Nothing else.

#### Context

The owner approved the AppFitnessRD Claude Artifact in `docs/design/` and the
brand artwork in `mobile/assets/brand/` as the visual direction. The Artifact
uses runner/heartbeat brand art, blue/cyan gradients and glow. Read literally,
Decision 12 and the Imagery policy forbid "decorative hero images" and
"gradient 'energy' fills used as decoration", so the direction could not ship
without this amendment. The Artifact is a **visual** reference only: its
prototype state, data, calculations and features are not adopted
(`docs/design/README.md`).

#### Decision

1. **Identity header.** The runner/heartbeat brand mark may appear in one
   compact identity header (`BrandHero`) on **Sign-in and Dashboard only**. It
   is platform identity, not product imagery. The mark is decorative for
   assistive technology; the product name beside it is the header and is
   announced once. The full square application icon is never used as a page
   banner.
2. **One identity gradient.** A single restrained blue gradient
   (`brand` → `brandEnd`, 135°) is permitted on the identity header only — not
   on CTAs, cards, states, navigation or any other container.
3. **Glow.** A subtle cyan glow (`brandGlow`) is permitted around the brand mark
   only, as a soft shadow on a halo ring. The mark must remain clear without it.
4. **Five new colour roles**, light and dark: `brand` (navy/blue, gradient start
   and solid fallback), `brandEnd` (blue gradient end), `onBrand` (text),
   `onBrandVariant` (ice secondary text), `brandGlow` (cyan halo/glow).
   Every foreground is gated by `contrast.spec.ts` against **both** gradient
   endpoints (text 4.5:1, halo ring 3:1); the Artifact's lighter sky end
   `#38B6F5` is retained there as a failing negative control (white text
   2.29:1). `color-usage.source.spec.ts` confines the roles to the identity
   files. The existing teal `accent` and its Decision 5a block are unchanged.
5. **Renderer split, solid fallback.** Native uses React Native's
   `experimental_backgroundImage`; react-native-web 0.21 does not implement it,
   so Web uses CSS `backgroundImage` (`brand-gradient.web.ts`). Both keep a
   solid `brand` background underneath, which is the accessible fallback when a
   renderer ignores the gradient. No dependency is added.

#### Unchanged

Primary CTAs stay solid `primary`/`onPrimary` (Decision 5a). No decorative
animation or heartbeat motion (Decision 11). No font asset or dependency
(Decision 8). No icon dependency (Decision 9). No bottom navigation (ADR-P027).
No broad navigation or architecture change. No medical, biometric, wearable or
notification feature; health inputs remain self-declared allergies, injuries
and functional limitations (ADR-P017, ADR-P031); iCoach does not diagnose,
evaluate medically or prescribe.

#### Evidence boundary

Implemented in `mobile/src/shared/theme/colors.ts`,
`mobile/src/shared/presentation/brand-hero.tsx`, `brand-gradient(.web).ts` and
`app-text.tsx` (`onBrand` / `onBrandVariant` tones), consumed by
`mobile/src/app/sign-in.tsx` and `DashboardScreen.tsx`. Visual evidence was
captured on the Android emulator (Expo Go, New Architecture) and in headless
Chrome; owner visual approval is separate. No iOS native evidence is claimed.

## ADR-P023 — Platform-Honest Input Accessibility Staging

Status: Accepted
Date: 2026-08-25
Owner: Product Design / Accessibility

### Context

**ADR-P022** Decision 15 places shared component implementation at the **UX-1C**
rung, to be built against the frozen UX-1B2 contracts. UX-1B2B
(`.ai/08_UI_UX.md` v1.4) froze the `AppTextInput`, `FormField`, and `FormSelect`
contracts and required — as an **outcome**, deliberately not as an API — that
assistive technology on **iOS, Android, and Web** perceive a field's **required**,
**invalid**, and **disabled** conditions. That contract explicitly instructed that
the mechanism be validated against the installed React Native / Expo versions
before implementation, and prescribed no prop.

That validation was performed read-only, **before any runtime code was written**,
against the verified `origin/main` tree
`7f2f53adfd0e58c9342ab872f2884d97b75305aa`. The versions checked are the ones
`mobile/package-lock.json` resolves for `npm ci`: **`react-native@0.86.2`**,
**`react-native-web@0.21.2`**, **`expo@57.0.13`** (pins in `mobile/package.json`
are `react-native 0.86.2`, `react-native-web ~0.21.0`, `expo ~57.0.8`).

**Verified capability matrix.**

| Outcome | iOS | Android | Web | Supported typed mechanism |
|---|---|---|---|---|
| **Disabled** | Yes | Yes | Yes | `accessibilityState={{ disabled }}` (or `aria-disabled`) **plus** `editable={false}` so interaction is prevented, not merely styled |
| **Invalid** | **No** | **No** | Runtime only, **untyped** | None. React Native exposes no `invalid` state; `react-native-web` forwards `aria-invalid` to the DOM, but no typed route exists from a codebase importing `TextInput` from `react-native` |
| **Required** | **No** | **No** | Runtime only, **untyped** | None. Same finding as invalid, for `aria-required` |
| **Error-message association** | **No** | Android-only partial | Runtime only, **untyped** | `accessibilityLabelledBy` / `aria-labelledby` is declared `@platform android`; `aria-errormessage` / `aria-describedby` are absent from React Native entirely |

**Evidence.** `AccessibilityState` in `react-native` declares exactly `disabled`,
`selected`, `checked`, `busy`, `expanded` — no `invalid`, no `required`. An
exhaustive search of every `*.d.ts` in the installed `react-native` package for
`accessibilityInvalid|accessibilityRequired|accessibilityErrorMessage|aria-invalid|aria-required|aria-errormessage|aria-describedby`
returns **zero** matches. The complete typed accessibility surface is
`accessibilityActions · ElementsHidden · Hint · IgnoresInvertColors · Label ·
LabelledBy · Language · LargeContentTitle · LiveRegion · RespondsToUserInteraction
· Role · ShowsLargeContentViewer · State · Value · ViewIsModal · role ·
aria-{busy,checked,disabled,expanded,hidden,label,labelledby,live,modal,selected,valuemax,valuemin,valuenow,valuetext}`.
Official React Native `Accessibility` and `TextInput` documentation confirms the
same list, confirms no documented invalid / required / error-association prop on
any platform, and confirms `accessibilityLabelledBy` and `accessibilityLiveRegion`
as **Android only**. `react-native-web@0.21.2` does forward `aria-invalid` and
`aria-required` to the DOM, which is a **Web runtime** capability and not a
cross-platform one.

The gap is therefore a **platform limitation**, not a design or specification
defect. It was found by pre-implementation verification working as intended.

### Decision

**1. Never fabricate support.** No `any`, no unsafe cast, no suppression comment,
no module augmentation declaring an API React Native does not implement, no
private native API, no injection of unsupported ARIA props, and no `.web.tsx`
presentation variant. Web-only behaviour is never described as cross-platform.

**2. The long-term target is preserved unchanged.** Required and invalid
conditions **should** be perceivable by assistive technology on iOS, Android, and
Web. This ADR does **not** retire that objective, reduce its priority, or declare
it satisfied.

**3. The current limitation is recorded, not worked around.** On
`react-native@0.86.2` / `react-native-web@0.21.2` / `expo@57.0.13` there is no
supported, typed mechanism that exposes equivalent programmatic **required** or
**invalid** state on native iOS and Android.

**4. Programmatic disabled exposure remains required** and is implementable on
every platform, via `accessibilityState.disabled` together with
`editable={false}`. It is not deferred and must be covered by tests.

**5. No partial public API.** UX-1C-1 must **not** publish `required` or `invalid`
props on `AppTextInput` if they would be no-ops on native or only partially
truthful. A prop that appears to expose state while doing nothing on two of three
platforms is worse than its absence, because it invites callers to believe the
outcome is met.

**6. Staged implementation.** UX-1C-1 may implement the safe `AppTextInput`
foundation — **both** the controlled and the uncontrolled commit-on-end models are
mandatory, with component tests for each and a type-level guarantee that mixed or
partial pairs are inexpressible — plus the barrel export, and may migrate **only**
`mobile/src/app/sign-in.tsx` and `mobile/src/app/delete-account.tsx`. Neither
route passes a required or invalid condition today, so no user-facing surface
depends on the unresolved outcome. **UX-1C-1 is a staged partial implementation of
the `AppTextInput` contract and must never be described as contract-complete.**
Migration of the uncontrolled model's existing consumer (the per-set reps editor
in `WorkoutLogScreen.tsx`) remains **UX-5**, with the other REDUCED-family inputs.

**7. UX-1C-2 must revisit invalid and required before `FormField` migrates.**
That evaluation must: assess announcement of the **already-rendered** localized
error copy through supported platform mechanisms; add **no duplicate error copy**;
alter **no** frozen accessible name; and treat a Jest property assertion as proof
of a prop only — never as proof of VoiceOver or TalkBack behaviour. No mechanism
is selected or pre-approved by this ADR.

**8. Release-review gate.** The unresolved native required / invalid outcome is an
**explicit accessibility release-review gate before V1 store submission**. It must
be reviewed and consciously accepted or resolved at that gate, and it must appear
as an open item in `.ai/08_UI_UX.md` and `.ai/11_BACKLOG.md` until then.
`.ai/09_TESTING.md` already states that accessibility is a release requirement and
lists error announcement among the per-screen checks, so this gate refines an
existing obligation rather than creating a new one.

**9. Re-evaluation trigger.** This staging is revisited when any of the following
occurs: a **supported upstream API** appears in React Native or Expo; an
**approved accessible-copy strategy** (with authorized EN/ES keys and an
announcement policy) is decided; or a **stack upgrade** changes the capability
matrix above. Neither an upgrade nor a copy strategy is planned or authorized by
this ADR.

**10. This ADR introduces no dependency, no token value, no copy, no runtime
change, and no platform-parity claim.** It is documentation only.

**This ADR narrows implementation sequencing. It does not declare the
accessibility objective achieved.**

### Rejected mechanisms

Each was evaluated against the installed stack and rejected for a stated reason —
none may be reintroduced without a new decision.

| Mechanism | Why rejected |
|---|---|
| `any`, unsafe casts, suppression comments | Fabricates type-level support for an absent platform capability; forbidden by `.ai/03_CODING_STANDARDS.md` |
| Module augmentation of `TextInputProps` for `aria-invalid` / `aria-required` | Type-checks, but declares an API React Native does not implement — a type-level falsehood that stays silently inert on iOS and Android |
| Private or unexported native APIs | Unsupported, unversioned, breaks on upgrade |
| Injecting unsupported ARIA props through untyped spreads | Untyped property injection; native ignores them ⇒ Web-only semantics |
| `.web.tsx` presentation variant | UX-1B2B §1 forbids a Web-specific input variant; would encode Web-only accessibility as if it were the contract |
| `accessibilityValue.text` | It is the **value** channel — `text` overrides the announced value, misrepresenting or exposing the entered text, unacceptable on the password field; also requires new bilingual copy |
| Accessible-name suffixes (e.g. appending "required" or "invalid") | Breaks frozen exact-label query paths (`getByLabelText('Correo electrónico')`, `'Frase de confirmación para eliminar la cuenta'`) and adds unauthorized EN/ES copy |
| Describing property-level Jest assertions as assistive-technology proof | Under `jest-expo` a prop assertion passes while the native outcome is entirely unmet; it certifies a prop, never an announcement |
| `@expo/ui` `TextField` / `SecureField` | `expo-module.config.json` declares `"platforms": ["apple","android"]` — **no Web**; replaces the host node, breaking every frozen `testID`, `.props.value`, and label query; exposes no validation-state prop either |

### Options Considered

1. **Platform-honest staging (chosen).** Record the verified limitation, ship only
   what is truthful, keep the objective and add a release gate. Costs an explicit,
   owner-signed reduction of the near-term iOS/Android outcome; gains honesty, an
   unblocked safe foundation, zero new copy, and zero type fiction.
2. **Block all input implementation until the outcome is achievable.** Maximally
   strict, but stalls the entire UX-1C rung on an upstream platform gap while the
   safe, behaviour-preserving parts of the primitive are ready and independently
   valuable.
3. **State-bearing accessible copy now** (`accessibilityHint` or value-text
   suffixes). Would genuinely announce state on native, but requires new EN/ES
   keys, an announcement policy, and heavy manual AT validation; the value-text
   form is unacceptable on the password field and the label form breaks frozen
   queries. Deferred to UX-1C-2 as one candidate, not adopted here.

### Rationale

`.ai/00_PROJECT.md` §Decision Hierarchy places **user safety** and
**correctness** above developer convenience. A prop that claims to expose invalid
state and silently does nothing on iOS and Android is a correctness failure that
would be discovered by a screen-reader user, not by CI. Recording the limitation
keeps the documentation trustworthy, which is the property the SHIPPED / TARGET /
PROPOSED labelling exists to protect. Staging also preserves real value: both
control models, the disabled outcome, the FULL-family token consolidation, and the
retirement of two raw inputs are all fully truthful today.

### Consequences

**Positive.** Pre-implementation verification prevented an unsatisfiable contract
clause from being written into code. UX-1C-1 proceeds with an honest, testable
scope. Every frozen accessible name, `input-*`, `field-*`, `option-*`, and
`set-reps-*` hook is preserved, so no spec or Maestro flow changes.

**Negative — accepted.** Screen-reader users on iOS and Android will not perceive
required or invalid as **field state**; they receive the visible required
indicator and the adjacent error message only, and the latter is perceivable only
if they navigate to it. `AppTextInput` is not contract-complete after UX-1C-1.
`FormField`'s required and invalid outcomes stay unresolved and cannot be declared
complete. The gap must be carried openly until the release-review gate.

**Neutral.** No shipped behaviour changes on acceptance of this ADR; it is
documentation only.

### Supersedes / Preserves

- **Extends ADR-P022** (V1 visual direction and its UX-1B1…UX-5 ladder). Does not
  supersede or weaken it; the visual direction is untouched.
- **Amends the UX-1B2B contracts in `.ai/08_UI_UX.md` (v1.4 → v1.6)** only where
  the verified limitation makes a clause unachievable. It does **not** reopen the
  eight canonical states, the six UX-1B2A state contracts, the five UX-1B2C
  primitive contracts, the ten-state matrix, or any token.
- **Preserves the five owner-gated light-theme contrast pairs and the six
  usage-level pairings** exactly as recorded. This ADR resolves none of them and
  does **not** unblock `FormSelect` or UX-1C-3.
- **Preserves ADR-P017** — public-v1 wellness scope and medical-domain dormancy.
- **Preserves ADR-P018 / ADR-P019** — Web posture and interim Web local-data
  dormancy; no Web parity is claimed or introduced.
- **Preserves ADR-0010** — Material Design 3 base and its accessibility
  foundation.
- **Preserves UX-5 ownership** of all seven REDUCED-family input migrations.

### Related Documents

- `.ai/08_UI_UX.md` (v1.6 — §Form and Input Contracts, §Verified platform
  capability matrix, §Accessibility)
- `.ai/06_MOBILE.md` (§Accessibility — screen readers, large fonts, VoiceOver,
  TalkBack are mandatory)
- `.ai/09_TESTING.md` (§Accessibility Testing — accessibility is a release
  requirement; error announcement is a per-screen check)
- `.ai/11_BACKLOG.md` (FEATURE-010 — UX-1B2D, the UX-1C-1/2/3 sequence, and the
  release-review gate)
- `.ai/12_DECISIONS.md` ADR-P022 (the stream decision this one extends)
- `mobile/package.json`, `mobile/package-lock.json` — the resolved versions the
  capability matrix was verified against

### Amendment (2026-10-09, BUG-033 Option B) — Android input naming

**Owner-authorized.** TalkBack names an Android `EditText` by its placeholder or
value, so the 2026-10-08 `FormField` fix linked the visible label
(`accessibilityLabelledBy`). On an empty field with no placeholder, TalkBack
also read `accessibilityLabel` as text, so the label was spoken twice.

**Decision** (Android only; Web and iOS unchanged):
1. When `accessibilityLabelledBy` supplies the programmatic name, the native
   `TextInput` does **not** also receive `accessibilityLabel`.
2. **`FormField`** links its existing visible label.
3. **`AppTextInput`** renders a zero-size, absolutely positioned text whose
   content exactly equals `accessibilityLabel` and links it.
4. **The public `accessibilityLabel` prop stays required and unchanged.**
   - Web and iOS pass it to the native node exactly as before.
   - Frozen exact-label queries still resolve, through the linked text on
     Android.
5. **Unchanged:** Decision 5 (no required/invalid props) and ADR-P025, and no
   new prop, copy, key or layout is introduced.

**Evidence.** Representative real-TalkBack paths (EN/ES) speak the label
exactly once for empty and filled fields, with and without placeholders. The
shared primitive and regressions cover the remaining callers; they are not
claimed as individually walked device paths. The tested paths add no focus
stop and cause no layout change. Details are in `.ai/11_BACKLOG.md` §BUG-033.

---

## ADR-P024 — Validation Error Announcement Staging

Status: Accepted
Date: 2026-08-26
Owner: Product Design / Accessibility

### Context

**ADR-P023** staged input accessibility honestly: `disabled` is expressible on
iOS, Android and Web, while programmatic **required** and **invalid** state have
no supported typed mechanism on native. Its **Decision 5** forbids publishing a
`required` or `invalid` prop that would be a no-op or only partially truthful,
and **Decision 7** required UX-1C-2 to evaluate announcement of the
already-rendered localized error copy before `FormField` migrates.

That evaluation is complete, and it changed the picture. Two facts, both
verified read-only at `origin/main`
`84a211518a2c6235203797062da5f7507b015044`:

**1. `UX-1C-2A` is complete.** `FoodLogAddForm` migrated to `AppTextInput`
(merged via PR #97). That form has **no field validation** — its only `error`
token is a `Banner tone="error"` allergy warning — so it needed no invalid or
required state and narrowed no accessibility gate.

**2. The binding blocker for `FormField` is not announcement — it is the error
border.** `form/FormField.tsx:64` renders
`borderColor: error ? theme.colors.error : theme.colors.outline`. The shipped
`app-text-input.tsx:155` renders `borderColor: theme.colors.outline`
**unconditionally**, its public surface contains **no `invalid`, no `required`
and no `style`**, its only spread is an internally-built control-model object
rather than a caller-controlled native-prop surface, and
`app-text-input.spec.tsx:397` positively asserts the border is **never** the
`error` role. Migrating `FormField` today would therefore **delete a live
visual signal** across the **7** consumer files that render it, and — because
**no spec anywhere asserts that border** — the regression would pass CI
silently.

Every route to preserving the border is already closed: a border-only `invalid`
prop is precisely the partial API Decision 5 forbids; a complete `invalid` prop
is unreachable because its programmatic half does not exist on native; and
`style`, prop injection, casts, `any` and `.web.tsx` divergence are all
forbidden. `.ai/08_UI_UX.md` additionally binds the visual border and
programmatic exposure **together**, so a border-only migration would be
non-compliant even where technically possible.

Announcement is a **separate, narrower** question that touches only the message
node. A typed *mechanism* for it can be selected today; whether assistive
technology actually announces is a distinct question that only manual
verification can answer.

### Decision

**1. UX-1C-2A is COMPLETE.** No further work, and no accessibility claim, is
attached to it.

**2. UX-1C-2 splits into two independently gated slices.**

- **UX-1C-2B-a — announcement only. AUTHORIZED by this ADR.**
- **UX-1C-2B-b — `FormField` → `AppTextInput` migration. BLOCKED.**

**3. What 2B-a may do — and only this.** Add the typed React Native prop
`aria-live="polite"` to the **existing localized error `AppText`** that
`FormField` already renders. `AppText` is declared `extends TextProps` and
spreads its remaining props, so the prop reaches the message node through the
existing API. `FormField` keeps its raw `TextInput` and its error border exactly
as shipped.

**4. Honest platform scope.** `aria-live` is declared `@platform android` by
React Native and is mapped to the DOM `aria-live` attribute by
`react-native-web@0.21.2`. So 2B-a targets **Android and Web only**.
**iOS announcement remains unmet** and is not claimed.

**5. What 2B-a must NOT do.** No `AccessibilityInfo.announceForAccessibility` or
any imperative announcement (it is additionally a verified no-op under
`react-native-web@0.21.2`); no `assertive` policy; no new EN/ES copy; no second
or duplicated rendering of the message; no `invalid` or `required` prop on any
component; no claim of field↔message association; no input migration; and **no
change to the error border**.

**6. Evidence discipline.** A Jest assertion that `aria-live` is present on the
message node proves **prop presence only**. It is never evidence that TalkBack
or a browser screen reader announced anything. No completion claim may rest on
it.

**7. What remains a V1 accessibility release-review gate.** Programmatic
**invalid** state; programmatic **required** state; **field↔message
association**; **iOS error announcement**; and **manual VoiceOver / TalkBack /
browser-AT verification**. This ADR closes none of them and narrows none of
them.

**8. 2B-b requires its own decision.** Unblocking the `FormField` migration
requires either a **separate owner decision / ADR** defining a complete and
honest `invalid` contract — including what "complete" means when native exposure
is impossible — or a **supported upstream capability** in React Native / Expo,
or a stack upgrade that changes the ADR-P023 capability matrix. **`aria-live` is
explicitly not an unblocker:** it announces a message, exposes no invalid state,
and restores no border.

**9. This ADR is documentation only and changes no runtime.** It introduces no
dependency, token, copy, or platform-parity claim, and it ships nothing. What it
does is **authorize the future single-prop addition described in Decision 3**, to
be implemented under its own scoped authorization as UX-1C-2B-a. It does not
weaken ADR-P023; it applies it.

### Options Considered

1. **Announcement-only now, migration separately gated (chosen).** Authorizes a
   **typed candidate intended to request polite announcements on Android and
   Web**, at near-zero risk, while keeping the border and the invalid contract
   untouched. **No assistive-technology outcome is proven by this choice** — the
   request is only a request until manual TalkBack and browser-AT verification is
   performed and recorded. Costs: iOS is not addressed at all, the rung remains
   visibly incomplete, and the candidate may yet prove ineffective in practice.
2. **Bundle announcement with an `invalid` prop to unblock migration.** Would
   let `FormField` migrate immediately, but only by publishing a partial or
   border-only `invalid` API — exactly what ADR-P023 Decision 5 forbids, and the
   failure mode that decision exists to prevent.
3. **Do nothing until the invalid contract is decided.** Maximally conservative
   and fully defensible, but leaves an available, typed, zero-copy improvement
   unshipped for no accessibility benefit.

### Rationale

`.ai/00_PROJECT.md` §Decision Hierarchy places correctness above developer
convenience. Deleting a shipped error border to satisfy a refactor — invisibly,
with green CI — is a correctness regression discovered by users rather than by
tests. Separating the two questions lets the safe half ship truthfully while the
blocked half stays blocked for a stated reason, which is the same discipline
ADR-P023 established.

### Consequences

**Positive.** The `FormField` blocker is now recorded accurately as the error
border rather than as announcement. **After UX-1C-2B-a is implemented**, Android
and Web will receive the typed `aria-live="polite"` **request** on the error
message — with no new copy, no dependency, and no change to the input — while
**actual announcement remains unverified until manual TalkBack and browser-AT
testing is performed**. UX-5's
seven REDUCED-family inputs are confirmed unaffected — their `error` references
are screen-level messages, not input borders — so `FormField` is the **only**
remaining consumer with an error border, and the only blocked one.

**Negative — accepted.** iOS users gain nothing from 2B-a. `FormField` is not
migrated and cannot be declared complete. `AppTextInput` remains a staged
partial implementation. The five gates in Decision 7 stay open.

**Neutral.** No shipped behaviour changes on acceptance; this ADR is
documentation only.

### Implementation record — UX-4B-1 (2026-10-06)

Slice 5a is implemented in the repository. `mobile/app.json` now declares
`AppFitnessRD` and `com.appfitnessrd.mobile` for both native platforms while the
slug, scheme, owner and EAS project id remain unchanged. The live copy, directly
dependent assertions, Maestro app ids and the theme-capture helper moved in the
same change; a source guard prevents the config, catalogues and device tooling
from drifting apart.

The accepted **38 production-copy / 32 assertion / 2 Maestro** inventory was a
correct snapshot of the 2026-08-31 tree, not a permanent cap. By implementation
time the same authorized surface class contained **56 production-copy sites**,
**30 directly dependent assertion literals** and **27 Maestro flows** carrying
the Android id (5 also carried the visible brand assertion). The larger current
inventory is therefore synchronization of the accepted identity, not a new
product decision.

No build, credential, store record, upload, EAS mutation or external-service
change is part of this implementation. Live Apple/Google identifier
availability, developer enrolment and trademark clearance remain external
gates before the first registration or upload. Existing pre-rename Android test
installs still require uninstall/reinstall as Decision 3 states.

### Supersedes / Preserves

- **Applies and preserves ADR-P023** in full. Decision 5's no-partial-invalid-API
  rule is the reason 2B-b is blocked, and is not weakened, narrowed, or waived.
- **Extends ADR-P022** and its UX ladder; the visual direction is untouched.
- **Preserves ADR-P017** (medical-domain dormancy). The two dormant medical
  schemas still carry hardcoded English validation copy, so any announcement on
  those surfaces would speak English into a Spanish session; they remain out of
  scope.
- **Preserves the five owner-gated light-theme contrast pairs and the six
  usage-level pairings**, and does **not** unblock `FormSelect` or UX-1C-3.
- **Preserves UX-5 ownership** of all seven REDUCED-family input migrations.

### Related Documents

- `.ai/08_UI_UX.md` (v1.7 — §2 `FormField`, §Verified platform capability
  matrix, §Change Control)
- `.ai/11_BACKLOG.md` (FEATURE-010 — UX-1C-2A complete, 2B-a authorized,
  2B-b blocked)
- `.ai/12_DECISIONS.md` ADR-P023 (the staging decision this one applies)
- `.ai/09_TESTING.md` (§Accessibility Testing — accessibility is a release
  requirement; error announcement is a per-screen check)
- `mobile/src/shared/presentation/form/FormField.tsx`,
  `mobile/src/shared/presentation/app-text-input.tsx` — the shipped code the
  border finding was verified against

### Bounded Extension — Error Banner announcement request (BUG-025, 2026-09-25)

**Status: Accepted.** Owner authorization. Everything above is kept as the
historical record. This extension supersedes **one** clause: the restriction,
cited from Decision 3, that `aria-live` may sit on **exactly one node**. That
restriction now has **one** named exception, and nothing else about ADR-P024
changes.

**Context.** Error `Banner`s are how screens report load, save, sync and auth
failures. They carried no announcement request, so a TalkBack or browser
screen-reader user could miss an error that appears after an action. An audit at
`origin/main` `37d940460779669a02f564fb1550f2e3fc344e79` found **42**
error-capable `Banner` call sites: **41** with a static `tone="error"` and
**1** dynamic (`verification-reminder-card.tsx`, `success` or `error`). **4**
of them sit in the dormant medical presentation (`EvaluationForm`,
`EvaluationHistory`, `Restrictions`, `TrainingPlanCard`), which no route
imports (ADR-P017). That leaves **38 reachable error paths in 23 files**. The
other three dynamic tones never produce `error`.

**Decision.**

1. The shared `Banner` sets `aria-live="polite"` on its **existing root
   `View`** — the node that already carries `accessibilityRole="summary"` —
   **only when `tone === 'error'`**. `info`, `success`, `warning` and the
   default tone get **no** live-region prop.
2. No duplicate or hidden copy of the title or body. The API, the `summary`
   role, layout, copy and styling are unchanged.
3. **Platform scope is the same as Decision 4.** `aria-live` on `View` is typed
   `@platform android` in `react-native@0.86.3`, and `react-native-web@0.21.2`
   maps it to the DOM attribute. So this targets **Android and Web only**.
   **iOS announcement is still unmet.**
4. **Still forbidden (Decision 5 holds):** `AccessibilityInfo` or any
   imperative announcement, an `assertive` policy, a new dependency, a platform
   branch, new copy, and live regions on any other node.
5. **Evidence (Decision 6 holds).** `banner.spec.tsx` proves that the prop is
   **present** on the error root and **absent** on every other tone. It does
   **not** prove that TalkBack or a browser screen reader announced anything.
   A live region on an element that is **newly inserted** may not be announced
   by some browser screen readers; only manual testing can settle that.
6. **Gates (Decision 7 holds).** All **five** V1 accessibility release-review
   gates stay **open**: programmatic invalid state, programmatic required
   state, field↔message association, iOS error announcement, and manual
   VoiceOver / TalkBack / browser-AT verification. **UX-4C stays open and
   unrun.**

**Preserved.** Decision 3's `FormField` message node and the
`auth-text-field.tsx` message node are unchanged. ADR-P023 Decision 5, ADR-P025
and ADR-P017 dormancy are unchanged. The medical Banners get the prop through
the shared component, but they stay unrouted, so nothing reaches users there.
Other ADRs and specs that quote the single-node rule (for example ADR-P017 W-3's
date-field note) remain correct about the node they discuss: the wellness date
container is still **not** a live region.

**Related.** `.ai/11_BACKLOG.md` §BUG-025; `.ai/08_UI_UX.md` v1.15;
`mobile/src/shared/presentation/banner.tsx`, `banner.spec.tsx`.

### Correction (2026-10-08, BUG-034) — the Android mechanism

**Owner-authorized, evidence-first.** UX-4C's TalkBack pass showed that no
error covered by this ADR was announced on Android.

**Actual mapping** (React Native 0.86.3):
- **`View`** normalizes `aria-live` to `accessibilityLiveRegion` (`'off'` →
  `'none'`).
- **`Text`** does **not**: Decision 3's `aria-live` on the message text never
  reached Android.
- **`BaseViewManager`** consumes `accessibilityLiveRegion` via
  `ViewCompat.setAccessibilityLiveRegion`.
- **Fabric** flattens an unstyled `View` whose only prop is a live region.
- **Device behaviour** (TalkBack, Android 15):
  - a live region is announced when an **attached** view's content changes,
    not when it mounts with content;
  - a live region on an RN `ViewGroup` composed no speech.

**Decision (Android only; Web and iOS unchanged).**
1. **Inline field errors** (`FormField`, `AuthTextField`) render an
   always-mounted, initially empty, zero-height error text with
   `accessibilityLiveRegion="polite"`. The message is written into it, so
   each new message is a content change. Layout matches the former `gap`.
2. **Banners** carry one persistent, zero-size, absolutely positioned
   announcement text with `accessibilityLiveRegion="polite"`, on every tone.
   - It is empty until the root's first `onLayout`. Then it holds the error
     (*"title. body"*, or the title alone) while the tone is `error`, and is
     empty otherwise.
   - Every rerender transition is therefore a text change on the same
     attached node: non-error → error, error → error with new text, or a
     locale change.
   - The visible title and body render synchronously and are not live
     regions.
   - The root's `aria-live` is kept for react-native-web only.
3. **Web keeps `aria-live` exactly as before** on the same nodes. No
   imperative `announceForAccessibility` and no global announcer are used;
   either would need a further owner decision.

**Evidence.** Real TalkBack announced each new error once and politely, with
no focus change caused by the mechanism. It stayed silent on a clean render,
on a cleared error and on non-error Banners. Web DOM output is unchanged.
Details are in `.ai/11_BACKLOG.md` §BUG-034.

**Unchanged.** Decision 6 still holds: prop presence is not an announcement.
iOS announcement stays unmet, and all five V1 accessibility release-review
gates stay open. UX-4C remains **PARTIAL**.

### Correction (2026-10-16, BUG-038) — the Web mechanism

**Owner-authorized, evidence-first.** UX-4C's browser pass (NVDA 2026.2 +
Chrome Incognito) showed that no error covered by this ADR was announced on
Web. That corrects Correction (BUG-034) Decision 3, *"Web keeps `aria-live`
exactly as before"*.

**Cause.** `react-native-web@0.21.2` maps `aria-live` to the DOM, but each
covered node was **inserted already holding its text**: the inline message
mounted only with an error, and the error Banner mounted with its content. NVDA
with Chrome does not announce a live region inserted that way. A harness control
on the same page confirmed that an **existing** region whose content changes
**is** announced.

**Decision (Web only; Android and iOS unchanged).**
1. **Inline field errors** (`FormField`, `AuthTextField`) use the BUG-034
   pattern on Web: an always-mounted, initially empty, zero-height error text
   with `aria-live="polite"`. Each new message is written into it.
2. **Banners** use the BUG-034 node on Web. The Web root is **not** a live
   region (the BUG-025 root request is withdrawn on Web; iOS keeps it).
   - Every Web Banner, whatever its tone, mounts one empty, zero-size text with
     `aria-live="polite"` and records the root's first `onLayout`.
   - After it, `tone="error"` writes the complete plain-text *"title. body"*
     into that existing node. A body of several text pieces is flattened
     whole; a title-only Banner, or one whose body holds an element, writes
     the title alone.
   - While the tone is `error`, the visible title and body carry
     `aria-hidden`, so browse mode meets the error once, in the node. A body
     that holds an element is **never** hidden, so no non-text content is
     removed from assistive technology.
   - `info`, `success`, `warning` and the default tone clear the node and
     expose their visible content.
   - No timer, no imperative announcement. Visuals, focus, copy and the public
     API are unchanged.
   - **Rejected (2026-10-14):** the node with the visible text left exposed
     (browse mode met the error twice).
   - **Rejected (2026-10-15, Option 2):** the title and body `aria-hidden`
     until the root's first `onLayout`, inside a root `aria-live`. On a mounted
     Banner whose tone became `error`, react-native-web never fired the newly
     attached `onLayout` (the size was unchanged), so the error stayed hidden
     and silent. Recording the first layout for **every** tone removes that
     dependency.
3. Decision 5's prohibitions still hold. There is no imperative announcement,
   no `assertive` policy, no new dependency and no new visible copy.

This narrows the BUG-025 extension's clause 2 (*"no duplicate or hidden copy"*)
for Web error Banners: the error's plain text is carried once in a zero-size
announcement text, and the **original** title and body are hidden from
assistive technology while the tone is `error`. Assistive technology meets the
error once; no visible copy is added.

**Evidence (2026-10-16).** Speech Viewer output from real NVDA 2026.2 +
Chrome, in English and Spanish, with synthetic data against a local mock API:
- the sign-in 401 error Banner was announced once and not repeated;
- browse-mode reading met the error once;
- on one mounted Banner (same DOM node throughout), non-error → error,
  error → non-error → error again, and error A → error B were each announced
  once and met once in browse mode; an identical re-render was silent; the
  non-error tones were silent and readable once;
- the loading button stayed focused and *"busy"*, and a repeated Enter or
  Space sent no second request;
- the recovery inline error was announced once, and the same message was not
  re-announced;
- the success Banner was not announced automatically, and was read once in
  browse mode;
- nothing was announced on the initial empty sign-in or recovery state.

Details are in `.ai/11_BACKLOG.md` §BUG-038. Prop evidence is in
`banner.spec.tsx`, `FormField.spec.tsx` and `auth-text-field.spec.tsx`.

**Unchanged.** Decision 6 still holds: prop presence is not an announcement.
Only the sign-in and recovery paths and a harness Banner were heard; other
error Banners share the component but were not individually verified, and
compound or element bodies are covered by tests only. iOS announcement stays unmet,
VoiceOver is unrun, and all five V1 accessibility release-review gates stay
open. UX-4C remains **PARTIAL**.

---

## ADR-P025 — FormField Primitive Migration Deferred from V1

Status: Accepted
Date: 2026-08-26
Owner: Product Design / Accessibility

### Context

**ADR-P024** split UX-1C-2 and left **UX-1C-2B-b** — migrating `FormField` from
its raw `TextInput` to the shared `AppTextInput` — blocked, requiring "a separate
owner decision/ADR defining a truthful invalid-state contract, or a supported
upstream capability." This ADR is that decision. It answers **whether to migrate
in V1**, and the answer is **no**.

A read-only audit at `origin/main`
`95c81622f4c932bf6d2ffdb2f4dde791d5effb1a` established the following.

**The blocker is a shipped visual signal.**
`mobile/src/shared/presentation/form/FormField.tsx` renders
`borderColor: error ? theme.colors.error : theme.colors.outline`. The shipped
`mobile/src/shared/presentation/app-text-input.tsx` renders
`borderColor: theme.colors.outline` **unconditionally**; its public surface is
exactly `accessibilityLabel · testID · placeholder · keyboardType ·
secureTextEntry · autoCapitalize · autoCorrect · selectTextOnFocus · onBlur ·
disabled` plus one control model, with **no `invalid`, no `required` and no
`style`**, and its only spread is an internally-built control-model object rather
than a caller-controlled native-prop surface. Its own spec positively asserts
that the border is **never** the `error` role and that `aria-invalid` /
`aria-required` are absent. Migrating today would therefore delete a live visual
signal across the **7** consumer files that render `FormField` — and because **no
spec anywhere asserts that border**, the regression would pass CI silently.

**Verified capability matrix.** Resolved locally from installed type
declarations and corroborated against official React Native documentation:
**`react-native@0.86.2`**, **`react-native-web@0.21.2`**, **`expo@57.0.13`**.

| Outcome | iOS | Android | Web | Typed in React Native? |
|---|---|---|---|---|
| **Disabled state** | Yes | Yes | Yes | Yes — `accessibilityState.disabled` plus `editable={false}` |
| **Invalid state** | **No** | **No** | Runtime only | **No** — `AccessibilityState` is exactly `{disabled, selected, checked, busy, expanded}`; **zero** files in the React Native type tree mention `aria-invalid` or `accessibilityInvalid` |
| **Required state** | **No** | **No** | Runtime only | **No** — same search, zero hits for `aria-required` |
| **Field↔message association** | **No** | Partial | Runtime only | `accessibilityLabelledBy` / `aria-labelledby` are declared inside `AccessibilityPropsAndroid` with `@platform android`; `aria-errormessage` and `aria-describedby` are absent from React Native entirely |
| **Announcement via `aria-live`** | **No** (`@platform android`) | Yes | Yes — `react-native-web` forwards `aria-live` to the DOM | Yes |
| **Announcement via `AccessibilityInfo`** | Yes | Yes | **No — verified no-op**: `react-native-web` ships `announceForAccessibility` with an empty body | Yes |

`react-native-web` does forward `aria-invalid`, `aria-required`,
`aria-errormessage` and `aria-describedby` at runtime, but **no typed route
reaches them** from a codebase importing `TextInput` from `react-native`; doing so
would require untyped injection or module augmentation, both forbidden by
**ADR-P023**. `@expo/ui` declares `"platforms": ["apple", "android"]` — no Web —
so it offers no cross-platform path either.

**Blast radius if migrated.** `FormField` has **40 usages across 7 consumer
files**; **9** specs are coupled to `field-*` hooks; **21** spec files resolve
inputs through `getByLabelText`; **5** Maestro flows reference `field-*`.

### Decision

**1. The shipped raw-`TextInput` `FormField` is kept for V1.** It is not
migrated to `AppTextInput`.

**2. Its behaviour is preserved exactly as shipped:** the
`error ? error : outline` **error border**; the React Hook Form `Controller`
contract including the `Control<T>` / `FieldPath<T>` generic surface and its
`z.input`-as-`unknown` assignability; the frozen `field-${name}` hook and
accessible-label query paths; the visible label and required indicator; the
localized `fieldState.error.message` rendering path; and the
**`aria-live="polite"` message request merged by UX-1C-2B-a**, which stays in
place unchanged.

**3. UX-1C-2B-b is DEFERRED FROM V1 and remains BLOCKED.** Deferred and blocked
are both true and neither is "complete": the migration is not scheduled for V1,
*and* the truthful-invalid-contract precondition is still unmet. No document may
describe it as done, delivered, or resolved.

**4. A visual-only error prop is REJECTED for V1.** A prop on `AppTextInput`
scoped solely to the error border — however honestly named — is rejected because
it delivers **no user-visible launch benefit**, **closes no accessibility gate**,
and exists **only to enable an internal refactor**. Spending V1 risk budget on a
change whose entire payoff is internal consistency is not justified, and it would
split the invalid state so the visual half lives in the primitive while the
semantic half lives nowhere. This rejection is scoped to V1 and is not a
permanent judgement on the idea.

**5. ADR-P023 and ADR-P024 are preserved unchanged in meaning.** ADR-P023's
Decision 5 — no `required`/`invalid` public API that would be a no-op or only
partially truthful — stands verbatim and is neither narrowed nor waived.
ADR-P024's authorization of UX-1C-2B-a, its Android/Web-only scope, and its
explicit non-claim of any assistive-technology outcome all stand.

**6. All five V1 accessibility release-review gates remain OPEN:** programmatic
**invalid** state · programmatic **required** state · **field↔message
association** · **iOS error announcement** · **manual VoiceOver / TalkBack /
browser-AT verification**. This ADR closes none of them and narrows none of them.

**7. Nothing else is authorized.** No `FormField` or `AppTextInput` code change,
no platform-specific file or `Platform.OS` branch, no ARIA injection or type
augmentation, no new EN/ES copy, no dependency, no test change, no UX-5 work, no
authentication work, and no Railway or EAS action.

**8. Re-evaluation trigger.** This deferral is revisited when **any** of the
following exists: a **supported typed upstream capability** in React Native or
Expo for programmatic invalid/required state; an **approved localized
accessible-copy strategy** (with authorized EN/ES keys and an announcement
policy); or a **relevant stack upgrade** that changes the matrix above. None is
planned or authorized by this ADR.

**9. This ADR is documentation only and changes no runtime.**

### Why this is scope control, not abandonment of accessibility

The distinction matters and is recorded deliberately.

- **Nothing regresses.** Users keep the visible error border, the visible
  required indicator, the adjacent localized message, and the Android/Web
  announcement request. Deferring the migration removes no signal; *performing*
  it would have removed one.
- **No gate is closed, downgraded, or reworded.** The five outcomes stay open at
  the same severity, and the release-review gate still applies before V1 store
  submission. Accessibility work is postponed **as a refactor**, not as an
  obligation.
- **The obstruction is upstream, not local.** The verified matrix shows no
  supported typed mechanism exists on native for invalid or required. No amount
  of V1 effort in this repository creates one; only options that fabricate
  support would, and those are forbidden.
- **The genuinely user-facing option remains available.** A localized
  accessible-copy strategy (Decision 8) is the one path that could reach iOS. It
  is deferred for lack of an approved copy and announcement policy — not
  dismissed — and it needs manual VoiceOver/TalkBack proof, which no automated
  suite can substitute for.
- **Honesty is the point.** Recording an unmet outcome as unmet keeps the
  SHIPPED / TARGET / PROPOSED labelling trustworthy. The failure mode this stream
  has guarded against throughout is a green test suite being mistaken for an
  accessible product; deferring with the gap stated is the opposite of that.

### Options Considered

1. **Defer the migration, change nothing (chosen).** Zero regression risk, zero
   copy impact, all frozen hooks untouched. Costs: two input style families
   persist through V1, and `FormField` does not reach the shared primitive.
2. **Migrate with a visual-only error prop.** Would unblock the refactor and
   remove the style duplication, but delivers no launch-visible benefit, closes
   no gate, requires amending `.ai/08_UI_UX.md` to separate the visual border
   from programmatic exposure, and spends V1 risk on internal consistency —
   rejected by Decision 4.
3. **Migrate with a reduced, Web-only semantic contract.** Would require a typed
   route to `aria-invalid` that does not exist, so it reduces to untyped
   injection or type augmentation — forbidden by ADR-P023, which this ADR
   preserves.
4. **Localized accessible-copy semantics now.** The only option that could reach
   iOS, but it needs new EN/ES keys, an announcement policy, and heavy manual AT
   validation; the two dormant medical schemas still carry hardcoded English, so
   it would speak English into a Spanish session. Deferred to its own decision,
   not rejected.
5. **Platform-specific implementations.** Highest cost and lowest confidence:
   `.web.tsx` divergence is forbidden by ADR-P023, `Platform.OS` has zero
   occurrences in any `.tsx` today, and Jest exercises one platform preset, so
   the other branches would ship effectively untested.

### Consequences

**Positive.** No behaviour change and no regression risk in V1. Every frozen
hook, accessible-label query path, and Maestro flow keeps working with no edit.
The 40 `FormField` usages across 7 consumer files are untouched. The accessibility
gap is documented at the same severity rather than quietly absorbed by a refactor.

**Negative — accepted.** Two input style families persist through V1: the FULL
family in `AppTextInput` (`sign-in`, `delete-account`, `FoodLogAddForm`) and the
raw-`TextInput` `FormField`. The FULL-family consolidation is therefore
incomplete, `AppTextInput` remains a **staged partial implementation**, and its
focused-border and disabled behaviours never reach `FormField`'s 40 usages in V1.

**Neutral.** No shipped behaviour changes on acceptance; this ADR is
documentation only.

### Supersedes / Preserves

- **Applies and preserves ADR-P023** in full, Decision 5 included and unweakened.
- **Applies and preserves ADR-P024** in full: UX-1C-2A stays complete, UX-1C-2B-a
  stays authorized and its merged `aria-live` request stays in place, UX-1C-2B-b
  stays blocked — now additionally deferred from V1.
- **Extends ADR-P022** and its UX ladder; the visual direction is untouched.
- **Preserves ADR-P017** — dormant medical surfaces keep hardcoded English
  validation copy and stay out of scope.
- **Preserves the five owner-gated light-theme contrast pairs and the six
  usage-level pairings**; `FormSelect` and UX-1C-3 stay blocked.
- **Preserves UX-5 ownership** of all seven REDUCED-family input migrations,
  which are confirmed to carry **no** input error border and are therefore
  unaffected by this blocker.

### Related Documents

- `.ai/08_UI_UX.md` (v1.8 — §2 `FormField`, §Verified platform capability matrix,
  §Change Control)
- `.ai/11_BACKLOG.md` (FEATURE-010 — UX-1C-2B-b deferred from V1 and blocked)
- `.ai/12_DECISIONS.md` ADR-P023 and ADR-P024 (the decisions this one applies)
- `.ai/09_TESTING.md` (§Accessibility Testing — accessibility is a release
  requirement)
- `mobile/src/shared/presentation/form/FormField.tsx`,
  `mobile/src/shared/presentation/app-text-input.tsx` — the shipped code the
  matrix and border finding were verified against

---

## ADR-P026 — V1 Transactional Email, Password Recovery, and Email Verification

Status: Accepted
Date: 2026-08-27
Owner: Product / Security / Architecture

### Context

A read-only audit at `origin/main`
`f1e7214ee25136c7938b32005a4bff5c90a1ee19` established the following.

**What ships today.** `api/src/modules/auth` exposes six endpoints — register,
login, refresh, logout, me, delete-account — each rate-limited under **ADR-P020**
(register 10/hour, login 20/15 min, refresh 120/15 min). Passwords are Argon2
(`password.service.ts`). Refresh tokens are **opaque random values whose SHA-256
hash alone is persisted** (`token.service.ts`; `RefreshToken.tokenHash` is
`@unique`, with a `replacedById` rotation chain for reuse detection). The audit
trail carries 17 `AuditAction` values including `PASSWORD_CHANGE` and
`AUTH_FAILURE`, and `api/src/monitoring/sentry-scrub.ts` provides a proven
redaction precedent. The mobile client surfaces only a safe typed
`AuthErrorReason` enum, never raw server text.

**What is missing.** There is **no email capability of any kind**: no mail
dependency in `api/package.json`, and no reference to any mailer, SMTP client, or
email vendor anywhere under `api/`. The `User` model has **no `emailVerified` or
`emailVerifiedAt` field**; `UserStatus` is `ACTIVE | SUSPENDED |
PENDING_DELETION` with no pending-verification state; there is no
verification-token or password-reset-token model, and no verify/resend/forgot/
reset endpoint. The mobile app has none of the corresponding routes, and its 20
`auth.*` localization keys contain nothing for verification or recovery. The
resolved environment inventory (`DATABASE_URL`, `JWT_*`, `MEDICAL_ENC_KEY*`,
`SENTRY_*`, `WEB_CORS_ORIGINS`, `API_DOCS_ENABLED`, `PORT`, `NODE_ENV`) contains
no mail variable. `app.json` declares `scheme: appfitness` but **no
`intentFilters` and no `associatedDomains`**, and `expo-linking` is not used
anywhere in `mobile/src`.

**Why this needs a decision.** `.ai/02_TECH_STACK.md` named no email vendor, so a
provider could not be adopted without an ADR. **TECHDEBT-001** additionally
requires that the email-verification strategy be *explicitly decided, not
inherited by default*. And the practical consequence of the gap is concrete: a
user who forgets their password today has **no recovery path at all** — the
account is permanently unreachable, and `docs/legal/PRIVACY_POLICY.md` still
carries a placeholder privacy contact, so there is not even a support channel.

### Decision

**1. Both capabilities are V1 launch requirements.** Password recovery **and**
email verification are in V1 scope and are added to the release checklist. This
is a deliberate expansion: `docs/RELEASE_READINESS.md` previously recorded no
such gate.

**2. Postmark is the approved transactional provider**, consumed over its
**REST API** through a provider-agnostic **`MailTransport` port**. **No vendor
SDK is required or approved** — the REST call uses the platform `fetch`. Chosen
for transactional-first deliverability, a sandbox on every plan, and
transactional/marketing stream separation that a later reports capability would
need.

**3. Resend is an evaluated fallback only.** Switching to it requires its own
decision. Naming it here does not approve it.

**4. This ADR authorizes no account, plan, DNS record, or secret.** No provider
account is created, no paid plan is purchased, no DNS is modified, and no
credential is generated, stored, or recorded. Those are separate owner actions.

**5. Sending identity.** Mail is sent from an **owned sending subdomain** (for
example `mail.<owned-domain>`) with **SPF, DKIM and DMARC** configured and
verified **before any Development-live send**. Subdomain isolation protects the
root domain's reputation. **AppFitness owns no verified sending domain today**;
this is a rollout prerequisite, not an implementation detail.

**6. Token design — extend the shipped refresh-token pattern, do not invent a
new one.** Both token families use a **32-byte `randomBytes` value encoded
base64url**, delivered **only** in the emailed link, with **only its SHA-256
hash persisted** in a `@unique` column, and each token **single-use** via a
`consumedAt` marker set atomically on redemption.

- **Password reset TTL: 30 minutes.**
- **Email verification TTL: 24 hours.**

*(Refined 2026-09-04 by **ADR-P029 (Accepted, implemented)**: the verification token stays
single-use — one consumption, one mutation — but replaying the token that
successfully verified an active account returns the same empty `204` until its
original expiry, instead of `400`. Password-reset replay is unchanged.)*

**7. Invalidation and revocation.** Issuing a new token of either family
**invalidates all prior active tokens of that family for that user**. A
**successful password reset revokes every `RefreshToken` for that user**, reusing
the shipped logout revocation path — a reset must end all sessions.

**8. Enumeration resistance.** `forgot-password` and `resend-verification`
**always return the same `202`**, whether or not the address exists, and are rate
limited. Limits are applied **per IP and per account**, because IP-only
throttling still permits mailbombing a single address from many sources.
*(Clarified 2026-09-03 — see §Clarifications: this text assumed both endpoints
take an address. `resend-verification` is authenticated and takes none.)*

**9. Logging discipline.** **Raw tokens and email bodies are never logged**, never
placed in audit rows, and never sent to Sentry. Implementation extends the
`AuditAction` enum with request/success actions for both families — recording
**user id and outcome only** — and extends `sentry-scrub.ts` to cover the new
token fields.

**10. Existing accounts stay accessible.** Backfill is `emailVerifiedAt = NULL`,
treated as legacy-unverified. **No account is locked out**, and **no
`PENDING_VERIFICATION` value is added to `UserStatus`** — a nullable timestamp is
sufficient and avoids changing a shipped enum consumed across sync.

**11. Unverified-user policy — soft gate.** *(Superseded 2026-10-26 by **ADR-P041 Decision 2**: verification is now mandatory and enforced by the server.)* New and unverified users keep **core
app access** and receive a **persistent reminder**. Verification becomes
**mandatory before any future email report or account-notification feature**, not
before ordinary use.

**12. Explicitly out of scope.** Email-address change flows, marketing email,
scheduled or digest reports, preference centres, and any queue or scheduler —
including **Redis and BullMQ**, which remain approved-but-unbuilt. Token cleanup
in V1 is therefore either an in-process scheduled purge or lazy deletion on
access, decided at implementation time; introducing a job runner is not
authorized here.

**13. Link strategy.** The target is **HTTPS links with a Web fallback**, so a
link works when the app is absent. **Native Universal Links / App Links and
domain ownership are rollout prerequisites** — `intentFilters` and
`associatedDomains` are absent today, and adding them requires a **native
rebuild** (not OTA-eligible).

**14. Privacy-contact resolution is a release gate.** The
`[PLACEHOLDER — privacy contact email]` in `docs/legal/PRIVACY_POLICY.md` must be
replaced before AppFitness sends mail in its own name.

**15. CI never sends email.** A **`FakeMailTransport` is the only transport bound
in unit and e2e tests**, asserting recipient, template id, locale, and that no
raw token reaches logs or audit rows. The real adapter runs only in Development
against the provider sandbox.

**16. Implementation is two cohesive verticals**, each separately authorized:

- **Vertical 1 — Mail foundation + password recovery, end to end.** The
  `MailTransport` port, `FakeMailTransport`, EN/ES templates, the reset-token
  migration, `forgot-password` / `reset-password` endpoints, mobile routes and
  copy.
- **Vertical 2 — Email verification, end to end.** The `emailVerifiedAt` column
  and verification-token migration, `resend-verification` / `verify-email`
  endpoints, the soft-gate reminder, and legacy backfill.

Recovery precedes verification because it is the user-facing gap: verification is
hygiene, whereas an unrecoverable password is a dead account.

**17. Both verticals require Development-first provider-sandbox validation before
Production.** No Production send occurs until Development has been validated
against the sandbox with SPF/DKIM/DMARC verified.

**18. This ADR is documentation only and changes no runtime.** It authorizes no
code, migration, route, template, UI, dependency, or infrastructure change.

### Options Considered

1. **Postmark over REST behind a port (chosen).** Transactional-first
   deliverability, sandbox on every plan, stream separation for later reports;
   ~$15/month at entry. Costs a paid plan and DNS work.
2. **Resend.** Comparable API ergonomics and a larger free allowance, but the
   free tier is capped at 100 emails/day and its test addresses consume quota.
   Retained as the fallback.
3. **Amazon SES.** Cheapest per message by a wide margin, but new accounts are
   **sandboxed to verified recipients only** (200 messages/day, 1/second) until a
   support review grants production access — an external approval on the critical
   path. Dedicated IPs require a 256-IP minimum, irrelevant at this scale.
   Rejected for V1.
4. **Self-hosted SMTP.** Rejected: deliverability, warm-up, and abuse handling
   become our problem for no benefit.
5. **Ship V1 with no recovery.** Rejected: it leaves every forgotten password an
   unrecoverable account with no support channel.

### Rationale

`.ai/00_PROJECT.md` §Decision Hierarchy places **user safety** and **data
integrity** above developer convenience. An account that cannot be recovered is
a data-loss event for the user, and the shipped refresh-token design already
demonstrates the exact hash-only, single-use, rotation-aware pattern these tokens
need — so the secure path is also the smaller one. Choosing a provider-agnostic
port keeps the vendor decision reversible, which matters because Resend remains a
live fallback.

### Consequences

**Positive.** Users gain a recovery path and a verified-address signal. The token
design reuses a proven pattern rather than inventing one. The `MailTransport`
port makes the provider replaceable and makes CI mail-free by construction. The
same foundation later carries reports and notifications as new template ids
without transport changes.

**Negative — accepted.** V1 now depends on external prerequisites outside the
repository: an owned domain, DNS records, a provider account, and a paid plan
(~$15/month). Universal/App Links need a native rebuild. Token cleanup without a
job runner is less elegant than a queued purge. Two new V1 release-checklist
items must pass before submission.

**Neutral.** No shipped behaviour changes on acceptance; this ADR is
documentation only.

### Supersedes / Preserves

- **Extends `.ai/02_TECH_STACK.md`** with the transactional-email entry; the
  Deprecation Policy is respected because the addition arrives through this ADR.
- **Addresses TECHDEBT-001** by deciding the email-verification strategy
  explicitly rather than inheriting the MVP's resolution-only domain check.
- **Preserves ADR-P020** — new endpoints adopt the existing throttling posture.
- **Preserves ADR-P011** — immediate irreversible account deletion is unchanged;
  recovery is a password path, not an account-restoration path.
- **Preserves ADR-P018 / ADR-P019** — Web remains constrained; the Web fallback
  is a link-landing surface only and introduces no Web token storage.
- **Preserves ADR-P006 and SECURITY-001** — no change to medical-field encryption
  or secure-storage posture.
- **Preserves ADR-P017** — dormant medical surfaces are untouched.
- Does **not** introduce Redis or BullMQ, and does **not** advance roadmap
  Phase 19 (notifications), which remains post-v1.

### Clarifications

#### 2026-09-03 — Decision 8 as it applies to `resend-verification` (V2-C)

Decision 8 was written before the verification UX existed and grouped both
endpoints as address-taking. **V2-B** (2026-09-02) then froze resend to the
**authenticated dashboard reminder**, with **no anonymous resend form and no
email input**. This clarification reconciles the two. It changes no accepted
decision: Decision 8's *purpose* — that resend must not become an enumeration
oracle, and must be rate limited per IP **and** per account — is unchanged and
is met more directly by an authenticated endpoint than by a masked one.

**`forgot-password` is unchanged.** It remains **address-based, public, and
enumeration-resistant**: an identical `202` for a real account, an unknown
address, a suspended account, and an account at its ceiling, with a response
floor masking the residual timing difference.

**`resend-verification` is authenticated and performs no address lookup.** It
takes **no email field**, acts only on the signed-in user resolved from the
access token, and therefore has **no unknown-address branch to mask** — no
enumeration oracle exists to defend against, and no timing floor is needed.
Submitting an address is rejected outright.

**Its response contract, stated precisely.** "Always 202" is accurate only for
requests that are *accepted*, and must not be read as "202 for every request":

| Outcome | Status |
|---|---|
| Token issued and mail dispatched | `202` (generic) |
| Address already verified — nothing sent | `202` (generic, identical) |
| Dispatch failed at the provider | `202` (generic, identical) |
| Per-account ceiling reached — no-op | `202` (generic, identical) |
| Body carries a forbidden field (e.g. an address) | `400` |
| No or invalid bearer token | `401` |
| Per-IP throttle exceeded | `429` |
| Verification mail unavailable (no transport, or no account host configured) | `503` |

The four `202` rows are byte-identical, so an authenticated caller cannot
distinguish *its own* dispatched / already-verified / failed / rate-limited
outcomes — which is what stops the reminder from leaking account state or
becoming a mailbomb amplifier. The `400`/`401`/`429`/`503` rows are ordinary
transport-level boundaries, not account signals: none of them varies by account.
Because `ThrottlerGuard` runs before `JwtAuthGuard`, an unauthenticated request
over the IP limit sees `429` rather than `401`.

**Limit keying.** The per-IP throttle (5 / 60 min) keys on the client IP, as
elsewhere. The complementary per-account ceiling (5 / 60 min) keys on the
**authenticated user ID** — the JWT `sub`, never a submitted address — and is
counted inside the per-user row lock that issuance already takes.

**Preserved from V2-B:** no anonymous resend form and no email input. Resend
lives only on the authenticated dashboard reminder.

#### 2026-09-04 — replay of a successful verification token

Decision 6's single-use rule is refined by **ADR-P029 (Accepted, implemented
on `main` 2026-09-04)**. The mutation stays single-use; only the *response to a
replay* changes. See
ADR-P029 for the predicate, the audit rule and the security trade-off. Nothing
in `forgot-password` / `reset-password` is affected.

### Related Documents

- `.ai/02_TECH_STACK.md` (§Backend — Transactional Email)
- `.ai/05_SECURITY.md` (§Authentication, §Session Management, §Logging,
  §Audit Trail)
- `.ai/11_BACKLOG.md` (FEATURE-011 — the two verticals; TECHDEBT-001)
- `docs/RELEASE_READINESS.md` (the two new V1 checklist items)
- `docs/legal/PRIVACY_POLICY.md` (privacy-contact placeholder — release gate)
- `api/src/modules/auth/infrastructure/token.service.ts`,
  `api/prisma/schema.prisma` — the shipped hash-only token pattern this decision
  extends

---
## ADR-P027 — V1 Advisory Onboarding and Hub-and-Spoke Navigation; Bottom Tabs Deferred

Status: Accepted — **Decision 3 (bottom tabs deferred) superseded 2026-10-23 by ADR-P039**; advisory onboarding stands until the Phase 3 evaluation flow exists.
Date: 2026-08-28
Owner: Product / UX / Architecture

### Context

A read-only UX-3A audit at `origin/main`
`74f684dfd0a51dca353cb747c550229630f72016` resolved the two blocking decisions
that **UX-2** (`.ai/17_PRODUCT_FLOWS.md` v1.0) deliberately handed forward:
onboarding **advisory vs blocking**, and navigation **hub-and-spoke vs direct
dashboard shortcuts vs native bottom tabs**. Both change screen inventory, so
neither could be settled inside a high-fidelity specification.

**Onboarding.** No onboarding surface exists — a repository-wide search for
`onboarding` under `mobile/src` returns nothing. A newly registered account
lands on the dashboard, which renders **Data-gap** states for the inputs it is
missing. That routing is already implemented and localized:
`DashboardScreen.tsx` maps five gap ids to the three screens that own them —
`profile` / `birth-date` / `height` → `/profile-edit`, `default-goal` →
`/goal-edit`, `weight` → `/progress`. What is missing is **sequencing**, not
routing.

**Navigation.** V1 ships a **hub-and-spoke stack**; there is no tab navigator
(`_layout.tsx` renders `<Stack>`). The dashboard is the hub and already carries
seven navigation actions plus two account actions. One depth problem is real:

```
dashboard(L1) → nutrition(L2) → nutrition-plan(L3) → food-log(L4)
```

Food logging is **three pushes / four levels** from the hub, which exceeds
`.ai/08_UI_UX.md` **"Avoid more than three navigation levels."** It is the only
documented information-architecture violation in the product, and it sits on a
daily task. Workout logging does **not** share the problem: `DashboardScreen`
already pushes `/workout-log` directly, so it is **one tap**. UX-2 described two
deep daily loops; only one is deep.

**Tabs are available, not blocked by capability.** `expo-router@57` resolves
`build/layouts/Tabs.js`, `build/layouts/TabsClient.js`, and a **vendored**
`build/react-navigation/bottom-tabs`. `@react-navigation/bottom-tabs` is neither
declared in `mobile/package.json` nor installed as a separate package — Expo
Router bundles it. Adopting tabs therefore needs **no new dependency**. The
question is a design and cost decision, not a technical one.

**What tabs would activate.** `.ai/08_UI_UX.md` defines a **Selected
navigation** contract — `accent`, with filled icon **and** heavier label weight.
Nothing uses it today. The same document records
`accent #00A6A6` on `surface #FFFFFF` at **2.998:1 — FAIL at 4.5 and below the
3:1 non-text threshold**, and states that this failure does not gate current
work *precisely because* "None of the eight states is … selected navigation, so
no UX-1B2A contract uses the accent." Introducing a persistent selected-tab
indicator would activate that role and land V1 on one of ADR-P022's five
unresolved AA pairs.

### Decision

**1. Onboarding is advisory, and its approved target shape is a dashboard
checklist.** Nothing is implemented: the shape is **PROPOSED** and stays
PROPOSED until **UX-4B** ships it. As specified, first run is **non-blocking**:
the dashboard is reachable immediately and no step gates it. The checklist is
**resumable** by construction, because it will be derived from the same Data-gap
state the dashboard already computes — an unresolved prerequisite simply remains
listed. It is **skippable**: dismissing or ignoring it never blocks any
surface.

It **will reuse the existing Data-gap routing** (`resolveGapFix` and the three
gap sets above) rather than introducing a parallel mechanism, and it will add
**no onboarding routes**. A separate welcome → profile → goal → ready sequence, as
sketched in UX-2, is **rejected**.

**Exact visual treatment, dismissal semantics (per-session vs persistent vs
completion-only), ordering, and all EN/ES copy remain UX-3 specification work**
and are not decided here.

**2. V1 keeps hub-and-spoke navigation.** The dashboard remains the hub and
retains its status role. **Workout Log stays one tap** — it already is.
A **direct `/food-log` dashboard shortcut is approved for UX-4A**: one added
dashboard action that **will reduce** the daily food-logging loop from three
pushes to one and **will return** the product to its own documented three-level
limit when UX-4A ships it. This ADR implements none of it. The existing
targets → plan → food-log chain **will be preserved** for users who arrive that
way; the shortcut is additive.

**3. Bottom tabs are deferred — explicitly not rejected as unavailable.** Four
reasons, in order of weight:

- **Unresolved selected-navigation accent contrast.** Tabs would activate the
  `accent` role at **2.998:1**, below even the 3:1 non-text threshold. Non-colour
  redundancy (filled icon plus heavier label) addresses colour-*alone*
  dependence; it does not make a 2.998:1 indicator conformant.
- **Nested-navigation and migration cost.** `.ai/06_MOBILE.md` states "Avoid
  nested navigation complexity". The tab shell anticipated here — the
  non-binding five-tab map below, in which Workout, Nutrition and Profile each
  own several routes — would add a **tab/stack nesting layer** over today's
  single `<Stack>`, together with the migration that implies. That is a
  property of the design anticipated here, not a claim that every possible tabs
  architecture must take the same shape.
  **20 files** reference route paths and **16 route spec files** live in
  `features/navigation/` — all re-validated by a migration.
- **Web dead destinations.** Under ADR-P019 the local database is dormant on
  Web, so four of five tabs would advertise destinations that render the
  **Web unavailable** state. A persistent bar pointing at four dead ends is
  worse Web information architecture than the current hub.
- **Dashboard status role.** The dashboard is not a menu; it is the surface that
  reaches **seven** of the eight canonical states (loading, **data-gap**, error,
  offline, pending sync, conflict, web unavailable); **Empty** is the only one it
  does not reach. Tabs demote it to one peer of five and dilute that role.

  *Evidence correction (2026-08-28, UX-3B).* This bullet originally read "six"
  and omitted **Data-gap**. The per-surface audit in
  `.ai/18_SCREEN_STATE_MATRICES.md`, against `origin/main`
  `fb02097593ff9a2735f54620d6350d880cf3a030`, showed the dashboard renders
  Data-gap on two branches (`DashboardScreen.tsx:81-90` and `:96-98`), backed by
  19 `dashboard.gap.*` keys and three deep-link specs. The count is used here as
  **supporting rationale**, and it supports the same conclusion at seven as at
  six — the dashboard's status role is if anything stronger. **The navigation
  decision in this ADR is unchanged**: hub-and-spoke is still retained, bottom
  tabs are still deferred, and no revisit trigger is affected.

**4. The five-tab map is recorded as NON-BINDING**, so that the deferral is
informed rather than vague. It is a starting point for a future decision, not an
approved design:

| Tab (non-binding) | Would own |
|---|---|
| Home | `dashboard` (+ `index` redirect) |
| Workout | `routines`, `workout-log`, `exercises` |
| Nutrition | `nutrition`, `nutrition-plan`, `food-log`, `dietary-preferences` |
| Progress | `progress` |
| Profile | `profile-edit`, `goal-edit`, `delete-account` |

`sign-in` stays outside any tab shell. All twelve non-authentication routes map
without leftovers, and the grouping keeps the non-binding candidate bounded to
five top-level destinations.

**Revisit triggers — all three required before tabs are reconsidered:**

- **Resolve the `accent` token decision** (one of ADR-P022's five open
  light-theme AA pairs), or record an authorized exception covering selected
  navigation specifically.
- **Decide Web tab behaviour** explicitly — whether the shell renders with
  dormant tabs marked, or Web keeps hub-and-spoke.
- **Authorize the migration separately**, with the 20-file / 16-spec surface
  costed, because it is behaviour-visible on every screen.

**5. This ADR changes no runtime.** It authorizes no code, route, dependency,
localization key, asset, configuration, infrastructure, or accessibility
outcome. It is documentation only. The `/food-log` shortcut and the onboarding
checklist are **approved in principle and remain PROPOSED** until implemented
under UX-4A and UX-4B respectively.

### Options Considered

1. **Advisory onboarding as a dashboard checklist (chosen).** Would reuse a
   shipped, tested mechanism; would add no routes; skippable and resumable for
   free.
2. **Blocking onboarding.** Rejected: it builds a second mechanism for a job the
   Data-gap states already do, which `.ai/00_PROJECT.md` §Decision Hierarchy
   disfavours at **#5 Maintainability**. No user-safety, data-integrity or
   security argument (#1–#3) supports gating a wellness product (ADR-P017).
3. **UX-2's four-screen onboarding sequence.** Rejected: ≥3 new routes and a new
   navigation surface for an outcome the checklist reaches with none.
4. **Hub-and-spoke plus one `/food-log` shortcut (chosen for navigation).**
   Smallest change that would fix the only documented IA violation.
5. **Promoting several loops to the dashboard.** Rejected for now: workout log is
   already direct, and the hub already carries nine actions; more would need the
   grouping decision that UX-3 owns.
6. **Bottom tabs in V1.** Deferred, per Decision 3.

### Rationale

`.ai/00_PROJECT.md` §Decision Hierarchy ranks **Maintainability (#5)** above
**Performance (#7)** and **Developer convenience (#8)**, and no higher principle
is engaged by either question. Both decisions therefore favour reusing shipped,
verified mechanisms over building parallel ones.

The navigation decision is additionally forced by accessibility: tabs cannot be
adopted in V1 without either accepting a **2.998:1** selected-state indicator or
pre-empting an open ADR-P022 token decision. Deferring costs one dashboard
button; adopting costs an unresolved AA failure across every screen.

### Consequences

**Positive — two on acceptance, two only on implementation.** Taking effect on
acceptance: the `accent` AA failure stays out of the critical path, and the
future tab map is recorded, so a later decision starts from evidence.

Taking effect only when the UX-4 slices ship, **not on acceptance of this ADR**:

- The only documented navigation-depth violation is **not yet fixed**. It has an
  **approved remedy** — one additive `/food-log` dashboard action — which
  removes the violation only when **UX-4A** ships. Until then the four-level
  food-logging path stands exactly as it does on `main` today.
- Onboarding has **not yet gained sequencing**. It has an **approved shape**
  that supplies the missing sequencing without new routes or a second
  prerequisite mechanism, and that shape becomes real only when **UX-4B** ships.
  Until then a new account still lands on a dashboard of unsequenced Data-gap
  states.

**Negative — accepted.** When **UX-4A** ships the shortcut the dashboard will
grow to ten actions, increasing hub density until UX-3 specifies grouping; it
carries nine today. Hub-and-spoke persists through V1, so
switching context between two features still routes through the hub. ADR-P022's
accent question stays open.

  *Evidence correction (2026-08-28, UX-3D).* This bullet originally read "The
  `accent` role remains unused, so ADR-P022's accent question stays open." The
  first clause is wrong: `theme.colors.accent` has exactly **one** consumer in
  `mobile/src` — `TrendBars.tsx:113`, which fills the **latest bar** of each
  Progress trend chart. `.ai/08_UI_UX.md` records that pair at **2.998 : 1**, below
  the 3:1 non-text threshold. The **conclusion is unchanged and is if anything
  reinforced**: ADR-P022's accent question stays open, and this ADR's navigation
  decision — hub-and-spoke retained, bottom tabs deferred, revisit triggers
  unchanged — is not affected. Whether that specific chart usage requires 3:1
  belongs to the open accent question, not to this ADR; see
  `.ai/20_PROGRESS_NONVISUAL.md` §Findings F-2.

**Neutral.** No shipped behaviour changes on acceptance; this ADR is
documentation only.

### Supersedes / Preserves

- **Resolves the two open UX-2 decisions** recorded in `.ai/17_PRODUCT_FLOWS.md`
  §Flow 1 and §Flow 3; that document is updated in the same change.
- **Preserves ADR-P022** — the eight canonical states, the Selected navigation
  contract, and the five open AA pairs are unchanged; this ADR declines to
  consume the accent role rather than redefining it.
- **Preserves ADR-P019** — Web stays constrained; no tab shell is introduced that
  would advertise dormant Web destinations.
- **Preserves ADR-P017** — no dormant medical surface becomes reachable.
  **BUG-006** stays open and is unaffected.
- **Preserves ADR-P023 / P024 / P025** — no accessibility outcome is claimed,
  and the two V1 input style families are untouched.
- Does **not** advance FEATURE-011 (password recovery), which remains TARGET in
  PR #102 and is not modified by this decision.

### Related Documents

- `.ai/17_PRODUCT_FLOWS.md` (UX-2 — Flow 1 onboarding, Flow 3 navigation)
- `.ai/08_UI_UX.md` (Selected navigation contract; accent contrast; "Avoid more
  than three navigation levels"; dashboard priorities incl. Quick Actions)
- `.ai/06_MOBILE.md` ("Avoid nested navigation complexity"; Expo Router)
- `.ai/11_BACKLOG.md` (FEATURE-010 UX stream; UX-3A/B/C/D and UX-4A/B/C slices)
- `.ai/00_PROJECT.md` (§Decision Hierarchy)
- `.ai/12_DECISIONS.md` (ADR-P017, ADR-P019, ADR-P022, ADR-P023–P025)

---

## ADR-P028 — AppFitnessRD Commercial and Native Identity Freeze

Status: Accepted
Date: 2026-08-31
Owner: Product / Mobile Architecture

### Context

**UX-4C cannot start without a device build, and a device build stamps identity
permanently.** The manual VoiceOver / TalkBack pass scheduled as UX-4C needs an
installable artifact. The moment one is uploaded to a store, the identifiers
baked into it stop being editable — so the identity has to be settled *before*
the first build, not discovered during publication.

**The repository's current identity is inconsistent and partly absent**, verified
read-only against `origin/main` `94b052c54bdb1dc1e935292e35ace6d1b14f7af7`:

| Field | Current value | Problem |
|---|---|---|
| `expo.name` (display) | `AppFitness` | Not the commercial name |
| `expo.android.package` | `com.appfitness.mobile` | Not the commercial namespace |
| `expo.ios.bundleIdentifier` | **absent** — the `ios` block contains only `icon` | **No predeclared iOS identity** (see below) |
| `expo.slug` | `appfitness` | Correct; load-bearing (see below) |
| `expo.scheme` | `appfitness` | Correct; the only deep-link mechanism that exists |
| `expo.owner` | `nelson1602` | Correct |
| `extra.eas.projectId` | `edf05078-6821-4bcc-b501-1d737badd36a` | Correct |

**EAS identity, confirmed read-only** with `eas whoami` and `eas project:info`
(no credential, app or build was created):

```
account   nelson1602 / nelson16@gmail.com
fullName  @nelson1602/appfitness
ID        edf05078-6821-4bcc-b501-1d737badd36a
```

`fullName` is derived from **owner + slug**. Expo documents two distinct forms:
`currentFullName` is *"the auto generated Expo account name and slug used for
display purposes … For published projects, this value **may change** when a
project is transferred between accounts or renamed"*, while `originalFullName`
is used *"for services like Notifications and AuthSession proxy … this value
**will not change** when a project is transferred between accounts or renamed"*
(<https://docs.expo.dev/versions/latest/config/app/>).

**No claim is made that renaming the slug destroys or detaches the durable
`projectId`** — the Expo documentation checked does not say that, so this ADR
does not assert it. The slug is preserved for three plainer reasons: it retains
the existing `@nelson1602/appfitness` handle, it avoids an EAS project-rename
plus app-config mismatch that nothing here needs, and it minimises external
change during an identity freeze whose whole purpose is to reduce moving parts.

**What the missing iOS identifier actually blocks.** It is *not* accurate to say
no iOS build is possible: EAS may prompt interactively for a missing
`ios.bundleIdentifier` during first-build configuration. What the repository
lacks is a **predeclared, owner-approved iOS identity committed to the app
config**. Without one, a UX-4C artifact would be built from a value invented at
the prompt — not deterministic, not reviewable, and not traceable to a decision.
That is the blocker: reproducibility, not capability.

Expo documents this prompt directly: when `android.package` or
`ios.bundleIdentifier` is absent, *"EAS CLI will prompt you to specify them when
you create your first build"*
(<https://docs.expo.dev/build-reference/build-configuration/>). That page does
not state where the supplied value is persisted, so this ADR makes no claim about
persistence either.

**The prompt is precisely why the identifier must be committed first.** An
identifier typed at a prompt is chosen by whoever happens to run the build, is
not reviewable in a diff, and is not traceable to an owner decision — so a UX-4C
artifact built that way is not reproducible. Committing an owner-approved value
removes the prompt from the path entirely. **No empirical build is scheduled to
reconfirm documented behaviour**, and **no EAS build, credential, app
registration or configuration command is authorized by this ADR.**

**Why the identifiers are effectively permanent.** Both platform vendors say so
directly:

- **Android** — *"Once you publish your app, you should never change the
  application ID. If you change the application ID, Google Play Store treats the
  upload as a completely different app."* The ID *"uniquely identifies your app
  on the device and in the Google Play Store."*
  (<https://developer.android.com/build/configure-app-module>)
- **Apple** — of the App Store Connect Bundle ID: *"You can't change this
  property after you upload a build."*
  (<https://developer.apple.com/help/app-store-connect/reference/app-information/>)
- **Expo** — `android.package` must be a *"Reverse DNS notation unique name …
  Valid Android Application ID"*, and `ios.bundleIdentifier` is the equivalent
  iOS field; both are required for standalone builds and store deployment.
  (<https://docs.expo.dev/versions/latest/config/app/>)

**Branding surface, audited and classified.** The often-quoted figure of **38**
is the **mobile production-copy count only** — 18 EN + 18 ES localization values
plus 2 hardcoded headline literals (`mobile/src/app/sign-in.tsx:61`,
`mobile/src/features/dashboard/presentation/DashboardScreen.tsx:48`). **It is not
the product-wide user-facing surface.** The full inventory, classified from
repository evidence:

| Surface | Evidence | Count | Class |
|---|---|---:|---|
| Mobile production copy | 18 EN + 18 ES values; 2 headline literals | **38** | **shipped / current** |
| Mobile test + Maestro expectations | assertions across 15 spec files; `.maestro/registration.yml` and `smoke-auth-surface.yml` both assert `visible: 'AppFitness'` | **32** + **2** flows | **shipped / current** — must change *with* the visible name or CI breaks |
| API Swagger branding | `api/src/config/api-docs.config.ts:35,37` — `.setTitle('AppFitness API')` and its description | 2 | **shipped / current** — the API is deployed to Railway |
| Legal documents | `docs/legal/` — Privacy Policy, Terms of Use, Health Disclaimer, Play Data Safety, Data Inventory | **5 docs** | **draft / legal** — every one is headed **DRAFT**, with `[PLACEHOLDER]` effective dates |
| Password-recovery email copy | **PR #102**, not on `main`: EN/ES subjects, bodies and sign-offs (*"The AppFitness team"* / *"El equipo de AppFitness"*). **Not the sender**: `MAIL_FROM_ADDRESS` is one bare mailbox and carries no brand | — | **TARGET** — branded email that ships when #102 merges |
| Web / PWA client | `client/` — `index.html` title and `apple-mobile-web-app-title`, `manifest.json` name/short_name, `usePageTitle.ts`, landing + onboarding pages, `i18n` appName in EN and ES | **9 files** | **dormant / legacy** — the React web SPA is the migration *source* (`.ai/14_CURRENT_MVP_BASELINE.md`, `legacy-mvp-baseline` tag); no CI job builds it |
| Legacy server email | `server/src/services/email.service.ts` — `FROM = 'AppFitness <noreply@appfitness.local>'`, header logo, footer, reminder body | 4 | **dormant / legacy** — no CI job builds `server/` |
| Internal / historical | `.ai` phase history; `appfitness.local` demo addresses; Railway hostnames in `mobile/eas.json`; GitHub repository name; comment banners in `api/prisma/schema.prisma`, `api/Dockerfile`, `api/.env.example`, `catalog-identity.ts`; engineering reports under `docs/` | — | **internal / historical** — not renamed |

**Not every non-mobile occurrence is internal or historical.** Three classes are
genuinely user-facing and are scheduled separately in `.ai/11_BACKLOG.md`: the
legal drafts and the recovery email must be closed **before publication or before
any branded email is sent**, and the Swagger title is live today.

### Decision

**1. The commercial and native identity is frozen at these exact values.**

| Field | Frozen value |
|---|---|
| Commercial / display name | **`AppFitnessRD`** |
| `expo.android.package` | **`com.appfitnessrd.mobile`** |
| `expo.ios.bundleIdentifier` | **`com.appfitnessrd.mobile`** |

Both identifiers are reverse-DNS, lowercase, and satisfy the Android Application
ID character rules Expo documents. Using one string for both platforms keeps a
single namespace to defend.

**2. These are preserved unchanged, deliberately.**

| Field | Value | Why it is not renamed |
|---|---|---|
| `expo.slug` | `appfitness` | Anchors `@nelson1602/appfitness`; renaming detaches the EAS project path |
| `expo.scheme` | `appfitness` | The only working deep-link mechanism; renaming breaks `appfitness://reset-password` |
| `expo.owner` | `nelson1602` | Existing EAS account |
| `extra.eas.projectId` | `edf05078-6821-4bcc-b501-1d737badd36a` | Existing EAS project |
| GitHub repository, Railway projects/services, databases, internal package names | as-is | Infrastructure identity, not user-facing branding |

**Preserving `scheme: appfitness` preserves the custom scheme and nothing more.**
Universal Links and App Links remain **unconfigured** — `app.json` declares no
`intentFilters` and no `associatedDomains` — so an emailed HTTPS link still opens
the Web route, exactly as `.ai/17_PRODUCT_FLOWS.md` §Flow 2 records. This ADR
does not change that and does not authorize configuring it.

**3. The Android identity change breaks existing internal installs, and that is
accepted.** Android treats a changed application ID as a different app. Every
current internal APK install must be **uninstalled and reinstalled**; the
device-local **SQLite database and SecureStore entries will not migrate** and are
lost. This is acceptable **only because the app is pre-publication**: those
installs are internal test artifacts, not user data. No migration path is
specified, because none is warranted.

**4. Store identifier availability is an external gate, not an assumed outcome.**
This ADR records the *intended* identifiers. It does **not** claim that
`com.appfitnessrd.mobile` is available on Google Play or registrable as an Apple
Bundle ID, that any Apple Developer or Play Console account exists or is enrolled,
or that the display name `AppFitnessRD` is free of trademark conflict. Each is an
external registration that must be checked by a human against the live consoles.
If any is unavailable, this ADR is revisited **before** implementation, not
worked around.

**5. Implementation is split into four separately authorized slices.** The
native/mobile identity slice stays narrow; the other surfaces are not folded into
it.

**5a — Native and mobile identity (narrow; blocks UX-4C).**
- `expo.name` → `AppFitnessRD`; `expo.android.package` → and a new
  `expo.ios.bundleIdentifier` → `com.appfitnessrd.mobile`.
- The **38** mobile production-copy sites, EN/ES parity preserved.
- The **32** dependent spec assertions and **2** Maestro flows, updated in the
  same commit so CI never observes a mismatched state.
- Nothing else.

**5b — Legal drafts.** Update **every current product-name reference** in the five
`docs/legal/` drafts — titles, body prose and any in-text mention — not the
titles alone. **Legal meaning, DRAFT status, dates, `[PLACEHOLDER]` effective
dates and all non-brand wording are preserved verbatim**; only the product name
changes. **Must close before store publication**; they are the documents a
reviewer reads.

**5c — Branded email.** Reconcile the PR #102 recovery copy. The brand surfaces
are exactly three per locale — the **EN/ES subjects, bodies and sign-offs** — and
nothing else.

**Correction (2026-08-31).** An earlier revision of this slice, and of
`.ai/11_BACKLOG.md` UX-4B-3, listed "the `MAIL_FROM_ADDRESS` display name" as a
brand surface. **That surface does not exist, and creating one is forbidden by
the configuration contract.** Verified read-only against PR #102 at
`aea17781c721cdccae40e1e62f1b97c1dd522b32`:

- `MAIL_FROM_ADDRESS` is **one bare mailbox**. `parseFromAddress` throws
  *"Invalid MAIL_FROM_ADDRESS … Expected a single bare address like
  no-reply@mail.example.com"* for anything else.
- **Display names and recipient lists are rejected by design** — `api/DEPLOYMENT.md`
  states "Display names and lists are rejected", and a dedicated negative test,
  *"rejects a display-name or multi-recipient sending address"*, asserts it.
- The only display-name string in the tree is that **rejection fixture**; it is
  never sent. `api/.env.example` defines no `MAIL_` variables at all.

So the sender stays unbranded, and **no slice may add a display name** without
first changing that contract under its own authorization.

**Status: the copy change is implemented on PR #102 at `aea1778`, pending
merge** — a follow-up commit on that branch, so branded copy never lands on
`main` under the old name. The binding deadline is unchanged: it **must be
complete before recovery email is enabled or any recovery email is sent**.

**This correction authorizes nothing operational.** It changes no sender
configuration, no mail delivery, no Postmark or DNS setting, no recovery
behaviour and no security control. This ADR still inspects PR #102 read-only and
does not mark it merged.

**5d — API Swagger branding.** Update **both** current public branding
occurrences in `api/src/config/api-docs.config.ts` — the `.setTitle(...)` value
and the `.setDescription(...)` text — plus any directly dependent test
assertion. At this commit `api-docs.config.spec.ts` **stubs** `setTitle` and
`setDescription` rather than asserting their strings, so no assertion needs
changing today; that must be re-checked at implementation time. **No API
behaviour and no hosted-documentation exposure changes** — the
`isApiDocsEnabled` gate is untouched. Independently schedulable.

**Dormant surfaces are deliberately excluded from all four.** The `client/` Web
SPA and `server/` email service are legacy migration sources that no CI job
builds; renaming them would edit dead code. If either is ever revived, its
branding is part of that revival.

No slice renames the GitHub repository, Railway projects or services, databases,
internal package names, `appfitness.local` demo addresses, or the historical
record in `.ai`. Documentation describing what a past phase did keeps its
original wording.

**6. This ADR changes no runtime.** No dependency, build, EAS credential, DNS,
Railway, Postmark, database or store mutation is authorized or performed here.
It is documentation only.

**7. Rollback window.** These values may be revised freely **until the first
store registration or upload**. After an Android publish or an iOS build upload,
the identifiers become immutable release identity per the vendor documentation
above, and any change would create a *different* app with a different install
base. There is no post-publication rollback.

### Options Considered

1. **Freeze `AppFitnessRD` with `com.appfitnessrd.mobile` on both platforms
   (chosen).** One namespace, both stores, consistent with the commercial name.
2. **Keep `com.appfitness.mobile` and change only the display name.** Rejected:
   it permanently pins the package namespace to a name the product no longer
   uses, and the iOS identifier still has to be invented from scratch.
3. **Rename the slug and scheme to match.** Rejected: it detaches the EAS project
   path and breaks the only deep-link mechanism that exists, for no user-visible
   benefit.
4. **Defer the decision until store submission.** Rejected: UX-4C needs a build
   first, and a build made under the wrong identity either wastes the pass or
   forces a rebuild.

### Rationale

`.ai/00_PROJECT.md` §Decision Hierarchy ranks **Data integrity (#2)** and
**Correctness (#4)** above **Developer convenience (#8)**. Deciding identity now
costs one narrow implementation slice and some internal reinstalls; deciding it
after publication is not possible at all. The asymmetry is total: pre-publication
the change is cheap, post-publication it is impossible.

The missing `ios.bundleIdentifier` also makes this urgent independently of
naming — it is a hard blocker on the VoiceOver half of UX-4C.

### Consequences

**Positive.** A predeclared, owner-approved iOS identity makes a deterministic
and reviewable UX-4C artifact possible for the first time. Display name, Android
package and iOS bundle identifier become mutually consistent under one commercial
namespace. The EAS project, custom scheme and all infrastructure identity survive
untouched.

**Negative — accepted.** Existing internal Android installs must be uninstalled
and reinstalled, losing local SQLite and SecureStore state. The 38 mobile copy
sites must change with exact EN/ES parity, **together with 32 spec assertions and
2 Maestro flows** in the same commit. Three further user-facing surfaces — legal
drafts, branded email, Swagger title — carry their own slices and their own
deadlines. Store availability remains unverified until someone checks the
consoles.

**Neutral.** No shipped behaviour changes on acceptance; this ADR is
documentation only.

### Supersedes / Preserves

- **Preserves ADR-P019** — Web dormancy is untouched; no platform boundary moves.
- **Preserves ADR-P022** — the visual direction and design system are unaffected;
  this is naming, not visual identity.
- **Preserves ADR-P026** — the reset deep link keeps the `appfitness` scheme, and
  the Universal/App Links gap is unchanged and still recorded.
- **Preserves ADR-P027** — navigation is untouched.
- Supersedes no accepted ADR. No previous decision fixed the commercial name or
  the native identifiers; this is the first.

### Related Documents

- `.ai/06_MOBILE.md` (Expo configuration; deep links)
- `.ai/10_DEPLOYMENT.md` (build and release path)
- `.ai/11_BACKLOG.md` (FEATURE-010 UX stream; UX-4C; the implementation slice)
- `.ai/17_PRODUCT_FLOWS.md` (§Flow 2 — custom scheme vs Universal/App Links)
- `.ai/00_PROJECT.md` (§Decision Hierarchy)
- Expo app config, incl. `currentFullName` / `originalFullName` —
  <https://docs.expo.dev/versions/latest/config/app/>
- Expo build setup — <https://docs.expo.dev/build/setup/>
- `docs/legal/` (five drafts requiring slice 5b)
- PR #102 (branded recovery email requiring slice 5c; inspected read-only, not
  modified)
- Android application ID — <https://developer.android.com/build/configure-app-module>
- App Store Connect app information —
  <https://developer.apple.com/help/app-store-connect/reference/app-information/>

---

## ADR-P029 — Idempotent Email-Verification Redemption

Status: Accepted — implemented at the server layer; PR #129 merged as `5b09f5ae`
Date: 2026-09-04
Owner: Security / Backend Architecture

### Context

**A verified user can be told verification failed.** `POST /auth/verify-email`
consumes a token atomically and answers one generic `400` for every
non-redeemable token — unknown, expired, superseded, invalidated, and
*already consumed* alike (`email-verification.service.ts`,
`verifyEmail`). That is correct for a spent token in the abstract, but the
emailed link always still carries its `#token=…` fragment, so any second
arrival at the landing replays a token the server has already honoured.

A second arrival needs the **original fragment** to still be present, so the
accurate cases are narrower than "any reload". The client scrubs the fragment
from the URL and the history entry shortly after capture, so a reload or a
restored history entry *after* the scrub carries no token at all and renders the
incomplete-link state instead. The cases that genuinely replay a token are:

- **reopening the original emailed link** — the message in the mailbox keeps its
  fragment permanently, so a second click is a full replay;
- **a browser handoff that preserves the original URL** — a mail client opening
  the link in its in-app browser and then handing the same URL to the system
  browser;
- **a reload or restore that happens before the scrub lands**, which is a
  narrow window but a real one;
- **any other new JavaScript realm entered with the original fragment intact**,
  such as duplicating the tab from the emailed URL.

The user then sees **"This link is no longer valid"** while
`users.email_verified_at` is already set. The account is verified; the message
says otherwise. This was observed against the deployed Development Web bundle
on 2026-09-04: one link, opened once, first showing "Verifying your email" and
then the invalid state, with an authenticated `/auth/me` confirming
`emailVerifiedAt` was set.

**A client-side fix cannot be authoritative.** A page-lifecycle deduplication
slot (the unapproved `codex/fix-email-verification-page-lifecycle` experiment)
removes duplicate redemptions *within one JavaScript realm*, but each case above
starts a **new realm**.

Persisting something client-side is *implementable* — a fingerprint of the token
plus the settled outcome would avoid storing the raw bearer value — so the
objection is not that it cannot be built. The objection is that it cannot be
**complete or authoritative**:

- it does not carry across **browsers or devices**, which is precisely the
  in-app-browser-to-system-browser handoff;
- it is erased by **cleared storage, private browsing, or storage eviction**;
- it broadens **authentication-derived state** held on the client, which
  `.ai/05_SECURITY.md` asks us to minimise rather than grow;
- it would still be a *cache of someone else's decision*, so any disagreement
  with the server resolves the wrong way.

That incompleteness — not an impossible implementation — is why the decision
belongs on the server, which is the only party that authoritatively knows
whether this token already did its job.

**Password recovery is deliberately not in scope.** A reset token is a
credential-change capability: replaying it must stay strictly `400`, because a
settled "success" there would tell a holder that a password was changed and
would blur single-use semantics on a far more sensitive path.

### Decision

**1. Redemption stays atomic and single-use.** The state mutation is unchanged:
exactly one conditional claim sets `consumed_at`, and only the claiming
transaction may set `email_verified_at`. Nothing in this decision relaxes that.

**2. A settled-successful replay returns the same empty `204`.** Replaying the
*exact same* high-entropy token returns `204` with an empty body — identical to
the first redemption — when **all** of the following hold:

- the SHA-256 hash matches a stored row;
- that row has `consumed_at IS NOT NULL` and `invalidated_at IS NULL`;
- `expires_at > now()` — the replay window is the token's **original 24-hour
  expiry**, never extended;
- the owning user is `status = ACTIVE`, `deleted_at IS NULL`, and
  `email_verified_at IS NOT NULL`;
- that consumption is the one that verified the account (see Decision 4).

**3. A replay mutates nothing.** It performs no second user update, does not
rewrite `email_verified_at`, does not touch `consumed_at`, does not invalidate
siblings, and **creates no session** — verification never authenticates
(ADR-P026, V2-B).

**4. "Consumed with success" is identified by timestamp equality, not by a new
column.** The verifying transaction writes a single `now` to both
`email_verification_tokens.consumed_at` and `users.email_verified_at`, so the
verifying token is exactly the row whose `consumed_at` equals the owner's
`email_verified_at`. Implementations MUST preserve that single-`now` invariant,
and a regression test MUST pin it (acceptance criterion 13).

**Verified on real PostgreSQL**, not assumed: writing the same instant to both
columns and reading them back at `timestamptz(6)` yields
`timestamps_equal = true`, so JavaScript millisecond precision survives the
round trip intact.

This discriminator resolves both awkward cases without a new column:

- **Consumed without success** — consumed while the owner was suspended or
  soft-deleted, so `email_verified_at` was never written by that transaction.
  Equality fails; the token stays `400` even if the account is verified later
  through a different token.
- **`email_verified_at` predating this token's consumption.** Measured on real
  PostgreSQL: equality evaluates `false`, so such a token is **not** replay
  eligible and returns `400`. It is also believed unreachable in shipped code,
  because issuance is guarded — `resendVerification` refuses once
  `emailVerifiedAt !== null`, registration issues only for a brand-new account,
  and the partial unique index permits at most one open row per user, so no
  second token can be redeemed after verification. The rule is stated anyway:
  should any future issuance path make such a row reachable, it **must remain
  `400`**, and the discriminator already produces that outcome rather than
  silently classifying it as a successful replay.

**5. Every other outcome keeps one generic `400`.** Unknown, expired (including
a successfully-consumed token past its original expiry), superseded,
invalidated, and consumed-without-success tokens all produce the single message
`Invalid or expired verification token`. The set of responses stays two: `204`
or `400`. No new status code, no new body, no reason field.

**6. Password-reset replay is unchanged.** `POST /auth/reset-password` keeps
strict single-use with a generic `400` on replay. This ADR applies to email
verification only.

**7. Storage and logging are unchanged.** Only the SHA-256 hash is stored; the
raw token is never persisted, logged, audited, or sent to Sentry, and neither
is the address or the per-request outcome (ADR-P026 Decision 9).

**8. Rate limits and retention are unchanged.** The per-IP throttle
(10 / 15 min on `verify-email`) and the per-account issuance ceiling stay as
they are; a replay is a normal request against them. Terminal-row retention
stays at 30 days, which already exceeds the 24-hour replay window by a wide
margin, so no retention change is needed for a replay to find its row.

**9. Concurrent first-use and replay must settle deterministically — the
invariant is frozen, the mechanism is not mandated.** The required outcome for
two simultaneous requests carrying the same redeemable token is: exactly **one**
`consumed_at` write, exactly **one** `email_verified_at` write, at most one
`EMAIL_VERIFICATION_SUCCESS` audit attempt (Decision 10), and **both** requests
answering `204` — never one `204` and one `400`.

**No explicit locking is mandated, because PostgreSQL was measured to provide
this already.** A focused experiment on a disposable PostgreSQL 16 instance
(`default_transaction_isolation = read committed`, the shipped default) ran the
proposed algorithm unchanged — the conditional `UPDATE … WHERE consumed_at IS
NULL AND invalidated_at IS NULL AND expires_at > now()` followed by the replay
predicate — with one session holding its transaction open for three seconds:

| Observation | Result |
|---|---|
| Racing session's conditional claim | `claimed_rows = 0` |
| Racing session blocked on the winner's row lock | **2,319 ms** |
| State it then observed | consumed ✓, not invalidated ✓, unexpired ✓, `ACTIVE` ✓, not deleted ✓, verified ✓ |

The `UPDATE` itself takes the row lock and blocks; when the winner commits,
PostgreSQL re-evaluates the qualifier against the new row version and matches
zero rows; the next statement in the loser's transaction takes a fresh Read
Committed snapshot and therefore sees the committed result. The plain
conditional update is **sufficient**, so implementations MAY use it as-is.

Explicit locking (`SELECT … FOR UPDATE`) is required **only if** an
implementation demonstrates the invariant failing — for example under a
non-default isolation level, a different driver, or a future split of the
claim and the read across transactions. Any implementation must carry the
concurrency test in the acceptance criteria to keep this measured, not assumed.

**10. Only the first-success outcome attempts the success audit; a replay
attempts none.** `EMAIL_VERIFICATION_SUCCESS` means *the address became
verified*. Only the request whose transaction actually set `email_verified_at`
attempts to record it; a settled replay attempts **no** audit row — not a
success, not a failure — so idempotency cannot manufacture duplicate
"verification completed" events. `EMAIL_VERIFICATION_REQUEST` (issuance) is
untouched, and genuine `400`s remain unaudited, exactly as today.

**This is deliberately not a durable exactly-once guarantee.** `AuditService.record`
runs **after** the state transaction commits and **swallows its own failures by
design** — "losing one audit row is preferable to blocking a login"
(`api/src/modules/audit/audit.service.ts`). So the honest guarantee is
*at-most-one attempt, by the first-success path only*: a verification can
succeed while its audit row is lost, exactly as it can today. This ADR does not
change that and must not be read as tightening it. Durable exactly-once audit
(a transactional outbox, or writing the audit row inside the state transaction)
is **separate architecture work** and needs its own ADR; it is explicitly out of
scope here.

**11. No migration is required — established from repository evidence, not
assumed.** The predicate in Decision 2 reads only columns that already exist and
are already populated by shipped code:

| Needed | Source | Evidence |
|---|---|---|
| token identity | `email_verification_tokens.token_hash` (UNIQUE) | `20260903120100_add_email_verification_tokens` |
| consumption marker | `consumed_at` | same migration |
| supersession marker | `invalidated_at` | same migration |
| replay window | `expires_at` | same migration |
| owner | `user_id` (FK, `ON DELETE CASCADE`) | same migration |
| account state | `users.status`, `users.deleted_at` | initial migration |
| verification state | `users.email_verified_at` | `20260903120100`, nullable, no default |

No column, index, constraint or enum value is added or altered. The partial
unique index `uq_email_verification_tokens_one_active_per_user` constrains only
**open** rows (`consumed_at IS NULL AND invalidated_at IS NULL`), so a consumed
row sits outside its predicate and a replay neither violates nor needs it.
Implementation is therefore a service-layer change plus tests.

**12. The client realm-slot experiment is not required for correctness and
remains unapproved.** With server-side idempotency, duplicate in-page
redemptions are harmless: the second returns the same `204`. The experiment on
`codex/fix-email-verification-page-lifecycle` may be adopted later purely to
avoid a redundant request, and needs its own review. It is **not** a
prerequisite for this ADR and must not be merged as one.

### Options Considered

1. **Server-side idempotent replay within the original expiry (chosen).**
   Fixes every realm, browser and in-app-browser case at the only layer that
   can. Costs a slightly wider window in which a leaked token yields `204`.
2. **Client-side page-lifecycle deduplication.** Removes the redundant request
   but cannot survive a reload, a second tab or an in-app-browser handoff —
   demonstrated: a new realm holding the un-scrubbed fragment still redeems and
   still renders the invalid state. Rejected as insufficient alone.
3. **Persist client-side state to dedupe across realms.** A client could store
   a **fingerprint** of the token plus the settled outcome, so this does not
   require keeping the raw bearer value and is not rejected on that basis.
   Rejected because any client persistence is: **incomplete** — it does not
   reach another browser, another device, or an in-app-browser handoff;
   **non-authoritative** — a cache of a decision only the server actually
   makes, so a disagreement resolves the wrong way; **removable** — cleared
   storage, private browsing or eviction silently restores the defect; and it
   **broadens authentication-derived state** held on the client, which
   `.ai/05_SECURITY.md` asks us to minimise. Option 1 is complete, correct
   everywhere, and stores nothing new on the client.
4. **A distinct "already verified" response (`200` with a body, or `409`).**
   Rejected: it widens the contract the frozen V2-B copy was written against and
   adds a *new* response type and body detail on top of the state distinction
   the chosen option already exposes. It buys nothing the caller cannot infer,
   and every extra field is another thing to keep from leaking.
5. **Unbounded replay (ignore expiry).** Rejected: it would make a leaked token
   an indefinitely replayable `204`, and it decouples the response from the
   token's stated 24-hour lifetime.

### Rationale

**Possession of the token already authorized verification.** The token is a
32-byte high-entropy bearer credential delivered only to the address being
proven. Anyone presenting it could have verified the account; returning the
settled outcome to the same credential grants nothing that its first
presentation did not already grant. The replay performs no mutation, so the
capability is strictly narrower than the original.

**The distinction it exposes is bounded, and accepted deliberately.** Returning
`204` for a successfully consumed exact token and `400` for everything else does
reveal token-specific state to whoever holds that token: they learn this
particular token was the one that verified an eligible account, rather than
being expired, superseded or unrecognised. That is a real disclosure and is
stated plainly rather than argued away.

It is accepted because the caller **already possesses the high-entropy bearer
token**, which was delivered only to the address being proven and already
authorized verification. Within that bound, the design adds:

- **no new response type** — the set stays `204` / `400`;
- **no body detail** — the `204` is empty, exactly as the first redemption;
- **no session** and **no mutation**;
- **no account lookup by address** — the endpoint accepts a token only, so
  enumeration resistance (ADR-P026 Decision 8, as clarified 2026-09-03) is
  unaffected and an attacker without a valid token still sees only the generic
  `400`;
- **generic failure preserved for every other case** — expired, superseded,
  invalidated, unrecognised and consumed-without-success remain one
  indistinguishable `400`.

**It is bounded in time by the token's own contract.** Replay stops at the
original `expires_at`; the window is never extended, so the exposure added is at
most the remainder of a 24-hour lifetime that already existed.

**`.ai/00_PROJECT.md` §Decision Hierarchy puts user safety and correctness above
developer convenience.** Telling a user their verification failed when the
server has recorded it as succeeded is a correctness defect with a real support
cost, and the fix belongs on the server rather than in four client
environments that cannot all be controlled.

### Consequences

**Positive — within a stated bound.** Presenting a **retained, unexpired,
successfully consumed** token for an account that is still `ACTIVE` and not
soft-deleted yields success on any device, browser, in-app browser or realm,
instead of "no longer valid". Outside that bound nothing changes: once the
original 24-hour expiry passes, once the row is purged by the 30-day terminal
retention, or if the account is later suspended or deleted, a replay is a
generic `400` again. **This ADR does not promise that every verified user
always receives success** — only that the specific token which verified an
eligible account keeps answering the same way while it remains eligible.

The client needs no persistence and no cross-realm coordination. The response
set stays `204` / `400` with unchanged copy, so V2-B's frozen decks and state
matrices need no new key.

**Negative — accepted.** A leaked or intercepted token yields `204` (and nothing
else) for the remainder of its original 24 hours, rather than `400` after first
use. No mutation and no session follow, so the practical gain to a holder is
knowledge that the token was valid — which possession already implied. The
service gains a **replay-classification branch**, and a concurrent caller may
experience the lock wait that the conditional `UPDATE` inherently produces in
PostgreSQL — measured at 2,319 ms against a deliberately slow 3-second holder,
and bounded in practice by how long the winning transaction runs. **No explicit
lock is mandated** (Decision 9). The `consumed_at` / `email_verified_at`
equality becomes a load-bearing invariant that must be tested.

**Neutral.** No schema change, no migration, no dependency, no configuration,
and no change to issuance, resend, throttling or retention.

### Implementation Acceptance Criteria

Implementation is complete when all of the following hold.

1. **First redemption.** A redeemable token returns `204` with an empty body,
   sets `consumed_at` and `email_verified_at` to the same transaction `now`,
   and invalidates sibling open rows. The first-success path invokes **exactly
   one** `EMAIL_VERIFICATION_SUCCESS` audit attempt, carrying the user id only;
   a row exists when that best-effort operation succeeds. A test may assert that
   the ordinary successful path records one row, but neither the test nor this
   ADR asserts durable exactly-once delivery — `AuditService.record` swallows
   its own failures by design (Decision 10).
2. **Settled replay.** Replaying that token before its original `expires_at`,
   while its row is still retained and the account is still `ACTIVE` and not
   soft-deleted, returns `204` with an empty body.
3. **Replay mutates nothing.** After a replay, `email_verified_at`,
   `consumed_at`, `invalidated_at` and `updated_at` on the row are byte-identical
   to their post-first-redemption values, and no sibling row changes.
4. **Replay creates no session.** The response carries no token pair, no
   `Set-Cookie`, and the account's active refresh-token count is unchanged.
5. **Replay attempts no audit row.** No replay invokes the success-audit path,
   so the count of `EMAIL_VERIFICATION_SUCCESS` rows for the user does not grow
   with replays. (The count is asserted as "not increased by replay", not as a
   durable exactly-once guarantee — see Decision 10.)
6. **Expiry bounds the replay.** The same token past its original `expires_at`
   returns the generic `400`.
7. **Invalidated token.** A superseded or invalidated token returns `400`,
   whether or not it was ever consumed.
8. **Consumed without success, and `email_verified_at` predating consumption.**
   A token consumed while the owner was suspended or soft-deleted returns `400`,
   including when the account is verified later through a different token. A row
   whose `consumed_at` does not equal the owner's `email_verified_at` returns
   `400` in every case (Decision 4).
9. **Inactive or deleted owner.** A settled-successful token whose owner is now
   suspended or soft-deleted returns `400`.
10. **Unknown token.** A syntactically valid but unrecognised token returns
    `400` with the identical message.
11. **Concurrency.** Two simultaneous requests carrying the same redeemable
    token both return `204` — never one `204` and one `400` — with exactly one
    `consumed_at` write, one `email_verified_at` write, and at most one
    success-audit attempt. The test must run against real PostgreSQL, since this
    invariant rests on measured Read Committed behaviour (Decision 9).
12. **First timestamp preserved.** No replay, and no redemption of any other
    token, rewrites an existing `email_verified_at`.
13. **Single-`now` invariant.** A test asserts that a successful redemption
    writes the identical instant to `consumed_at` and `email_verified_at`, since
    Decision 4 depends on it.
14. **No leakage.** No audit row, log line or Sentry event contains the raw
    token, its hash, or the address, on any path.
15. **Unchanged neighbours.** `POST /auth/reset-password` replay still returns
    `400`; issuance, resend, throttles and retention are untouched; no migration
    is added; no dependency is added.

Regression coverage must include the disposable-PostgreSQL end-to-end path, not
unit tests alone, because Decisions 4 and 9 depend on real transaction and lock
behaviour.

### Supersedes / Preserves

- **Refines ADR-P026 Decision 6** — the token remains 32-byte, SHA-256-stored,
  single-use and 24-hour-lived. Only the *response to a replay of the
  successful token* changes, from `400` to the same `204`; the single-use
  mutation itself is unchanged.
- **Preserves ADR-P026 Decision 8 and its 2026-09-03 clarification** — no
  address is accepted or looked up here, and no enumeration surface is added.
- **Preserves ADR-P026 Decision 9** — hash-only storage, and no token, address
  or body in logs, audit rows or Sentry.
- **Preserves ADR-P026 Decision 11** — verification stays a soft gate.
- **Preserves ADR-P020** — the existing throttling posture is unchanged.
- **Preserves the V2-B frozen contract** (`.ai/17_PRODUCT_FLOWS.md` §2.4,
  `.ai/18_SCREEN_STATE_MATRICES.md`, `.ai/19_COPY_DECKS.md`) — no copy key is
  added, removed or reworded. A settled replay simply resolves to the existing
  success arm instead of the invalid arm.
- **Preserves ADR-P011** — account deletion is unaffected; a deleted owner
  yields `400`.
- Does **not** authorize the client realm-slot experiment, any migration, any
  dependency, or any change to `MAIL_VERIFICATION_BASE_URL` or external rollout.

### Related Documents

- `.ai/05_SECURITY.md` (§Authentication, §Logging, §Audit Trail)
- `.ai/11_BACKLOG.md` (FEATURE-011 — Vertical 2)
- `.ai/17_PRODUCT_FLOWS.md` (§2.4 — token policy)
- `.ai/18_SCREEN_STATE_MATRICES.md` (§Proposed surfaces — P2 invalid-link row)
- `.ai/19_COPY_DECKS.md` (§Email verification — one generic message)
- `api/src/modules/auth/application/email-verification.service.ts` (`verifyEmail`)
- `api/src/modules/auth/presentation/auth.controller.ts` (`POST /auth/verify-email`)
- `api/prisma/migrations/20260903120100_add_email_verification_tokens/migration.sql`
- `api/test/email-verification.e2e-spec.ts` (replay assertions to update)

---

## ADR-P030 — Public-V1 Conflict Review and Resolution

Status: **Accepted** (2026-09-07) — the **architecture** below is authorized;
**fully implemented 2026-09-15**. Acceptance did **not** authorize implementation
slices automatically, and each was approved in turn. **C-0 (BUG-014), C-1
(per-user scoping), C-2 (atomic conditional push), C-3 (server resolve
contract), C-4 (local resolution service + outbox behaviour), C-5 (the EN/ES
copy deck), C-6 (the `/sync-conflicts` surface and dashboard entry) and C-7
(end-to-end verification) are all implemented.** **No owner decision remains
open**, and **BUG-012 is Done** (2026-09-15, PR #155, merged `d498658`).
Date: 2026-09-07 (revised seven times the same day after review — see
§Revision note)
Owner: Product / Mobile Architecture / Security

### Revision note

Two review rounds changed this ADR materially. Every rejected claim was
re-verified in the repository, and review was right each time.

**Round 1** rejected a device-local design built on "a bounded cursor rewind"
plus the `entityTypes` pull filter, the claim that `resolveConflict()` is
idempotent, and wipe-on-sign-out as a co-equal isolation fix:

- **`GET /sync/pull` has no `entityId` filter** (`pull-query.dto.ts` carries only
  `since`, `limit`, `entityTypes`; `pullChanges(userId, sinceSeq, limit)` is
  purely cursor-ordered). Re-fetching one old row means rewinding the cursor and
  traversing history forward — **unbounded**. Keep-server is not deliverable
  client-side.
- **`resolveConflict()` is not idempotent.** Its `UPDATE sync_conflicts SET
  status = ?, resolved_at = ? WHERE id = ?` (`sync-conflicts.ts:37-47`) has no
  status guard, so a second call with the *opposite* choice silently replaces the
  first.
- **Cross-account leakage spans three tables.** `sync_queue`
  (`001-initial.ts:307-320`), `sync_state` (`:323-327`) and `sync_conflicts`
  (`:329-340`) **all lack `user_id`**, and `signOut()` preserves the database
  (`session-manager.ts:233`; `wipeDatabase()` only from `deleteAccount()`
  at `:217`).

**Round 2** rejected the two-step `CLIENT_WINS` settlement, the transaction
claims, `requestId`-as-idempotency-key, best-effort audit inside an atomic
transaction, the unfinishable stale path, and an unstated cross-device
assumption:

- **`CLIENT_WINS` cannot settle by enqueueing another push.** The previous T3
  marked the outbox `SETTLED` right after `enqueue`, before the server applied
  anything and before any authoritative pull. That is a false settlement.
  §Decision 3 now applies the client payload **inside the same server
  transaction** that resolves the conflict, and no replacement queue operation
  is created.
- **The existing handler interface cannot make that atomic.** Verified: no
  repository port method accepts a transaction client, and every Prisma
  repository binds `this.prisma` directly (e.g.
  `prisma-progress.repository.ts:36`, `:48`, `:65`). A **real refactor** is
  required and is sized honestly in §Decision 3 and §Consequences.
- **`requestId` was mislabelled.** Nothing persisted or enforced it. It is now
  **correlation metadata only** (§Decision 5); the conditional transition is the
  idempotency mechanism.
- **Audit cannot be both inside the atomic transaction and best-effort.**
  `AuditService.record` swallows its own failures (`audit.service.ts:39-44`), so
  it is moved **after** the committed transition and its possible absence is
  stated (§Decision 11).
- **The stale path could never complete**, because it compared against the
  immutable original `conflict.serverVersion` forever. It now compares against
  the request's `expectedServerVersion` (§Decision 10).
- **Cross-device `CLIENT_WINS` was implied but unsupported** — the resolving
  device may not hold the originating device's retained payload (§Decision 9).

**Round 3** rejected the assumption that the resolution could call the existing
`apply()` inside a transaction and be safe:

- **A `CREATE` conflict cannot be replayed.** `sync.service.ts:112-114` conflicts
  every `CREATE` against an existing row **regardless of `baseVersion`**, and the
  handler's `CREATE` is a plain insert with the client-minted id, so replaying it
  would fail on the primary key. §Decision 3 now defines **per-operation**
  semantics and does **not** reuse `apply()` (A-15c).
- **Retained `UPDATE` payloads are sometimes partial.** `parseGoalPayload`
  returns `Partial<GoalAttributes>` and the client enqueues
  `{ is_active, ended_at }`, so a "replace with the complete client
  representation" rule would have **erased every omitted field** (A-15d).
- **"Read the version, then update" is not optimistic concurrency.** **No**
  repository mutation in `api/src` carries `version` or `userId` in its predicate
  — all are `where: { id }` — so a concurrent ordinary push can commit between
  the check and the write. A **conditional mutation** carrying owner and expected
  version is now frozen, and **the ordinary push path must share it** or the
  guard is bypassable (A-15a/b).
- **`SERVER_WINS` had no concurrency boundary.** It now reads inside a
  `Serializable` transaction and settles only on the exact reviewed version.

**Round 4** closed two consequences of round 3 that had not been followed
through, and one contradiction:

- **A conditional mutation needs a channel to report "zero rows".**
  `apply()` returns `Promise<void>` (`sync.types.ts:56`) and `SyncService` maps
  every exception to `REJECTED` (`sync.service.ts:130-153`), so a late race would
  have been dropped as a generic rejection rather than raised as a conflict.
  §Decision 3 now freezes a typed `ApplyOutcome` and one new `SyncService`
  branch.
- **A universal `deleted_at IS NULL` predicate made tombstone conflicts
  unresolvable.** `findOwned*` carries no `deletedAt` filter, so `getServerState`
  surfaces tombstones and a conflict can be raised against one; the universal
  predicate would then match zero rows forever and loop at an unchanged version.
  §Decision 3 now selects the predicate from the reviewed state via
  `expectedDeleted`, with explicit restore, an already-satisfied `DELETE` case,
  tombstone-carrying `SERVER_WINS`, and a fail-closed `RESTORE_UNSUPPORTED`.
- **C-2 was still described as "a pure refactor … with no behaviour change"** in
  the rollout section while §Decision 3 said it changes the shared write path.
  Corrected: C-2 turns a race-driven overwrite into a reported conflict.

**Round 5** closed four contract gaps left by round 4:

- **The push transaction boundary was asserted, not defined.** The method is
  `processOperation` (`sync.service.ts:77`), not `applyOne`, and `recordConflict`
  / `recordOutcome` write through the **root** Prisma client (`:170`, `:200`), as
  does the idempotency probe (`:84`); `push` opens **no transaction** (`:48-51`).
  "On the same `tx`" was therefore not achievable as written. §Decision 3 now
  freezes a **per-operation** transaction and inventories **5 call sites and 2
  private helpers** — not "one branch". It also closes a real idempotency hole: a
  crash between the mutation and the outcome write currently leaves a mutation
  with **no recorded op id**, so the retry double-applies.
- **"Every sync mutation gains an expected-version predicate" was wrong for
  `CREATE`.** An insert has no row to predicate on. Only existing-row
  `UPDATE`/`DELETE` become conditional; `CREATE` maps **only** a primary-key
  collision to `STALE`, and unrelated business-constraint violations keep their
  existing explicit behaviour.
- **The resolve endpoint had no typed response contract.** §Decision 3 now
  specifies six stable outcomes with HTTP statuses, and states that these are the
  **new endpoint's own** codes — `SYNC_ERROR_CODES` and the `/sync/push` wire
  shape remain untouched.
- **`RESTORE_UNSUPPORTED` leaked a server-authored string** and did not say how
  the conflict stayed `PENDING`. It is now a **stable code** mapped to localized
  client copy, and the transaction is **aborted** so the conflict claim is rolled
  back before the answer is returned.

**Round 6** closed four lifecycle gaps:

- **The `CREATE`-race design was not implementable on PostgreSQL.** A unique
  violation aborts the transaction, so a handler cannot catch `P2002`, return
  `STALE`, and have the caller re-read and record a conflict on that same
  transaction. §Decision 3 now freezes a **non-throwing `ON CONFLICT (id) DO
  NOTHING` insert** returning an affected count, and states exactly where
  retryable, terminal and unknown errors are caught — **outside** the
  transaction, after rollback.
- **`RESTORE_UNSUPPORTED` was unrecoverable.** T1's `chosen_resolution IS NULL`
  guard made the rejected choice permanent while the response invited the user to
  pick `SERVER_WINS`. §Decision 6 adds **T1′**, an atomic local transition that
  records the code, blocks the refused choice and re-arms the decision — guarded
  so it can never supersede a resolution the server actually committed.
- **`GET /sync/conflicts` could not support its own case table.** A `PENDING`-only
  response cannot prove a local row was resolved elsewhere. §Decision 9 adds a
  **bounded status-reconciliation part**, forbids inferring resolution from
  absence, and names the same-choice replay as the guaranteed recovery path.
- **`ALREADY_RESOLVED_OPPOSITE_CHOICE` was a dead end**, leaving a permanently
  counted, non-retryable conflict. It now returns the authoritative row so the
  loser **settles to the standing resolution**, without overturning it.
- **The `expectedDeleted` rationale was wrong.** Versions are monotonic and both
  soft delete and restore increment them (`op.baseVersion + 1`), so a
  delete→restore cycle **cannot** return to the same version. That claim is
  removed; `expectedDeleted` is kept for what it actually does — recording and
  verifying the exact reviewed state, and selecting the operation-specific
  tombstone behaviour.

**Round 7** closed the last two:

- **A server status was allowed to close a local conflict.** The `ids`
  reconciliation returns only a **status**, which says nothing about the local
  **entity row** — so closing on it would mark a conflict settled while the data
  stayed stale. §Decision 9 now makes an explicit resolved status a **trigger for
  the guaranteed replay**, never a settlement; the conflict stays counted until
  the resolve response supplies `current` and **T3** commits. Widening the `ids`
  result to carry entity data was considered and rejected — it would duplicate
  the authoritative-row contract in a second endpoint.
- **The raw `CREATE` insert was unfenced.** §Decision 3 now requires **static,
  entity-owned, tagged-template `tx.$executeRaw`**, prohibits
  `$executeRawUnsafe`, dynamic identifiers and interpolated payload fragments,
  and requires the statement to preserve existing mappings and database-owned
  defaults — including **`sync_seq`**, which the `assign_sync_seq()` trigger
  assigns identically for raw and Prisma inserts.

One further re-verification shaped the mechanics: **the server's stored
`clientPayload` is redacted too** (`sync.service.ts:175`), so a server-side
replay of the *client* version is exactly as lossy as replaying the server
snapshot. The client must therefore **send** its retained payload on the resolve
request; the server validates and applies it, and never replays its own stored
copy.

### Context

`.ai/08_UI_UX.md` §Canonical State Patterns defines **Conflict** as *"Two
versions diverged; the system **refuses to silently overwrite**"*, with the
required user action **"Review and choose"** and recovery *"An explicit user
decision"*. **BUG-012** records that no public-V1 surface offers that choice.

This ADR re-audited `origin/main` at
`a53ed8acc7a3a426d2d279418e6553137cb6b12c` rather than relying on BUG-012's
2026-08-28 evidence (`fb02097593ff9a2735f54620d6350d880cf3a030`). **Three of
BUG-012's factual claims are stale, one was wrong when written**, and two
previously unrecorded defects were found.

#### A-1 — Reachable public-V1 conflict entities: **13**

Client appliers are registered in `mobile/src/app/_layout.tsx:17-20` for four
features. **`registerMedicalSyncAppliers` is exported (`medical/index.ts:15`)
but never called**, so the two medical entity types cannot enter conflict in
public V1 — dormancy holds at the sync layer, not merely in the UI (ADR-P017).

| Feature | Entity types |
|---|---|
| Profile | `user_profiles`, `goals` |
| Nutrition | `meal_items`, `dietary_preferences` |
| Workout | `exercises`, `routines`, `workout_logs`, `routine_exercises`, `workout_sets` |
| Progress | `body_weights`, `body_measurements`, `progress_snapshots` |
| Wellness | `wellness_safety_profiles` |
| **Dormant (not registered client-side)** | `medical_evaluations`, `medical_restrictions` |

The **server registers the same 13 public handlers**. `MedicalModule` still
defines two handler classes, but `AppModule` deliberately does not import that
module, so neither its controller nor its handlers register in public V1. No
public-V1 code path enqueues a medical operation; dormancy holds on both sides.

#### A-2 — Both versions are already stored, on both sides

A local `sync_conflicts` table has existed since migration 001
(`001-initial.ts:329-340`): `local_payload`, `server_payload`, `base_version`,
`server_version`, `status`, `created_at`, `resolved_at`. Its status CHECK already
admits `RESOLVED_LOCAL_WINS`, `RESOLVED_SERVER_WINS`, `MERGED`.

It is **live, not vestigial**: `sync-worker.ts:153` calls `recordConflict` on
every `CONFLICT` push result, and `dashboard.service.ts:23` already reads it via
`listPendingConflicts()`. `resolveConflict` exists, is specced, and is **never
called from application code**.

The server mirrors this in `SyncConflict` (`schema.prisma:318-336`) with
`clientPayload`, `serverSnapshot`, `clientVersion`, `serverVersion`,
`ConflictStatus`, **`userId`**, **`resolvedBy`**, **`resolvedAt`** and
`createdAt`. **The client stores the server's conflict id**: `recordConflict` is
called with `id: result.conflictId ?? result.opId` (`sync-worker.ts:155`), and
`conflictId` is the server row's primary key (`sync.service.ts:187`). The two
stores are therefore already joinable without any schema change.

#### A-3 — **Both** stored payloads are lossy, and the server snapshot's lossiness is not uniform

`sync.service.ts:190` returns `serverState.snapshot` to the client. Whether that
snapshot is redacted depends on the handler:

| Client `server_payload` | Entities |
|---|---|
| **Redacted** — `getServerState` wraps the snapshot in its own redactor | `body_weights`, `body_measurements` (`notes → '[REDACTED]'`, `progress.mapper.ts:106-114`), `meal_items`, `dietary_preferences`, `workout_logs`, `workout_sets` |
| **Unredacted** — no redactor inside `getServerState` | `user_profiles`, `goals`, `progress_snapshots`, `exercises`, `routines`, `routine_exercises` |

Separately, `sync.service.ts:175` persists `clientPayload: redact(op.payload)`,
so **the server's copy of the client version is redacted as well**.

**Consequence, and the most load-bearing audit fact in this document:**
*neither* stored payload may be replayed into a row. Replaying
`server_payload` would write `[REDACTED]` over the user's own notes; replaying
the server's `clientPayload` would do the same in the other direction. Both
directions must be sourced from data that is still complete — the client's
retained queue payload, **sent on the resolve request**, for keep-local, and a
freshly read server row for keep-server (§Decision 3).

#### A-4 — Two local payloads are encrypted at rest

`sync-worker.ts:148-152` encrypts both payloads when the queued op was
`sensitive`. `sensitive: true` is set for **public-V1** entities, not only
medical: `dietary-preference.repository.ts:70` and `food-log.repository.ts:111`,
`:147`, `:184`. For `dietary_preferences` and `meal_items` the local conflict
row therefore holds `{"__enc": "<base64>"}` in both payload columns. Any review
surface must cross a decryption boundary owned below the UI (ADR-P012 §Security
and Privacy Controls; ADR-P001 cipher), and the resolve request must send
**plaintext over TLS**, never the local ciphertext envelope, because the server
holds no local field key.

#### A-5 — Neither choice is deliverable end-to-end today

- **Keep local — partially reachable, but not settleable.** `enqueue` takes an
  explicit `baseVersion` (`sync-queue.ts:17-39`) and `PushOperationDto.baseVersion`
  is validated `@IsInt() @Min(0)` (`push-sync.dto.ts:29-31`), so a re-push at the
  server's version would apply. **But a push is asynchronous**: nothing tells the
  client the apply committed except a later pull, and the push `APPLIED` branch
  does not touch the entity row (A-6). A resolution built on it cannot know when
  it has settled — which is exactly the defect review rejected.
- **Keep server — not reachable at all.** Every applier implements
  `applyServerChange(data, deleted)` (`appliers.ts:10`) as an
  `INSERT OR REPLACE … sync_status='synced'` (e.g.
  `progress.repository.ts:198-220`), so the *application* step exists. What does
  not exist is a way to **obtain** the current authoritative row on demand:
  `GET /sync/pull` has no `entityId` filter and `pullChanges` is ordered purely
  by `sync_seq`, so reaching one older row is unbounded and would re-apply
  unrelated rows on the way. `getServerState` *is* owner-scoped and single-row,
  but its snapshot is redacted for six entities (A-3).

**Both gaps close with one synchronous, owner-scoped, transactional endpoint**
that returns the resulting authoritative row (§Decision 3).

#### A-6 — The pull is the *only* writer of `'synced'`

Every `'synced'` write in `mobile/src` is inside an `applyServer*` function or
the exercise seed. The push `APPLIED` branch (`sync-worker.ts:137-141`) calls
`markApplied(opId)` and **does not touch the entity row**. This is why an
asynchronous push cannot settle a resolution, and why the resolve response must
carry the row the client is to apply.

#### A-7 — **Defect: the current de facto outcome is order-dependent, and one branch is a silent overwrite**

`hasPendingOpFor` — the guard that stops a pull clobbering local edits — counts
only `status IN ('PENDING','IN_FLIGHT','FAILED')` (`sync-queue.ts:132-139`). A
conflicted op is parked as `'CONFLICT'` (`sync-queue.ts:96`), so **it is not
counted**. Consequently, after a conflict:

- **Push-then-pull.** The server row sits ahead of the cursor. The guard returns
  false, `applyServerChange` runs, and the user's divergent local values are
  **replaced and marked `'synced'`** with no prompt. The `sync_conflicts` row is
  never touched, so it stays `PENDING` and the dashboard keeps counting a
  conflict whose entity row has already been overwritten.
- **Pull-then-push.** The other device's change was skipped while our op was
  still `PENDING` (`sync-worker.ts:223-226`, `report.skippedPending`) and the
  cursor advanced past it anyway (`:231-232`). There is no cursor rollback, so
  that server row is **never re-offered**. The divergence persists indefinitely
  and the flag never clears.

Neither branch is "refuses to silently overwrite". **Tracked separately as
BUG-014 (P1)** so it can ship before, and independently of, any resolution UI.

#### A-8 — An entity row can read `'conflict'` with **no** `sync_conflicts` row

The `CATALOG_REVISION_UNSUPPORTED` branch calls `markActionRequired` **and**
`applier.markConflict` (`sync-worker.ts:180-185`) but **not** `recordConflict`.
So `sync_status='conflict'` conflates a version conflict with a catalog-revision
park. The only positive discriminator is the queue row's `last_error`, which
`listParkedEntityIds` exposes (`sync-queue.ts:151-158`) and
`food-log.repository.ts:213` already consumes — the separation BUG-007
established. A review surface will legitimately show **fewer** items than the
badges, and must not offer a choice for a park (§Decision 12).

#### A-9 — Reporting has grown, and one surface was missed at the time

BUG-012 recorded 3 reporting surfaces and 5 conflict keys. Counting one
**surface** per screen/component that renders a conflict treatment, current
`main` has **7**:

| Surface | Evidence | Since |
|---|---|---|
| Dashboard sync banner | `sync-status-banner.tsx:30-36` | pre-existing |
| Food Log — banner + item chip | `FoodLogScreen.tsx:59-69`, `:146-155` | pre-existing (tone fixed by BUG-007) |
| Exercise library badge | `ExerciseLibrary.tsx:43` | pre-existing |
| **Goal form banner** | `GoalForm.tsx:108-111` | **pre-existing — missed by BUG-012** |
| Workout Log row hint | `WorkoutLogScreen.tsx:57` | BUG-011 |
| Dietary Preferences row hint | `DietaryPreferences.tsx:48` | BUG-011 |
| Progress row hint | `progress/presentation/SyncHint.tsx:22` | BUG-011 |

`GoalForm`'s conflict banner is **not drift**: `git show
fb02097593ff9a2735f54620d6350d880cf3a030:…/GoalForm.tsx` contains
`goal.conflictTitle`, so it was already present when BUG-012 asserted "**none of
them, and no other public-v1 surface**". That claim was wrong when written, and
it matters because that surface is the one that describes a *behaviour* (A-10).

There are **17 conflict-named keys** in each catalogue at exact EN/ES parity —
all reporting copy, none offering a choice. Two medical screens carry hardcoded
English `'Sync conflict'` strings (`EvaluationHistory.tsx:14`,
`Restrictions.tsx:19`) and stay dormant. **18 routes exist in `mobile/src/app/`;
none addresses conflicts.**

#### A-10 — `goals` already ships a *workaround* that does not resolve

`goal.conflictMessage` reads "Saving records a fresh goal on this device and
queues it for sync again", and `setGoal` (`goal.repository.ts:26-60`) does
exactly that: it deactivates the current goal and inserts a **new id**. The
conflicted row keeps `sync_status='conflict'` and its `sync_conflicts` row stays
`PENDING`. Worse, the deactivation UPDATE is enqueued with
`baseVersion: current.version` — the **stale** local version — so it is expected
to conflict again.

#### A-11 — **Defect: all three local sync tables are cross-account readable**

None of `sync_queue` (`001-initial.ts:307-320`), `sync_state` (`:323-327`) or
`sync_conflicts` (`:329-340`) carries a `user_id`, and every accessor in
`sync-queue.ts`, `sync-state.ts` and `sync-conflicts.ts` queries unscoped.
`signOut()` **deliberately preserves the database** (`session-manager.ts:233`).
So after a sign-out and a second sign-in as a different account on the same
device, that account's dashboard already counts the first account's conflicts,
and the sync worker would push the first account's queued ops under the second
account's JWT.

Two structural facts govern the fix (§Decision 8): `PRAGMA foreign_keys = ON` is
set (`database.ts:15`) and every synced table's `user_id` is
`TEXT NOT NULL REFERENCES local_user(id)` (`001-initial.ts:20`); and
`sync_state`'s **primary key is `entity_type`**, so a per-user cursor needs a
composite key.

#### A-12 — Authorization, transactions, encryption and audit as they stand

- **Server routes.** `POST /sync/push` and `GET /sync/pull` are the only sync
  routes (`sync.controller.ts:31`, `:45`), both behind the global JWT guard with
  `@CurrentUser()` as the sole identity source, throttled 240/60s via
  `@Throttle`. Every handler scopes by `userId`. **There is no conflict
  endpoint.**
- **Transactions — server.** Interactive
  `this.prisma.$transaction(async (tx) => …)` is the house pattern
  (`auth.service.ts:221`, `email-verification.service.ts:263`, `:337`).
  ADR-P029's `:337` transaction opens with a **conditional `updateMany`** whose
  affected-count decides the outcome — the direct precedent for §Decision 4.
  A transaction client is threaded as a structurally-typed parameter,
  `tx: Pick<PrismaService, 'emailVerificationToken' | 'user'>`
  (`email-verification.service.ts:461`).
- **Transactions — the gap.** **No repository port method accepts a transaction
  client**, and every Prisma repository binds `this.prisma` directly
  (`prisma-progress.repository.ts:36`, `:48`, `:65`). `EntitySyncHandler.apply`
  and `getServerState` (`sync.types.ts:50-68`) therefore **cannot** join a
  caller's transaction as written. §Decision 3 states the refactor.
- **Transactions — local.** `inTransaction` runs an exclusive SQLite transaction
  and rolls back on throw (`sql.ts:31-38`).
- **Audit.** `AuditAction.SYNC_CONFLICT` exists (`schema.prisma:152`) and is
  **never emitted**; the sync module contains no audit call.
  `AuditService.record` accepts `{action, userId, deviceId, entityType, entityId,
  metadata}` with `metadata` documented "operational metadata only — NEVER
  medical/PII" (`audit.service.ts:6-14`), and **swallows its own failures**
  (`:39-44`) — it is best-effort by construction.
- **`MERGED`** is declared in both enums and **produced by nothing**.

#### A-13 — Documentation tension, now corrected

`.ai/04_DATABASE.md` §Conflict Resolution said "Non-critical fields — Last
Writer Wins", contradicting ADR-P012 §Sync and Conflict Semantics
("version-guarded … never auto-overwritten … **No automatic merge**"),
ADR-P016 D6, and `.ai/08_UI_UX.md`. **This ADR's revision corrects that clause
in place** (`.ai/04_DATABASE.md` v1.1) as stale authority. It is a documentation
correction, not a behaviour change.

#### A-14 — BUG-011 residual, and why reporting ≠ resolution

BUG-011 was open at this audit on one residual: `bodyMeasurements` reaches the
Progress UI only as a count and an aggregated trend series, so no measurement
**row** exists to carry a hint — an **absent surface**, not an unimplemented
treatment. *(BUG-011 is **Done** as of 2026-09-15, closed by correcting its
acceptance criterion rather than adding a measurement list; the analysis below
is unchanged and is why that was the right close.)* The
distinction generalises: **reporting is per-row and per-feature**, so it needs a
rendered row; **resolution is per-conflict**, and conflict rows exist regardless
of whether any screen lists the entity. A conflict-scoped surface therefore
reaches `body_measurements`, `progress_snapshots`, `routine_exercises` and
`workout_sets` **without** the row lists BUG-011 lacks. Resolving BUG-012 does
**not** close BUG-011.

#### A-15 — **Defect: the version check is a read-then-write race, and a `CREATE` conflict cannot be replayed at all**

Four verified facts. Together they invalidate any design that "reads the version,
then calls `apply()`" — including this ADR's own previous revision.

**(a) No write predicate carries the expected version — or the owner.** Every
repository mutation on the sync path is `where: { id }`, with the new version in
`data`: `prisma-progress.repository.ts:65-66`, `:82-83`;
`prisma-goal.repository.ts:58-60`; `prisma-dietary-preference.repository.ts:70`,
`:79-80`; `prisma-meal-item.repository.ts:89-90`, `:100-101`;
`prisma-medical.repository.ts:83-84`, `:204-205`. **Zero** update predicates in
`api/src` include `version`, and none include `userId`. Ownership and version are
established earlier by `getServerState` / `findOwned*` and are **never
re-asserted at the write.**

**(b) So the existing push path already has a TOCTOU window.**
`sync.service.ts:122` compares `serverState.version !== op.baseVersion`, then
`:129` calls `handler.apply`. Two concurrent pushes for the same entity can both
pass the check and both write, the later silently overwriting the earlier with a
`version` derived from its own stale `baseVersion`. **This is a pre-existing
defect of the push path, not one this ADR introduces** — but a resolution path
built on the same shape would inherit it, and a resolution is precisely the
operation that must not be lost.

**(c) A `CREATE` conflict cannot be resolved by replaying the original
operation.** `sync.service.ts:112-114` treats `operation === 'CREATE'` against an
existing row as a conflict **unconditionally — `baseVersion` is not consulted**.
The handler's `CREATE` path is a plain insert with the client-minted id
(`prisma-progress.repository.ts:48`), so re-running it against the row that now
exists would fail on the primary key, and for `body_weights` /
`body_measurements` also on `UNIQUE(user_id, date)`. **Calling `apply()` with the
retained `CREATE` would error, not resolve.**

**(d) Retained payload completeness varies by entity and operation**, so no
uniform replay rule exists:

| Shape | Evidence |
|---|---|
| `UPDATE` parsed **totally** — the create parser is reused, so the payload carries every mutable field | `parseBodyWeightUpdate` **is** `parseBodyWeightCreate` (`progress-payload.ts:76-80`); the client enqueues `{ date, weight_kg, notes }` (`progress.repository.ts:156`) |
| `UPDATE` parsed **partially** — key-presence driven, `Partial<T>`, so the payload may carry a single field | `parseGoalPayload` returns `Partial<GoalAttributes>` and sets only present keys (`goal-payload.ts:34-48`); `goals.update` spreads only those (`prisma-goal.repository.ts:58-60`); the client enqueues `{ is_active: 0, ended_at }` (`goal.repository.ts:50`) |
| `DELETE` payload **empty** by design | `progress.repository.ts:190`, `:453` enqueue `payload: {}` |

The partial case is the trap: treating a retained `UPDATE` payload as a
"complete client representation" and replacing the row with it would **erase
every field the patch omitted**. The per-operation semantics of §Decision 3 and
the conditional mutation of §Decision 3 exist because of this table.

---

### Decision

**Fifteen numbered decisions**, covering every frozen axis. Each is traceable to
the audit above. Decisions **3, 4, 6 and 8** are **prerequisites** that must land
before the user-facing route; §Decision 13 enforces the sequencing.

#### 1. Entry points and screen/route inventory

**One** new native route, **`/sync-conflicts`**, holding a list and an inline
per-conflict review. **No new tab** (ADR-P027 keeps hub-and-spoke and defers
bottom tabs), **no modal stack**, **no per-entity resolution screen**.

| Surface | Change |
|---|---|
| `/sync-conflicts` (new) | Conflict list + inline review/choose |
| Dashboard sync banner | Gains an **explicit labelled button** to `/sync-conflicts` — not a tappable banner. The banner already reads "N items need review", so the copy already promises review; a real button gives a 44×44 target and its own accessible name |
| Web | Terminal **Web unavailable** early return, matching ADR-P019 and the Conflict row's "Native only" platform in `.ai/08_UI_UX.md` |

The **7 existing row/badge reporting surfaces stay report-only**, exactly as
BUG-011 shipped them and its specs assert. Screen count goes 18 → 19; the
hub-and-spoke depth limit is respected (dashboard → conflicts is one push).

#### 2. Reviewable information — allow-listed, never raw payloads

A conflict is presented as **entity-typed, localized, field-level rows** drawn
through a per-entity **presenter allow-list**, never by rendering
`local_payload` / `server_payload`.

- **Allow-list, not deny-list.** A-3 proves the payload shape is neither uniform
  nor fully trusted; an allow-list fails closed when an entity gains a field.
- **No free-text field is ever displayed** — `notes` and equivalents are excluded
  outright. For six entities the server side would be the literal `[REDACTED]`,
  and showing that as the user's data would actively mislead.
- **Decryption stays below the UI.** For `dietary_preferences` and `meal_items`
  (A-4) the presenter runs in the repository/application layer; components
  receive resolved display strings (`.ai/06_MOBILE.md` §Screen Principles).
- **Ambiguity is stated, not implied.** Where a field is excluded, the row says a
  value exists and is not shown — it must not read as "empty".
- **Metadata shown:** entity kind, human date, `base_version` vs the current
  comparison version, conflict age, and settlement condition (§Decision 6).
  **Never** shown: ids, raw JSON, `user_id`, tokens.

#### 3. One server-authoritative resolution transaction

Two choices — **Keep this device's version** and **Keep the server version** —
both settled by **one synchronous, owner-scoped, transactional request**. There
is **no replacement queue operation**: the previous draft's enqueue-then-hope
step is removed, because A-5/A-6 prove a push cannot report settlement.

**Endpoints** (both `@ApiBearerAuth`, global JWT guard, `@CurrentUser()` as the
only identity source, `@Throttle` at the existing sync ceiling, DTO-validated):

| Route | Purpose |
|---|---|
| `GET /sync/conflicts` | Owner-scoped: the `PENDING` set, **plus** bounded status reconciliation for locally-known ids (§Decision 9) |
| `POST /sync/conflicts/:id/resolve` | Resolves one conflict and returns the resulting authoritative row |

**Resolve request DTO.** `:id` is `@IsUUID()`. Body:

| Field | Validation | Required for |
|---|---|---|
| `resolution` | `@IsIn(['CLIENT_WINS','SERVER_WINS'])` | both |
| `expectedServerVersion` | `@IsInt() @Min(0)` | both |
| `expectedDeleted` | `@IsBoolean()` — the tombstone state the user reviewed; selects the mutation's tombstone predicate so the server never has to infer it | both |
| `operation` | `@IsIn(['CREATE','UPDATE','DELETE'])` | `CLIENT_WINS` only |
| `payload` | `@IsObject()`, then the entity handler's own parser | `CLIENT_WINS` only |
| `correlationId` | `@IsOptional() @IsUUID()` | neither — see §Decision 5 |

`operation` and `payload` are the client's **retained local operation**, sent as
**plaintext over TLS** (A-4). `SERVER_WINS` must omit both; sending them is a
`400`, so the request cannot silently carry a mutation the user did not choose.

**Per-operation resolution semantics — `apply()` is NOT reused.** A-15(c)/(d)
prove the retained operation cannot be replayed: a `CREATE` would fail on the
primary key, and a partial `UPDATE` treated as a full representation would erase
omitted fields. The resolution path therefore defines its **own** semantics per
original operation, each expressed as a **single conditional mutation**:

| Original op | Resolution semantics |
|---|---|
| **`CREATE`** | **Conditionally update the existing owned row** with the client's **complete** retained representation, at `version = expectedServerVersion + 1`. Parsed with the entity's **create** parser, which is total, so the representation genuinely covers every mutable field. **Never** an insert — the row already exists, which is what made it a conflict. An entity whose create parser is not provably field-complete for its mutable columns is **unsupported** (§Decision 12) |
| **`UPDATE`** | **Conditionally apply the validated retained update** through the entity's **own update parser**, preserving that entity's existing partial-vs-total semantics exactly. A `Partial<T>` parser sets only present keys (`goal-payload.ts:34-48`), so **omitted fields are untouched** — the contract must not widen a patch into a replace |
| **`DELETE`** | **Conditionally soft-delete** — `deleted_at`, `deleted_by`, `version = expectedServerVersion + 1`. The retained payload is empty by design (`progress.repository.ts:190`) and nothing else is written |

**Optimistic concurrency — a conditional mutation, not a read-then-write.**
A-15(a)/(b) show that reading the version and then calling an ordinary
`update({ where: { id } })` is unsafe: a concurrent ordinary `/sync/push` can
commit between the check and the write, and neither the version nor the owner is
re-asserted at the write. So the mechanism is frozen as:

```
UPDATE <entity>
   SET <resolution fields>, version = :expectedServerVersion + 1
 WHERE id = :entityId
   AND user_id = :subject
   AND version = :expectedServerVersion
   AND <tombstone predicate — see §Decision 3's tombstone rules>
```

expressed in Prisma as `updateMany` (Prisma's `update` requires a unique
predicate and `version` is not unique). **The affected-row count is the
decision**: `1` means this resolution committed; `0` means the row moved or was
never the caller's, and is returned as the **typed stale outcome** of
§Decision 10 — never as a success, and never as an overwrite.

**The tombstone predicate is state-specific, never a universal
`deleted_at IS NULL`.** `findOwned*` carries **no** `deletedAt` filter —
`prisma-goal.repository.ts:34`, `prisma-meal-item.repository.ts:19`,
`prisma-progress.repository.ts:36` and every sibling are
`findFirst({ where: { id, userId } })` — so `getServerState` **does** surface
soft-deleted rows, and a conflict can legitimately be raised against a
tombstone. A universal `deleted_at IS NULL` would then match zero rows forever:
the resolve would report stale, the re-read would return the same tombstone at
the same version, and the user would loop indefinitely at an unchanged version.
The predicate is therefore selected by the state the user actually reviewed,
which the request states explicitly via `expectedDeleted` (§Decision 3's DTO):

| Choice / original op | Reviewed state | Predicate and effect |
|---|---|---|
| `CLIENT_WINS` `CREATE` or `UPDATE` | **active** | `… AND deleted_at IS NULL` → apply the resolution fields |
| `CLIENT_WINS` `CREATE` or `UPDATE` | **tombstone** | **Explicit restore**: `… AND deleted_at IS NOT NULL` → clear `deleted_at` and `deleted_by`, apply the validated fields, bump the version. The user is told plainly that the record was deleted elsewhere and that keeping their version **restores** it (§Decision 15's copy family) |
| `CLIENT_WINS` `DELETE` | **active** | `… AND deleted_at IS NULL` → set `deleted_at`, `deleted_by`, bump the version |
| `CLIENT_WINS` `DELETE` | **tombstone** | **Already satisfied — no mutation.** The user's intent is the current state, so the conflict settles `RESOLVED_CLIENT_WINS` and the tombstone is returned. A zero affected-row count here is **expected**, not stale, and the contract must not pretend a mutation occurred |
| `SERVER_WINS` | either | Nothing is mutated. The authoritative row is returned **including a tombstone**, and the client applies it through the existing `applyServerChange(data, deleted)` (`appliers.ts:10`), whose `deleted` flag already exists — no new mechanism |

**Restore must fail closed where it cannot be honoured.** If restoring would
violate a live constraint — for example `body_weights`' `UNIQUE(user_id, date)`
when an active row now occupies that date — the handler returns a **typed
terminal `RESTORE_UNSUPPORTED` outcome**.

**The conflict claim is rolled back before that answer is returned.** The claim
of §Decision 4 is the transaction's *first* statement, so by the time the restore
fails the conflict has already been moved out of `PENDING` inside the
transaction. `RESTORE_UNSUPPORTED` therefore **aborts the transaction**, which
undoes the claim and genuinely leaves the conflict `PENDING` — the response is
computed from the caught constraint error *after* the rollback, never from inside
a half-committed transaction. Without that abort the conflict would be recorded
as resolved while nothing had been applied.

The conflict is then presented as **not resolvable for this entity**, with only
`SERVER_WINS` offered. **The reason is carried as the stable code
`RESTORE_UNSUPPORTED`, never as a server-authored explanatory string**: the
client maps that code to localized EN/ES copy from `.ai/19_COPY_DECKS.md`
(§Decision 15's `restore-not-possible` family). No user-facing prose crosses the
wire from the server. It is never retried silently and never loops.

**The ordinary push path must adopt the same conditional mutation.** A guard only
protects if every writer honours it. If `/sync/push` keeps writing
`where: { id }`, a concurrent push still clobbers a resolution. This is stated as
a scope fact rather than a footnote: **slice C-2 changes the shared repository
mutation contract for both paths**, which closes A-15(b)'s pre-existing push-path
TOCTOU as a side effect. Its tests belong to C-2, not to the resolution slice.

**That forces a typed apply contract, because `void` cannot report a zero-row
result.** `apply(userId, op): Promise<void>` (`sync.types.ts:56`) has no channel
for "the conditional mutation matched nothing", and `SyncService`'s `catch`
classifies **every** exception as `REJECTED` — `SyncApplyError` by its own code,
anything else as `APPLY_FAILED` (`sync.service.ts:130-153`). A late race would
therefore surface as a generic rejection, and `removeRejected` would **drop the
operation**. The smallest coherent contract:

```
type ApplyOutcome =
  | { status: 'APPLIED' }
  | { status: 'STALE' };        // conditional mutation affected zero rows

apply(userId, op, tx?): Promise<ApplyOutcome>
```

- **`UPDATE` / `DELETE` only** report `STALE` from a conditional mutation. These
  address an **existing row**, so they can carry `id + user_id + version`
  in the predicate and read the affected-row count.
- **`CREATE` is still an insert** — it has no row to predicate on, and **does
  not** gain an expected-version `updateMany`. It reports `STALE` in exactly one
  case: the insert collides on the **primary key / client-minted id**, i.e. the
  row now exists, which is precisely the CREATE-vs-existing condition
  `sync.service.ts:112-114` already treats as a conflict.

  **It must not do that by catching `P2002`.** On PostgreSQL any error inside a
  transaction aborts it — every subsequent statement fails until rollback — so a
  handler **cannot** catch the unique violation, return `STALE`, and then have
  `processOperation` re-read the row and write `SyncConflict` on that same
  transaction. The catch-and-continue shape is not implementable on this stack.

  **Frozen mechanism: a non-throwing, PK-targeted insert.** The handler issues
  the insert as `tx.$executeRaw` with **`ON CONFLICT (id) DO NOTHING`** and reads
  the affected count — `1` → `APPLIED`, `0` → `STALE` — **with no error raised
  and the transaction still usable**, so the re-read and `recordConflict`
  proceed on it normally. Raw SQL inside an interactive transaction is already
  the house pattern (`email-verification.service.ts:264`,
  `password-recovery.service.ts:195`). **`createMany({ skipDuplicates })` is
  rejected** as the mechanism: it swallows *every* unique violation, which would
  silently reclassify business-constraint failures as conflicts.

  **Raw SQL is a real hazard, so its use here is fenced.** Each statement is
  **static, entity-owned SQL** living beside that entity's repository, written as
  a **tagged-template `tx.$executeRaw`** so every value is parameterized by the
  driver. Explicitly prohibited:

  | Prohibited | Why |
  |---|---|
  | `$executeRawUnsafe` / `$queryRawUnsafe` | String-built SQL; the tagged form is the only permitted shape |
  | Dynamic table or column identifiers | Identifiers cannot be parameterized, so a shared "generic insert" helper is forbidden — each entity owns its own literal statement |
  | Interpolated payload fragments | Values arrive **only** as template parameters, never spliced into the SQL text |
  | Hand-written column lists that drift | The statement names exactly the columns the entity's Prisma `create` writes today |

  **Existing CREATE semantics are preserved, not re-invented.** The statement
  keeps the repository's current field mappings (camelCase → snake_case exactly
  as Prisma maps them) and **omits every column the database owns**, so defaults
  still apply — including `version DEFAULT 1` and, critically, **`sync_seq`**,
  which is assigned by the `BEFORE INSERT OR UPDATE` trigger
  `assign_sync_seq()` → `nextval('sync_seq_global')`
  (`20260703181824_init/migration.sql:880-903`). Application code never writes
  `sync_seq`, and the trigger fires identically for raw and Prisma inserts, so
  incremental-pull ordering is unaffected. The `user_id` is still taken from the
  authenticated subject, never from the payload.
- **Every other constraint violation keeps its current behaviour.** Because the
  `ON CONFLICT` clause targets **only the `id` index**, a business constraint
  such as `body_weights`' `UNIQUE(user_id, date)` still **throws** — it is not an
  insertion race and must not become a conflict. It stays an apply failure
  (`APPLY_FAILED`, or a handler's own `SyncApplyError` where one is defined),
  exactly as `prisma-progress.repository.ts:44-47` documents.
- **`processOperation`** (the real method name — `sync.service.ts:77`; there is
  no `applyOne`) on `STALE`: re-read the owner-scoped current row on the
  operation's transaction and take the **existing `recordConflict` path** — the
  same `CONFLICT` result the early check produces, carrying `conflictId`,
  `serverVersion` and `serverSnapshot`. **Never `APPLIED`, never a generic
  rejection, never a silent overwrite.**
- Everything else is unchanged: `SyncApplyError`'s retryable
  (`DEPENDENCY_NOT_READY`) and terminal (`CATALOG_REVISION_UNSUPPORTED`)
  branches keep their semantics, unknown exceptions stay `APPLY_FAILED`, and
  **no new `SYNC_ERROR_CODES` value and no `/sync/push` wire-shape change is
  introduced** — the client already handles `CONFLICT`
  (`sync-worker.ts:142-166`).

**The push transaction boundary, frozen.** The stale re-read and the conflict
persistence can only happen "on the same `tx`" if the helpers that write them
accept one, and today they do not: `recordConflict` writes through
`this.prisma.syncConflict.create` (`sync.service.ts:170`), `recordOutcome`
through `this.prisma.syncOperation.create` (`:200`), and the idempotency probe
reads `this.prisma.syncOperation.findUnique` (`:84`) — all on the **root
client**. `push` itself simply loops (`:48-51`) with **no transaction at all**.

So the boundary is **one transaction per operation**, opened inside
`processOperation` — deliberately *not* per batch, so the existing sequential,
causally-ordered semantics survive and one operation's failure cannot roll back
its predecessors. Inside it, the entity mutation and its **terminal
`SyncOperation` row** (and `SyncConflict` row, when one is written) commit
**together**.

**Why per-operation atomicity is required rather than tidy.** Today a crash
after `handler.apply` commits but before `recordOutcome` writes leaves the
mutation applied with **no recorded op id**. The retry finds no `syncOperation`
row, so the idempotency probe at `:84` misses, and the operation is processed a
second time — defeating op-id idempotency. Binding them in one transaction makes
the op id and its outcome **either both durable or both absent**.

Honest inventory of what that costs — **five call sites and two private helpers**,
not "one branch":

| Change | Where |
|---|---|
| Open a per-operation transaction and thread `tx` | `processOperation` (`:77`) |
| Idempotency probe on `tx` | `:84` `syncOperation.findUnique` |
| `getServerState` / `apply` on `tx` | `:106`, `:129` |
| `recordConflict` re-signatured to take `tx` | `:163-193`, writing `syncConflict.create` on it |
| `recordOutcome` re-signatured to take `tx` | `:194-210`, writing `syncOperation.create` on it |

**Where errors are caught, relative to the rollback.** Because an aborted
PostgreSQL transaction cannot be written to, **no error is classified inside the
transaction callback**. The `try/catch` sits **outside** `$transaction`, so by
the time a thrown apply error is inspected the transaction has already **rolled
back** and no partial mutation survives:

| Thrown from `apply` | Where caught | What is persisted |
|---|---|---|
| **Retryable** `SyncApplyError` (`DEPENDENCY_NOT_READY`) | outside the transaction, after rollback | **Nothing** — no terminal outcome, so the same `op_id` re-processes on a later retry. Unchanged semantics |
| **Terminal** `SyncApplyError` (`CATALOG_REVISION_UNSUPPORTED`) | outside, after rollback | The terminal `SyncOperation` outcome, written in a **fresh short transaction** of its own |
| **Unknown** exception | outside, after rollback | `APPLY_FAILED`, likewise in a fresh short transaction |

The `STALE` path is deliberately **not** in this table: it is a returned value,
not a throw, so it never aborts the transaction and its `SyncConflict` +
`SyncOperation` rows commit **inside** the original one.

The **retryable path keeps its meaning**: it persists no terminal outcome, which
the rollback now guarantees structurally rather than by relying on the handler
throwing before its first write.

**Isolation.** The resolution transaction runs at **`Serializable`**
(`$transaction(fn, { isolationLevel: … })`) so the conflict claim, the
current-state read and the conditional mutation cannot interleave with a
competing resolution. A serialization failure is retried as a whole request,
which is safe because the conditional claim of §Decision 4 makes the transition
at-most-once.

**One server transaction (T2).** Inside a single `Serializable`
`this.prisma.$transaction(async (tx) => …)`:

1. **Conditional conflict claim** — the guarded transition of §Decision 4. Zero
   rows affected ends the transaction without any mutation.
2. **Read the current owned row** for `(userId, entityId)` through the handler,
   **on `tx`**.
3. **Stale check — both reviewed values.** Compare the current row's version with
   `expectedServerVersion` **and** its tombstone state with `expectedDeleted`
   (§Decision 10). A mismatch in **either** rolls the transaction back, leaving
   the conflict `PENDING`.

   `expectedDeleted` is **not** a second staleness detector — versions are
   monotonic and every mutation, soft delete and restore included, increments
   them (`op.baseVersion + 1`, e.g. `body-weight-sync.handler.ts:58`, `:65`), so
   the version alone already detects any change. It is carried for two different
   reasons: it **records the exact state the user reviewed**, and it **selects
   the operation-specific tombstone behaviour** of the table above — which
   predicate to use, and whether this is a restore, an ordinary apply, or the
   already-satisfied `DELETE`. Verifying it is a cheap consistency assertion that
   the request and the server agree about what was reviewed, not a race check.
4. **`CLIENT_WINS` only** — parse `payload` with the operation's parser above and
   run the **conditional mutation**, on `tx`. A zero-row result rolls back as
   stale, **with one exemption**: for the **already-deleted `DELETE`** case of
   the tombstone table, zero rows is the *expected* outcome, because no entity
   mutation is performed at all. That case settles **only when step 3 confirmed
   both `expectedServerVersion` and `expectedDeleted` still match**, so the
   exemption cannot mask a genuine race — it is reached only after the reviewed
   state has been re-verified inside the transaction.
   `SERVER_WINS` **mutates nothing** — see §Decision 3's
   `SERVER_WINS` boundary below.
5. **Re-read the row on `tx`** and **commit**. The conflict resolution and, for
   `CLIENT_WINS`, the entity mutation commit together — one or neither.

**Typed response contract.** The endpoint answers a **stable machine-readable
`outcome`**, never prose. Every non-404 outcome carries `current`, the
**resulting current, full, owner-scoped, unredacted authoritative row** with its
`version` and `deleted` flag, read at step 5 inside the same transaction — never
`serverSnapshot`, never the stored `clientPayload` (A-3).

| `outcome` | HTTP | Body | Client behaviour |
|---|---|---|---|
| `RESOLVED` | **200** | `resolution`, `current { row, version, deleted }` | Run T3: apply `current`, drop the parked op, mark the outbox `SETTLED` |
| `ALREADY_RESOLVED_SAME_CHOICE` | **200** | identical shape to `RESOLVED` | Identical to `RESOLVED` — this is the replay path that lets a client which lost the first response still settle (§Decision 4) |
| `STALE_COMPARISON` | **409** | `current { row, version, deleted }` | Refresh the local comparison snapshot **and** `expectedDeleted`, clear the prior choice and outbox attempt, return the conflict to undecided, require re-review (§Decision 10) |
| `RESTORE_UNSUPPORTED` | **409** | `current { row, version, deleted }`, no reason string | Run **T1′** (§Decision 6): record the code, block `RESOLVED_LOCAL_WINS`, clear the uncommitted choice so the conflict is decidable again, and offer `SERVER_WINS` only, rendering the localized `restore-not-possible` copy keyed off this code. The conflict stays `PENDING` and stays counted |
| `ALREADY_RESOLVED_OPPOSITE_CHOICE` | **409** | `resolution` — the standing decision — **plus `current { row, version, deleted }`** | The requested choice is refused, but the conflict is **settled to the standing resolution**: run T3 against `current`, drop the parked op, and mark the outbox `SETTLED`. The user is told which version won |
| — | **404** | none | Unknown conflict id **or another owner's**. Existence is never disclosed, so cross-owner and not-found are indistinguishable |

Two boundaries this fixes explicitly:

- **These codes are endpoint-specific and live in the resolve response**, not in
  `SYNC_ERROR_CODES` and not in the `/sync/push` result. That constant is
  unchanged (`sync.types.ts:71-84`), the push wire shape is unchanged, and the
  mobile push worker needs no modification — the earlier "no new error code, no
  wire change" statement was about `/sync/push` and stays true. **A new
  endpoint's own response contract is not a change to an existing one.**
- **No server-authored user-facing string is ever returned.** `RESTORE_UNSUPPORTED`
  in particular is a code the client maps to EN/ES copy it owns, keeping the
  no-raw-server-text rule of `.ai/19_COPY_DECKS.md` §Copy rules intact.

**Every 409 leaves the server state exactly as it was**: `STALE_COMPARISON` and
`RESTORE_UNSUPPORTED` abort the transaction, so the conflict claim is rolled
back and the conflict is genuinely still `PENDING`;
`ALREADY_RESOLVED_OPPOSITE_CHOICE` never opened a mutation at all.

**No 409 is a dead end.** Each names its next step:
`STALE_COMPARISON` → re-review; `RESTORE_UNSUPPORTED` → choose `SERVER_WINS`
(§Decision 6's recovery transition); `ALREADY_RESOLVED_OPPOSITE_CHOICE` →
**settle to the standing resolution**. That last one matters: refusing the
opposite choice *and* withholding the authoritative row would leave the conflict
permanently counted and un-retryable, which is exactly the stuck state
§Decision 6 exists to prevent. First-choice-wins is preserved — the standing
decision is not overturned — while the loser still converges.

**`SERVER_WINS` concurrency boundary.** It writes nothing, so it needs its own
guarantee that the row it returns is the row the user actually chose. Two rules:

- The read at step 2 and the re-read at step 5 happen **inside the `Serializable`
  transaction**, so neither can observe a torn or mid-write state.
- It **settles only when `current.version === expectedServerVersion`** — the
  exact version the user reviewed. A legitimately newer version is **not**
  settled on the user's behalf; it is returned as the stale outcome's payload
  (§Decision 10) so the user re-reviews the content they would be keeping. This
  is the conservative reading of "the row selected by the user": choosing "keep
  the server version" is choosing *that* content, not whatever arrives later.

**The transaction-aware contract this requires — larger than the previous
revision claimed.** The previous revision said "tx-aware `apply` plus an optional
reader"; A-15 shows that is not sufficient, because `apply()` is not reusable and
the mutation must carry its own predicate. The honest inventory:

| Change | Shape | Scale |
|---|---|---|
| `EntitySyncHandler.getServerState` | accepts the required `SyncTx`; no fallback to the root client exists on the public path | **15 handler classes** (13 registered public + 2 dormant medical) |
| **New** `EntitySyncHandler` **resolution method** | performs the per-operation semantics above as a **conditional mutation** carrying owner + expected version, tx-aware, returning the affected-row count. **This is new behaviour, not a wrapper over `apply()`** | **13 public-V1 handlers**; an entity without it is **unsupported** (§Decision 12) |
| **New** `EntitySyncHandler` **owner-row reader** | owner-scoped **unredacted** current row, the wire shape `pullChanges` already produces (e.g. `bodyWeightToWire`), tx-aware | **13 public-V1 handlers**; same fail-closed rule |
| Repository ports | public resolve methods take the required transaction client, **and every public existing-row `UPDATE` / `DELETE` mutation gains the owner + expected-version predicate** (`updateMany`) in place of `where: { id }`. **`CREATE` stays an insert** and gains no predicate | **9 ports/adapters total**: 7 public-V1 + 2 dormant medical; shared with `/sync/push` |
| `EntitySyncHandler.apply` | tx-aware **and** its return type changes `Promise<void>` → `Promise<ApplyOutcome>`, so a late zero-row result reaches `SyncService` as a normal conflict instead of a dropped rejection | **15 handler classes** |
| `SyncService.processOperation` | opens a **per-operation transaction**; threads `tx` through the idempotency probe, `getServerState`, `apply`, `recordConflict` and `recordOutcome` — the last two re-signatured off the root client; adds the `STALE` → re-read → `recordConflict` branch. No new `SYNC_ERROR_CODES` value, no `/sync/push` wire change | **5 call sites + 2 private helpers** |

**No Prisma migration is required** — `SyncConflict` already carries `userId`,
`status`, `resolvedBy` and `resolvedAt` (A-2), and `version`, `deleted_at` and
`deleted_by` already exist on every synchronized entity. The cost is a **code
refactor touching the shared write path**, which is materially larger than a new
endpoint, and it is the dominant work item in this ADR.

- **Ownership first.** Every read and write filters on the JWT subject. A
  conflict id belonging to another user answers **404**, never 403 — existence is
  not disclosed.
- **Status mapping is total.** Server `RESOLVED_CLIENT_WINS` ⇄ local
  `RESOLVED_LOCAL_WINS`; server `RESOLVED_SERVER_WINS` ⇄ local
  `RESOLVED_SERVER_WINS`. The two vocabularies differ only in the first term and
  no third value is introduced on either side.
- **`MERGED` is not offered.** Declared in both enums, produced by nothing
  (A-12); ADR-P012 forbids automatic merge. The enum value stays reserved.

#### 4. First-choice-wins, via a conditional claim

**Retraction.** The first draft called `resolveConflict()` idempotent. It is
not: `UPDATE sync_conflicts SET status = ?, resolved_at = ? WHERE id = ?`
(`sync-conflicts.ts:37-47`) is unconditional, so a later opposite call replaces
the earlier decision. Both sides must guard the transition.

**Server**, as the transaction's first statement, following ADR-P029's precedent
at `email-verification.service.ts:337`:

```
UPDATE sync_conflicts
   SET status = <choice>, resolved_by = <subject>, resolved_at = now()
 WHERE id = :id AND user_id = <subject> AND status = 'PENDING'
```

**The affected-row count is the decision.** One row means this call won the
claim. Zero rows means it did not, and the caller **must** branch on that rather
than assume success — it then re-reads the row to distinguish the cases below.

**Local:** the same guard on the local row. The existing unconditional primitive
is **superseded**; it must not be reused as-is.

| Retry | Behaviour |
|---|---|
| **Same choice, already resolved** | Treated as success — the row is already in the requested terminal state. The response re-reads and returns the current authoritative row, so a client that lost the first response can still settle |
| **Opposite choice, already resolved** | **Refused** with a typed outcome naming the standing resolution **and carrying the authoritative row**, so the loser settles to the decision that won. The first choice stands — last-write-wins on the *decision itself* would reintroduce exactly what the state forbids — but the refusal is not a dead end (§Decision 3's response table) |
| **Conflict not found, or another user's** | `404` |

#### 5. Idempotency and repeated actions

**`correlationId` is correlation metadata only, not an idempotency key.** The
previous draft called it one; nothing persisted or enforced it, and no unique
constraint exists to make it enforceable. It is optional, appears only in audit
metadata (§Decision 11), and **no behaviour depends on it**. Introducing a real
idempotency-key table was rejected as unnecessary given the conditional claim.

**The conditional claim of §Decision 4 is the idempotency mechanism**, and it is
sufficient by construction: the transition can succeed at most once, so a replay
either observes its own committed outcome (same choice → success) or is refused
(opposite choice). No unique key, no new column, no new table.

Double-tap, re-mount, re-entry and app restart are all safe: the control is
disabled once dispatched for that conflict, and the screen **re-reads persistent
state** rather than caching a decision in component state.

#### 6. Atomic boundaries and the chosen-but-unsettled lifecycle

**The lifecycle must be persistent, visible, retryable and countable.** A choice
recorded but not yet settled cannot vanish — which the first draft's did, since
`listPendingConflicts()` filters `status = 'PENDING'`.

**Local migration 006 extends `sync_conflicts`** with a durable, per-user
**resolution outbox** (the same migration that adds scoping — §Decision 8).
Because a shipped migration is immutable (`.ai/04_DATABASE.md`), **slice C-1
pre-provisions these columns as dormant schema**; **C-4 owns every behaviour
that reads or writes them** (T1 / T3 / T1′, `listUnsettledConflicts`, retry).
All are nullable or defaulted, so C-1 writes conflicts without mentioning them:

| Column | Purpose |
|---|---|
| `user_id` | Owner scoping (§Decision 8) |
| `chosen_resolution` | The user's decision, recorded the instant it is made; `NULL` until then |
| `chosen_at` | When it was made |
| `settlement_status` | `NULL` before a choice, then `PENDING` / `IN_FLIGHT` / `FAILED` / `SETTLED` |
| `settlement_attempts`, `next_attempt_at`, `last_error` | Retry bookkeeping, reusing the existing `backoff.ts` policy |
| `last_failure_code` | The last stable endpoint outcome code that blocked settlement — e.g. `RESTORE_UNSUPPORTED`. Keyed to localized copy; never a server string |
| `blocked_resolution` | A choice the server has refused for this conflict, so the surface stops offering it (T1′) |

`status` keeps its existing meaning — the **authoritative** resolution state,
moved only on server confirmation. `chosen_resolution` + `settlement_status`
carry the in-between. A new **`listUnsettledConflicts()`** returns rows that are
`status='PENDING'` **or** not yet `SETTLED`, and **the dashboard count uses
that**, so the number never drops until the round trip completes.

**No ninth canonical state.** Chosen-but-unsettled renders with the existing
**Pending sync** treatment (`info`, reassuring — the choice is safely stored);
still-undecided conflicts keep **Conflict** (`warning`). It is a **content
condition inside the ready arm**, exactly as `.ai/20_PROGRESS_NONVISUAL.md`
treats 0/1-point series. The eight canonical states stand unchanged.

**Two transactions, and one best-effort write between them:**

| Step | Boundary | Contents |
|---|---|---|
| **T1** | local `inTransaction` | Record the choice: write `chosen_resolution` + `chosen_at`, set `settlement_status='PENDING'`, **guarded on `chosen_resolution IS NULL`** so a double-tap cannot overwrite a standing choice |
| **T2** | server `$transaction` | The single resolution transaction of §Decision 3: conditional claim → current-state read → stale check → `CLIENT_WINS` apply → commit |
| *audit* | **outside T2, after commit** | One best-effort `SYNC_CONFLICT` write (§Decision 11) |
| **T3** | local `inTransaction` | Apply the outcome: apply the returned authoritative row via `applyServerChange`, **remove the parked queue op**, set local `status` from the server's, and set `settlement_status='SETTLED'` |
| **T1′** | local `inTransaction` | **Recovery transition** — see below. Runs *instead of* T3 when T2 answered `RESTORE_UNSUPPORTED` |

**T3 is a single local transaction for both choices**, because the server has
already settled `CLIENT_WINS` — the returned row *is* the applied result. Nothing
is enqueued.

**T1′ — the `RESTORE_UNSUPPORTED` recovery transition.** T1's
`chosen_resolution IS NULL` guard would otherwise make the rejected choice
permanent, contradicting the response's own instruction that the user may now
choose `SERVER_WINS`. One local transaction resolves that:

1. record the stable failure code in `last_failure_code` and the attempt in
   `settlement_attempts` / `last_error` — **history is kept, not erased**;
2. set **`blocked_resolution = 'RESOLVED_LOCAL_WINS'`**, so the surface offers
   exactly `SERVER_WINS` from now on;
3. **clear `chosen_resolution`, `chosen_at` and `settlement_status`**, returning
   the conflict to *undecided* and re-arming T1.

**Guarded so it cannot weaken first-choice-wins**, which governs decisions the
**server has committed**. T1′ is permitted only `WHERE status = 'PENDING' AND
settlement_status <> 'SETTLED'` — and the server reaching `RESTORE_UNSUPPORTED`
aborted its transaction, so the conflict provably *is* still `PENDING` there. A
choice the server never committed was never a decision; superseding it is not
overturning anything. Once a server resolution has committed, T1′ can no longer
match and the standing decision is untouchable.

Migration 006's outbox therefore also carries **`last_failure_code`** and
**`blocked_resolution`** (both nullable) alongside the columns listed above.

Failure behaviour, exhaustively:

- **Crash or loss between T1 and T2** — a durable, visible, retryable
  chosen-but-unsettled row. Retry re-sends the same choice; §Decision 4's
  same-choice path makes that safe.
- **Crash between T2 and T3** — the server has settled but the client has not
  applied. Retry re-sends the same choice, receives the same authoritative row,
  and runs T3. **This is why the same-choice retry must return the row rather
  than a bare acknowledgement.**
- **Crash inside T1, T2 or T3** — rolled back by its own transaction.
- **Network/5xx** — `settlement_status='FAILED'` with `last_error` and a backoff
  `next_attempt_at`; the row stays counted.
- **App restart at any point** — state is entirely in `sync_conflicts`; the
  screen re-reads it.

#### 7. Offline behaviour and connectivity

| Step | Needs network? |
|---|---|
| List conflicts, review both sides | **No** — both payloads are local (A-2) |
| **Record the choice** (T1) | **No** — it lands in the durable outbox |
| Settlement (T2 → T3) | **Yes** |

**Offline review and choice are preserved**, and they are safe *only because* the
outbox of §Decision 6 gives the decision a persistent, retryable lifecycle that
survives restart. Without that outbox this ADR would instead require connectivity
to submit; the two are a package and the outbox must not be dropped while keeping
the offline claim.

The screen states the condition honestly and must **not** present a chosen
conflict as gone before settlement.

#### 8. Per-user scoping of all three local sync tables — **prerequisite, frozen**

**All three tables gain `user_id` and every accessor becomes owner-scoped.**
Wipe-on-sign-out is **rejected**, not offered as an alternative: `signOut()`
preserving the database is an established contract, and wiping would discard a
user's un-synced offline work — trading a confidentiality bug for a data-loss
bug.

| Table | Change |
|---|---|
| `sync_queue` | `+ user_id TEXT REFERENCES local_user(id)`; index `(user_id, status, next_retry_at)`; `peekReady`, `hasPendingOpFor`, `listParkedEntityIds`, `countByStatus` and every marker scoped |
| `sync_conflicts` | `+ user_id TEXT REFERENCES local_user(id)`, plus the outbox columns of §Decision 6; index `(user_id, status)`; all reads scoped |
| `sync_state` | `+ user_id TEXT NOT NULL`; **primary key `entity_type` → `(user_id, entity_type)`**. Requires a table rebuild (SQLite cannot alter a primary key in place), which the migration does as create-new → copy-nothing → drop-old → rename |

**Quarantine is `user_id IS NULL`, and that is structurally unmatchable.** Every
scoped read is `WHERE user_id = :sessionUserId`, and in SQL `NULL = <anything>`
is never true — so a quarantined row **cannot** be returned to any authenticated
session, by the semantics of the comparison rather than by a naming convention.
This is why NULL was chosen over a sentinel string: a sentinel is only
unmatchable by convention, and it would additionally violate the FK. NULL is
**FK-legal** — `PRAGMA foreign_keys = ON` is set (`database.ts:15`), and SQLite
does not enforce a foreign key when the child column is NULL — so the reference
to `local_user(id)` can be declared without excluding quarantined rows.

**Fail-closed migration and backfill (local migration 006):**

- **Attributable rows** — a `sync_queue` / `sync_conflicts` row is matched on
  **`entity_type` AND `entity_id`**, against a static map from each entity type
  to its table *and that table’s owner column*. An `id` is unique only within a
  table, so `entity_id` alone could borrow an unrelated row’s owner; and the
  owner column is not uniformly `user_id` — `exercises` is a catalog table owned
  through `created_by`. A row resolving to exactly one owner is backfilled with
  it.
- **Ambiguous, orphaned, owner-less or unknown-type rows** — no match, a match
  under more than one owner, an unrecognised `entity_type`, or a matched row
  with no owner (a built-in exercise) — get `user_id = NULL`. **Never guessed.**
  They are invisible and un-pushable, and **retained indefinitely**
  (§Decision 14).
- **`sync_state` cursors are not backfilled to any user.** A cursor is a claim
  about what a user has already seen, and the existing global rows cannot be
  attributed. Every `(user_id, entity_type)` cursor **initialises at 0**, which
  is safe by construction: a from-scratch pull re-applies rows the client already
  has (`INSERT OR REPLACE`) and the `hasPendingOpFor` guard — **with BUG-014
  fixed** — protects un-pushed local edits. Because no cursor row is ever
  quarantined, `sync_state.user_id` is `NOT NULL` and its composite primary key
  never contains a NULL.
- The migration runs inside the existing atomic runner
  (`migrations/index.ts` `runMigrations`, `PRAGMA user_version` + the
  `migrations` audit table), so it applies whole or not at all.
- **Never edit migrations 001–005** (`.ai/04_DATABASE.md`); 006 is additive.
- **Migration 006 is now taken.** C-1 ships it, so it is a shipped migration and
  immutable. The next local schema change — including the Wellness Safety
  Profile contract (ADR-P017 **W-1**) — must use **007** or later. W-1 must not
  extend 006 even though both are additive.

##### Decision 8 addendum — the session boundary scoping depends on

Per-user SQL is necessary but not sufficient: it is only as good as the
`userId` handed to it. Every session operation awaits the network or
SecureStore, so another account can become current mid-flight, and the
following were all reachable before C-1:

| Operation | Failure without the boundary |
|---|---|
| `refreshTokens` | `{ ...currentSession, ...rotated }` re-read the global after the await, pairing the **new** account's user with the **old** account's tokens; a 401 for the old token signed the new account out |
| Token persistence | Three independent SecureStore keys, rotation writing only the two token keys — a mixed identity/token triple survived a restart, and "the next rotation repairs it" is false because a restore rebuilds the mismatch first |
| `refreshUser` | `GET /auth/me` for A merged onto whatever tokens were current, renaming the account actually signed in |
| `restoreSession` | A slow restore overwrote a newer, explicit authentication |
| `signOut` / `deleteAccount` | A captured account's completion signed out — or wiped the database of — its replacement |
| `resetPassword` | An unconditional clear signed out an account that authenticated during the reset |
| Every user-scoped store | A load or write started as A published A's rows into the shared Zustand state B renders from; and after a switch a store still held A's rows with no async step to guard |

Five mechanisms close it, and all five are required:

1. **Immutable snapshot.** `requireSessionSnapshot()` captures user id and both
   tokens from one session object, so they can never be recombined. Callers pass
   the snapshot down and never re-read the session per step. The capture holds a
   frozen **copy** of the user: `readonly` is compile-time only, and freezing
   the wrapper alone would leave a shared `user` reference through which a
   holder of the live session could retarget an in-flight operation.
2. **Generation guard.** `generation` increments on every transition;
   `isSessionCurrent(snapshot)` compares generation **and** owner. A stale
   operation abandons — it mutates no memory, storage, SQLite or store state.
3. **Serialized mutations.** Persist-and-publish runs inside a session lock, so
   a check and the write it guards cannot be split. Checking before an `await`
   is not protection: the replacement lands *during* the await. Intent
   reservations (mechanism 4) queue on this same mutex, so ordering intents and
   ordering writes are one ordering rather than two. Network calls stay outside
   the lock so a slow refresh cannot block a sign-in.
4. **Explicit-auth intent, linearized with persistence.** Generation orders
   session *transitions*, which is not enough for two overlapping
   `signIn`/`signUp` calls: neither has published, so neither is stale by
   generation, yet only the user's latest intent may win. `authIntent` is a
   separate monotonic epoch, and every `signIn`, `signUp` and `signOut`
   **reserves it through the same session lock** (mechanism 3) before its network
   request begins: the mutex acquisition is that intent's linearization point.
   Once a commit has entered its locked persist-and-publish section, no newer
   intent can therefore be accepted until the whole transaction finishes, which
   is what makes a single check at the top of the section sufficient — a write
   issued below it cannot be orphaned by a supersession arriving mid-write.
   Claiming the epoch synchronously outside the lock was not enough: an attempt
   could pass its check, begin its SecureStore write, be superseded, return
   `superseded`, and still leave its bytes on disk for a restart to restore. An
   already-issued SecureStore write cannot be recalled, so the guarantee is
   ordering, not cancellation. A superseded attempt writes nothing, publishes
   nothing, exposes no `Session`, and — crucially — does **not throw**, so a
   stale credential banner cannot appear over a signed-in account. It resolves to
   the typed `AuthAttemptOutcome` `superseded` instead. Because that outcome does
   not say *why* the attempt was replaced — a newer submission, or an external
   sign-out — the sign-in screen clears its loading state by submission
   ownership rather than by outcome; keying it to the outcome stranded the
   spinner whenever the supersession came from outside the screen. A restore
   reserves no intent but checks the epoch, so an explicit sign-in beginning
   mid-restore wins.
5. **One versioned envelope.** The whole session is a single SecureStore key
   (`auth.session.v1`), written atomically with respect to the identity it
   carries. There is no token-only write left, so no partial state to repair.
   Reads are fail-closed: unparseable, unknown-version or incomplete state is
   erased and reported as no session, never reconstructed. Every `AuthUser`
   field is validated — non-empty id/email/username, `role` exactly `USER` or
   `ADMIN`, `phone`/`avatarUrl` string-or-null, `emailVerifiedAt`
   absent/string/null — and the result is a copy, so parsed JSON is never
   aliased and an out-of-range `role` cannot reach an RBAC check.

**Legacy keys are never migrated.** A *complete* pre-C-1 triple is not evidence
of a coherent session: the implementation that wrote those keys rotated tokens
independently of the user record, so a triple whose tokens belong to A and whose
user is B parses exactly like a genuine one, and nothing stored ties them
together. If there is no valid envelope and **any** legacy key is present, every
session key is deleted and the user signs in again. A valid envelope stays
authoritative, with remnants purged best-effort beside it.

Sign-out still preserves per-user SQLite data (this Decision), but the
transition invalidates every outstanding snapshot and resets the session-bound
stores, so the signed-out account's data is never shown to the next one.
Account deletion applies only to the captured account: if another account
became current, the local erasure is withheld rather than destroying the
replacement's data. A **password reset** clears local session storage only when
this device was signed out as the reset began and is still signed out under the
same intent: an emailed reset token proves nothing about which account is
signed in here, so it must never sign out an unrelated session.

#### 9. `GET /sync/conflicts` — reconciliation, and the cross-device boundary

The endpoint has **two bounded parts**, because a `PENDING`-only list cannot by
construction tell a client that one of its local rows was **resolved elsewhere** —
a resolved conflict is simply absent, which is indistinguishable from "never
existed here".

| Part | Contract |
|---|---|
| **Pending set** | All of the owner's server-side `PENDING` conflicts, cursor-paged and bounded like `PullQueryDto`. Detects conflicts the local store never recorded or has lost, and gives the count an authoritative source |
| **Status reconciliation** | An optional `ids` query parameter — the client's locally-known **unsettled** conflict ids, `@IsUUID({ each: true })` and `@ArrayMaxSize` bounded exactly as `PushSyncDto` bounds its batch. For each id the response returns its **current status only**, *including* the resolved ones, so a locally-unsettled row the server has already settled is positively identifiable. **It returns no entity data** |

**Two rules govern what a client may do with that, and both matter:**

- **Absence is never interpreted.** A conflict id missing from the pending set is
  **not** treated as resolved. Without this the client would silently close rows
  for any id the server merely paged past.
- **A status alone never closes a local conflict.** Knowing the server resolved a
  conflict says nothing about the **entity row**, which on this device may still
  hold the losing values. Marking the conflict settled on that basis would leave
  the data stale while the surface claimed it was reconciled — the precise
  failure this endpoint exists to detect.

**Frozen: an explicit resolved status is a *trigger*, not a settlement.** It
tells the client to run the guaranteed **`POST …/resolve` replay** with its
recorded choice; that response carries `current { row, version, deleted }`, and
**T3 then applies the row, removes the parked operation and marks settlement
atomically** (§Decision 6). Until T3 commits, the conflict stays **unsettled and
counted**.

This keeps **one** settlement path and **one** source of authoritative rows. The
alternative — widening the `ids` result to carry `current` per resolved id — was
rejected: it duplicates the authoritative-row contract in a second endpoint,
turns a cheap status probe into a data-bearing response subject to the same
allow-list and redaction rules as the resolve response, and creates a second way
to reach T3 that must then be kept in step with the first.

So the reconciliation part is a **latency optimisation, not a recovery path**: a
client that never calls it still converges, because the same-choice replay
returns `ALREADY_RESOLVED_SAME_CHOICE` — or `ALREADY_RESOLVED_OPPOSITE_CHOICE` —
**with the authoritative row**. §Decision 3's response table is the guaranteed
path; this endpoint only tells the client *when* to walk it.

**`CLIENT_WINS` is available only on the device that holds the retained
operation.** A conflict raised by another device leaves *that* device holding the
unredacted payload; this device has only the server's **redacted** `clientPayload`
(A-3), which must never be replayed. The client therefore joins the server list
against its own local `sync_conflicts` / parked `sync_queue` rows by conflict id
(A-2 makes them joinable) and classifies each:

| Case | Presentation |
|---|---|
| Locally backed — a parked op with its payload is present | Fully reviewable; **both** choices offered |
| **Remote-origin** — no local parked op | Listed as **not resolvable on this device**, with server-side metadata only (entity kind, versions, age). **Neither** choice is offered |
| Server reports it **resolved** via the reconciliation part, local shows unsettled | **Not closed by the status.** The status triggers the `POST …/resolve` replay; the conflict stays counted until that response's `current` is applied and **T3** commits. No choice is offered in the meantime. Reached only from an **explicit** status, never from absence |

**`SERVER_WINS` is deliberately not offered for a remote-origin conflict either**,
even though it needs no payload: the pending local edit lives in the *other*
device's queue, so resolving the server row here would neither remove that edit
nor stop it being re-pushed. Offering a choice whose effect cannot be delivered
would be worse than declining it. The honest instruction is to resolve it on the
device that made the edit, and the copy family of §Decision 15 includes that
sentence.

#### 10. Optimistic concurrency and completable stale recovery

**Comparison is always against the request's `expectedServerVersion`**, never
forever against the immutable original `conflict.serverVersion` — that was the
first draft's defect, which made stale conflicts permanently unresolvable.

**Stale sequence, end to end:**

1. T2 reads the current server version and compares it with
   `expectedServerVersion`. **The conditional mutation of §Decision 3 is the
   second line of defence**: even if the row moves after the read, the
   `version = :expectedServerVersion` predicate affects zero rows and produces
   the same outcome, so no window exists in which a stale resolution can commit.
2. On mismatch — from either the explicit check or a zero-row mutation — it
   **rolls back**: the conflict stays `PENDING`, nothing is applied, no
   resolution is recorded. It answers a typed **stale-comparison** outcome
   carrying the **current authoritative row and version**.
3. Locally, in one transaction, the client **replaces the pending comparison**:
   `server_payload` ← the returned row, `server_version` ← the returned version,
   and **clears `chosen_resolution`, `chosen_at` and the outbox attempt** back to
   un-chosen.
4. The conflict returns to **undecided** and the user is required to **review
   again**. Nothing is auto-chosen on their behalf.
5. The next resolve request carries the **refreshed** `expectedServerVersion`,
   so it **can succeed** — the loop terminates as soon as no third party
   intervenes between review and submission.

**Why refreshing the pending comparison does not falsify history.** The local
row's `base_version` — the client's original base at the time of the divergence —
is **never rewritten**, and the authoritative historical record is the **server's
`SyncConflict` row**, whose `clientVersion`, `serverVersion` and `createdAt` are
written once at detection (`sync.service.ts:170-181`) and are **never updated by
this design**. The local `server_payload` / `server_version` are, by their role, a
*working comparison snapshot* for a decision that has not yet been made — not an
archival record. Refreshing them changes what the user is being asked about; it
does not alter what was recorded to have happened.

Remaining rules:

- Keep-local re-enters version-guarded application inside T2; it is not a force
  write.
- A conflict is **locally stale** when its `entity_id` no longer has a parked op,
  or the local row already reads `'synced'` at `server_version`. Such rows are
  shown as **already settled** and offer no choice; they are closed only when the
  local row demonstrably matches the server, and otherwise left `PENDING` and
  reported. **Nothing is inferred about which side won when the evidence does not
  say.**
- **Version numbers are never rewritten locally** to force an outcome.

#### 11. Audit — one best-effort write, after the commit

`SYNC_CONFLICT` is emitted through the existing `AuditService.record` — **no
schema change** (A-12). It is attempted **once, after T2 commits**, and
**outside** it.

**This is stated plainly because the two properties are incompatible.**
`AuditService.record` swallows its own failures (`audit.service.ts:39-44`) by
deliberate policy — "losing one audit row is preferable to blocking a login". A
best-effort write cannot sit inside an atomic transaction that must not roll back
on its failure. So: the mutation is atomic, and the audit is a separate
best-effort follow-up. **The audit row may therefore be absent for a resolution
that genuinely happened**, and no integrity claim in this ADR depends on its
presence.

The audit is attempted only on the call that **won** the conditional claim, so a
same-choice retry does not write a second row.

Metadata is operational only, enumerated so it cannot drift into payload
territory:

```
{ resolution, clientVersion, serverVersion, expectedServerVersion, correlationId? }
```

plus the entry's own `userId`, `deviceId`, `entityType` and `entityId` columns.
**Never** included: any payload or payload fragment, field values, free text,
food names, dates of health events, or any PII.

#### 12. Unsupported entities and unsupported conflict kinds

Fail **visible and closed**, never silent:

- **No presenter, or no tx-aware owner-row reader (§Decision 3), for an entity
  type** → the conflict is **listed** with its kind and dates and marked **not
  resolvable in this version**, with no choice offered. Never hidden, never
  auto-resolved, never rendered as raw JSON.
- **Remote-origin conflicts** → not resolvable on this device (§Decision 9).
- **Catalog-revision parks (A-8)** are **not** conflicts and are excluded. They
  keep BUG-007's distinct "Action needed" treatment, whose remedy is
  remove-and-re-add in Food Log. The screen discriminates on the queue row's
  `last_error` via `listParkedEntityIds`, **never** on the entity row's
  `sync_status`.
- **Quarantined legacy rows** are unmatchable by every session (§Decision 8) and
  are never listed.
- **Medical entity types** are unreachable (A-1) and, if a row ever appeared, are
  treated as unsupported. **Nothing here reactivates the medical domain**
  (ADR-P017).

#### 13. Implementation slices — prerequisites first

Sequenced so no prerequisite could ship after the UI. **Acceptance of this ADR
authorized the architecture, not these slices**, and each was approved in turn.
**C-0 … C-7 are all implemented** as of 2026-09-15.

> **Reading these records.** Each Slice Implementation Record below is a
> **point-in-time** account of one slice, kept as written. Their status clauses
> describe the moment they were authored, not today. **Current state: ADR-P030
> C-0 … C-7 are all implemented and BUG-012 is Done (2026-09-15, PR #155,
> merged `d498658`).**

### Slice C-2 Implementation Record — Atomic Conditional Push

**Implemented 2026-09-11.** `/sync/push` now opens one transaction per queued
operation. Its idempotency probe, owner-scoped state read, entity mutation,
late-race re-read, conflict row and terminal operation row share that client and
commit together. Handler/domain failures are classified only after rollback;
typed Prisma transaction-lifecycle failures (`P2028`, `P2034`) remain
request-level failures so the mobile queue retains and retries the batch.

Every public-V1 existing-row write re-asserts owner, expected version and the
applicable tombstone state through `updateMany`. The Wellness Safety Profile's
existing singleton revive path is the deliberate exception to a literal
`deleted_at IS NULL` clause: it still predicates owner + version and clears the
tombstone in the same conditional write, preserving W-2's shipped recreate
semantics without reopening the race. All 13 public-V1 creates use static,
entity-owned, tagged-template inserts with `ON CONFLICT (id) DO NOTHING`; only
a primary-key collision becomes `STALE`, while business constraints still
throw. Database-owned `created_at`, `version` and trigger-assigned `sync_seq`
remain omitted; required application-owned `updated_at` is explicit.

The implemented inventory is **15 handler classes in 14 files** and **9
repository ports/adapters**. The 13 registered public-V1 handlers receive the
two C-3 prerequisite resolution seams; the two unregistered medical handlers
receive transaction threading only and remain unsupported for resolution. This corrects
the pre-implementation estimate of 14 handlers / 5 ports without reactivating
the medical domain.

Regression coverage proves per-operation rollback and batch isolation,
same-`opId` convergence, overlapping UPDATE/UPDATE and UPDATE/DELETE races,
late CREATE primary-key conflict persistence, business-constraint
classification, all 13 raw/Prisma field-equivalence cases (including defaults,
`updated_at`, `sync_seq` and pull ordering), the already-deleted DELETE no-write
rule, and the absence of unsafe or dynamically targeted raw SQL. C-2 adds no
endpoint, DTO, schema, migration or client wire change. **BUG-012 was still
Open at this slice; C-4 was the next prerequisite.**

### Slice C-3 Implementation Record — Server Resolve Contract

**Implemented 2026-09-11.** The owner-scoped `GET /sync/conflicts` list and
`POST /sync/conflicts/:id/resolve` endpoints are live in the API contract. The
list is cursor-paged over the owner's `PENDING` conflicts and optionally
returns status-only results for up to 100 locally-known ids; absence and a
resolved status never settle a client row. The resolve route uses a first
conditional claim inside a `Serializable` transaction, checks both reviewed
version and tombstone state, applies the retained operation through the
entity-owned conditional mutation, re-reads the authoritative row, and commits
the conflict and mutation together. Same-choice replay is idempotent,
opposite-choice replay carries the standing decision and row, and stale and
restore-unsupported paths roll back to `PENDING`. Audit is attempted once,
best-effort, after a winning commit, with operational metadata only.

The request DTO forbids mutation fields for `SERVER_WINS`, requires a complete
retained representation for `CREATE` where the entity contract needs it, and
maps entity parser failures to a generic 400 boundary without leaking payload
content. Medical handlers remain unsupported and dormant. C-3 adds no schema,
migration, dependency, mobile, local-outbox or UI change.

Regression coverage is in `api/test/sync-conflict-resolution.e2e-spec.ts`:
14 tests cover authentication and validation, owner isolation, paging and
status-only reconciliation, all typed outcomes, complete CREATE and partial
UPDATE semantics, deletes/restores/tombstones, audit cardinality, and
resolution-versus-push plus same/opposite-choice concurrency.

### Slice C-4 Implementation Record — Local Resolution Service and Outbox

**Implemented 2026-09-14.** The dormant resolution-outbox columns migration 006
pre-provisioned are now live, and every transition that touches them is a
**guarded conditional update whose affected-row count is the decision**
(§Decision 4). No migration, schema, server, endpoint, dependency, route,
screen or copy change: the slice is a repository/application addition only.

**T1** records the choice in one local transaction, guarded on owner, conflict
id, an authoritative `PENDING` status and `chosen_resolution IS NULL`, so a
double tap loses the claim instead of replacing a standing decision. It needs
no network (§Decision 7) and a resolution the server has already refused is
rejected by the store, not merely hidden by a surface.

**Settlement** drains the outbox through the existing `backoff.ts` policy:
`PENDING`, or `FAILED` whose backoff elapsed, claimed to `IN_FLIGHT` under a
guard so one choice cannot be sent twice. Network and 5xx failures record
`FAILED` with an incremented attempt count, a deterministic
`next_attempt_at` and a **client-authored** diagnostic (`http_503`,
`network_error`) — never server prose. A process that dies mid-attempt leaves
`IN_FLIGHT`, which the next pass releases, so a restart always resumes.

**T3** is one owner-scoped local transaction for `RESOLVED`,
`ALREADY_RESOLVED_SAME_CHOICE` and `ALREADY_RESOLVED_OPPOSITE_CHOICE`: it
applies the returned authoritative row through the entity's existing applier,
removes the parked operation, moves the authoritative `status` and marks the
outbox `SETTLED`. All four or none — a lost transition aborts the transaction
and rolls the applied row and the removal back with it. **Nothing is ever
enqueued.** The opposite-choice outcome converges to the server's standing
decision using the row that answer carries, so first-choice-wins is preserved
without leaving the loser stuck.

**`STALE_COMPARISON`** atomically replaces `server_payload` and
`server_version`, clears the choice, its timestamp and the outbox attempt, and
returns the conflict to undecided — it never settles, and `base_version` is
never rewritten. The reviewed tombstone state is re-derived from the refreshed
snapshot, so version, row and `expectedDeleted` cannot disagree.
**`RESTORE_UNSUPPORTED`** runs **T1′**: the stable code and the attempt are
kept, `RESOLVED_LOCAL_WINS` is blocked, the uncommitted choice is cleared, and
the conflict is re-armed with `SERVER_WINS` as the only remaining option —
guarded on `status = 'PENDING' AND settlement_status <> 'SETTLED'` so a
committed server decision can never be overturned.

**Status reconciliation** treats absence as proof of nothing and an explicit
resolved status as a **trigger only**: it arms the guaranteed resolve replay and
changes no entity row and no authoritative status. Only the resolve response
plus T3 settle anything.

**`listUnsettledConflicts()`** returns rows whose authoritative status is still
`PENDING` **or** whose settlement has not reached `SETTLED`, and the dashboard
count now reads that set, so the number does not drop the instant a choice is
recorded. **Remote-origin conflicts** — no deliverable parked operation — stay
visible and are reported by the application contract as not locally resolvable,
with neither choice offered.

**The per-entity presenter allow-list** (§Decision 2) covers exactly the
**13 registered** entity types and **fails closed**: an unknown entity, or any
payload key that is neither allow-listed, explicitly hidden nor structural,
refuses the whole presentation and withdraws both choices. Free text
(`notes`, `note`, `description`, `instructions`, `occupation`) and the
server-redacted `food_name_snapshot` are excluded outright and reported as
**"a value exists and is not shown"** rather than as empty; a genuinely null
value still reads as empty. Ids, `user_id`, whole-payload JSON, ciphertext and
the literal `[REDACTED]` can never leave the presenter. `dietary_preferences`
and `meal_items` enqueue as `sensitive`, so **both** of their stored payloads
are `{"__enc": …}` envelopes; they are decrypted in the repository/application
layer, below presentation (A-4), and a payload that will not decrypt fails
closed. The review model is **copy-neutral** — stable field identifiers, value
kinds, resolved values, and the permitted metadata (entity kind, comparison
date basis, base and current versions, the conflict-age basis and the
settlement condition). **C-5 supplies every EN/ES label; C-4 adds none.**

Medical stays dormant structurally, not by naming: `registerMedicalSyncAppliers()`
is never invoked, so those types have no applier and no presenter entry and can
be neither resolved nor replayed.

Per-user isolation holds throughout — every entry point takes the owner
explicitly, and every mutating one takes a required session-generation guard
re-evaluated after each await, so a pass whose account was replaced abandons
without writing.

Regression coverage lives in `mobile/src/shared/infrastructure/sync/`:
`conflict-resolution.spec.ts` (64 cases running the real service and the real
outbox against real SQLite built from real migrations 001-007),
`conflict-presenter.spec.ts` (52 cases), `conflict-resolution.scope.spec.ts`
(11 scope invariants, including that no presentation file reaches SQLite and
that C-4 ships no route, screen or copy key), plus transport and dashboard
coverage. **BUG-012 was still Open at this slice; C-7 was the next
prerequisite.**

**Correction (2026-09-14) — C-4's atomicity claim was not proven when written,
and was in fact false. See BUG-015.** `inTransaction` accepted the task but
discarded the `txn` argument `withExclusiveTransactionAsync` supplies, and the
helpers underneath resolved their connection through `getDatabase()`. Expo
SQLite opens a **separate native connection** for an exclusive transaction
(`Transaction.createAsync` → `useNewConnection: true`) and runs
`BEGIN`/`COMMIT`/`ROLLBACK` on it, so every statement inside every callback —
T1, T1′ and T3 included — executed on the *main* connection: outside the
transaction, committed independently, surviving the rollback, and liable to
block on the exclusive lock.

The original suite modelled a BEGIN/COMMIT/ROLLBACK around a single connection
object, so it could not observe the split and passed against the defect. The
sentence above has been narrowed accordingly: **those tests proved the
transitions and their guards, not native transaction atomicity.**

BUG-015 threads the executor end to end and re-establishes the T3 guarantee.
Its harness keeps the root and transaction connections as **distinct objects**
and asserts which one carried each statement, so the earlier blind spot cannot
recur. C-4's behaviour is otherwise unchanged: no schema, migration,
dependency, API, UI, copy or wire-contract change.

### Slice C-5 Implementation Record — EN/ES Conflict Copy Deck

**Implemented 2026-09-14.** §Decision 15 named thirteen copy families and
deliberately worded none of them. They are now worded, in
`.ai/19_COPY_DECKS.md` §Conflict resolution, as one coherent
`sync.conflicts.*` family of **152 keys** — **152 EN and 152 ES**, exact
key-set parity. Every row was `PROPOSED` when C-5 shipped. **150 are now
`SHIPPED`** — C-6 added them to both catalogues and renders them — and **2 were
withdrawn**.

**Two defects in this slice, found and corrected by C-6.** They are recorded
here rather than quietly fixed, because C-5's own review passed and did not
catch them:

- **The Web-unavailable arm was never worded.** §Decision 1 requires a terminal
  Web-unavailable early return on `/sync-conflicts`, and all twelve shipped
  Web-unavailable surfaces own a title/body pair. C-5 wrote none, leaving C-6 a
  mandated arm with no copy. Reusing another screen's pair would have been
  false ("Dashboard isn't available on the web").
- **The action-needed case was over-assigned.** A catalog-revision park (A-8 /
  BUG-007) carries `CATALOG_REVISION_UNSUPPORTED`: a sync-**queue** condition
  with no two versions to choose between. C-4's service does not expose it, so
  reaching it would mean bypassing the service to read the queue — which
  §Decision 2 forbids — and the Food Log already owns its shipped actionable
  treatment. `sync.conflicts.actionNeededTitle` / `actionNeededBody` are
  **withdrawn**; they exist in neither catalogue.

C-6 additionally found that a **write** failure and a **read** failure had been
given one set of words, and that the family needed its own yes / no / nothing-
recorded copy rather than borrowing `progress.weekly.*`. Both are corrected by
keys C-6 authored; see its record below.

**C-5 itself was specification only** — no route, screen, component, control,
catalogue entry, dependency, schema, migration or behaviour. **C-7** verifies
the journeys, and **BUG-012 was still Open at this slice**, until a user's
round trip was proven end to end.

The family is written against the **C-4 review model**, not against an imagined
screen: every `SettlementCondition`, `ConflictBlocker`, `PresenterRefusal`,
`ConflictFieldValue.state` and `comparison` value has copy; so do the **13**
registered entity types and all **75** allow-listed field identifiers — 69 shown
plus the 6 excluded, because an excluded field still renders a row stating that
a value exists and is not shown. The two medical types are absent: they are
never registered and can never reach the surface (ADR-P017).

**No interpolation.** The shipped catalogues contain zero `{{placeholder}}`
tokens across 904 keys; the established idiom is compositional fragments a
component prepends a value to (`sync-status-banner.tsx:34`). Every key here is
a label or a complete sentence, so **no placeholder can carry an id, a version
or any other sensitive value** — there are none.

Voice: "this device" versus "your account" throughout, never client/server;
consequences stated before either choice; "nothing changes until you choose"
said plainly; the withheld-value phrase means *a value exists and is not shown*,
never *empty*; the stale path asks for a fresh review; restore-not-possible is
honest that the account version remains available; the catalog-revision
"Action needed" case is kept explicitly apart from version conflicts (A-8 /
BUG-007). Conflict stays `warning`; chosen-but-unsettled reuses the Pending-sync
tone and introduces **no ninth state**. No ids, JSON, tokens, database terms,
error codes or `[REDACTED]`; no medical, diagnostic, treatment, clearance or
supplement claim.

**No accessibility outcome is claimed.** The choice-button and dashboard-button
names are copy contracts only; VoiceOver, TalkBack, browser-AT, large-text and
physical-device verification remain **UX-4C**, unrun, and no live region or
announcement is prescribed.

### Slice C-6 Implementation Record — Conflict Review and Resolution UI

**Implemented 2026-09-14.** The flow BUG-012 has been waiting for is reachable:
`/sync-conflicts` lists everything still owing this account an outcome, reviews
each one inline, and records a decision. §Decision 1's inventory is met exactly
— **one** native route, **no** tab, **no** modal stack, **no** per-entity screen,
and screen count 18 → 19 with hub-and-spoke depth unchanged.

**Entry.** The dashboard gains an explicit, labelled button to the route,
rendered only while `sync.conflicts > 0` — the same unsettled count C-4 already
feeds the banner. It is a real button with its own accessible name and a 44×44
target, and it is the dashboard's only `primary` action when present. **The
banner itself stays report-only and is not tappable**, and all **seven** existing
row/badge reporting surfaces are untouched.

**Layering.** The surface reaches nothing below the shipped C-4 application
service: `listConflictsForReview`, `chooseConflictResolution` and
`settlePendingResolutions`, plus the fail-closed presenter's model. No component
or store touches SQLite, decrypts a payload, parses JSON, calls a transport or
re-implements settlement, and a source-scanning spec enforces each of those.

**Persistent state is the source of truth.** Every action re-reads the whole
owner-scoped list from the service afterwards and republishes it; nothing is
patched in place. Three outcomes C-4 keeps no row-level trace of — a settlement
that committed, a stale comparison, being offline mid-attempt — are derived from
the service's own return value **plus** the refreshed list, never invented, and
never a substitute for the row state each card renders.

**Fail closed, twice over.** The presenter refuses an unknown entity, an
unaccounted column or an unreadable payload, and the surface renders the
matching "can't be reviewed here" / "update to review this" treatment with no
comparison and no choice. Independently, an entity kind or field identifier with
no approved label is refused rather than printed, so a raw identifier can never
reach a user even if the allow-list grows first.

**Nothing internal is drawn.** No conflict id, entity id, owner, payload,
ciphertext, `[REDACTED]`, outcome code or database term appears in the rendered
tree; a spec asserts this against four card shapes at once. Ids travel only as
callback arguments, and test handles are positional.

**Only what C-4 offers.** `availableResolutions` is rendered verbatim and never
widened: first-choice-wins stays enforced by the outbox's guarded claim (a
second tap returns `ALREADY_CHOSEN` and the refreshed row shows whichever choice
stands), a recorded-but-unsettled choice stays visible wearing the reassuring
Pending-sync tone, a stale comparison requires a fresh review, and a
`RESTORE_UNSUPPORTED` block offers only the resolution that remains. **No ninth
canonical state and no automatic merge**: the surface is the single **Conflict**
state composed with the ordinary Loading / Empty / Error / Web-unavailable arms.

**Web.** A terminal early return in the established ADR-P019 shape, driven by
the store's platform-boundary type guard rather than a `Platform.OS` check, so
the route builds identically on both platforms. No retry, no fabricated data and
no resolution control exists there, and the store never reaches a database.

**Copy — 157 keys, 1061/1061.** All **150** surviving C-5 keys were added to
both catalogues verbatim; a spec parses `.ai/19_COPY_DECKS.md` itself and fails
on any reworded, missing or invented row. C-6 **withdrew 2** and **authored 7**:

| Change | Keys | Why |
|---|---|---|
| Withdrawn | `actionNeededTitle`/`Body` | Not a version conflict; a queue condition C-4 does not expose and the Food Log already treats |
| Added | `webUnavailableTitle`/`Body` | §Decision 1 mandates the arm; C-5 worded none, and another screen's pair would be false |
| Added | `choiceErrorTitle`/`Body` | A failed **write** is not a failed **read**; the load copy says "while opening this list" |
| Added | `value.yes` / `value.no` / `value.notRecorded` | The family owns its value words instead of borrowing `progress.weekly.*` |

152 − 2 + 7 = **157**, on a 904-key baseline: **1061/1061**, not the 1056/1056
§Decision 15 projected from a 152-key family. The projection is corrected by
implementation, not preference — see the C-5 record above.

**Stored values are localized, never shown raw.** The presenter's allow-list
decides *what* may be seen and says nothing about its stored form: closed enums
(`MUSCLE_GAIN`), vocabulary tokens (`lower_back`), catalogue slugs
(`food.chicken_breast`) and version identifiers all pass through it. Every such
field is classified once, in `conflict-vocabulary.ts`, and the classification is
total over the presenter's `enum`, `tokens` and `text` fields — a spec reads the
field list from the presenter's own source and fails on any that is
unclassified.

- **Controlled** (9 closed domains) map through the vocabulary their own feature
  already ships — `profile.gender.*`, `profile.fitness.*`, `profile.activity.*`,
  `goal.type.*`, `workout.custom.category*`, `nutrition.preferences.*`,
  `nutrition.avoid.*`, `nutrition.unit.*`, and W-3's `AFFECTED_AREA_LABEL_KEY` /
  `MOVEMENT_LABEL_KEY`. Each table is keyed by its **domain union**, so a new
  member fails `tsc`; `GoalType.REHABILITATION` has no shipped wording and is
  declared `null` rather than shown.
- **Catalogue** keys resolve through the shipped localized food catalogue
  (`foodDisplayNameForKey`, added to the nutrition feature's public API).
- **Internal** identifiers — `rule_version`, `catalog_version_snapshot`,
  `food_revision_snapshot` — are never shown.
- **Free text** is shown verbatim, and only where the producing input was
  verified: `name`, `muscle_group` (a plain text field placeheld "e.g. legs";
  a shipped spec stores `mis piernas`) and `equipment` (a comma-separated text
  field split by the profile form's adapter).

**Nothing is prettified.** An unknown member, a malformed value, an unmapped
token, a catalogue key the catalogue does not hold, or one bad token in a list
all resolve to the approved withheld phrase. Under-casing, underscore-splitting
and title-casing are deliberately absent: a beautified identifier is still an
identifier and would read as real copy.

**Two additive changes below this surface**, disclosed rather than absorbed, and
neither touching schema, migration, endpoint, wire contract or settlement
behaviour:

- `LocalConflictView.serverDeleted`, computed with the already-exported
  `isDeletedSnapshot` over the **decrypted** account snapshot. §Decision 3
  requires that "the user is told plainly that the record was deleted elsewhere
  and that keeping their version **restores** it", and no member of the C-4 view
  carried that fact.
- `SettlementReport.events` — one entry per conflict a pass touched, carrying
  the conflict handle, a classification and the resolution that stands. The
  counters are unchanged and every existing increment still happens in the same
  branch. It exists because two outcomes leave no trace in the stored row: a
  committed settlement removes the conflict from the unsettled set, and
  `ALREADY_RESOLVED_OPPOSITE_CHOICE` is applied as an ordinary settlement. C-6
  maps the acted-on conflict's event to its notice, so **first-choice-wins is now
  visible** — the surface says another device decided first and names, in the
  same words the cards use, whether "this device" or "your account" stands.
  Payloads, entity ids and owners are absent from the event by construction, and
  the handle is matched against, never rendered.

**Accessibility requirements, not outcomes.** Every control is a real button with
a localized accessible name and a 44×44 target; the two sides are distinguishable
**in text** at any size, with no colour-only distinction; `hidden` never reads as
empty; Conflict stays `warning`, never `error`. **No** `accessibilityLiveRegion`,
`announceForAccessibility` or `aria-live` is introduced, no container swallows a
focus target, and no text height is fixed — each enforced by the source scan.
**No VoiceOver, TalkBack, browser-AT, large-text or physical-device outcome is
claimed**; that verification remains **UX-4C**, unrun.

Regression coverage lives in `mobile/src/features/sync-conflicts/`:
`conflict-catalogue.spec.ts` (the import checked against the deck itself, both
withdrawn keys proven absent, 157 / 1061 asserted), `conflict-copy.spec.ts` (13
record labels and 75 field labels checked against the presenter, no medical, no
orphans), `conflict-vocabulary.spec.ts` (classification total over the
presenter's identifier-shaped fields, every controlled domain exhaustive and
resolving to shipped EN/ES copy, fail-closed on unknown, unmapped and malformed
values), `conflict-value.spec.ts`, `conflict-treatment.spec.ts`,
`sync-conflicts.store.spec.ts` (both standing resolutions, exact per-conflict
event mapping, and a counter that belongs to another conflict never read as this
one's), `SyncConflictsScreen.spec.tsx` (including load-versus-write failure
wording and the absence of any rendered identifier) and
`conflict-surface.source.spec.ts`, plus the dashboard entry cases in
`DashboardScreen.spec.tsx`. **BUG-012 was still Open at this slice; C-7
verified the journeys.**

| # | Slice | Depends on | API / schema |
|---|---|---|---|
| **C-0** | **BUG-014 guard fix** — `hasPendingOpFor` counts `'CONFLICT'`; regression proving a parked conflict survives a pull | — | none |
| **C-1** | **Per-user scoping + outbox schema + session boundary** (§Decisions 8, 6) — **implemented**: local migration 006 — `user_id` on all three tables, `sync_state` rebuild + composite PK, cursor re-initialisation, entity-type-qualified fail-closed backfill, NULL quarantine, every accessor and call site scoped; **plus the §Decision 6 outbox columns on `sync_conflicts` as dormant schema**, because 006 can never be edited afterwards (no outbox behaviour); **plus the account-isolation boundary scoping depends on** (§Decision 8 addendum below) | C-0 | **local migration** |
| **C-2** | **Implemented 2026-09-11. Push transaction boundary + conditional write predicate + typed apply outcome** (§Decision 3): a **per-operation transaction** in `processOperation` with `tx` threaded through the idempotency probe, `getServerState`, `apply`, and the re-signatured `recordConflict`/`recordOutcome`; `apply` returning `ApplyOutcome`; the `STALE → recordConflict` branch; the new resolution method and owner-row reader; the **state-specific tombstone predicate**; and the owner + expected-version predicate on existing-row **`UPDATE`/`DELETE`** mutations in place of `where: { id }` (**`CREATE` stays an insert**). **This changes the shared `/sync/push` write path**, so it is *not* a behaviour-free refactor: a race that previously overwrote silently now reports a normal conflict, and a mutation now commits atomically with its terminal outcome. It closes A-15(b)'s TOCTOU **and** the mutation-without-recorded-op-id idempotency hole, and **owns the concurrency, atomicity and late-conflict tests for both** | C-1 | **15 handlers / 9 ports-adapters in the implemented inventory; 13 public resolution seams + 2 dormant medical tx-only conformances; `SyncService` per-op transaction across 5 call sites and 2 helpers; shared with `/sync/push`** |
| **C-3** | **Implemented 2026-09-11 — server resolve contract** (§Decisions 3, 4, 9, 10, 11): both endpoints, DTOs, throttle, owner scoping, conditional claim, `Serializable` resolution transaction, per-operation semantics, stale outcome, best-effort audit, API e2e | C-2 | **2 endpoints** |
| **C-4** | **Implemented 2026-09-14 — local resolution service + outbox behaviour** (§Decisions 2, 4, 6, 7, 10): **T1 / T3 / T1′**, guarded local transitions, `listUnsettledConflicts` behind the dashboard count, stale re-review, `RESTORE_UNSUPPORTED` recovery, settling on both `ALREADY_RESOLVED_*` outcomes, status reconciliation that closes a local row only from an **explicit** server status, retry under the existing backoff, and the fail-closed per-entity presenter allow-list over the 13 registered types. No UI, no copy, no schema | C-3 | none |
| **C-5** | **Implemented 2026-09-14 — copy deck slice**: the §Decision 15 families worded in EN/ES as the **152-key** `sync.conflicts.*` family in `.ai/19_COPY_DECKS.md` §Conflict resolution. Specification only when it shipped, with no route, component, catalogue entry, dependency, schema or behaviour; **C-6** has since added the keys and built the surface, so every row is now `SHIPPED` | C-4 | none |
| **C-6** | **Implemented 2026-09-14 — `/sync-conflicts` route** + dashboard labelled button + terminal Web-unavailable arm, built entirely over the C-4 service and presenter; 150 surviving C-5 keys plus 7 C-6 corrections added to both catalogues (**157** keys, **1061/1061**), stored values localized through each feature's shipped vocabulary and fail-closed otherwise | C-5 | none |
| **C-7** | **Implemented 2026-09-15 — end-to-end verification**: fourteen Maestro journeys driven across **two Android emulators** against a disposable local API and database, covering the ten authorized requirements — genuine two-device conflict and inline review through the dashboard entry, both settlement directions, offline-choose → explicit process force-stop → reconnect-and-settle, stale re-review, first-choice-wins, deleted-elsewhere restore, owner isolation, and the route guard. Every device-side outcome is checked against what the account actually holds, over the same public contracts the app uses. **Two corrections to the staging this row originally implied, both derived from the code rather than observed by trial.** (1) **First-choice-wins is a concurrent public-client race, not two app devices.** `SyncService.recordConflict` records each conflict with `create`, so every stale push mints its own id, and a client only reconciles ids it already holds (`listConflicts({ ids })`); two app devices therefore cannot share one conflict id, while `ALREADY_RESOLVED_*` is keyed on exactly that id. Staged with a second device the journey yields a stale comparison or a plain successful claim — never the standing-decision outcome. It is staged instead with another client of the **same owner**, over the same public endpoint, resolving that device's own conflict id first. (2) **Deleted-elsewhere has exactly one correct outcome for `wellness_safety_profiles`**: `WellnessSafetyProfileRepository.resolve` matches the existing singleton row with `deletedAt: { not: null }` and writes `deletedAt: null, deletedBy: null` for a non-`DELETE` resolution — an `updateMany` over a row already present, no insert, so the unique-constraint path raising `RESTORE_UNSUPPORTED` is unreachable here. The journey asserts the restore **succeeds** and fails otherwise, rather than accepting either ending | C-6 | none |

**The `/sync-conflicts` screen must not ship before C-0 … C-4.** Keep-server and
atomic keep-local depend on C-2 + C-3, isolation on C-1, persistence and retry on
C-4, and the no-silent-overwrite guarantee on C-0.

**Migrations, endpoints and interface changes actually required:**

- **One local SQLite migration (006)**, carrying **both** the scoping columns
  and the dormant outbox columns, since it cannot be revised later; **no Prisma
  migration** — `deleted_at`, `deleted_by` and `version` already exist on every
  synchronized entity.
- **Two server endpoints**, with the resolve endpoint's **own typed response
  contract** (§Decision 3). `SYNC_ERROR_CODES` and the `/sync/push` wire shape
  are **unchanged**.
- **`EntitySyncHandler`**: 2 existing methods transaction-aware — `apply` also
  re-typed `Promise<void>` → `Promise<ApplyOutcome>` — across **15 handler
  classes in 14 files**. The **13 registered public-V1 handlers** also expose 2
  new methods (the per-operation resolution mutation and owner-row reader); the
  2 dormant medical handlers deliberately do not.
- **`SyncService`**: a **per-operation transaction** in `processOperation`, with
  `tx` threaded through **5 call sites** and **2 private helpers**
  (`recordConflict`, `recordOutcome`) moved off the root Prisma client, plus the
  `STALE` → re-read → `recordConflict` branch.
- **9 repository ports/adapters in the actual inventory** (7 public-V1 + 2
  dormant medical): public existing-row **`UPDATE`/`DELETE`** mutations gain an
  owner + expected-version predicate with a **state-specific tombstone clause**,
  **shared with `/sync/push`**. **`CREATE` remains an insert** and gains no
  predicate; only a primary-key collision maps to `STALE`.

#### 14. Quarantine disposition — decided

Quarantined legacy rows (§Decision 8) are **retained indefinitely in V1**,
inaccessible to every authenticated session by the NULL-comparison property. They
are never listed, never pushed, and never counted.

**Any purge requires separate authorization.** Deleting them is itself a deletion
decision, and `.ai/04_DATABASE.md` §Historical Data plus "never permanently
remove user-generated health data without explicit approval" put that outside
this ADR. **This closes the last open owner decision**; nothing in this ADR is
now undecided.

#### 15. EN/ES copy ownership and accessibility

- **Copy is owned by `.ai/19_COPY_DECKS.md`** and stays **PROPOSED** until C-5 is
  authorized. This ADR names the *families* required — screen title/empty/error,
  the two choice labels, chosen-but-unsettled, settlement-failed-retry,
  already-settled, **stale-comparison / review-again**,
  **deleted-elsewhere / keeping-yours-restores-it**,
  **restore-not-possible (server version only)**,
  **not-resolvable-on-this-device
  (resolve it on the device that made the edit)**, offline notice, the
  withheld-field phrase, the unsupported-entity fallback, and the action-needed
  distinction of A-8 — and **words none of them**. BUG-012's constraint that
  UX-3C must not invent resolution copy is preserved.
- **EN/ES parity is mandatory.** The target was recorded as "788/788 + N" when
  this ADR was written on 2026-09-07; the catalogues have since grown, so the
  **current** baseline is **904/904 + 152**, reaching **1056/1056** when C-6
  adds the family. C-5 supplies **152 EN and 152 ES** keys with exact key-set
  parity and no collision against the shipped catalogues.
- **Accessibility requirements** (not outcomes): the choice controls and the
  dashboard button are real buttons with localized accessible names and 44×44
  targets; each conflict's local/server sides are distinguishable **in text**,
  never by colour alone; Conflict keeps `warning`, never `error` (BUG-007);
  chosen-but-unsettled uses the reassuring Pending-sync tone; no
  `accessibilityLiveRegion` and no `announceForAccessibility` is introduced
  (ADR-P024; `.ai/20_PROGRESS_NONVISUAL.md` R-13); no container swallows a focus
  target (R-12); `AppText` scaling preserved with no fixed heights on text.
- **No accessibility outcome is claimed.** VoiceOver, TalkBack, browser-AT,
  large-text and physical-device verification remain **UX-4C**, unrun.

---

### Coverage, rollout and rollback

- **Concurrency proof — required, and owned by C-2/C-3.** Each of these must
  drive **two overlapping requests against the same entity** and assert that
  **exactly one compatible mutation commits** while the loser returns the typed
  stale/conflict outcome **without overwriting data**:
  - resolution (`CLIENT_WINS`) **vs** a concurrent ordinary `/sync/push` for the
    same entity, run in both orders;
  - two concurrent resolutions of the same conflict, same choice and opposite
    choices;
  - resolution **vs** a concurrent `/sync/push` that would otherwise have won on
    the old `where: { id }` predicate — the direct regression for A-15(b);
  - `SERVER_WINS` **vs** a concurrent push, asserting the returned row is either
    the reviewed version (settled) or the stale outcome, and **never a row that
    reflects a half-applied write**;
  - the losing side's entity values asserted **field-by-field unchanged**, not
    merely that a status code differed.
  Each must also assert the **affected-row count** directly, so a predicate
  silently dropped from a `where` clause fails the suite rather than passing by
  timing.
- **Per-operation regression, active rows:** a **`CREATE`** conflict resolved as
  `CLIENT_WINS` **updates** the existing row and never attempts an insert — the
  test must fail if a duplicate insert is attempted; a **partial `UPDATE`**
  resolved as `CLIENT_WINS` leaves **omitted fields untouched** (the `goals`
  `{is_active, ended_at}` patch is the canonical fixture, asserted
  field-by-field); a **`DELETE`** resolves to a soft delete with
  `deleted_at`/`deleted_by`/`version` set and nothing else written.
- **Per-operation regression, tombstones** — each case asserted against a row
  soft-deleted at the reviewed version:
  - `CLIENT_WINS` `CREATE`/`UPDATE` **restores** the row — `deleted_at` and
    `deleted_by` cleared, the validated fields applied, version bumped — and a
    **partial** update in this path still leaves omitted fields untouched;
  - `CLIENT_WINS` `DELETE` against an already-deleted row at the reviewed
    version **settles** `RESOLVED_CLIENT_WINS` with **no mutation**, and the
    zero affected-row count is asserted **not** to be reported as stale;
  - `SERVER_WINS` returns the **tombstone** and the client applies it through
    `applyServerChange(data, deleted=true)`, leaving the local row deleted;
  - a restore blocked by a live constraint returns the **terminal
    `RESTORE_UNSUPPORTED`** outcome, leaves the conflict `PENDING`, and offers
    only `SERVER_WINS`;
  - **no case loops**: a test drives resolve → stale → re-review → resolve and
    asserts the second attempt **terminates**, at a strictly different version or
    a terminal outcome, never the same stale answer twice at the same version.
- **Late-conflict regression (C-2):** an `UPDATE`/`DELETE` whose conditional
  mutation affects zero rows, and a `CREATE` that loses a **primary-key**
  insertion race, each produce the **normal `CONFLICT` outcome** with a
  `conflictId` and a recorded `sync_conflicts` row — asserted **not** `APPLIED`,
  **not** `REJECTED`/`APPLY_FAILED`, and **not** dropped by `removeRejected`.
  **Conversely**, a `CREATE` violating a *business* constraint
  (`body_weights` `UNIQUE(user_id, date)`) still yields its existing apply
  failure and is asserted **not** to be reclassified as a conflict.
- **Push atomicity regression (C-2):** a forced failure **after** the entity
  mutation but **before** the terminal outcome write leaves **neither** — the row
  unchanged **and** no `SyncOperation` row — so a retry of the same `op_id`
  re-processes cleanly rather than double-applying. The pre-fix behaviour (a
  committed mutation with no recorded op id) is the regression this pins.
- **Resolve response-contract regression (C-3):** each `outcome` in
  §Decision 3's table is asserted with its **HTTP status** and body shape —
  `RESOLVED` / `ALREADY_RESOLVED_SAME_CHOICE` 200 with `current`,
  `STALE_COMPARISON` / `RESTORE_UNSUPPORTED` /
  `ALREADY_RESOLVED_OPPOSITE_CHOICE` 409, cross-owner and unknown id both **404
  and indistinguishable**. Also asserted: **no response body carries a
  user-facing string**; after every 409 the conflict is **still `PENDING`** in
  the database — the `RESTORE_UNSUPPORTED` case specifically proving the conflict
  claim was **rolled back**, not left resolved; and
  `ALREADY_RESOLVED_OPPOSITE_CHOICE` **carries `current`**, so the loser can
  settle rather than remaining counted forever.
- **`RESTORE_UNSUPPORTED` recovery regression (C-4):** after T1′ the conflict is
  **decidable again** — `chosen_resolution` cleared, `blocked_resolution` set,
  `last_failure_code` recorded — the surface offers **only** `SERVER_WINS`, and a
  subsequent `SERVER_WINS` **settles**. Asserted alongside: T1′ **cannot** run
  once a server resolution has committed (`settlement_status = 'SETTLED'`), so
  first-choice-wins is not weakened.
- **`CREATE`-race mechanism regression (C-2):**
  - a **PK collision** returns `STALE` **without raising and without aborting the
    transaction** — proven by the `SyncConflict` + `SyncOperation` rows
    committing **inside that same transaction**;
  - a **business unique constraint** (`body_weights` `UNIQUE(user_id, date)`)
    **still throws**, the transaction **rolls back**, and no write from the
    aborted attempt survives;
  - **field equivalence:** a row inserted through the raw statement is asserted
    **field-by-field identical** to one inserted through the existing Prisma
    `create` — same mappings, same defaults, **same `sync_seq` behaviour** (a
    non-zero value assigned by the trigger, and ordering preserved on a
    subsequent `pullChanges`);
  - **no unsafe SQL is introduced:** a source-level assertion that
    `$executeRawUnsafe` / `$queryRawUnsafe` appear **nowhere** in `api/src`, and
    that every raw statement on this path is a tagged template with no
    interpolated identifier.
- **Reconciliation regression (C-3/C-4):** a conflict merely *absent* from the
  pending page is asserted **not** to be closed. An **explicit resolved status**
  is asserted to leave the conflict **unsettled and still counted** — it only
  triggers the replay — and settlement is asserted to occur **only** after the
  `POST …/resolve` response supplies `current` and **T3 commits**. A test drives
  status → replay → T3 and asserts the **entity row now matches the
  authoritative row**, catching the failure mode where a conflict is marked
  settled while the data stays stale. The `ids` parameter is asserted bounded and
  to return **no entity data**, and the same-choice replay is proven to settle a
  client that never calls the endpoint at all.
- **T3 atomicity (C-4):** applying the authoritative row, removing the parked
  operation and marking `settlement_status='SETTLED'` are asserted to commit
  **atomically** — a forced failure mid-T3 leaves the conflict unsettled, the
  parked op present and the row unchanged, never a partial settlement.
- **Regression:** BUG-014's guard; both choices end-to-end through the repository
  layer; **opposite-choice retry refused and same-choice retry returning the row**;
  **T2 atomicity — a forced failure inside the `CLIENT_WINS` mutation leaves the
  conflict `PENDING` and the entity unchanged**; stale re-review completing on the
  refreshed version; cross-account isolation for all three tables, including that
  a second account sees zero of the first account's rows; **quarantined rows
  unmatchable by any session**; T1/T3 atomicity under simulated crash;
  chosen-but-unsettled surviving restart and staying counted; remote-origin
  conflicts offering no choice; unsupported-entity and catalog-park fallbacks;
  EN/ES for every rendered string; the allow-list proving no free text and no raw
  payload renders; Web-unavailable arm; **and that no payload appears in any log
  or audit row**. Accessibility assertions are **structural only**.
- **E2E (Maestro, ADR-P007):** two-device version mismatch → review → keep-local
  → settles; the same → keep-server → settles; choose-offline → reconnect →
  settles; third-party edit between review and submit → stale → review again →
  settles. **No medical journey.**
- **Rollout:** C-0 ships alone and is independently valuable. C-1 is the riskiest
  slice (cursor re-initialisation forces one full re-pull per user) and ships on
  its own. **C-2 is not a pure refactor** — an earlier revision of this section
  called it one, which contradicted §Decision 3. It changes shipped `/sync/push`
  behaviour in one specific way: a push whose entity moved between the version
  check and the write now affects zero rows and is **reported as a normal
  conflict** instead of silently overwriting or being dropped as a generic
  rejection. That is the A-15(b) fix, it is user-visible, and C-2 owns its
  concurrency tests as well as the existing sync e2e suite.
- **Rollback:** each slice is revertible independently. Reverting C-6 leaves the
  service unused and the reporting surfaces exactly as BUG-011 shipped them.
  Reverting C-1 is the only non-trivial case — it is a schema change, so its
  rollback is forward-only via a subsequent migration, never by editing 006.
  **Reverting C-0 restores a data-loss defect** and must not be done to unblock
  anything else.

---

### Options Considered

1. **Do nothing.** Rejected. A-7 shows the status quo is not neutral: it either
   silently overwrites or stalls permanently, and the counter grows either way.
2. **Per-row inline resolution on each of the 7 reporting surfaces.** Rejected.
   Seven implementations of a data-integrity decision, and it still cannot reach
   `body_measurements`, `progress_snapshots`, `routine_exercises` or
   `workout_sets`, which have no rendered row (A-14). It would also undo the
   report-only boundary BUG-011's specs assert.
3. **Device-local resolution using a bounded cursor rewind + `entityTypes`.**
   **Rejected — the first draft's recommendation, and it does not work.**
   `GET /sync/pull` has no `entityId` filter (A-5), so reaching one older row
   requires rewinding the cursor and traversing history forward: unbounded, and
   it re-applies unrelated rows on the way.
4. **Keep-local by enqueueing a replacement push, settled optimistically.**
   **Rejected — the second draft's mechanism.** A push is asynchronous and the
   `APPLIED` branch never touches the entity row (A-5, A-6), so the client cannot
   know when it settled; the draft marked the outbox `SETTLED` immediately after
   `enqueue`, which was simply false. Recorded because it looks reasonable and is
   not.
5. **One server-authoritative resolution transaction.** **Selected.** Bounded and
   synchronous, atomic for the `CLIENT_WINS` mutation, returns the authoritative
   row for both choices so the client can settle deterministically, makes
   `SYNC_CONFLICT` emittable, and needs no Prisma migration. Its cost is the
   tx-aware refactor, stated in §Decision 3.
6. **Replay `server_payload` for keep-server, or the server's `clientPayload`
   for keep-local.** Rejected on A-3: **both** stored payloads are redacted, so
   either replay writes `[REDACTED]` over real user data.
7. **Wipe local sync tables on `signOut()` instead of scoping.** Rejected, and
   **not retained as an alternative**: it violates the established preservation
   contract and discards un-synced offline work — a data-loss bug traded for a
   confidentiality bug.
8. **A sentinel string for quarantined rows.** Rejected in favour of
   `user_id IS NULL`: a sentinel is unmatchable only by convention, and with
   `PRAGMA foreign_keys = ON` it would violate the `local_user(id)` reference.
   NULL is unmatchable by SQL semantics and FK-legal.
9. **A persisted idempotency-key table keyed by `requestId`.** Rejected as
   unnecessary: the conditional claim already makes the transition at-most-once
   (§Decision 5). The field is retained as correlation metadata only.
10. **Last-writer-wins for "non-critical" fields**, per the pre-revision
    `.ai/04_DATABASE.md`. Rejected: contradicted by ADR-P012, ADR-P016 D6 and
    `.ai/08_UI_UX.md`. That clause is corrected (A-13).
11. **Hand-merge editor / `MERGED`.** Rejected for V1. No copy, no audited need,
    the largest surface, and ADR-P012 forbids automatic merge.
12. **Auto-resolve after N days.** Rejected outright — a background silent
    overwrite with a delay.

### Rationale

The audit says the expensive parts are already built — both versions are stored
on both sides (A-2), `SyncConflict` carries every field a resolve contract needs,
and `AuditService` already accepts the entry (A-12). What is genuinely missing is
**a synchronous way to settle one conflict atomically and learn the result**,
**owner isolation**, **a guarded transition**, and **a durable settlement
lifecycle**. The design adds exactly those.

Choosing a synchronous server transaction over an asynchronous push is the whole
point: it is the only shape in which `CLIENT_WINS` can be applied and confirmed
in one step, and in which the client can be handed the row it must store. The
tx-aware refactor is the price, and it is real work rather than a footnote.

It is safe because every silent path is closed: A-7's overwrite by C-0, A-3's
lossy replay in both directions, A-8's misclassification, A-11's leakage by C-1,
A-4's ciphertext never surfacing as text, an opposite-choice retry unable to
overturn a decision, and a stale comparison unable to be resolved on the user's
behalf.

It is honest because the offline claim is tied to the mechanism that makes it
safe, the no-silent-overwrite guarantee is stated as conditional on C-0, the
audit row is admitted to be possibly absent, cross-device `CLIENT_WINS` is
declined rather than implied, and the interface refactor is sized instead of
assumed away.

### Consequences

- One new native route (18 → 19); **two** new server endpoints; **one** local
  migration; **no** Prisma migration; no new technology, dependency or canonical
  state.
- **`EntitySyncHandler` changes for every handler, and the shared write path
  changes with it.** Two existing methods become transaction-aware, **two new
  methods** are added to the 13 public handlers (the per-operation resolution
  mutation and owner-row reader), 15 handlers are touched, and **7 public
  repository ports have every sync-path mutation re-predicated** on owner +
  expected version. Entity types that do not
  implement the two new methods are unsupported and fail closed, so the registry
  stops being uniformly capable — a real contract change, and the reason
  §Decision 12 exists.
- **`/sync/push` behaviour changes as a side effect**, in one specific way: a
  push whose entity moved between the version check and the write now affects
  zero rows and is reported as a **normal conflict** instead of silently
  overwriting. That **fixes** A-15(b), but it is a behaviour change to the
  shipped push path and belongs to C-2's test surface, not the resolution
  slice's. Users of an affected device will see a conflict where they previously
  saw a silent success — which is the point, and which the existing reporting
  surfaces already render.
- **`apply()` stops returning `void`.** Its `Promise<ApplyOutcome>` return is a
  breaking signature change for all 15 handlers. No new `SYNC_ERROR_CODES` value
  and no `/sync/push` wire-shape change: the client's existing `CONFLICT`
  handling (`sync-worker.ts:142-166`) covers it unmodified.
- **`/sync/push` gains a per-operation transaction**, and `recordConflict` /
  `recordOutcome` stop writing through the root Prisma client. Beyond
  correctness this has a cost profile: one transaction per operation in a batch
  of up to 100 (`push-sync.dto.ts` `@ArrayMaxSize(100)`), rather than none
  today. Batch semantics are unchanged — operations stay sequential and
  independently committed, so one failure still cannot roll back its
  predecessors.
- **A latent idempotency hole is closed as a side effect**: today a crash between
  the mutation and the outcome write leaves a mutation with no recorded op id,
  and the retry re-applies it. After C-2 the op id and its outcome are either
  both durable or both absent.
- **The resolve endpoint introduces its own outcome vocabulary** (six stable
  codes). It is additive and namespaced to that endpoint; nothing in
  `SYNC_ERROR_CODES` or the push contract changes, so the existing sync worker is
  untouched by it.
- **Raw SQL enters the `CREATE` path** — one static statement per entity beside
  its repository. It is fenced (tagged templates only, no unsafe variants, no
  dynamic identifiers) and covered by a field-equivalence test against the
  current Prisma `create`, but it is still hand-written SQL: for those statements
  a column rename fails at **runtime** rather than compile time. That is the cost
  of a PK-targeted non-throwing insert on this stack, and the equivalence test is
  what keeps it honest.
- **`sync_seq` is unaffected.** It is assigned by the `assign_sync_seq()`
  database trigger, which fires for raw and Prisma inserts alike, so
  incremental-pull ordering is untouched by this mechanism.
- **Reconciliation is a latency optimisation, not a second settlement path.** A
  server status never closes a conflict; only T3 does. This keeps a single
  authoritative-row contract, at the cost of one extra round trip when another
  device resolved a conflict first.
- **A conflict against a tombstone is now resolvable.** `CLIENT_WINS` on a
  reviewed tombstone **restores** the row, which is a real semantic addition:
  a record deleted on one device can be brought back by an explicit choice on
  another. It is never automatic, the copy states it plainly, and it fails
  closed as `RESTORE_UNSUPPORTED` where a live constraint blocks it.
- **`Serializable` isolation on the resolution transaction** can raise
  serialization failures under contention. The whole request is retried, which is
  safe because the conditional claim is at-most-once — but it is a new failure
  mode on that route.
- **C-1 forces one full re-pull per user** (cursor re-initialisation). Safe by
  construction, but a real one-off cost and the reason C-1 ships alone.
- `hasPendingOpFor` changes meaning: a parked conflict shields its row from the
  pull. A user who never visits the screen now **keeps** their local values
  instead of losing them, which is the safer default.
- Resolution becomes **server-recorded**, so a choice made on one device is
  visible to the others as a resolution — but **`CLIENT_WINS` remains
  device-bound** (§Decision 9), and a remote-origin conflict must be resolved on
  the device that made the edit.
- **The `SYNC_CONFLICT` audit row may be absent** when the best-effort write
  fails (§Decision 11). Central auditability is materially improved over the
  status quo (zero rows today) but is not guaranteed per resolution.
- The dashboard count becomes actionable and — once C-0 and C-4 land — accurate,
  because it counts *unsettled* rather than merely undecided conflicts.
- `MERGED` stays declared and unused in both enums.
- **`.ai/04_DATABASE.md` §Conflict Resolution is corrected** by this ADR's
  revision (A-13), so its Last-Writer-Wins wording no longer contradicts
  ADR-P012, ADR-P016 D6 or the no-silent-overwrite rule.
- BUG-011's residual is untouched; **BUG-012 was still open at this audit**
  *(Done 2026-09-15)*; **BUG-014 is opened** for the guard defect.

### Open owner decisions

**None.** The two questions the first revision left open are decided:
the dashboard affordance is an **explicit labelled button** (§Decision 1), and
local isolation is **complete per-user scoping of all three tables**
(§Decision 8) with wipe-on-sign-out rejected. The quarantine disposition is
decided in §Decision 14 — **retain indefinitely; any purge needs separate
authorization**.

What remains is **authorization to implement**, which is a gate, not a design
question. Acceptance settles the architecture only. **C-0 (BUG-014), C-1,
C-2, C-3, C-4 and C-5 are implemented**; **C-6 and C-7 are not authorized**,
and each needs its own approval before implementation begins.

### Supersedes / Preserves

- **Preserves** ADR-P012 §Sync and Conflict Semantics in full — version-guarded,
  never auto-overwritten, **no automatic merge**. This ADR is the "future
  explicit resolver UI" that ADR-P012 anticipated, and it additionally records
  that the never-auto-overwritten property is **not presently true in code**
  (A-7 / BUG-014).
- **Preserves** ADR-P016 D5/D6, ADR-P017 (medical stays dormant; A-1 confirms it
  at the sync layer), ADR-P019 (Web terminal-unavailable), ADR-P020 (the two new
  routes adopt the existing throttle ceiling), ADR-P027 (hub-and-spoke; no tabs),
  ADR-P023/P024 (accessibility staging; no announcement mechanism introduced).
- **Follows ADR-P029's precedent** for a conditional first-transition inside an
  interactive transaction, and for threading a transaction client as a
  structurally-typed parameter.
- **Corrects stale authority** in `.ai/04_DATABASE.md` §Conflict Resolution
  (A-13). No accepted ADR changes status.
- **Does not resolve** BUG-011, and **does not close** BUG-012.

### Related Documents

- `.ai/11_BACKLOG.md` (BUG-012 — owner; **BUG-014** — the guard defect;
  BUG-011 — residual; BUG-007 — the action-needed distinction of A-8)
- `.ai/08_UI_UX.md` (§Canonical State Patterns — Conflict, Pending sync;
  §Non-negotiable distinctions)
- `.ai/04_DATABASE.md` (§Conflict Resolution — corrected by this revision;
  §Historical Data; §Versioning; the never-edit-a-migration rule)
- `.ai/05_SECURITY.md` (least privilege; secure storage)
- `.ai/06_MOBILE.md` (§Screen Principles — no SQLite from components)
- `.ai/09_TESTING.md` (§Accessibility Testing; §Bug Severity; regression rules)
- `.ai/18_SCREEN_STATE_MATRICES.md` (§Residual risks — BUG-012's origin)
- `.ai/19_COPY_DECKS.md` (copy ownership; the reporting-only boundary)
- `.ai/20_PROGRESS_NONVISUAL.md` (R-12/R-13/R-14 patterns reused by §Decision 15)
- `mobile/src/shared/infrastructure/sync/sync-conflicts.ts` (the unconditional
  UPDATE retracted in §Decision 4), `sync-queue.ts` (`enqueue`,
  `hasPendingOpFor`, `listParkedEntityIds`), `sync-state.ts`, `sync-worker.ts`
  (push CONFLICT path, pull guard), `appliers.ts`, `backoff.ts`
- `mobile/src/shared/infrastructure/database/migrations/001-initial.ts`
  (`SYNCED_COLS` FK at `:20`; the three unscoped tables at `:307-340`),
  `migrations/index.ts` (atomic runner)
- `mobile/src/shared/infrastructure/database/database.ts` (`PRAGMA
  foreign_keys = ON` at `:15`), `sql.ts` (`inTransaction`)
- `mobile/src/features/authentication/application/session-manager.ts`
  (`signOut` preserves the database at `:233`; `deleteAccount` wipes at `:217`)
- `mobile/src/app/_layout.tsx` (applier registration — medical absent)
- `api/src/modules/sync/**` (`sync.service.ts` conflict detection and redaction
  of **both** payloads, `sync.controller.ts`, `sync.types.ts` — the interface
  §Decision 3 refactors, `dto/pull-query.dto.ts` — no `entityId` filter,
  `dto/push-sync.dto.ts`)
- `api/src/modules/progress/infrastructure/prisma-progress.repository.ts`
  (binds `this.prisma` directly — the reason the refactor is required)
- `api/src/modules/auth/application/email-verification.service.ts` (`:337`
  conditional-claim transaction; `:461` tx-threading pattern)
- `api/src/modules/audit/audit.service.ts` (`AuditEntry`; best-effort policy)
- `api/prisma/schema.prisma` (`SyncConflict` — already sufficient;
  `ConflictStatus`, `AuditAction.SYNC_CONFLICT`, `AuditLog`)

### Amendment — BUG-055: the evaluation date follows the account (2026-11-17, owner decision)

**Context.** The owner's phone held a `wellness_safety_profiles` conflict that differed only in `evaluation_date`. Perfil → "Revisar cambios" showed both dates with no choice, because the phone no longer held the change that caused the conflict, so §Decision 9 classed it as remote-origin. Nothing on the device could clear it.

**Decision (scoped).**
- **Rule:** for the evaluation date, the **account (server) value is authoritative**.
- **Which conflicts:** a conflict qualifies when it is on `wellness_safety_profiles`, is undecided, its payloads can be read, and **every compared field that differs is `evaluation_date`**.
- **What happens:** a qualifying conflict settles to the account value automatically, with no choice asked, on the next successful sync.
- **Notice:** one neutral, one-time notice in Perfil: "Usamos la fecha de evaluación guardada en tu cuenta" / "We used the evaluation date saved in your account".
- **Later edits:** the device value wins only through a later explicit edit by the person. That edit is an ordinary UPDATE from the settled version and syncs normally.

**How (no new path).**
- `autoResolveAccountAuthoritative` (C-4 service) records `RESOLVED_SERVER_WINS` through the ordinary guarded T1 claim, then drains the outbox with `settlePendingResolutions`. T2 is the existing resolve endpoint. T3 applies the account row, drops any parked op and marks the conflict settled, in one transaction.
- `SERVER_WINS` never needs the retained operation (`buildRequest`), so a remote-origin conflict qualifies. This is the one place §Decision 9's "neither choice is deliverable from here" is relaxed. The server's first-choice-wins rule is unchanged, so a device that already chose `CLIENT_WINS` elsewhere still wins (`ALREADY_RESOLVED_OPPOSITE_CHOICE` converges to it).
- A `STALE_COMPARISON` answer refreshes the comparison and clears the choice, and a second pass records it against the current account value. There are at most two passes per sync.
- The dashboard store runs it after a sync whose outcome is `success`. It is never fatal to the sync: on any failure the conflict stays listed for review.

**Not changed.**
- Every other entity type.
- An evaluation conflict that also differs in the injured areas, the movements to avoid or whether an evaluation was completed: it keeps the ordinary review (both choices when this device holds the op, remote-origin otherwise).
- §Decisions 2, 4, 6, 7 and 10.

**Tests.** `wellness-conflict.integration.spec.ts` uses real SQLite, the real wellness repository and applier, and the real outbox. It covers:
- the owner's remote-origin state reproduced first;
- (a) settles to the account date and clears it, the notice shows once;
- (a) also settles one this phone still holds, dropping its parked CREATE;
- (a) converges after a stale comparison;
- (b) a later manual edit syncs as this device's date;
- scope: a conflict that also differs in another field is not touched.

The dashboard store and Perfil tests cover the wiring and the notice.

---

## ADR-P031 — Deterministic Wellness-Safety Consumption in iCoach (ADR-P017 W-4 contract)

Status: Accepted
Date: 2026-09-09
Accepted: 2026-09-10
Implemented: 2026-09-10 (W-4B … W-4D merged; W-4E is this closure)
Owner: Product / iCoach Architecture

### Implementation record (2026-09-10) — W-4E closure

**This contract is implemented and merged.** Every slice it gates has landed
on `main`, and the evidence below is the merge itself, not a plan:

| Slice | PR | Commit | Merge | Scope |
|---|---|---|---|---|
| **W-4B** — analyzer, types, engine seam, V-2 versions, `decodeConflictSnapshot` | **#145** | `b0d8dd9` | `201b824` | 17 files, +1798/−28 |
| **W-4C + W-4D** — read path, C-B projection, atomic activation, copy, Error states | **#146** | `89b7db0` | `bd71092` | 31 files, +2459/−205 |
| **W-4E** — documentation and conformance closure | *this change* | — | — | `.ai/` only |

**What is live at `bd71092`.** Declared movements deterministically filter
the assessment **and** the generated routine from the same sorted,
de-duplicated list; declared areas and both evaluation fields remain
computationally inert; an absent declaration produces the ordinary
unrestricted plan; a pending local edit applies immediately offline;
relevant `PENDING` conflicts contribute a conservative union of **active**
movement declarations only; and unreadable wellness data, a refused
declaration and `INSUFFICIENT_CATALOG_COVERAGE` each render the canonical
**Error** treatment. No exclusion is ever silently reintroduced.

**Version families at `bd71092`** —
`ENGINE_RULE_VERSION = icoach-rules@1.2.0` (W-4B),
`WORKOUT_ROUTINE_RULE_VERSION = icoach-workout-rules@1.1.0` (W-4D),
`PROGRESS_SNAPSHOT_RULE_VERSION = icoach-rules@1.1.0` (frozen, V-2), and
`EXERCISE_CATALOG_VERSION` unmoved. Three independent families.

**Deployment.** The **Production** environment received a terminal
`success` deployment status for `bd71092` at 2026-09-10T20:41:12Z. The
**Development** environment’s new container for `bd71092` started at
2026-09-10T20:41:13Z, served `GET /health` **200**, and replaced the prior
deployment — which GitHub marked `inactive` at 20:41:22Z — but its own
GitHub deployment status still read `in_progress` when last checked. That is
an **observability / webhook caveat**, not a failed deployment and **not**
terminal success. Only `/health` was requested; no auth or feature traffic
was sent.

**What this closure does not claim.** No manual screen-reader, keyboard or
large-text verification was performed (UX-4C still owns it); BUG-012
conflict **resolution** did not exist when this was written and ADR-P030
C-3 … C-7 were then unauthorized; the `features/wellness/domain`
`collectCoverageFrom` decision is still open; W-5 supplements, Azul/payment
work and the comprehensive security/release audit are all untouched and
separately gated. *(Since: ADR-P030 C-3 … C-7 have all shipped and **BUG-012
is Done** as of 2026-09-15. UX-4C, the coverage decision, W-5, Azul and the
security/release audit remain open.)*

### Revision note (2026-09-10, then accepted the same day)

The first draft froze an **18-area → movement mapping** as the W-4 V1
decision. It is **retracted** (§Decision 4): it was not repository-provable,
and three of its rows had been narrowed to keep the routine generator able to
build a plan — a coverage argument that contradicts this ADR's own safety
asymmetry and §Decision 15. Four further corrections land in the same
revision: the conflict projection now names the real payload shapes, filters
and multi-conflict rule (§Decision 9); explainability no longer forbids the
identifiers it simultaneously requires (§Decision 10); the absent-profile
claim no longer asserts byte-identity across a rule-version change
(§Decisions 6 and 11); and the insufficient-coverage outcome is the canonical
**Error** state rather than an invented ninth one (§Decisions 8 and 15). The
slice partition is re-cut so no merged slice can activate wellness
consumption before its copy, privacy guards and safe states exist
(§Implementation slices).

### Context

ADR-P017 sequences the Wellness Safety Profile as **W-0 … W-5**. Three slices are
on `main`: **W-1** the contract and storage, **W-2** the offline-first runtime
and two-way synchronization, **W-3** the capture surface and its EN/ES copy. A
user can now declare limitations — and **nothing reads them**. This ADR freezes
the consumption contract so **W-4** can be implemented without deciding product
and safety semantics under implementation pressure.

**Evidence baseline: `origin/main` `8cb9271d5b685e8835a84eca2d9cf0552855f8fc`.**
Every file, line, constant and count below was read at that commit.

> **Superseded as of `bd71092` (2026-09-10, W-4E).** This §Context and the
> seam table below describe the repository **as it was at `8cb9271`**, which
> is why they are left intact: they are the dated record the decisions were
> made against. They are no longer a description of `main`. Consumption is
> **live** — see §Implementation record. The two seams in the table have both
> been activated: the adapter now supplies `wellness` from an `available`
> read, routine selection now receives the assessment’s own
> `TrainingPlan.excludedMovements` instead of `[]`, and the boundary proof
> spec was extended to permit exactly one iCoach file to name the shipped
> token vocabulary while still forbidding nutrition and workout from doing
> so.

**Nothing consumed the profile at `8cb9271`, and the two seams were explicit
about it.**

| Seam | Evidence at `8cb9271` |
|---|---|
| Engine input | `mobile/src/features/dashboard/application/icoach-adapter.ts:102` — `restrictions: []`, commented "Public v1 uses wellness inputs only. The retained medical feature is dormant" |
| Routine generation | `mobile/src/features/workout/presentation/GeneratedWorkoutPlan.tsx:65` — `excludedMovements: []`, and `workout-routine.service.ts:21` declares `excludedMovements?: readonly string[]` as "Wellness-owned limitation tokens only; never source these from dormant medical records" |
| Boundary proof | `mobile/src/features/wellness/domain/wellness-safety-profile.spec.ts` walks the wellness feature and the iCoach / nutrition / workout features in both directions and fails if either names the other |

**The legacy medical analyzer is not a starting point.**
`mobile/src/features/icoach/domain/restrictions.ts` takes `RestrictionInput`
(`type: 'INJURY' | 'CONDITION' | 'DOCTOR_RESTRICTION'`, `severity: 'MILD' |
'MODERATE' | 'SEVERE'`, `bodyArea`) plus `BloodPressure`, and produces
`blocked`, `requiresMedicalClearance`, an `intensityCap` and
`BODY_AREA_EXCLUSIONS`. Every one of those axes is an ADR-P017 Decision 3
excluded input. Its `BODY_AREA_EXCLUSIONS` map also cannot be reused as data: it
covers **9** keys, one of which (`back`) is not a wellness token, and it emits
**`behind_neck_press`**, which W-1 deliberately excluded because no shipped
exercise declares it.

**Catalogue facts that constrain consumption** (
`mobile/src/features/workout/infrastructure/exercise-catalog.data.ts`,
`exercise-catalog@0.2.0`, **33** exercises):

- The union of `movementPatterns` across the catalogue is **exactly** the 18
  `WELLNESS_MOVEMENTS_TO_AVOID` tokens — asserted by the shipped W-1 contract
  spec and re-verified for this ADR.
- Each exercise also declares `bodyAreas`, but that field **cannot support an
  area → movement derivation**. It is coarse and is not the wellness
  vocabulary: its 11 values are `ankle, back, core, elbow, full_body, hip,
  knee, lower_back, neck, shoulder, wrist`. Ten wellness areas appear in no
  exercise's `bodyAreas` (`abdomen, chest, foot, forearm, groin, hand,
  lower_leg, thigh, upper_arm, upper_back`), and three catalogue values
  (`back, core, full_body`) are not wellness areas. Absence there is a
  limitation of the field, not evidence that a region is unloaded — which is
  also why it cannot be inverted into a defensible mapping.
- **Two catalogue rows show why any curated mapping is judgement, not
  derivation.** `walking_lunge` declares `bodyAreas: [knee, hip]` and the
  single movement pattern `lunge`; `bench_press` declares
  `bodyAreas: [shoulder, wrist, elbow]` and includes `heavy_pressing`. A
  mapping claiming to follow the catalogue would have to exclude `lunge` for
  `knee` and `heavy_pressing` for `shoulder` and `elbow` — which empties the
  generator's mandatory `squat` and `push` slots outright. The retracted draft
  avoided that by omitting those tokens **to preserve coverage**, the exact
trade §Decision 15 forbids.
- `generateWorkoutRoutine` filters `catalog.exercises` by
  `!exercise.movementPatterns.some((m) => excludedMovements.has(m))`
  (`workout-routine-generator.ts:143-148`) and then requires **five** slots to
  be non-empty — `squat`, `hinge`, `push`, `back`, `core` — plus
  `conditioning` for sessions ≥ 60 minutes. An empty slot throws
  `INSUFFICIENT_CATALOG_COVERAGE`, which `selectWorkoutRoutine` already surfaces
  as `{ status: 'error', code, missingPatterns }`.

**Rule versions and what persists them.** `ENGINE_RULE_VERSION =
'icoach-rules@1.1.0'` (`rule-versions.ts:7`) is stamped on
`CoachAssessment.ruleVersion`, on every `Recommendation.ruleVersion`
(`engine.ts:70`, `:197`) **and** on each weekly progress snapshot
(`progress-analysis.ts:157`). `WORKOUT_ROUTINE_RULE_VERSION` — read as
`'icoach-workout-rules@1.0.0'` at the `8cb9271` baseline and **bumped to
`'icoach-workout-rules@1.1.0'` by W-4D** (`workout-routine-generator.ts`) —
is stamped on
the generated routine, which is **not persisted**
(`GeneratedWorkoutPlan.tsx` — "never persists the generated routine"). The
`recommendations` and `coach_insights` tables exist from migration 001 but
public v1 **never writes them** (no `INSERT INTO recommendations` /
`coach_insights` anywhere in `mobile/src`). The only persisted, synchronized
artifact carrying `ENGINE_RULE_VERSION` is `progress_snapshots`, whose
uniqueness is `(user_id, week_start, rule_version)` (migration
`004-progress-schema-activation.ts:63-64`).

**Nutrition is structurally independent of limitations.**
`planNutrition(subject, metabolics, goal)` (`nutrition.ts`) receives no
restriction argument at all, and meal-plan exclusions come only from
`dietary_preferences` avoid-tags and catalog keys
(`nutrition/application/meal-plan.service.ts`).

**Conflict machinery.** A push conflict records a `sync_conflicts` row and parks
the queue op as `CONFLICT` (`sync-worker.ts:161-175`, `sync-queue.ts:117-122`).
Wellness enqueues without the `sensitive` flag
(`wellness-safety-profile.repository.ts`), so both conflict payloads are stored
as **plaintext JSON** — no encrypted envelope, and the row carries no free text
by construction. **BUG-014 is fixed**: `hasPendingOpFor` counts
`'PENDING','IN_FLIGHT','FAILED','CONFLICT'` (`sync-queue.ts:168-176`) and the
pull loop skips those entities (`sync-worker.ts:237-240`), so a parked conflict
**retains** the local row's values. **BUG-012 is still open**: there is no
resolution UI anywhere; ADR-P030 specifies one, and its slices **C-3 … C-7
remain unauthorized**.

### Owner acceptance (2026-09-10)

**Accepted, with all four open decisions settled.** The owner selected:

| # | Decision | Selection |
|---|---|---|
| 1 | §Decision 9 — unsettled-conflict policy | **C-B, exactly as specified**: the current strictly decoded local profile plus the server snapshots of relevant PENDING wellness conflicts, projected to `movements_to_avoid` only, via `decodeConflictSnapshot`. C-A and C-C are **not** selected |
| 2 | §Decision 11 — version handling | **V-2**: `ENGINE_RULE_VERSION` → `icoach-rules@1.2.0`, and a dedicated **`PROGRESS_SNAPSHOT_RULE_VERSION`** frozen at `icoach-rules@1.1.0` so weekly snapshots keep their identity. V-1 is **not** selected |
| 3 | §Decisions 3–5 — scope of consumption | **Explicitly declared movements only.** `affectedAreas` stays computationally inert (§Decision 4) and workload reduction is **deferred** to a future ADR revision with a real deterministic signal |
| 4 | §Implementation slices — delivery shape | **W-4B stays separate**; **W-4C and W-4D are delivered together as one atomic activation PR**, later. W-4E remains documentation closure |

**What acceptance authorized, on 2026-09-10: the contract and the sequencing —
not code.** At the moment of acceptance W-4B … W-4E were **unimplemented**,
and each still needed its own implementation authorization, branch,
validation and review. No runtime file, schema, migration, dependency,
localization catalogue or test changed with the acceptance itself.

> **Superseded later the same day (W-4E).** Those authorizations were given
> and used: W-4B merged as `201b824` (PR #145) and W-4C + W-4D merged as
> `bd71092` (PR #146), each with its own branch, validation and review.
> **No slice of this ADR remains unimplemented or unauthorized.** The
> sentence above is kept because it states what *acceptance* authorized,
> which is still true of acceptance.

**The retracted affected-area mapping stays retracted** (§Decision 4).
Acceptance does not revive it; that remains a separate ADR revision requiring
qualified exercise-domain review.

### Decision

**Fifteen decisions, all accepted on 2026-09-10 and all implemented at
`bd71092`.** They authorized the contract and the delivery sequencing; every
slice they gated has since been delivered (§Implementation record), so the
decisions below now describe **shipped behaviour** rather than a plan. Each
is asserted by tests on `main`.

#### 1. A dedicated wellness input type, structurally separate from the medical one

W-4 introduces its own input, in the iCoach domain, named to prevent confusion:

```
export interface WellnessSafetyInput {
  evaluationCompleted: boolean;
  evaluationDate: string | null;      // YYYY-MM-DD, informational only
  affectedAreas: readonly WellnessAffectedArea[];
  movementsToAvoid: readonly WellnessMovementToAvoid[];
}
```

- It is **not** `RestrictionInput`, is not accepted where `RestrictionInput` is
  accepted, and carries **no** `type`, `severity`, `bodyArea`, `bloodPressure`,
  diagnosis, condition, medication, treatment, rehabilitation or clearance
  field. `restrictions: []` and `bloodPressure: undefined` stay exactly as they
  are in the public adapter.
- A **new** analyzer module (`icoach/domain/wellness-safety.ts`) computes its
  effects. `restrictions.ts`, `BODY_AREA_EXCLUSIONS` and the blood-pressure
  thresholds are **not modified, not imported and not extended**. The dormant
  medical path keeps its current behaviour for the dormant feature's own tests.
- `WellnessSafetyInput` is populated **only** from the W-2 application boundary
  (`getMyWellnessSafetyProfile`). No other source may fill it, and no medical
  row may ever reach it — the existing two-direction boundary spec is extended
  to assert that the analyzer imports nothing from `features/medical`.

#### 2. `evaluationCompleted` / `evaluationDate` are records, never permissions

They **record only that an evaluation occurred and when**. They must not:

- approve, clear, unlock, gate or expand any plan;
- change intensity, RPE cap, days per week, volume, exercise selection,
  nutrition or any calculated value;
- set `blocked` or `requiresMedicalClearance` — those two `TrainingPlan` fields
  stay driven exclusively by the dormant medical path, which public v1 never
  populates, so both remain `false` in public v1;
- appear in any explanation as a safety statement about the user.

**Consequence, frozen:** for two profiles differing only in
`evaluationCompleted` / `evaluationDate`, the engine output must be **identical**
— a test asserts byte equality of the assessment (§Decision 12). The values may
be *displayed* by W-3's own surface, which already does so, and may inform
future non-plan copy, but they are inert for computation.

#### 3. `movementsToAvoid` excludes its exact tokens, verbatim

Each declared token is excluded as itself, with no widening, narrowing,
substitution or inference. The tokens are already exactly the catalogue's
movement-pattern vocabulary (§Context), so `excludedMovements` needs no
translation layer: the user's list passes through W-2's normalization (trim →
lowercase → validate membership → deduplicate → sort) and reaches the generator
as-is. This is the **only computation-authoritative wellness field**
(§Decision 4): it is never overridden, capped, widened or re-derived, and it
can express any of the 18 shipped tokens — including `max_effort_lifts`, which
describes load magnitude rather than a body region.

#### 4. `affectedAreas` is stored, displayed context and produces **zero** automatic exclusions

**No automatic affected-area → movement mapping ships in W-4 V1.** The area
list stays what W-1 defined and W-3 captures: a stored, displayable,
language-neutral declaration. It reaches no computation.

**Why it is retracted rather than narrowed.** A mapping is defensible only if
it derives from something the repository can prove, and it does not:

1. **The catalogue cannot supply it.** `bodyAreas` covers 8 of the 18 wellness
   areas, includes three values that are not wellness areas, and is a coarse
   authoring aid rather than a biomechanical model (§Context).
2. **Inverting it contradicts itself.** Following the catalogue honestly for
   `knee` (`walking_lunge`) and for `shoulder`/`elbow` (`bench_press`) empties
   the generator's mandatory `squat` and `push` slots. The retracted draft
   avoided that by omitting `lunge` from `knee` and `heavy_pressing` from
   `shoulder` and `elbow` — weakening a safety signal to keep a plan buildable,
   which is precisely the trade §Decision 15 forbids.
3. **What remained was unattributed judgement.** For the ten areas with no
   catalogue evidence the rows were engineering intuition about which patterns
   load a region — an exercise-science claim about the user's body, made
   without qualified review, in a product ADR-P017 Decision 1 defines as
   software that makes no such claim.

**What W-4 must therefore not do with an area.** It must not infer anatomy, a
diagnosis, a severity, the safety of any exercise, or a workload change from a
declared area — individually or in combination, and regardless of how many
areas are declared. An area declaration changes **nothing** the engine or the
generator computes.

**The user can still express an area concern.** W-3 presents both lists on one
screen, and §Decision 3 makes the movement list authoritative and unbounded: a
user who wants squats excluded declares `deep_squat`. The honest statement for
copy (W-4C) is that **declaring an area records it; declaring a movement
changes the plan.**

**A future mapping is a separate decision.** Introducing any automatic
area → movement derivation requires (i) a **separately accepted ADR revision**
stating its derivation source, (ii) **qualified exercise-domain review** of
every row, and (iii) the version bumps of §Decision 11. It may not be added
inside a W-4 implementation slice, and it may not be justified by routine
coverage.

**Mechanical parity, retained.** Dropping the mapping must not let the two
vocabularies drift, so W-4B keeps table-driven tests proving that all **18**
`WELLNESS_AFFECTED_AREAS` remain accepted, validated, **inert** inputs —
accepted by the input type, normalized, carried through, and provably absent
from `excludedMovements` — and that all **18** `WELLNESS_MOVEMENTS_TO_AVOID`
remain exact, authoritative exclusions each matching at least one shipped
exercise (§Decision 12).

#### 5. No severity inference, and no workload reduction in W-4B

The profile carries no severity and none may be invented. Specifically W-4 must
not, from an affected area or from any count of areas:

- lower `intensity`, `rpeCap`, `daysPerWeek`, sets, repetitions or volume;
- set `blocked` or `requiresMedicalClearance`;
- change nutrition (§Decision 13);
- treat "more areas declared" as "more severe".

**W-4 implements movement exclusion only.** A conservative workload reduction
may be desirable, but it requires a **separately defined deterministic signal**
that does not exist today — the profile has no severity, no pain scale, no
onset, no duration, and inventing one from area count would be exactly the
clinical inference ADR-P017 Decision 3 forbids. Any such signal needs its own
ADR revision, its own input, its own rule version and its own copy. Until then
the honest statement is: **a declared movement removes exercises; it never
makes the plan easier**, and a declared area (§Decision 4) changes nothing at
all.

**Confirmed by the owner on 2026-09-10:** W-4 consumes explicitly declared
movements only, and workload reduction is deferred.

#### 6. No active profile — and a tombstone — means no wellness exclusions

`getWellnessSafetyProfile` selects `WHERE id = ? AND user_id = ? AND deleted_at
IS NULL` (`wellness-safety-profile.repository.ts`), so a removed profile reads
as `null` and a tombstone can never be consumed. W-4 therefore treats
`profile === null` as **`WellnessSafety` absent**: zero exclusions, no reason
codes and no explanation.

**Semantically identical to the baseline, not byte-identical.** §Decision 11
bumps `ENGINE_RULE_VERSION`, so an assessment computed after W-4B **cannot**
equal one computed at `8cb9271`: `CoachAssessment.ruleVersion` and every
`Recommendation.ruleVersion` carry the new value by design. The frozen
requirement is that for an absent profile **every other field is unchanged** —
body composition, metabolics, nutrition, the whole training plan including an
empty `excludedMovements`, and the recommendation set with identical ids,
order, titles, explanations and inputs. The only permitted difference is the
intentional version string (§Decision 12, test J38).

This is not a safe-state fallback — it is the accurate statement that the user
has declared nothing. Removing a profile must return the plan to its
unrestricted form deterministically, which is the visible half of W-3's
privacy-preserving removal.

**`absent` does not skip the conflict inspection.** Under C-B (§Decision 9) an
absent or tombstoned local profile contributes an **empty** movement set, but
the relevant PENDING conflicts are still selected, decoded and unioned: a
declaration that another device made and pushed must not be lost merely
because this device has nothing active. Only when there is no active local
profile **and** no relevant PENDING conflict is the outcome plain `absent`.

#### 7. Pending local edits protect the user immediately

W-2 writes locally as `pending` and enqueues in the same transaction, and the
local row is the read source. So a declaration protects the user **before it
synchronizes**, offline included: W-4 consumes the local row regardless of
`sync_status`, and `pending` is never a reason to withhold an exclusion. The
plan may therefore change while the queue is still draining, which is the
intended behaviour and must be asserted by a test.

#### 8. Invalid or corrupt wellness data fails closed into the canonical Error state

W-2's decoders throw `WellnessProfileInvalid` rather than returning a degraded
profile, and W-3 renders that as its own Error treatment. W-4 inherits the same
discipline: the consumption layer exposes a third outcome, distinct from both
"no profile" and "profile":

| Outcome | Meaning | Exclusions | Plan |
|---|---|---|---|
| `absent` | No active profile (§Decision 6) | none | normal, unrestricted |
| `available` | A strictly decoded profile | per §Decision 3 | personalized |
| `unavailable` | The stored row — or a relevant server snapshot (§Decision 9) — could not be decoded, or the read failed | **none, and the plan is not presented as personalized** | see below |

**`unavailable` must never be represented as "no limitations declared"**, and
it is **not** `absent`. The generated routine must not be shown as a plan that
respects the user's declarations, because the app does not know what they are.

**`unavailable` is the canonical `Error` state** — one of the eight names
`.ai/08_UI_UX.md` §Canonical State Patterns fixes (Loading, Empty, Data-gap,
Error, Offline, Pending sync, Conflict, Web unavailable), approved by ADR-P022
Decision 15. A failed read or a refused row is an **operation failure**, so it
takes the `error` tone and its copy obligations. It is **not** Data-gap (nothing
is a missing prerequisite the user supplies elsewhere), **not** Empty (no read
succeeded), and it introduces no ninth state. W-3 already ships the localized
copy for exactly this condition (`wellness.safety.invalidTitle` /
`invalidMessage`), and W-4C adds the routine-surface equivalent: the plan cannot
account for declared limitations right now, with the same recovery W-3 offers —
re-entering the answers. No reason, field or token value appears in rendered
copy (§Decision 10), and — as in W-3 — the stored row is left untouched.

#### 9. Unsettled conflict policy — three options, one recommendation, owner-gated

A wellness conflict is reachable: two devices can both edit the singleton and
the second push returns CONFLICT. There is **no resolution UI** (BUG-012) and
the parked state can persist indefinitely, so the policy cannot be "until the
user resolves it".

Facts that constrain the choice, and correct the first draft:

- The **current local row is the authoritative local copy**. It keeps its
  values while the op is parked, because `hasPendingOpFor` counts `CONFLICT`
  and the pull loop skips those entities (BUG-014, fixed). The read path
  therefore uses the **strictly decoded local profile** from the W-2 boundary
  and must **not** read `sync_conflicts.local_payload`, which is a snapshot of
  the operation that failed to push and can be older than what the device now
  holds.
- **The two payload columns have different shapes.** `local_payload` is the
  four-field wire payload W-2's repository enqueues (`evaluation_completed`,
  `evaluation_date`, `affected_areas`, `movements_to_avoid`, plus `id` on a
  CREATE); `server_payload` is the **complete server snapshot** returned by the
  push response. One decoder cannot parse both, and only the server side
  matches `decodeServerProfile`'s expectations.
- **A server snapshot is not "token-only".** It carries the row id and owner,
  the evaluation flag and date, `created_at` / `updated_at`, the version, the
  tombstone fields **and** the two token arrays. The first draft called it
  token-only; that was wrong.
- The `sync_conflicts` store is user-scoped since migration 006 (ADR-P030
  Decision 8), and W-3 already resolves a three-way sync state
  (`synced | pending | conflict`) in its application layer.

| Option | Safety | Privacy | Offline | BUG-012 fit | Cost |
|---|---|---|---|---|---|
| **C-A. Local-only + warning** — compute from the current local row, keep the existing report-only banner | Uses the newest local declaration, which is preserved. **Gap:** a movement declared on the *other* device is not applied on this one, so the user can be under-protected exactly while the copies disagree | Best — nothing new is read | Full | Perfect — needs no resolution affordance | Lowest: the sync-state signal already exists |
| **C-B. Conservative union, computation only** — the current local profile **plus** the server snapshots of relevant PENDING wellness conflicts | Strongest: the union can only **add** exclusions, never remove one, so no declaration from either side is lost. Under-protection is the harmful direction, and W-2 already reasons this way ("an empty `movements_to_avoid` reads as no limitations declared") | Wider than C-A: the application layer reads server snapshots outside the (unauthorized) resolution flow. Those snapshots carry identifiers, evaluation fields, timestamps and version, so **only `movements_to_avoid` is projected** and the union is never rendered, logged, persisted or pushed | Full — the snapshots are local | Compatible: the conflict stays `PENDING`, report-only, and nothing is settled | Moderate: a filtered read + strict decode + fail-closed handling + tests |
| **C-C. Suspend personalized generation** — withhold the routine while unsettled | **Safety-strong**: it declines to generate a routine from data the app knows is ambiguous, so it can never hand out a plan built on the wrong version. It withholds output; it does not weaken any exclusion | Best | Weakest of the three: the withheld feature is unavailable precisely when the user is offline and cannot converge the copies | **Poor — the reason it is rejected**: with BUG-012 there is no resolution path, so the suspension can persist indefinitely and the user has no way to end it | Moderate: two new surface states + copy |

**Recommendation: C-B**, with the projection defined exactly:

1. **Selection, before any parsing.** Consider only `sync_conflicts` rows
   matching **all** of: `user_id` = the authenticated user; `entity_type` =
   `'wellness_safety_profiles'`; `entity_id` = the singleton id
   (`wellnessSafetyProfileId(userId)`, i.e. the user id); `status` =
   `'PENDING'`. A row failing any predicate is ignored without being read.
2. **Decode strictly, through a dedicated conflict-snapshot projection.** A
   push conflict stores the wellness **wire row** as `server_payload`; unlike a
   pull change it carries **no separate `deleted` envelope flag**, and its
   tombstone state exists only as the `deleted_at` / `deleted_by` pair. But
   `decodeServerProfile(data, deleted, userId)` requires that flag and
   cross-checks it (`requireTombstone` throws `tombstone-inconsistent` when the
   two disagree), so it cannot simply be called with a guess: `false` would
   reject every tombstoned snapshot as malformed and `true` would reject every
   active one. W-4 therefore adds one pure function,
   `decodeConflictSnapshot(payload, userId)`, which:

   1. requires an object payload;
   2. **derives** the deleted state from the row — `deleted := deleted_at !==
      null` — after enforcing the pair rule that `deleted_by` without
      `deleted_at` is `tombstone-inconsistent`;
   3. delegates to `decodeServerProfile(payload, derivedDeleted, userId)` so
      every other strict rule is **reused unchanged** — owner match, singleton
      id, closed-vocabulary tokens, positive-integer version, complete RFC 3339
      timestamps, flag/date pairing and per-boundary booleans;
   4. returns only `{ deleted, movementsToAvoid }`.

   `local_payload` is never read.
3. **Active and deleted snapshots contribute differently.** Frozen cases:

   | Local profile | Relevant server snapshot | Contribution to the union |
   |---|---|---|
   | active | active | local movements ∪ snapshot movements |
   | active | valid tombstone | local movements only — the tombstone contributes **∅** |
   | absent or tombstoned | active | snapshot movements only |
   | absent or tombstoned | valid tombstone | **∅** — and, with no other relevant conflict, the outcome is `absent` (§Decision 6) |
   | any | malformed, or an inconsistent tombstone pair | `unavailable` (§Decision 8) |

   **A tombstoned snapshot never contributes tokens.** Its `movements_to_avoid`
   column is retained history — W-2 soft-deletes without blanking the columns —
   and retained history is **not an active declaration**. Treating it as one
   would resurrect limitations the user removed.
4. **Multiple matching conflicts are explicitly supported.** The singleton can
   accumulate more than one PENDING row (repeated pushes, or a revive after a
   delete). The projection is the **union of `movements_to_avoid` across every
   strictly decoded, non-tombstoned relevant server snapshot, unioned with the
   active local profile's `movements_to_avoid`** — deduplicated and sorted, so
   it is deterministic and independent of row order.
5. **Fail closed, never silently.** If **any** relevant snapshot fails to
   decode — including a malformed or inconsistent tombstone pair — the outcome
   is `unavailable` (§Decision 8), the canonical Error state. It must not fall
   back to C-A, to the local row alone, or to a partial union.
6. **Project only movements.** Nothing else from a snapshot enters computation:
   not the evaluation flag or date, not timestamps, not the version, not the
   identifiers, not `affected_areas` (inert anyway, §Decision 4). The derived
   `deleted` state is used **only** to decide whether that snapshot
   contributes.
7. **Never expose it.** The union, either of its inputs, and the fact that the
   copies differ beyond the existing report-only banner are never rendered,
   logged, sent to analytics or Sentry, written to an audit entry, persisted or
   pushed. ADR-P030 Decision 2 keeps payload rendering behind an allow-list and
   this decision adds no exception.
8. **Settle nothing.** No code path calls a resolve endpoint or mutates
   `sync_conflicts`; the surface keeps W-3's report-only conflict banner.

**C-C is rejected — but not because it is unsafe.** Withholding an ambiguous
routine is a defensible safety posture, and it is compatible with the Conflict
state: `warning` describes the **tone** of the report, and a warning-toned
surface can perfectly well accompany withheld output. It is rejected because
**BUG-012 gives the user no way to settle the conflict**, so the suspension
has no bounded exit: a feature could stay withdrawn indefinitely through no
action of the user's, which ADR-P027's non-blocking posture will not accept.
If ADR-P030 C-3 … C-7 ship a resolution path, C-C becomes a reasonable
candidate again and this decision should be revisited.

**Selected by the owner on 2026-09-10: C-B, exactly as specified above** —
including the dedicated `decodeConflictSnapshot` projection, the active /
tombstone contribution table, the multiple-conflict union, the fail-closed
rule and the never-expose rule. C-A and C-C were considered and are **not**
selected; they remain recorded for traceability, and C-C should be revisited
if ADR-P030 C-3 … C-7 ever ship a resolution path.

#### 10. Explainability through stable identifiers, with raw tokens confined to internals

The analyzer returns structured, stable identifiers; the presentation layer
translates them. Frozen shapes:

- **Reason code per exclusion**: `wellness.movement.declared` — the only reason
  code W-4 V1 emits, because a declared movement is the only source of an
  exclusion (§Decisions 3 and 4). It carries the structured input it came from,
  `{ movement: <token> }`.
- **Rule identifiers**: `WELLNESS:movement_exclusions` for the assessment
  recommendation. **As shipped at `bd71092`**, the explanation strings are the
  camelCase family every other catalogue key uses —
  `wellness.plan.limitationsAppliedTitle`, `…Body` and `…Basis`, exported as
  `WELLNESS_PLAN_EXPLANATION_KEYS` and resolved by
  `dashboard/presentation/recommendation-copy.ts`. This bullet originally
  froze a single snake_case `wellness.plan.limitations_applied`; that spelling
  was **retired before merge** because two spellings of one idea is how a
  surface ends up printing a raw key, and a repository-wide scan asserts it
  appears in no production file.
- **Rule version**: every emitted reason carries `ENGINE_RULE_VERSION`
  (§Decision 11), as `engine.ts` already does for all recommendations.

**Where raw tokens are allowed, and where they are not.** The first draft
required `{ movement }` inputs while banning tokens "in `inputs`" — a
contradiction. The rule is a boundary, not a blanket:

| Location | Language-neutral tokens (`lower_back`, `heavy_hinge`) |
|---|---|
| Analyzer/engine return values, `Recommendation.inputs`, `explanationKeys`, in-memory state | **Allowed**, and required for explainability — they must be **validated** members of the shipped vocabularies before being placed there |
| Rendered user-facing copy, in any language | **Forbidden** — labels resolve through W-3’s one-way token → localization-key maps |
| Logs (`logError` / `logWarn`), analytics, Sentry, audit records | **Forbidden** — including counts, the evaluation date and any other profile value |
| The user's own `wellness_safety_profiles` row and the authorized W-2 sync payloads | **Allowed** — W-1 designed `affected_areas` / `movements_to_avoid` as persisted, synchronized, owner-scoped columns and W-2 ships their transport. W-4 neither changes nor extends that contract |
| Any **new** W-4 persisted or synchronized artifact | **Forbidden** — W-4 introduces no table, column, row, queue entry or payload of its own |
| The C-B computed union, `Recommendation.inputs` / reason codes, evaluation metadata, derived explanation state | **Never persisted, pushed, logged, audited, sent to analytics or Sentry, or rendered as raw tokens** — they live only in memory for the duration of one computation |

So `inputs: { movement: "deep_squat" }` is correct and expected, while a
rendered string or a Sentry breadcrumb containing `deep_squat` is a defect. The
same boundary applies to area tokens: they may travel inside validated
structured state and may be rendered **only** through their authored label.

**The storage rule, stated precisely.** An earlier revision of this table said
tokens were forbidden in "persisted rows and sync payloads", which contradicts
shipped behaviour: W-1 deliberately persists both token arrays in
`wellness_safety_profiles` (PostgreSQL `text[]`, SQLite JSON-array `TEXT`,
both allowlisted at the storage boundary) and W-2 synchronizes them through
`/sync/push` and `/sync/pull`. That is the contract, and it stands. What W-4
may not do is **add** a persisted or synchronized wellness-derived artifact —
no cached exclusion set, no materialized explanation, no analytics record, no
audit entry, no new queue operation. Raw tokens are therefore permitted in
exactly two places: validated internal domain structures, and W-1/W-2's
existing storage and transport contract. **Localization is mandatory at the
presentation boundary**, without exception.

**Never, in rendered copy, a log, an analytics event, a Sentry payload or an
audit record:**

- a raw vocabulary token; the count of declared areas or movements; the
  evaluation date; or any other value read from the profile;
- medical language — no diagnosis, condition, severity, treatment,
  rehabilitation, clearance, "safe", "cleared", "approved" or "medically fit",
  under the enforced-by-spec discipline W-3 shipped;
- the conflict union, either of its inputs, or the fact that the copies differ
  beyond the existing report-only banner (§Decision 9).

The legacy `SAFETY:movement_exclusions` recommendation (`engine.ts:104-114`)
**interpolates raw tokens into an English sentence**
(`avoid: ${training.excludedMovements.join(', ')}`). W-4 must **not** extend or
reuse it. W-4 emits its own recommendation whose `title` and `explanation` come
from localization keys while its `inputs` carry validated tokens — and the
legacy string stays unreachable in public v1 because `restrictions` stays
empty.

#### 11. Version bumps, derived from what is actually stamped and stored

W-4 changes engine output (`TrainingPlan.excludedMovements` becomes non-empty
for a declaring user) and routine content (exercise selection changes). The
**capability** lands in W-4B and the **observable** change in W-4D
(§Implementation slices), so `ENGINE_RULE_VERSION` bumps with the former and
`WORKOUT_ROUTINE_RULE_VERSION` with the latter. Therefore:

**Both bumps are done at `bd71092`** — the "Decision" column records what was
required and the "Delivered" column what shipped.

| Constant | Decision | Why | Delivered |
|---|---|---|---|
| `ENGINE_RULE_VERSION` | **MUST bump** `icoach-rules@1.1.0` → **`@1.2.0`** | A behavioural change to a rule that stamps `CoachAssessment` and every `Recommendation`; `.ai/07_ICOACH.md` §Rule Versioning forbids overwriting a rule in place. Minor, not major: inputs and output shape are additive | **Done** in W-4B (`201b824`) |
| `WORKOUT_ROUTINE_RULE_VERSION` | **MUST bump** `icoach-workout-rules@1.0.0` → **`@1.1.0`** | Generated routines change for a declaring user (`workout-routine-generator.ts` now receives non-empty exclusions) | **Done** in W-4D (`bd71092`) |
| `WORKOUT_ROUTINE_CONTRACT_VERSION` | **No bump** | The request/response shape does not change — `WorkoutRoutineRequest.excludedMovements` already exists | **Confirmed unmoved** at `bd71092` |
| `EXERCISE_CATALOG_VERSION` | **No bump** | No catalogue data changes. W-4 only reads it | **Confirmed unmoved** at `bd71092` |
| `MEAL_RULE_VERSION`, `CATALOG_VERSION` | **No bump** | Nutrition is untouched (§Decision 13) | **Confirmed unmoved** at `bd71092` |
| `WELLNESS_SAFETY_PROFILE_CONTRACT_VERSION` | **No bump** | No contract, schema or vocabulary change | **Confirmed unmoved** at `bd71092` |

**Recomputation and backward compatibility.** Assessments and routines are
computed on demand and never persisted, so no stored assessment changes
meaning. The bump does mean an assessment produced after W-4B **cannot be
byte-identical** to one produced at `8cb9271`, for any user, because the
version string itself changes; for an absent profile everything else must be
unchanged (§Decision 6).

The one persisted artifact stamped with `ENGINE_RULE_VERSION` is
`progress_snapshots`, unique on `(user_id, week_start, rule_version)`. Bumping
therefore **adds** a row per recomputed week instead of overwriting one —
historical integrity holds by construction (`.ai/07_ICOACH.md` §Historical
Integrity) — but the added rows carry **numerically identical values**, because
`computeWeeklySnapshots` consumes no wellness data. That is pure version churn,
and it synchronizes as new CREATEs.

Two ways to handle it; **the owner selected V-2 on 2026-09-10**:

- **V-1 — accept the churn.** Bump `ENGINE_RULE_VERSION` and let each user gain
  one duplicate snapshot row per recomputed week. Zero refactor; a one-time,
  bounded increase in rows and sync volume; ADR-P016's snapshot identity is
  unchanged.
- **V-2 — split the constant (recommended, retained after the 2026-09-10
  revision).** Introduce `PROGRESS_SNAPSHOT_RULE_VERSION`, which **stays at
  the current literal `'icoach-rules@1.1.0'`**, and have
  `progress-analysis.ts` stamp that instead of `ENGINE_RULE_VERSION`.
  **This is the selected policy.** W-4B introduces the constant with that
  exact literal, so no stored `progress_snapshots` value changes and no new
  row appears for an unchanged week; the one-line ADR-P016 reconciliation note
  travels with W-4B.
  No stored value changes, no new rows, no sync volume, and the two rule
  families become independently versionable — which is what
  `.ai/07_ICOACH.md` §Rule Versioning implies for distinct rules. It needs a
  short reconciliation note in ADR-P016 (snapshot `rule_version` semantics) and
  is otherwise a two-line change.

#### 12. Deterministic test specification

Every case is deterministic: no clock, no randomness, no network, and no real
database except where stated. Ids are stable so a slice can cite them; the
owning slice is named in §Implementation slices.

**A — Analyzer unit tests** (`icoach/domain/wellness-safety.spec.ts`)

1. **Movement pass-through.** Each of the 18 `WELLNESS_MOVEMENTS_TO_AVOID`
   tokens, declared alone, yields exactly itself as an exclusion; table-driven.
2. **Exact authoritative exclusions.** The exclusion set is always a subset of
   the shipped vocabulary and every emitted token matches ≥ 1 shipped catalogue
   exercise — computed from the shipped constants, so a catalogue or vocabulary
   change fails the test rather than stranding a token.
3. **Areas are inert.** Each of the 18 `WELLNESS_AFFECTED_AREAS`, declared
   alone and then all 18 together, yields **zero** exclusions and **zero**
   reason codes; table-driven over the shipped constant, so adding an area
   cannot silently start producing exclusions (§Decision 4).
4. **Areas stay valid inputs.** All 18 areas are accepted by
   `WellnessSafetyInput`, survive normalization and are carried through
   unchanged — proving the field is inert, not rejected or dropped.
5. **Evaluation fields are inert.** Two inputs differing **only** in
   `evaluationCompleted` / `evaluationDate` produce byte-identical analyzer and
   engine output — both computed at the **new** rule version, so this is an
   equality between two current results, never against the baseline.
6. **No severity or workload output** exists on the return type (asserted
   structurally, so adding one is a deliberate contract change).
7. **Empty declarations** produce zero exclusions and zero reason codes.
8. **Idempotence and order-independence**: shuffled input arrays produce
   identical output; running twice changes nothing.

**B — Engine unit tests** (`icoach/domain/engine.spec.ts`)

9. A declaring wellness input produces the expected `excludedMovements` and
   leaves `blocked`, `requiresMedicalClearance`, `intensity`, `rpeCap`,
   `daysPerWeek` and the whole `nutrition` block unchanged versus the same
   input without wellness data.
10. `restrictions: []` with wellness data present never triggers
    `SAFETY:medical_clearance` or `SAFETY:bp_crisis_block`.
11. The emitted recommendation carries the new `ENGINE_RULE_VERSION`, the
    `wellness.movement.declared` reason code and **validated tokens in
    `inputs`**, while `title` and `explanation` contain **no** raw token because
    they are built from localization keys (§Decision 10).

**C — Adapter / read-path integration** (`dashboard/application/icoach-adapter.spec.ts`)

12. `absent` / `available` / `unavailable` each produce the specified
    assessment, and `restrictions` stays `[]` in all three.
13. A tombstoned profile behaves exactly as `absent` (real repository read).

**D — Invalid data**

14. A corrupt stored row (each `WellnessProfileInvalid` reason) yields
    `unavailable` — never an empty exclusion set treated as "no limitations",
    and never `absent`.
15. `unavailable` renders the canonical **Error** treatment (§Decision 8) and
    never writes, deletes or repairs the stored row.

**E — Pending sync**

16. A `pending` local edit is consumed immediately, offline, before any push.
17. Draining the queue does not change the computed exclusions.

**F — Conflict** (per the approved option; C-B as specified)

18. **Selection.** Rows are filtered by user, `wellness_safety_profiles`, the
    singleton entity id and `PENDING` **before** parsing: a row belonging to
    another user, another entity type, another id or a resolved status is never
    decoded.
19. **active ↔ active.** An active local profile and an active server snapshot
    union their movements; neither side loses a token.
20. **active ↔ tombstone.** A valid tombstoned snapshot contributes **∅**: the
    result equals the local movements exactly, and a token present only in the
    tombstone's retained columns is provably absent.
21. **absent or tombstoned local ↔ active snapshot.** With no active local
    profile the relevant conflicts are **still inspected**, and the result is
    the snapshot's movements — asserted for both an absent row and a locally
    tombstoned one.
22. **tombstone ↔ tombstone.** No active declaration on either side yields
    **∅**, and with no other relevant conflict the outcome is `absent`, not
    `unavailable`.
23. **Malformed tombstone.** A `deleted_by` without `deleted_at`, an
    unparseable `deleted_at`, or any other refusal from
    `decodeConflictSnapshot` yields `unavailable` — never local-only, never an
    empty set, never a partial union.
24. **Multiple conflicts.** Two or more relevant PENDING rows union every
    active server declaration plus the active local declaration —
    deduplicated, sorted, identical under reordering, and with tombstoned rows
    among them contributing nothing.
25. **`local_payload` is never read** — asserted with a fixture whose
    `local_payload` holds a token that must **not** appear in the result while
    the current local row does not contain it.
26. **Shape discipline.** The snapshot is decoded as a full wire row
    (identifiers, evaluation fields, timestamps, version, tombstone, tokens),
    the `deleted` state is **derived** from the tombstone pair rather than
    assumed, and **only** `movements_to_avoid` reaches computation.
27. **Nothing is settled or leaked.** No resolve endpoint is called, no
    `sync_conflicts` row is mutated, and no payload value is rendered, logged,
    persisted or pushed.

**G — Routine generation** (`workout/application/workout-routine.service.spec.ts`)

28. Declared movements reach the generator and remove exactly the expected
    exercises — table-driven over all 18 tokens against the real catalogue.
29. A declaration set that empties a mandatory slot produces the §Decision 15
    outcome — the canonical Error treatment, **not** a crash and **not** a
    routine that ignores an exclusion.
30. Identical inputs produce identical routines (deep equality, no snapshots).
31. **Assessment and routine agree.** For the same user and inputs, the
    exclusion set the assessment reports and the set the generator filters on
    are the **same list** — the invariant the slice partition exists to
    protect (§Implementation slices).

**H — Bilingual copy**

32. Every new key exists in EN and ES with exact parity, and the token → label
    maps still cover all 18 + 18 tokens in both catalogues (the W-3 pattern).
33. Switching language changes no computed value, no exclusion set and no
    routine identity.

**I — Privacy**

34. **Rendered copy** contains no raw token, no count, no evaluation date and no
    medical vocabulary — a copy-safety spec like W-3’s.
35. **Logs, analytics and Sentry** contain none of the above either — logger and
    reporter spies assert it for the load, save, invalid and conflict paths.
    Validated tokens inside `Recommendation.inputs` and analyzer return values
    are **explicitly permitted** (§Decision 10) and are asserted to stay there.
36. **No new persisted or synchronized artifact.** Over a full
    load → compute → render → routine cycle, W-4 issues **no** write and **no**
    enqueue: the database and sync-queue modules are spied and asserted
    untouched, so the only wellness rows and payloads in existence remain W-1's
    own profile row and W-2’s own operations (§Decision 10). The C-B union and
    the reason codes exist only in memory.
37. The audit path is untouched: no wellness value reaches an audit entry.

**J — Regression**

38. **Absent profile.** For a user with no profile and no relevant PENDING
    conflict, every field of the assessment equals the `8cb9271` baseline
    **except** `ruleVersion` (and the per-recommendation `ruleVersion`), which
    carry the new value by design. Asserted field-by-field, never as byte
    equality of the whole object.
39. Medical dormancy holds: no medical import, no medical handler registration,
    `BODY_AREA_EXCLUSIONS` unchanged and still unreachable in public v1.
40. Nutrition targets and meal-plan selection are unchanged for a declaring
    user (§Decision 13).
41. With V-2, `PROGRESS_SNAPSHOT_RULE_VERSION` keeps weekly snapshots on
    `'icoach-rules@1.1.0'`, so no new `progress_snapshots` row appears for an
    unchanged week.

#### 13. Physical limitations never touch nutrition

`planNutrition` takes no restriction input and W-4 does not add one. Meal-plan
exclusions keep coming only from `dietary_preferences`: **allergy and food
preference handling stays exactly where ADR-P014 put it**, and a declared
movement or area must not add, remove or reorder a food, change a target, or
alter the plan key. Tests 31 and 9 pin this in both directions.

#### 14. Explicitly out of scope for W-4

**W-5 supplements** (needs its own accepted ADR and legal review), payment /
Azul, any medical advice, diagnosis or clearance semantics, **conflict
resolution** (ADR-P030 C-3 … C-7 were unauthorized when W-4 was scoped; they
have all since shipped, and BUG-012 is Done — it remains out of scope *for
W-4*), reactivating the medical domain, external configuration, and any schema,
migration, dependency or API change. W-4 is a mobile-domain change: it adds no
table, no column, no endpoint
and no dependency.

#### 15. When exclusions leave a required slot empty, report it — never re-include

Exclusions come only from what the user explicitly declared (§Decisions 3 and
4), and a wide enough declaration can still empty one of the five mandatory
slots — `deep_squat`, `lunge` and `jumping` together, for example, leave the
`squat` slot with no eligible exercise.

W-4 must **not** silently drop an exclusion to make a plan buildable: that
would hand the user a routine containing exactly what they asked to avoid,
which `.ai/07_ICOACH.md` §Safety Layer forbids ("Never recommend … exercises
conflicting with injuries"). **Coverage is never a reason to weaken a
declaration** — the same principle that retracted the area mapping
(§Decision 4).

The generator already throws `INSUFFICIENT_CATALOG_COVERAGE` and
`selectWorkoutRoutine` already returns `{ status: 'error', code,
missingPatterns }`. **That is an operation failure, so it takes the canonical
`Error` treatment** — `error` tone, no fabricated content, per
`.ai/08_UI_UX.md` §Canonical State Patterns. The first draft called it an
"explicit, localized, non-error state", which is wrong twice: it is a failed
operation, and naming it a distinct state would invent a **ninth** canonical
name where ADR-P022 Decision 15 fixes **eight** (Loading, Empty, Data-gap,
Error, Offline, Pending sync, Conflict, Web unavailable).

Its localized copy (W-4D) must:

- stay **calm and non-blaming** — this is a catalogue limitation, not a user
  mistake, and it must not read as a crash;
- state that **every declared exclusion is being kept**;
- offer **reviewing the declarations** as an available action, without
  implying that removing a limitation is required, expected or "the fix";
- name **no** raw token and no `missingPatterns` value (§Decision 10);
- avoid any suggestion that training anyway is safe, or that a professional has
  approved anything (ADR-P017 Decision 1).

The plan surface already owns the other two arms — `gap` when the assessment is
missing, and `blocked` — so W-4D adds copy to an existing selection shape
rather than a new state machine.

### Options Considered

**Architecture.**

1. **Engine-integrated (chosen).** The analyzer lives in the iCoach domain,
   `EngineInput` gains an optional `wellness` field, and
   `TrainingPlan.excludedMovements` carries the result to every consumer,
   including the shipped `toTrainingGuidance` projection.
2. **Adapter-side only (rejected).** Compute exclusions outside the engine and
   pass them straight into `selectWorkoutRoutine.preferences.excludedMovements`
   — the seam already exists and `ENGINE_RULE_VERSION` would not need to bump.
   Rejected because `.ai/07_ICOACH.md` §Rule Priority ranks "user-declared
   physical limitations" **first among the engine's own rules**, and
   `TrainingPlan.excludedMovements` is the engine's declared output for this
   concept; keeping limitations outside the engine would leave the assessment
   claiming an empty exclusion list while the routine excluded movements — two
   contradicting sources of truth, and no explainability in the assessment.
3. **Extend `restrictions.ts` (rejected).** Cheapest to write, and wrong: it
   would put wellness declarations through a medical type carrying severity,
   clearance and blood pressure, and would resurrect `behind_neck_press`.

**Affected-area handling.**

4. **No automatic mapping — areas are inert context (chosen)** — §Decision 4.
   The movement list is authoritative and can express every token, so nothing
   a user needs is unreachable.
5. **Curated per-region mapping (retracted; it was the first draft).** An
   18-row area → movement table. Retracted because it is not
   repository-provable and because three rows (`knee` without `lunge`,
   `shoulder` and `elbow` without `heavy_pressing`) were narrowed **to keep the
   generator able to build a plan** — the coverage trade §Decision 15 forbids.
   Reviving it needs a separately accepted ADR revision plus qualified
   exercise-domain review.
6. **Derive from the catalogue’s `bodyAreas` field (rejected).** It covers 8 of
   18 areas, mixes in `back`/`core`/`full_body`, and inverting it empties
   mandatory slots (§Context). It is an authoring aid, not a biomechanical
   model.
**Conflict** — §Decision 9 (C-A / C-B / C-C).
**Versioning** — §Decision 11 (V-1 / V-2).

### Rationale

The safety asymmetry decides most of this ADR: **failing to exclude a movement
the user asked to avoid is worse than excluding one more than strictly
necessary**, while *inventing* clinical meaning is worse than both. That
ordering produces an exclusion engine driven only by what the user actually
declared (§3), a refusal to derive anything from an area (§4), a refusal to
infer severity or workload (§5), fail-closed handling of undecodable data (§8),
a union-based conflict projection (§9), and an honest Error state instead of a
quietly relaxed plan (§15).

The 2026-09-10 revision applies that same ordering to the ADR itself: the
retracted mapping had been narrowed for generator coverage, the one trade this
document says must never be made. Removing it costs the product nothing a user
cannot express directly, and removes an unattributed claim about the user's
body from a wellness app.

Everything else follows the repository’s own precedents: a dedicated wellness
type rather than the medical one (W-1’s reasoning, extended), stable reason
codes with localized presentation (`.ai/07_ICOACH.md` §Explainability, W-3’s
copy discipline), and rule versions that are bumped rather than overwritten.

### Consequences

**Positive**

- The user’s **explicit** declarations become effective, deterministically and
  identically in both languages, through a seam that already exists and is
  already documented for wellness use.
- No area is reinterpreted, so the app makes no claim about the user’s body
  that a qualified professional has not made.
- No schema, migration, endpoint or dependency change; medical dormancy holds.
- The retained parity tests keep both vocabularies honest: areas stay valid
  inert inputs, movements stay exact authoritative exclusions.

**Negative**

- **A declared area does nothing to the plan.** That is the honest V1
  behaviour, but it is a real product gap: a user who declares `knee` and
  expects fewer squats gets none of that until they also declare `deep_squat`.
  W-4C copy must state it plainly, and the future-mapping ADR revision is where
  it gets closed.
- A wide **movement** declaration can still leave no buildable routine (§15),
  which needs its own localized Error copy.
- `ENGINE_RULE_VERSION` churn on `progress_snapshots` unless V-2 is chosen.
- C-B adds a second reader of conflict payloads before ADR-P030’s resolution
  flow exists.
- The catalogue is small (33 exercises); wide declarations thin it quickly. A
  larger catalogue is the real fix and is out of scope here.
### Implementation slices for W-4B onward

Each needs its own authorization, branch, validation and review.

**The mandatory invariant.** *No merged commit may make wellness consumption
user-reachable unless the assessment and routine generation both honour the
same exclusions, with complete EN/ES copy, Error handling and privacy
guards.* An earlier partition activated the engine in one slice while routine
selection still passed the hardcoded `[]`, which would have shipped exactly
the contradiction this ADR rejects: an assessment reporting exclusions above a
routine that ignores them. The partition below makes that state unreachable by
construction.

**All four slices are delivered.** The table is kept as the frozen partition
the delivery was held to; the **Delivered** column records what actually
landed.

| # | Slice | Contents | User-reachable? | Delivered |
|---|---|---|---|---|
| **W-4B** | **Analyzer, types and engine seam — shipped dormant** | `WellnessSafetyInput`, `wellness-safety.ts`, `decodeConflictSnapshot`, the **optional** `EngineInput.wellness` field, `TrainingPlan.excludedMovements` wiring, `ENGINE_RULE_VERSION` → `@1.2.0`, the §11 version separation (V-2 constant). The adapter still supplies **no** wellness input. Tests **A1–A8, B9–B11, J38–J41** | **No** — nothing called the seam; the only observable difference was the version string | **Yes** — PR #145, `b0d8dd9`, merged `201b824` |
| **W-4C** | **Prepared but unreachable read path, copy and states** | The owner-scoped read of the W-2 boundary, the three outcomes of §8, the C-B conflict projection (§9), the EN/ES copy, and the privacy/Error components — all **wired to nothing**: no adapter activation, no route change, no surface renders them. Tests **C12–C13, D14–D15, E16–E17, F18–F27** at the module boundary | **No** | **Yes** — with W-4D, PR #146, `89b7db0`, merged `bd71092` |
| **W-4D** | **One atomic activation slice** | Simultaneously: pass `wellness` into the engine; pass `TrainingPlan.excludedMovements` into routine selection **instead of `[]`**; bump `WORKOUT_ROUTINE_RULE_VERSION` → `@1.1.0`; enable the localized explanations; handle `unavailable` **and** `INSUFFICIENT_CATALOG_COVERAGE` as canonical **Error** treatments. Tests **G28–G31, H32–H33, I34–I37** plus the adapter and regression cases re-run end to end | **Yes — and only here** | **Yes** — with W-4C, PR #146, `89b7db0`, merged `bd71092` |
| **W-4E** | **Documentation and conformance closure only** | Reconciling `.ai/11_BACKLOG.md`, this ADR, `.ai/13_MIGRATION_ROADMAP.md`, `.ai/16_SQLITE_SCHEMA_DESIGN.md`, `.ai/17_PRODUCT_FLOWS.md`, `.ai/18_SCREEN_STATE_MATRICES.md` and `.ai/19_COPY_DECKS.md` against `bd71092`, and closing this ADR | No | **This change** |

**W-4C and W-4D are delivered as one implementation PR** — the owner selected
that shape on 2026-09-10, and it is the safer of the two. The invariant is
about what a *merged commit* exposes,
not about the number of slices. Splitting them is allowed **only** because
W-4C is unreachable; merging them is allowed because the result activates
everything at once. What is **not** allowed is any ordering in which the engine
honours a declaration that the routine generator does not, or in which a
reachable state lacks its EN/ES copy, its Error treatment or its privacy
guard.

**Why W-4B carries no copy.** It renders nothing — there is no surface in that
slice, so it cannot "render the localized safe copy" as the first draft said.
Its tests are pure unit tests.

### Owner decisions — settled 2026-09-10

All four are decided; none remains open. See §Owner acceptance for the table.

1. **Accept this ADR** — **done** (Accepted 2026-09-10).
2. **§Decision 9 — conflict policy** — **C-B, exactly as specified.**
3. **§Decision 11 — version handling** — **V-2**, with
   `PROGRESS_SNAPSHOT_RULE_VERSION` frozen at `icoach-rules@1.1.0`.
4. **§Decision 5 — scope** — **declared movements only**; workload reduction
   deferred to a future ADR revision and a real deterministic signal.

**Delivery shape, also settled:** W-4B ships on its own; **W-4C and W-4D ship
together as one atomic activation PR**; W-4E is documentation closure. The
mandatory invariant in §Implementation slices governs any resequencing.

**Still not an owner decision in this ADR:** the affected-area mapping. It is
retracted (§Decision 4), and reviving it is a **separate ADR revision** with
qualified exercise-domain review — not a choice to be made inside a W-4
implementation slice.
### Related Documents

- `.ai/07_ICOACH.md` — rule priority, explainability, rule versioning, safety layer
- `.ai/09_TESTING.md` — iCoach deterministic testing requirements
- `.ai/11_BACKLOG.md` — ADR-P017 acceptance criteria; BUG-012; BUG-014 (Done)
- `.ai/12_DECISIONS.md` — ADR-P014 (dietary preferences), ADR-P015 (workout),
  ADR-P016 (progress snapshots), **ADR-P017** (W-0 … W-5), ADR-P019 (Web),
  ADR-P022 (state model), ADR-P027 (onboarding/navigation), **ADR-P030**
  (conflict review and resolution)
- `.ai/13_MIGRATION_ROADMAP.md` — wellness slice sequencing
- `.ai/17_PRODUCT_FLOWS.md`, `.ai/18_SCREEN_STATE_MATRICES.md`,
  `.ai/19_COPY_DECKS.md` — the surfaces W-4D/W-4E must reconcile

**Repository evidence read at `8cb9271`:**
`mobile/src/features/icoach/domain/{engine,restrictions,training,types,rule-versions,progress-analysis,workout-routine,workout-routine-generator}.ts`,
`mobile/src/features/dashboard/application/{icoach-adapter,dashboard.service}.ts`,
`mobile/src/features/workout/application/workout-routine.service.ts`,
`mobile/src/features/workout/domain/{exercise-catalog,exercise-exclusion,training-guidance}.ts`,
`mobile/src/features/workout/infrastructure/exercise-catalog.data.ts`,
`mobile/src/features/workout/presentation/GeneratedWorkoutPlan.tsx`,
`mobile/src/features/wellness/**`,
`mobile/src/features/nutrition/{domain/meal-plan.ts,application/meal-plan.service.ts}`,
`mobile/src/shared/infrastructure/sync/{sync-queue,sync-worker,sync-conflicts}.ts`,
`mobile/src/shared/infrastructure/database/migrations/{001-initial,004-progress-schema-activation}.ts`.

---

## ADR-P032 — Public-V1 Web Scope Boundary and the Statically Prerendered Document Shell

Status: Accepted
Date: 2026-09-16
Owner: Product / Architecture

### Context

`.ai/21_BILINGUAL_SURFACE_AUDIT.md` proved that the three shipped Web portals —
`/forgot-password`, `/reset-password`, `/verify-email` — resolve **every** string
through the bilingual catalogues, and that the **document shell around them does
not**. `BUG-016` recorded four defects, all reproduced here by exporting the
static build at `606c3e7` (`npx expo export -p web`, **21** documents):

| Defect | Evidence at `606c3e7` |
|---|---|
| F-5 fixed document language | `<html  lang="en">` on 21 of 21 documents |
| F-6 empty document title | `<title data-rh="true"></title>` on 21 of 21 |
| F-7 English-only prerendered body | `forgot-password.html` ships `Reset your password` |
| F-4 framework-English not-found | no `app/+not-found.tsx`; `expo-router/build/views/Unmatched.js` serves every unmatched URL, un-`__DEV__`-gated, with a `Sitemap` link |

Two of the four are **mechanism** questions that the pinned framework answers
unambiguously; two are **product** questions that needed an owner decision.

**What the pinned framework actually does** (read in `mobile/node_modules`,
`expo-router@57.0.8` and `@expo/router-server@57.0.5`):

- `@expo/router-server/build/static/getRootComponent.js` returns the app's
  `+html` component when one exists, and its own `build/static/html.js` — which
  hardcodes `<html lang="en">` — when none does. So the fixed `lang` is a
  default, and `app/+html.tsx` is the supported override.
  `expo-router/_ctx.{ios,android}.js` exclude `+html` from the native context,
  so the file never reaches the mobile app.
- `expo-router/build/ExpoRoot.js` sets React Navigation's
  `documentTitle: { enabled: false }`. That is why `Stack.Screen options.title`
  is a native header title and never becomes a Web document title.
- `@expo/router-server/build/static/renderStaticContent.js` renders inside
  `Head.Provider` and then splices Helmet's head tags in **immediately after
  `<head>`**, ahead of anything the shell renders. The vendored `HelmetData`
  server constructor seeds that context with an empty title, which is exactly
  the `<title data-rh="true"></title>` the audit observed. Because a browser
  takes the **first** `<title>` in a document, a `<title>` written into
  `+html.tsx` would be emitted second and ignored: feeding Helmet through
  `expo-router/head` is the only mechanism that reaches the exported title.
  `expo-router/build/qualified-entry.js` already mounts `Head.Provider` on the
  client, so no provider has to be added.
- `expo-router/build/getRoutesCore.js` generates a `+not-found` route **only**
  when the app directory does not define one, so authoring `app/+not-found.tsx`
  replaces `Unmatched` outright.

**What the framework cannot do here.** `app.json` sets `web.output: "static"`.
Every document is prerendered once, in Node, with no visitor attached. The build
therefore cannot know which of the two languages a given visitor reads. Nothing
in the repository can make a single-language static export carry a per-visitor
language; only per-locale prerendering plus hosting-level routing, or a server
render, could — and both are infrastructure decisions.

### Decision

1. **Public-V1 Web scope (owner decision).** Public V1 Web is a **responsive,
   polished bilingual portal** for account, password-recovery and
   email-verification flows and for legal/public entry surfaces. Every
   database-backed fitness feature keeps its honest **ADR-P019 Web-unavailable**
   treatment. No Web product parity is claimed, designed or scheduled by this
   ADR.

2. **The static prerender stays single-language, and says so.** The exported
   documents declare `lang="en"` and carry English body copy, because that is
   the only thing a visitor-less prerender can honestly assert. This is an
   **accepted, recorded first-paint limitation** (F-7), not a claim of
   per-locale HTML.

3. **The document language is corrected before the body renders.**
   `app/+html.tsx` inlines one synchronous `<head>` script
   (`mobile/src/shared/localization/web-document-language.ts`) that resolves the
   visitor's language and assigns `document.documentElement.lang` before the
   body is parsed. It may read **only** the non-sensitive UI language preference
   ADR-P018 §Decision 2 already approves for `localStorage`, and the browser's
   own language list. It reads no token, session, credential or user content; it
   persists nothing; it contacts nothing; and every failure mode — storage
   absent, storage throwing, no `navigator`, no `document` — resolves to the
   deterministic English fallback rather than throwing. After hydration the live
   language owns the attribute, so an in-app language switch retags the
   document.

4. **Titles go through `expo-router/head`.** A Web-only `DocumentHead` mounted
   once in the root layout supplies the product title (`web.document.title` →
   `AppFitnessRD`, per ADR-P028); the three shipped portals take the
   screen-title keys they already render natively, so **no new portal copy
   enters the product**; a screen may override it, which is how the not-found
   document is titled. The native platform file renders `null`:
   `Stack.Screen options.title` remains the only native mechanism and native
   behaviour is unchanged.

5. **The not-found screen is a repository-authored product surface.**
   `app/+not-found.tsx` renders EN/ES catalogue copy, offers one action to `/`
   (which resolves by session), and deliberately offers **no `/_sitemap`
   affordance** — a development route enumeration that would list the surfaces
   ADR-P019 keeps dormant on Web.

6. **No new infrastructure.** No per-locale prerender, no server output, no
   hosting-level language routing, no Cloudflare or DNS change, and no new
   dependency. The entire correction is repository-owned and ships inside the
   existing static export.

7. **Future Web parity is a separate, later phase.** After the mobile product is
   complete, a separately planned phase may deliver functional Web parity with
   the mobile product. It is recorded as a direction only: it is **not designed,
   not scheduled, and not release-blocking for mobile V1**, and it may not
   bypass a Web-specific architecture, security and data-synchronization review
   or its own ADR. Tracked as **`FEATURE-014`**.

### Options Considered

1. **Per-locale prerender (`/en/...`, `/es/...`).** Genuinely correct HTML per
   language, at the cost of doubling the exported documents and requiring a
   routing and redirect decision on the owner-managed Cloudflare Workers, plus
   canonical / `hreflang` handling. Rejected for V1: it buys a correct first
   paint on three portals in exchange for new infrastructure and a hosting
   decision this slice may not make.
2. **Server rendering (`web.output: "server"`).** Would let the document be
   rendered per request in the visitor's language. Rejected: it turns a static
   asset deployment into a running service and changes the deployment, security
   and cost model of the recovery host.
3. **Edge language routing at Cloudflare.** Same correctness as option 1 without
   duplicating documents, but it puts product behaviour into infrastructure the
   repository does not own or test. Rejected for V1.
4. **Accepted first-paint limitation plus a synchronous pre-hydration shell
   correction (selected).** The document is tagged correctly before the body
   renders, the title is never empty, the not-found surface is a product
   surface, and the one thing that cannot be fixed without infrastructure — the
   language of the prerendered **body** — is documented and tested as accepted
   rather than papered over.
5. **A `<title>` written into `app/+html.tsx`.** Rejected on evidence: the
   static renderer splices Helmet's empty title in ahead of it and the browser
   uses the first one, so it would not work.
6. **Duplicating portal copy into the shell script.** Rejected: it would put a
   second, untranslated-by-construction copy of product copy outside the
   catalogues, which is the class of defect this work exists to remove.

### Rationale

Option 4 is the smallest change that closes every part of `BUG-016` the
repository can close, and it is honest about the part it cannot. `lang` is the
defect with real accessibility consequence — a screen reader selecting English
pronunciation for Spanish text, and a browser offering to translate Spanish
"from English" — and it is fixed **before first paint**, synchronously, with no
flash. The empty title, which blanked the browser tab, the bookmark, the history
entry and the screen-reader page announcement, is closed for every product
document. The prerendered body copy is the only residual, it lasts until
hydration, and it is now recorded and tested as accepted rather than implied to
be fixed.

Restricting the shell script to the one value ADR-P018 already approves for
browser storage keeps the security posture of ADR-P018 / ADR-P019 exactly where
it was: nothing new is read, nothing new is written, and no sensitive material
comes near the pre-hydration path.

### Consequences

Positive:

- Every exported product document declares a language a browser and a screen
  reader can act on, corrected to the visitor's own language before the body
  renders.
- Every exported product document has a non-empty title; the three shipped
  portals are titled from the catalogues.
- An unmatched or expired recovery link lands on a bilingual product surface
  instead of framework English and a development sitemap link.
- The Web boundary is now a recorded owner decision rather than an implication.
- No infrastructure, dependency, hosting or DNS change. The Web-specific files
  are either excluded from the native bundle (`+html.tsx`) or render `null` on
  native (`document-head.tsx`), so no mobile product flow changes.
- **One deliberate native side effect: the not-found screen.** `+not-found` is
  not a Web-only route, so a malformed `appfitness://` deep link on native now
  reaches the same bilingual product screen instead of `Unmatched Route` and a
  `Sitemap` link. That is the point of F-4 — a Spanish user following a broken
  link should not meet framework English on either platform — and it changes no
  route reachable through product navigation. A Web-only `+not-found.web.tsx`
  was rejected for exactly that reason.

Negative / accepted:

- **The prerendered body is English until hydration** (F-7). A Spanish visitor
  sees English copy for the first paint of a portal. Accepted for V1; closing it
  needs option 1, 2 or 3 above.
- **The exported title is the English one**, for the same reason; Helmet
  replaces it with the localized title on hydration.
- **The correction is an inline `<script>`.** It has to be: it runs before the
  bundle exists. No Content-Security-Policy is configured for the static Web
  hosts today (Helmet applies to the API only, ADR-P021), and the export
  already carries framework inline scripts — the hydration flag and the loader
  data — so this introduces no new class of content. If a CSP is ever added, it
  must allow this script or the correction **fails closed**: the document keeps
  the deterministic `lang="en"` and nothing else changes.
- **`_sitemap.html` keeps an empty title.** Expo Router appends `_sitemap` in
  `ExpoRoot` as a sibling of the app's root slot, so it renders **outside**
  `app/_layout.tsx` and the repository has no mount point in it. Its `lang` and
  its pre-hydration script are correct, because the document shell does reach
  it. Giving it a title would mean disabling `/_sitemap` or replacing it with a
  repository-authored screen — routing decisions outside `BUG-016`. Recorded
  here, and pinned as the single named exemption in the export gate.

### Implementation

Shipped in one slice, all of it repository-owned:

- `mobile/src/app/+html.tsx` — the document shell: the `lang="en"` fallback plus
  the inline pre-hydration correction, in `<head>`, before the body.
- `mobile/src/shared/localization/web-document-language.ts` — the correction
  itself, built from the shared language constants so it cannot drift from
  `resolveLanguage()`, and serialized into the shell.
- `mobile/src/shared/localization/document-head.web.tsx` and
  `document-head.tsx` — the Web document title and live `lang`, and its native
  no-op.
- `mobile/src/app/+not-found.tsx` — the product not-found screen.
- Four catalogue keys in `en.ts` / `es.ts` (`web.document.title`,
  `notFound.title`, `notFound.body`, `notFound.action`); total **1067** each, at
  parity.
- `mobile/scripts/check-web-export.js` and `npm run verify:web-export` — the
  artifact gate, with its predicates unit-tested against markup from both the
  defective and the corrected export.

**Verified on the artifact.** A static export at this change emits 21 documents;
all 21 carry the pre-hydration correction, 20 of 21 carry a non-empty title
(`_sitemap` excepted, above), and `+not-found.html` carries the catalogue copy
with no `_sitemap` link. The three portal documents are **identical to the
`606c3e7` baseline** apart from the added title text, the inline script and the
bundle / CSS hashes — the ADR-P026 token-capture and hydration behaviour is
untouched.

### Supersedes / Preserves

- **Preserves ADR-P018** — the language preference remains the only value in
  JS-readable Web storage; no token, session or key is read or written.
- **Preserves ADR-P019** — every database-backed feature keeps its
  Web-unavailable state; no Web data capability is added or implied.
- **Preserves ADR-P026** — the portal screens are untouched; the token-capture,
  URL-scrub and hydration behaviour is unchanged, and proven so against the
baseline export.

### Addendum A — Browser color scheme after static hydration (2026-09-21)

**Status: Accepted.** Owner authorization resolves `BUG-017` as follows:

1. The visitor-less static render and React server snapshot are deterministically
   light. The browser may show that first frame briefly to a dark-mode visitor;
   this flash is an accepted V1 limitation, analogous to (but independent from)
   the single-language body limitation above.
2. Web owns a platform-specific `useTheme()` adapter backed by
   `useSyncExternalStore` and `prefers-color-scheme`. React hydrates against the
   same light server snapshot, then reads the browser snapshot, re-renders the
   **whole theme tree**, and subscribes to later OS changes. Partial subtree
   correction is not an accepted outcome.
3. Native keeps the existing `useColorScheme()` implementation. Shared theme
   definitions move to a platform-neutral module solely to prevent the Web
   adapter from importing `react-native`; the public theme API is unchanged.
4. No inline colour script, dependency, infrastructure, hosting, DNS or API
   change is authorized. Overscroll outside the React Native root is not proven
   by the viewport captures and remains an explicit residual for hosted review.
5. Repository/export correction and hosted publication are separate gates.
   Closing the repository defect does not claim the Cloudflare Workers serve the
   new artifact; publication and hosted light/dark confirmation remain required.
- **Preserves ADR-P028** — new user-facing copy uses `AppFitnessRD`.
- **Preserves ADR-P017** — no dormant medical surface is exposed, and
  `/_sitemap` is not offered as a product affordance.
- Adds no claim of Web parity, Web publication readiness, or offline capability
  on Web.

### Related Documents

- `.ai/11_BACKLOG.md` — `BUG-016`, `BUG-017`, `FEATURE-014`
- `.ai/23_THEME_SURFACE_VERIFICATION.md` — `BUG-017` capture evidence
- `.ai/21_BILINGUAL_SURFACE_AUDIT.md` — findings F-4 … F-7
- `.ai/12_DECISIONS.md` — ADR-P018, ADR-P019, ADR-P026, ADR-P028
- `.ai/13_MIGRATION_ROADMAP.md` — Phase 21
- `docs/RELEASE_READINESS.md` — §Web boundary, §Future tracks

---

## ADR-P034 — V1 Store Subscription, Entitlement Authority, and Access Boundary

Status: **Accepted**
Date: 2026-09-29
Accepted: 2026-09-29 by project owner, with Decisions 1–12 and the four
acceptance decisions below approved as drafted
Owner: Product / Architecture / Security / Legal

### Context

The owner selected a paid public-v1 model on 2026-09-29:

- one auto-renewing monthly subscription;
- one month free before the paid renewal;
- owner target of US$5/month;
- no advertising;
- initial launch in the Dominican Republic.

The repository contains no purchase SDK, store product, payment endpoint,
subscription table, entitlement guard, paywall, webhook, receipt verifier,
provider account or secret. Existing statements that payments are post-v1 are
therefore superseded only as **planning statements**: implementation remains
zero.

This purchase unlocks digital app functionality. Google Play's Payments policy
names fitness subscriptions among purchases that use Play Billing unless an
applicable exception/program applies. The Dominican Republic is not on Google's
current alternative-billing market list. Apple App Review Guidelines require
In-App Purchase for digital features consumed in the app and permit
auto-renewing subscriptions that provide ongoing value. Azul is consequently
not a compliant default native checkout for this product contract.

Expo's official IAP guide lists both `react-native-purchases` (RevenueCat) and
`expo-iap`. Both require custom native code and a development build; Expo Go
cannot execute real purchases.

### Decision

1. **Store-native billing.** iOS uses Apple In-App Purchase and Android uses
   Google Play Billing. The app never collects full card or bank data. Azul is
   excluded from the native v1 subscription path. A future Web/physical-service
   use requires its own policy and architecture decision.

2. **RevenueCat is the accepted entitlement layer.** Use
   `react-native-purchases` without RevenueCat's remotely authored paywall UI.
   AppFitness owns the paywall in its design system; RevenueCat wraps StoreKit /
   Play Billing, validates purchases and unifies entitlement state. This is the
   fastest path and avoids building two receipt/server-notification stacks.
   This adds RevenueCat as a processor/subprocessor, requires its current
   terms/DPA and deletion behavior to be reviewed, and accepts its current
   pricing model (free below its published MTR threshold, then provider fees).

3. **One stable entitlement, one product per store.** Proposed identifiers:
   entitlement `appfitness_pro`; store product `appfitness_pro_monthly`;
   offering `default`. Exact identifiers are immutable after console creation
   and must be rechecked before acceptance. Store-localized price, currency,
   billing period and introductory-offer eligibility are authoritative. The
   UI never hardcodes `$5`, “free for everyone”, or a renewal date.

4. **Account identity and minimization.** The authenticated AppFitness user UUID
   is the RevenueCat App User ID. Never send email, username, health, wellness,
   nutrition, workout or progress attributes. Configure/login only after a
   session is established. Provider identity is custom-ID-only: an
   authenticated account switch A→B calls `logIn(B)` directly, which resets
   provider ownership to B; SDK `logOut()` is prohibited because it creates an
   anonymous RevenueCat identity. Sign-out immediately closes the AppFitness
   purchase-operation boundary; the SDK may retain the last provider identity
   and cache until another authenticated account is aligned or the process
   ends, but no AppFitness purchase operation is reachable while signed out.
   Public SDK keys may be present in the client; secret keys live only in
   managed server secrets. *(Wording clarified 2026-09-30 at owner direction
   during S-2 review, replacing "logout/reset on account switch"; the account
   isolation intent is unchanged.)*

5. **Server authorization remains mandatory.** A client entitlement is UX
   evidence, never authority for protected API mutations. RevenueCat webhooks
   enter a dedicated authenticated endpoint, are processed idempotently and
   out of order against durable event/entitlement state, and drive a server-side
   authorization policy. Reconciliation must recover from missed webhooks by
   querying the provider with a server credential. Raw receipts and full
   provider payloads are not retained unless a proven requirement is accepted.

6. **Post-trial boundary.** When no
   active entitlement exists, keep sign-in, legal/privacy/support, subscription
   status, subscribe/restore/manage, account export and deletion available.
   Preserve read-only access to the user's existing local data. Block new
   tracked writes, synchronization mutations and new iCoach generation. Do not
   delete, hide, corrupt or silently stop syncing queued user data.

7. **Offline rule.** RevenueCat's
   documented offline entitlement stays active for up to three days, after
   which it is no longer reported active without an online refresh. Use that
   provider-controlled maximum; add no longer custom extension. It covers the
   product's 48-hour offline requirement. Purchase, restore and first activation
   still require network/store confirmation. After the window, the app enters
   Decision 6's read-only state. Local writes made while the trusted entitlement
   was active remain user-owned and visible, but server synchronization resumes
   only when server-authoritative entitlement is active; they are never silently
   discarded. Store billing-retry grace is a separate, console-configured state.

8. **Lifecycle semantics.** Cancellation does not mean immediate expiry;
   access follows the standing store/provider expiration. Refund/revocation can
   remove future paid access but never user-owned data. Restore purchases is a
   first-class action. Cross-device and cross-platform access is keyed to the
   authenticated account. The system must prevent one store purchase from being
   attached silently to the wrong AppFitness account.

9. **Deletion.** Account deletion removes local/server entitlement mirrors,
   provider identifiers and eligible provider customer data through a
   server-only operation, while preserving only the legally approved anonymized
   audit. It does not cancel an App Store/Play subscription on the user's behalf;
   the UI and final Terms must explain how to manage/cancel it in the store.

10. **Trial and pricing copy.** “One month free” is rendered only when the store
    reports that the user/product is eligible. The paywall displays the
    store-returned localized price/period and required auto-renewal disclosures.
    A non-eligible user sees the normal paid offer, never a false trial promise.

11. **No Expo Go release proof.** Real purchase verification requires signed
    development/release builds plus Apple sandbox/TestFlight and Google Play
    test tracks. Unit mocks and Expo Go preview mode are supplementary only.

12. **Legal/store gate.** Before submission, qualified counsel must approve the
    subscription, trial, renewal/cancellation/refund, minor/guardian-consent,
    consumer-rights, provider/DPA, retention/deletion and EN/ES wording. Apple
    App Privacy and Google Data Safety answers must be regenerated from the
    exact release binary and provider agreements.

### Options considered

1. **RevenueCat + `react-native-purchases` (recommended).** Lowest engineering
   and lifecycle risk; one entitlement model across both stores; added external
   processor, contract, disclosure and eventual provider cost.
2. **Direct stores through `expo-iap`.** Removes RevenueCat but leaves
   AppFitness responsible for Apple and Google receipt validation, server
   notifications, retries, reconciliation and lifecycle drift. Rejected as the
   default recommendation because it is slower and concentrates payment risk in
   new custom infrastructure.
3. **Azul inside the native app.** Rejected for the selected digital
   subscription in the Dominican Republic: it conflicts with the default store
   billing path and creates review risk.
4. **Free v1, payments later.** No longer matches the owner's commercial
   decision.

### Acceptance record

Owner authorization on 2026-09-29 accepted all four gates:

1. RevenueCat under option 1.
2. Decision 6's post-trial read-only boundary.
3. RevenueCat's documented maximum three-day offline entitlement window, with
   no AppFitness extension.
4. The one-month trial only when the store reports eligibility, and US$5 as a
   base price target rather than a hardcoded worldwide price.

Acceptance authorizes the architecture and separately reviewed implementation
slices. It does not create a RevenueCat/store account, accept external terms on
the owner's behalf, add secrets, configure products, install a dependency, or
publish/deploy anything by itself.

### Consequences

- FEATURE-012 becomes a v1 blocker delivered in separately reviewed slices.
- A native rebuild and paid-store sandbox configuration are required.
- RevenueCat joins the external-provider/privacy inventory.
- Legal/store work must be repeated after the actual data flow exists.
- Web billing is not added. FEATURE-014 remains separate; an eventual Web
  subscription must reconcile entitlements without assuming Azul is allowed or
  that RevenueCat Billing/Stripe is selected.

### External policy/technology evidence checked 2026-09-29

- Expo IAP guide: <https://docs.expo.dev/guides/in-app-purchases/>
- Google Play Payments policy:
  <https://support.google.com/googleplay/android-developer/answer/9858738>
- Google alternative-billing markets:
  <https://support.google.com/googleplay/answer/11174377>
- Apple App Review Guidelines §§3.1.1–3.1.2:
  <https://developer.apple.com/app-store/review/guidelines/>
- Apple In-App Purchase lifecycle:
  <https://developer.apple.com/in-app-purchase/>
- RevenueCat Expo integration:
  <https://www.revenuecat.com/docs/getting-started/installation/expo>
- RevenueCat pricing: <https://www.revenuecat.com/pricing>
- RevenueCat cache/offline entitlement behavior:
  <https://www.revenuecat.com/docs/test-and-launch/debugging/caching>

Policies, programs and provider pricing can change. Recheck these sources before
ADR acceptance and again before store submission.

### Implementation record — S-1 server foundation (2026-09-30)

The first separately reviewed implementation slice now ships the server-side
contract accepted by Decisions 4, 5 and 9:

- one per-user `appfitness_pro` entitlement mirror and a minimal webhook ledger
  containing only the event id, normalized routing/status metadata and a
  SHA-256 payload digest — never a receipt or full provider payload;
- an authenticated plus HMAC-verified RevenueCat webhook over the exact raw
  request bytes, event-id idempotency, retryable failures, provider-authoritative
  reconciliation and monotonic event watermarking;
- fail-closed account identity: normal alias sets resolving to multiple owned
  users are ignored, while a documented `TRANSFER` reconciles both explicit
  source and destination accounts independently so stale source access is not
  retained;
- authenticated status/manual-reconciliation endpoints and provider customer
  deletion before local account deletion, with local deletion aborted when the
  enabled provider deletion fails;
- `REVENUECAT_PROVIDER=disabled` as the default. No provider network call or
  accepted webhook is possible until separately managed secrets enable it.

This record does not advance S-2…S-6: no mobile SDK, product/offering, paywall,
write enforcement, provider account, secret, external agreement, store-console
configuration, sandbox purchase or legal approval exists yet.

### Implementation record — S-2 native purchase adapter (2026-09-30)

The second separately reviewed slice implements Decision 4's mobile boundary
without activating a commercial or external-provider path:

- `react-native-purchases` 10.10.2 is isolated behind an AppFitness port and is
  loaded dynamically only after a native iOS/Android build has both a valid
  platform public key and an authenticated session;
- missing keys, Web and unsupported native platforms stay inert. A key with the
  wrong store prefix fails closed. The stable entitlement remains
  `appfitness_pro`; no price, trial, product or offering is hardcoded;
- initial configuration receives only the authenticated AppFitness account UUID
  as App User ID. The boundary exposes no email, username, profile, health,
  wellness, nutrition, workout or progress attributes;
- account A to account B uses RevenueCat `logIn(B)` directly. SDK `logOut()` is
  deliberately not called because it creates an anonymous provider identity;
  sign-out instead revokes the local operation boundary, and a later session is
  aligned before any purchase operation;
- restore is exposed for S-3 as an explicit user action. Identity transitions
  and restores share one serialized boundary, and a result crossing sign-out or
  account replacement is discarded;
- configure, login and restore failures are replaced at the application
  boundary by a provider-neutral `SubscriptionProviderError` carrying generic
  wording and only an allow-listed operation (`configure`/`logIn`/`restore`);
  the raw SDK error, message and payload are dropped before reaching the caller
  or the dev-only logger, and a failure does not poison the identity queue.
  Tests cover initial authentication, switching,
  sign-out/re-entry, missing and malformed configuration, restore, session
  races, entitlement normalization and the prohibited attribute/logout
  surface.

No RevenueCat account, public key, secret, product/offering, paywall, provider
request, StoreKit/Play transaction or sandbox purchase was created. S-3…S-6
remain unimplemented. The dependency requires a new native build; Expo Go and a
JavaScript export are not purchase verification.

### Implementation record — S-3 paywall and account UX (2026-09-30, in-repo candidate)

The third slice implements Decisions 3, 6 (display only), 8 and 10 on the
client, without enforcement and without activating any external path:

- the S-2 port gains access, offer, purchase and management operations. The
  adapter selects the **current offering's monthly package**, so no product or
  offering identifier is frozen in code, and returns an AppFitness-owned offer:
  an opaque handle to that exact package, the store product id, the
  store-localized recurring price string, the billing period and a free trial
  only when store evidence supports it. RevenueCat types stay in the adapter;
- trial evidence is platform-specific. iOS uses the SDK eligibility check, and
  unknown, ineligible, a failed check or a paid introductory price all fall
  back to ordinary paid terms, as the SDK documents. Google Play uses the free
  phase of the default subscription option, which is the option the purchase
  uses; the SDK's eligibility call always reports unknown on Android. A
  non-monthly or unpriceable package yields no offer rather than a guess;
- purchase buys only the package the latest load returned, and only for the
  account that loaded it. A cancelled store sheet is a neutral outcome, not an
  error; a pending payment (or a completed call without an active entitlement)
  is never presented as active. Management uses the iOS sheet and, on Android,
  the provider management URL, opened only when it is `https://`;
- a session-bound store orchestrates loading, unavailable, Web-unavailable,
  offline, no-offer, error, purchasing, restoring and managing. It keeps S-2's
  generation checks: a result for an earlier session never updates the current
  account, an account switch resets the store synchronously, and a same-account
  generation change produces neutral retry copy. Failures are closed
  discriminants; no provider text, identifier or diagnostic is rendered or
  logged;
- `/subscription` and a dashboard account entry render the offer in the
  AppFitness design system (EN/ES, light/dark, 48 dp actions, wrap-safe
  layout) with store-price renewal, charge-account and deletion disclosures.
  Web renders the ADR-P019 unavailable treatment and never enables checkout.
  A build without keys says subscriptions are unavailable and the rest of the
  app is unaffected. No feature is locked (S-4 is separate).

Nothing was verified against App Store Connect, Google Play or RevenueCat: no
account, key, product, offering, purchase, trial, restore or management call
has occurred. S-3 therefore stays **In Progress** until store sandbox/test-track
and UX-4C assistive-technology evidence exist, and the renewal and
cancellation wording and store policy links remain subject to Decision 12
counsel approval and O-07. The Google Play trial rule relies on Play returning
only offers the user can redeem and must be confirmed on a test track.

### Implementation record — S-4 entitlement enforcement (2026-10-01, in-repo candidate)

The fourth slice implements Decisions 5, 6 and 7 without activating any
external path:

- **Server authority.** `ActiveEntitlementGuard` refuses a paid product
  mutation with HTTP 402 `SUBSCRIPTION_REQUIRED` unless the authenticated
  user's own durable mirror is active and unexpired. A client claim is never
  consulted. It guards sync push, conflict resolution,
  `PUT /users/me/profile` and the dormant medical mutations. Authentication and recovery, account
  deletion, subscription status/reconciliation and the signed webhook stay
  ungated. A source test enumerates every controller mutation, so a new
  unguarded one fails CI. **Enforcement is dormant while
  `REVENUECAT_PROVIDER=disabled`**, so disabled environments keep today's
  behaviour. An e2e test boots the real app with the provider enabled (dummy
  local credentials, provider replaced, no network) and proves the 402, the
  pass-through for an active mirror, and that reads, status and account
  deletion stay available.
- **Mobile boundary.** A process-local projection (`unregulated`, `checking`,
  `active`, `read-only`) is published only from S-2/S-3 provider evidence that
  passed session-generation checks. A build without keys, and Web, stay
  `unregulated` and unchanged. A configured build fails closed while the first
  read runs. Every tracked repository write asserts access inside its row's
  transaction (all 41 `enqueue` sites pass `tx`, enforced by a source test),
  so a refused write rolls back the row and never leaves an edit that only
  looks saved.
- **Offline and sync (Decision 7).** Access follows the SDK's reported
  entitlement, so RevenueCat's provider-controlled offline window is used and
  not extended. A read-only sync only pulls: the queue is left byte-for-byte
  (no push, no in-flight recovery, no retry increment). A late 402 returns the
  claimed operations to `PENDING` without retry or backoff, and a 402 during
  conflict settlement preserves the choice the same way. Writes queued while
  access was active stay user-owned and resume when access returns.
- **Product boundary (Decision 6).** Saved data stays visible. New tracked
  writes, new conflict choices and new iCoach routine and meal-plan generation
  are blocked, with a bilingual explanation. After provider evidence turns
  active, the app asks the server to reconcile its mirror. The request carries
  no receipt or payload.
- **Session safety.** A same-account generation change (for example a token
  refresh) during the entitlement read discards that read and re-reads for the
  current snapshot, at most twice, then fails closed. Access therefore never
  stays `checking` indefinitely, a stale generation never publishes, and an
  account switch publishes nothing for the previous owner.
- **Design-system amendment (owner decision, approach A).** `AppButton`,
  `AppTextInput`, `FormField` and `FormSelect` honour a paid-write disabled
  context, so write surfaces fail closed. Read and navigation actions are
  re-enabled only explicitly, each with a regression test (`.ai/08_UI_UX.md`
  v1.18).

This activates nothing. No RevenueCat account, key, secret, product,
offering, purchase or provider traffic exists, and both environments keep
`REVENUECAT_PROVIDER=disabled`. FEATURE-012 stays open: S-5 store
sandbox/release evidence and S-6 legal/store closure remain, as do all external
activation gates. A modified client could still write locally, but the server
refuses to accept those writes, which is the Decision 5 guarantee.

### Amendment A — Hard paywall: a one-month trial, then read-only (FEATURE-023, 2026-11-30)

Status: Accepted (owner, 2026-11-30: trial model, testers, export; slices S-A to S-E approved)
Amends: Decisions 3, 6 and 10. Every other decision stands, including 5 (server
authority), 7 (offline window) and 12 (legal/store gate).

**Why.** The owner chose the hard-paywall model (RevenueCat benchmark: 10.7 %
trial-to-paid with a hard paywall against 2.1 % freemium, with the same
one-year retention). Decision 6 already blocks new writes after the trial.
This amendment adds that nothing recalculates either, and that every locked
screen still shows its data.

1. **Access, and no free tier.** Full Pro access comes from one of:
   - the **app trial**: 30 days from the account's trial start, granted by
     the app with no payment method at sign-up (owner decision 1);
   - an active `appfitness_pro` entitlement (a paid store period, including
     its store free trial);
   - a promotional grant (ADR-P049).
   Without any of them the app is read-only (Decision 6).
2. **The app trial is recorded on the server, per account.** The trial start
   is stored with the account at registration, so reinstalling the app or
   changing phones never resets it. Existing accounts get their creation date.
   The server's paid-write authorization accepts an active app trial exactly
   like an active mirror, and the app reads the trial end from the server
   (cached on the device per account for offline use; a changed device clock
   cannot extend server access).
   - **From day 20** (10 days left) the app shows a dismissible paywall prompt
     and an Inicio banner with the days remaining. Full access continues until
     day 30.
   - **The store offer carries a 10-day free trial** on both base plans (new
     customers), so a person who subscribes from day 20 is first charged
     around day 30. Subscribing earlier gives up the remaining app-trial days
     (the store trial starts at the purchase); the paywall says when the first
     charge happens. The "free" line still appears only when the store reports
     eligibility (amends Decision 10).
   - Existing testers receive promotional Pro from the backoffice (owner
     decision 2).
3. **Read-only freezes time for derived views.** Views derived from "today"
   use a frozen instant: the later of the app-trial end and the provider's
   `expiresAt`, or, when neither is known, the moment this device first saw
   read-only for the account (kept locally per account). No new plan revision,
   routine or meal plan is generated, and the last saved week stays visible as
   it was. The meal rebalance, carry-over and the real-time week are not
   recalculated: the saved plan shows without them.
4. **Locked, never hidden.** A locked screen renders its saved content with
   disabled controls and one "Activar Pro" call to action. Nothing is deleted,
   hidden or emptied, and queued writes keep the S-4 behaviour (kept, resumed
   when access returns).
5. **Health Connect reads stop.** In read-only no Health Connect read or
   aggregate runs (no foreground refresh, no source probe). The Play permission
   is kept. The last totals read while access was active are kept on the
   device per account and shown with their date as "Última sincronización".
   Nothing about Health Connect is sent or synced (ADR-P048 stands).
   Implemented in S-B: the store makes no Health Connect call at all in
   read-only (not even availability or the granted-permission check); each
   live read saves `health-last-sync:<userId>` in `app_metadata` (day, instant,
   the three totals, granted types; never sessions). Without a snapshot the
   watch card says Pro brings the data back and offers no "Conectar".
6. **Reminders become one call to action.** In read-only the in-app
   notification list holds a single "Activa Pro para seguir registrando" item.
   No logging, weigh-in or evaluation reminder is built (new rule version).
   Implemented in S-B as `notifications@1.2.0`: the item opens
   `/subscription`, is undated, and its id (`activate-pro`) has no period, so
   once read it stays read.
7. **Always available** (extends Decision 6): viewing saved data, subscribe,
   restore purchases, manage subscription, sign out, delete account, legal and
   privacy, and a data export in Perfil (an on-device summary through the
   system share sheet, with no new dependency). The export excludes medical
   free text (doctor notes, conditions, medications; owner decision 3).
8. **Two plans in one offering** (amends Decision 3). Offering `default` carries
   `$rc_monthly` and `$rc_annual`, both granting `appfitness_pro`. On Google
   Play: one subscription with two base plans (monthly, annual), each with a
   10-day free-trial offer for new customers (item 2). On the App Store: one
   subscription group with two products and the same introductory offer. Price targets are about US$4.99 a
   month and US$34.99 a year; the UI shows only the store's localized strings.
   The annual plan is preselected and highlighted. Its saving is computed from
   the two store prices (same currency only) and never hardcoded. The trial
   line still appears only when the store reports eligibility (Decision 10).
9. **Server.** Every product mutation already returns 402
   `SUBSCRIPTION_REQUIRED` without access; access now also includes an active
   app trial (item 2). The enforcement scope test is widened to every
   controller file name (staff routes stay under their own guard and
   allow-list).
10. **Release builds need the RevenueCat key.** A release (non-development)
    build without a valid public platform key fails at build time, so a build
    can never ship unregulated by accident. Development and e2e builds are
    exempt.
11. **Owner and staff accounts have permanent access** (owner decision
    2026-11-30). `PRO_ALLOWLIST_EMAILS` (comma-separated, case-insensitive,
    same normalization as sign-in) lists them in each hosted environment's
    variables, never in the repository. A listed account passes the paid-write
    authorization and `GET /subscriptions/status` reports `state: ACTIVE`,
    `source: owner`, independent of RevenueCat and of the app trial; the
    status view's `source` is otherwise `store`, `trial` or `null`. The app
    treats it as active (cached per account for offline use), shows no trial
    banner or prompt, and the subscription screen shows "Acceso Pro
    permanente" with nothing to buy. Unset means nobody; a malformed entry is
    skipped and the boot log gives counts only, never an address. It is not a
    RevenueCat promotional: testers keep the backoffice grant (owner decision
    2), which expires and is audited.
12. **One payments switch, in the environment** (owner decision 2026-12-02,
    Option 1). `PAYWALL_ENFORCEMENT=off|on`, default `off`; any other value
    stops boot. Off: the paid-write guard refuses nothing and
    `GET /subscriptions/status` reports `enforced: false`, so the app stays
    unregulated (everyone at full access): no trial banner or prompt, no
    read-only, no owner card, purchasing reported unavailable, and the
    RevenueCat SDK is never started, even in a build that carries the public
    key. On: the guard enforces items 2, 9 and 11, and the app follows the same
    answer. The switch replaces "the build has a key" as the phone's trigger
    and "the provider is enabled" as the server's; `REVENUECAT_PROVIDER` keeps
    only store mirroring, so `on` with the provider `disabled` runs the trial
    and read-only with nothing to buy. The phone caches the switch device-wide
    (one server setting) for offline cold starts; a live server answer always
    wins over the cache, and a server that does not report it counts as off.
    A change reaches the phone at its next status read (sign-in, cold start or
    a new local day). Item 10's build check stays with S-G (#284), held until
    launch.
13. **The backoffice decides, and the first activation starts existing
    trials** (owner request 2026-12-02, slice 1). Proposed with its PR; the
    owner accepts it by merging.
    - **Resolution:** an explicit value staff set in the backoffice
      (`app_config.paywall_enforcement`, `'on' | 'off'`) wins; with none set
      (NULL), `PAYWALL_ENFORCEMENT` decides; with neither, off. The 402 guard
      and `GET /subscriptions/status` read it on every request (one
      primary-key read), so a change applies at once on every instance; the
      phone follows the status answer as in item 12.
    - **Backoffice:** Configuración → Cobros, under the existing
      `config.manage` permission: "Seguir el servidor", "Activado" or
      "Desactivado". `GET/PATCH /admin/api/config/paywall`; the field is
      required, so "follow the server" (`null`) is only ever sent on purpose.
      Serialized on the global row like every config write (ADR-P049
      Amendment 2) and audited as `config.update` with before and after
      (`paywallEnforcement`, `paywallEnforced`, `paywallActivatedAt`). The
      public `GET /app-config` never carries it. Turning it on asks for
      confirmation and says whether trials start now or keep counting.
    - **First activation:** the first time enforcement is effectively on,
      from the backoffice or the environment, the instant is stored in
      `app_config.paywall_activated_at` once (a conditional update, so
      concurrent instances agree) and never cleared. It is also recorded at
      boot when the environment turns it on.
    - **Trial transition, no row rewrites:** an account's trial counts from
      the later of its own `trial_started_at` and that first activation. So
      every account that existed before the activation starts its 30 days
      there; an account created afterwards keeps its own start (S-F); and
      turning the paywall off and on again restarts nobody's trial. Paid and
      promotional Pro (the store mirror) and listed owners are checked before
      the trial, so they are never affected.
    - **Before rollout (checked 2026-12-02):** no environment has enforced:
      both Railway API services run with `PAYWALL_ENFORCEMENT` unset and
      `REVENUECAT_PROVIDER=disabled`. Railway keeps no variable history.
    - **Never on without trusted store purchases** (Codex review on #301;
      supersedes item 12's "`on` with the provider `disabled` runs the trial
      and read-only"). With `REVENUECAT_PROVIDER=disabled` the store mirror
      grants nothing (ADR-P046), so paid and promotional Pro would fall to
      read-only after the trial. So a requested "on" only takes effect while
      the provider is `revenuecat`: otherwise it resolves to off, reports
      `blockedReason: 'stores-disabled'`, and is never recorded as the first
      activation. `PAYWALL_ENFORCEMENT=on` with the provider disabled boots
      (no boot failure, so a deploy never breaks on it) with a warning in the
      log. The backoffice refuses any value that would ask for "on" there
      ("Activado", or "Seguir el servidor" while the variable is `on`) with
      409 `PAYWALL_STORES_DISABLED`, storing and auditing nothing; it shows
      why and disables those choices. "Desactivado" is always allowed.
    - **Accepted risk:** accounts created while the paywall is off after a
      first activation (on → off → later on) count from their own creation,
      so part of their trial runs while nothing is enforced.

**Risks accepted with this amendment.**
- The app trial asks for no payment method, so trial-to-paid conversion will
  sit below the hard-paywall benchmark that assumed store trials.
- Deleting the account and registering again with the same email starts a new
  trial (Decision 9 deletes the account record). Preventing it would mean
  keeping a trace of deleted accounts, which needs its own privacy decision.
- Subscribing before day 20 gives up app-trial days; the paywall states the
  first charge date so nobody is surprised.
- Offline: the cached trial end lets the app work offline during the trial;
  writes still sync only when the server agrees (Decision 7).
- A paying user offline for more than three days goes read-only until the
  next online check (provider rule).
- Owner access (item 11) follows the account's email. Anyone who controls a
  listed address controls permanent access, so list only addresses the team
  owns. Removing an address takes effect on the server at once, and in the
  app at its next status read (sign-in, app start or a new day).

### Related documents

- `.ai/11_BACKLOG.md` — FEATURE-012, FEATURE-023
- `.ai/02_TECH_STACK.md` — approved purchase dependency and activation boundary
- `.ai/05_SECURITY.md` — payments/identifiers are sensitive; secrets stay server-side
- `.ai/06_MOBILE.md` — native rebuild and offline-first boundary
- `docs/legal/LEGAL_APPROVAL_HANDOFF.md` — owner facts and counsel gates
- `docs/RELEASE_READINESS.md` — publication blocker and delivery sequence

---

## ADR-P035 — AppFitnessRD Dark-First Brand Theme with a Derived Light Theme

Status: Accepted
Date: 2026-10-22
Accepted: 2026-10-22 by the project owner, as written (Phase 0 review of `docs/design/GAP_ANALYSIS.md`)
Owner: Product / Design / Architecture
Would supersede: ADR-P022 Decisions 1, 5a (filled CTA only), 10, 11 and 12 and Addendum C Decisions 1–3; it **extends** ADR-0010 (MD3 role model kept)
Evidence: `docs/design/GAP_ANALYSIS.md` §Phase 1, §Phase 6

### Context

The owner approved the redesign in `docs/design/` as the source of truth. That design is dark-first: a navy stage, a blue glow, translucent glass cards, a blue → cyan gradient on buttons, cyan and orange accents, an animated heartbeat line and the mascot art. ADR-P022 chose the opposite direction, `Confident Clarity`. ADR-P022 Addendum C, accepted 2026-10-21, allowed only a single identity gradient and listed gradient CTAs, motion and fonts as unchanged. CLAUDE.md requires light and dark modes.

### Decision (proposed)

1. **Dark is the design reference; light is derived.** One brand token set (navy, deep, brand, sky, ice, cyan, energy-orange, surface, glass and line roles) produces a dark theme that matches the prototype and a light theme from the same hues with re-tuned lightness. `useColorScheme` still selects the theme; no forced dark mode.
2. **Semantic roles, still gated.** New roles are added to `ColorTokens` (for example `stage`, `glassFill`, `glassBorder`, `ctaStart`, `ctaEnd`, `onCta`, `energy`, `cyan`, `macroProtein`, `macroCarb`, `macroFat`, `chartLine`, `chartTarget`). Every foreground/background pairing a component can render is measured in `contrast.spec.ts` in both themes, including text on each gradient endpoint and on glass over its worst-case ground. Raw hex in components stays forbidden.
3. **Gradient CTA replaces D5a for the filled primary button.** The fill is `ctaStart` → `ctaEnd`, and the label `onCta` is gated against both endpoints. A solid `ctaStart` fill is the fallback where gradients do not render. The accent and energy colours remain forbidden as the CTA label colour. Disabled and pressed states keep non-colour signals (ADR-P022 D7 stands).
4. **Glass without blur by default.** A glass card is a translucent fill plus a 1 px border. A blur via `expo-glass-effect` (already installed) is optional and must not be required for legibility.
5. **Functional motion, plus one brand motif.** The heartbeat Pulse and the subtle mascot idle motion are allowed on the Login, Welcome and iCoach-building screens only. They use Reanimated (installed and approved), run at most about 2.4 s per loop, and are **fully static under reduced motion**. No motion may delay input or be the only signal of a state. Auto-advancing screens must be pausable and skippable.
6. **Mascot imagery.** `muneco.webp` and `muneco-solo.webp` become approved brand imagery for Login, Welcome, the Inicio hero, completion states and exercise-demo placeholders. The mascot is decorative for assistive technology unless it carries meaning. The login fade is a pre-composited asset, because React Native has no CSS masks.
7. **Wellness posture stands (ADR-P022 D4).** No clinical or diagnostic aesthetics. The heartbeat motif is brand energy, not a vital sign: it is never driven by data and never labelled as heart rate.

### Options Considered

1. Keep ADR-P022 and Addendum C (rejected by the owner's redesign).
2. Dark-only theme (violates the CLAUDE.md light/dark rule).
3. Dark-first with a derived light theme (proposed).

### Consequences

- **Positive:** matches the approved design; one token source; contrast stays test-enforced.
- **Negative:**
  - large visual churn across every screen;
  - glass contrast needs worst-case testing;
  - the light theme is a new design task with no prototype to match.

### Related Documents

ADR-0010, ADR-P022 (+ Addenda A–C), ADR-P037, `.ai/08_UI_UX.md`, `docs/design/README.md`

---

## ADR-P036 — Biometric Sign-In (Face ID / Fingerprint) on Native

Status: Accepted
Date: 2026-10-22
Accepted: 2026-10-22 by the project owner, as written, after the Phase 1 visual review (PR #231). Implemented on `codex/redesign-p036-biometrics`; the design's hint "Podrás activar Face ID o Huella al iniciar sesión." returns in this phase.
Owner: Security / Mobile Architecture
Depends on: ADR-P037 (dependency `expo-local-authentication`)

### Context

The design asks to offer linking Face ID or a fingerprint after a password sign-in, and once linked to show a biometric sign-in button. `expo-local-authentication` is in the approved stack (`02_TECH_STACK.md:89`) but is not installed. Sessions are stored in the SecureStore envelope `auth.session.v1` (ADR-P018 for Web).

### Decision (proposed)

1. **Native only.** On Web, and on devices without enrolled biometrics, the hint and button are not shown.
2. **Linking happens only after a successful password sign-in.** Linking stores the existing refresh token in a SecureStore item that requires user authentication (`requireAuthentication`) and records a non-secret "linked" flag. Biometric sign-in unlocks that item, then performs the normal refresh-token rotation against the API. The server never receives biometric data, and no new server secret is introduced.
3. **Fail closed.**
   - After repeated failures, a biometric enrolment change, a server-side revocation or a refresh-token reuse, the link is cleared and a password sign-in is required.
   - Sign-out, password reset and account deletion clear the link.
   - Biometrics never bypass email-verification, entitlement or session-supersession rules (ADR-P026, ADR-P030 C-1, ADR-P034 D4).
4. **The Profile switch** turns the link on (with a biometric prompt) or off (which deletes the protected item). It is not a plain flag.
5. **Configuration.** The iOS `NSFaceIDUsageDescription` text is added in ES and EN. That is an app-config change, made in its own slice under ADR-P028's identity freeze rules.

### Consequences

- **Positive:** faster sign-in; secrets stay in the OS keystore.
- **Negative:**
  - a native rebuild is needed;
  - tests must mock the platform API;
  - the security review is mandatory.

### Related Documents

`.ai/05_SECURITY.md` (Secure Storage, Device Security), ADR-P018, ADR-P026, ADR-P034

### Amendment A — Biometrics unlock a hardware-protected key (2026-10-22)

Status: Accepted (owner, 2026-10-22)
Amends: Decision 2 (mechanism) and Decision 3 (sign-out). Every other decision stands.

**Why.** Decision 2 as first written could not work:

- The app already keeps the session across launches. The password screen
  appears only after a sign-out or an expired session.
- Sign-out revokes the refresh token, and a 401 clears it. So the moment a
  biometric button would appear, the token it guarded was already unusable.
- On Android, `requireAuthentication` items prompt on **every** operation,
  writes included, and the session is rewritten on each token rotation.

**Decision.**

1. **Linking** (after a password sign-in, native only, when
   `SecureStore.canUseBiometricAuthentication()` is true) creates a random
   256-bit key. The key is stored in SecureStore with
   `requireAuthentication: true`, so only the device's biometric hardware can
   release it.
   - The stored session envelope is then sealed with AES-256-GCM under that key
     (`@noble/ciphers`, the ADR-P001 cipher), and the plaintext envelope is
     deleted.
   - A non-secret link marker records the linked account id.
2. **On launch**, a linked device does not restore silently. The session status
   is `locked` and the sign-in screen offers the biometric button.
   - One biometric prompt releases the key and opens the sealed session.
   - The normal restore then runs, including the offline rule (ADR-0005,
     `.ai/06_MOBILE.md` 48 h).
   - Password sign-in stays available at all times.
3. **While the app is open** the key is held **in memory only**. Token
   rotation re-seals without prompting. The key is dropped on sign-out, unlink
   or failure.
4. **Fail safe to password.** The link, the key and the sealed session are all
   erased, and a password sign-in is required, when:
   - the key is unreadable (biometric enrolment changed, so the OS invalidated
     it);
   - the sealed session fails to open;
   - there are five consecutive failed or cancelled unlock attempts in one
     launch;
   - the server rejects the session with a 401.

   A sealed refresh token that can no longer be read cannot be revoked; it
   expires server-side on its own (`JWT_REFRESH_EXPIRES_IN`).
5. **Sign-out (Decision 3, owner Option A)** still revokes the session
   server-side. It also removes the link, the key and the sealed session.
   Account deletion and a successful password reset do the same. A password
   sign-in while `locked` replaces the sealed session, removes the old link
   and offers linking again.
6. **Biometric data never leaves the device.** The OS performs every
   biometric check. The app and the API receive only the released key, never
   a template or a match result. No API change is made.
7. **Turning it off.** A switch turns the link on or off; both directions
   ask for biometrics. It first lived in the Dashboard's Account group and
   now lives in Perfil → Seguridad (Amendment B).
8. **Web.** Unchanged and unavailable (ADR-P018): no hint, no button, no
   switch.

### Amendment B — Perfil → Seguridad and hardware wording (v10, 2026-11-10)

Status: Accepted (owner prompt, 2026-11-10, reviving PR #233 for versionCode 10)
Amends: A7 (where the switch lives). Every other decision stands.

1. **The switch lives in Perfil → Seguridad**, the prototype's panel between
   Meta and Próximamente (ADR-P039 delivered the Profile tab). The temporary
   Dashboard row is gone. Both directions still ask for biometrics.
2. **Without usable biometrics the switch shows, off and disabled**, as in the
   prototype. The line under it says why: "Este teléfono no tiene biometría",
   or where to enrol Face ID or a fingerprint in the phone's settings. Web
   still shows no panel at all.
3. **Wording by hardware.** "Face ID" only on an iPhone whose sensor is face
   recognition; Touch ID and every Android sensor read "huella digital" /
   "fingerprint" (Face ID is Apple's name and never describes an Android face
   unlock).
4. **A locked phone whose biometrics were removed** shows the password form with
   the reset notice instead of an unlock button. A password sign-in then
   replaces the sealed session and removes the old link (A5).
5. **Linking is offered after a password sign-in only.** A new account first
   verifies its email (ADR-P041) and can turn biometrics on from Perfil.
6. **An unlock lands where a password sign-in would**: Inicio, or "Verifica tu
   correo" for an unverified account (ADR-P041 D2).

### Amendment C — Lockout keeps biometrics; a failed read is not a half state (BUG-058, 2026-11-30)

Status: Accepted (owner, 2026-11-30)
Amends: A2 (launch), A3 (re-sealing), A4 (fail safe to password). Every other decision stands.

1. **Five failed attempts, or an OS lockout, pause biometrics for the launch.**
   This applies on Android and iOS. The session stays `locked` and the sign-in
   screen shows the password form with "Demasiados intentos con la biometría.
   Escribe tu contraseña para entrar." Nothing is erased: the link, the key and
   the sealed session stay, and no further prompt is shown in that launch.
   Access is never blocked; the password always works.
2. **Only a permanent loss of the key turns biometrics off** (A4): Android's
   "Lockout permanent", a "permanently invalidated" key, "No biometrics
   enrolled" (expo-secure-store 57.0.4 wording, pinned by tests), a key the OS
   returns as gone, a sealed session that will not open, and a 401.
   - iOS reports both a lockout and an enrolment change as `errSecAuthFailed`
     and they cannot be told apart, so iOS treats it as a lockout. After an
     enrolment change the password sign-in then replaces the link (A5).
     TEST-006 still confirms the iOS status on a real iPhone.
   - Turning biometrics off from Perfil still needs a biometric confirmation
     (A7); a lockout counts as not confirmed.
3. **A failed SecureStore read is not a half state** (A2). Launch reads the
   link marker and the sealed session as present, absent or unreadable. A
   definite half state still fails closed. An unreadable read never erases
   anything: with the other half present the phone locks (the plaintext copy is
   kept, since it may be the only one); with no evidence of a link the ordinary
   restore runs. During an unlock, an unreadable link counts as one failed
   attempt.
4. **Every session write while linked is sealed** (A3): re-reading the user
   (`refreshUser`) re-seals like a token rotation instead of writing plaintext.
5. **A password sign-in on the locked screen keeps biometrics** (amends A5;
   owner option 1, 2026-11-30). The sealing key is released only by a
   successful biometric, so the new session cannot be sealed. Instead:
   - the link, the key and the old sealed session stay untouched;
   - the new session lives **in memory only** and is never written, in either
     form, including later rotations and user re-reads;
   - the next launch locks again, and biometrics open the old sealed session
     (whose refresh token family is still valid until it expires,
     `JWT_REFRESH_EXPIRES_IN`; a 401 then fails safe to password per A4);
   - no linking offer is shown, since the link was kept;
   - turning biometrics off from Perfil in that session needs no prompt (the
     password has just confirmed the person, and the sensor may be locked
     out); the session then returns to plaintext storage.

   A5 still applies when the link names another account or no link exists,
   and on any password sign-in that is not on the locked screen. A link that
   cannot be read is kept (item 3).

---

## ADR-P037 — Redesign Dependencies: Fonts, Biometrics, Vector Graphics, Exercise Video

Status: Accepted
Date: 2026-10-22
Accepted: 2026-10-22 by the project owner, as written. Each package is still added only in the phase that first uses it, with `expo install --check` and the pinned `expo-doctor` passing.
Owner: Architecture
Amends: ADR-P022 Decisions 8, 9 and 12; ADR-P016 D3 (charts are still in-house, but may draw with SVG)

### Context

The design needs custom typefaces, an icon set, rings and a line chart, an animated heartbeat line, biometric authentication and mascot exercise clips. ADR maintenance rules (`:4848`) require an ADR for every new dependency with architectural impact.

### Decision (proposed)

Each package is installed with `npx expo install` at the SDK 57-compatible version, verified by `expo install --check` and the CI-pinned `expo-doctor`:

| Need | Package | Status today | Notes |
|---|---|---|---|
| Sora (display) and Inter (body) | `@expo-google-fonts/sora`, `@expo-google-fonts/inter`, or bundled OFL `.ttf` files loaded with `expo-font` | `expo-font` installed, unused | SIL OFL 1.1 licences recorded; a bundle budget is set; the splash screen is held until the fonts load; dynamic type is preserved |
| Biometrics | `expo-local-authentication` | approved in `02_TECH_STACK`, not installed | ADR-P036 |
| Icons, Ring, Pulse path, weight chart | `react-native-svg` | not installed | Draws icons from the design's own path set, so no icon font is needed. This resolves the ADR-P033 delivery question in favour of in-repo SVG paths, and `02_TECH_STACK` is reconciled. No charting library (ADR-P016 D3 stands). |
| Mascot exercise clips | `expo-video` | not installed | Clips are bundled from `assets/exercises/<slug>.mp4`. No autoplay under reduced motion; muted; a pause control; clips are hidden from assistive technology, and the three text cues carry the meaning. |
| Animation | `react-native-reanimated` | installed, unused, approved | ADR-P035 D5 |
| Gradient text ("cuenta." in the login headline) | `@react-native-masked-view/masked-view` | not installed | **Amendment 2026-10-22 (owner):** masks a gradient fill to text shapes on native. On Web, where masked text may not render, the text falls back to solid `cyan`. Masked text keeps a plain `Text` accessibility name, and its colours are contrast-gated at both gradient endpoints. |

**Explicitly not added:** `expo-linear-gradient` (the platform gradient split stays), `expo-blur`, chart libraries, push notifications (`expo-notifications`; ADR-P039 is in-app only) and any AI SDK. *(2026-11-30: ADR-P050 adds `expo-notifications` for local reminders only; there is still no push.)*

### Consequences

- **Positive:** a complete visual toolkit with a small dependency set.
- **Negative:**
  - bundle growth from fonts and video;
  - native rebuilds;
  - three new packages to keep current.

---

## ADR-P038 — Reactivation of Self-Recorded Medical Evaluation Data

Status: Proposed — **blocked until the ADR-P017 Decision 9 gate is satisfied**
Tracked as: `.ai/11_BACKLOG.md` §SECURITY-002 (gate opened 2026-10-22 on owner instruction). Until it passes, the medical fields stay out of the build; their design is kept in `docs/design/`.
Date: 2026-10-22
Owner: Product / Legal / Security
Would supersede: ADR-P017 Decision 3 and its owner clarifications (`:6561`–`:6577`); ADR-P031 D1, D5 and D13 (as revised by ADR-P040)

### Context

The design's evaluation step 2 records what the user's doctor reported:

- conditions (Hipertensión, Diabetes, Asma, Condición cardíaca, Otros + free text);
- systolic/diastolic blood pressure and resting pulse;
- medications;
- "Otra lesión" free text;
- food restrictions framed as "lo que indicó tu médico".

ADR-P017 excludes all of these from public v1 "without exception". The medical domain is retained but dormant on both sides:

- `MedicalModule` is not imported, which `app.module.spec.ts` and `medical-dormancy.e2e-spec.ts` enforce.
- The mobile `features/medical` code is unregistered.
- The tables, the AES-256-GCM field ciphers and the append-only evaluation rules already exist (ADR-P001, ADR-P006, ADR-0011).

### Decision (proposed, conditional)

The medical evaluation may be re-enabled **only** when all of the P017 D9 items are complete:

- this ADR accepted;
- explicit owner authorization;
- product justification;
- legal review;
- a consent screen and model;
- privacy-policy and Data Safety/health-declaration updates;
- a security review;
- a migration and data plan;
- dedicated validation and release gates.

If enabled:

1. **Self-recorded, not clinical.**
   - The user copies values they choose to share.
   - The app makes no diagnosis, classifies no blood pressure, gives no medication advice and requests no clearance.
   - Every screen carries the health disclaimer.
   - Condition-driven iCoach changes are conservative wellness adjustments only (ADR-P040).
2. **Storage.**
   - Conditions, medications and free text stay encrypted (`*_enc`).
   - Blood pressure and resting pulse move to encrypted columns through **new** migrations; historical migrations are never edited.
   - Evaluations stay append-only.
   - Medical rows keep no conflict resolution and are never silently overwritten (ADR-P030 D12).
   - Writes are audited without values.
3. **Reactivation mechanics.**
   - `MedicalModule` is re-imported, and the dormancy specs are inverted into reactivation specs.
   - The mobile `features/medical` code is registered.
   - Medical writes remain behind `ActiveEntitlementGuard`.
   - Medical data is native-only: there are no ephemeral Web keys (ADR-P018 D4).
4. **Until this gate passes,** Phase 3 ships only the wellness subset: measurements, injuries as closed tokens, food exclusions, lifestyle and goal.

### Consequences

- **Positive:** matches the owner's product vision.
- **Negative:**
  - The app becomes a processor of health data. The legal classification (`LEGAL_APPROVAL_HANDOFF.md` L-04, L-11), store health declarations and potential regulatory exposure must be resolved before release.
  - The documents in `docs/legal/` must all be rewritten.

---

## ADR-P039 — Tab Shell, Header, In-App Notifications and Welcome Flow

Status: Accepted
Date: 2026-10-22
Accepted: 2026-10-23 by the project owner. Implemented on `codex/redesign-p039-shell`, independent of the biometrics PR #233 so either can merge first.
Owner: Product / Mobile Architecture
Would supersede: ADR-P027 Decision 3 (bottom tabs deferred) and its advisory-onboarding rule as far as the evaluation-first flow is concerned

### Context

The design has:

- five bottom tabs (Inicio, Entrenamientos, Nutrición, Progreso, Perfil), where only the active tab shows its label;
- a header with the date, a greeting and a notification bell with an unread count;
- an in-app notification list;
- a "Tu meta te espera" welcome screen.

ADR-P027 deferred tabs behind three revisit triggers and made onboarding advisory.

### Decision (proposed)

1. **Tabs.**
   - An expo-router `(tabs)` group; no new dependency.
   - The existing spokes stay Stack routes above the tabs.
   - Selected-tab styling uses the ADR-P035 roles, with redundant non-colour signals: label, filled icon and `accessibilityState.selected`.
   - Inactive icon-only tabs carry accessibility labels.
2. **Web (trigger 2).** On Web the tabs render, and the database-backed tabs show the bilingual unavailable state (ADR-P019/P032). Alternatively, Web keeps the hub. One must be chosen before implementation.
3. **Migration cost (trigger 3).** The approximately 20 files and 16 specs are costed in the Phase 2 plan.
4. **In-app notifications only.** They are derived deterministically from local state: plan created, today's training, weigh-in reminder, evaluation update and plan adjusted. Read state is stored locally in the existing `notifications` table through a repository. There is **no push**; ADR-P004 stays pending. Privacy and Data Safety text is updated if notification state is synced.
5. **Flow.**
   - Sign-in → (biometric offer) → evaluation if none exists → plan build → Welcome → tabs.
   - The evaluation may be skipped ("Ahora no"), so the app stays usable.
   - The Welcome auto-continue is pausable and is disabled under reduced motion.

### Owner decisions and implementation (2026-10-23)

- **D2 — Web: Option A.** Web renders the same five tabs. The tabs backed by the
  device database show their existing bilingual "not available on Web" state.
  Web has no bell and no welcome screen, because both read device data.
- **Inicio is the design's layout**, built from data the app already has:
  - the "Tu meta te espera" goal card: the weekly ring (energy, then success
    once the week is complete) and weight toward the target;
  - the iCoach card: "Empezar" opens Entrenamientos; it then reads
    "Entrenamiento de hoy completado", and "Entrenamientos de esta semana
    completados" once the week is done;
  - today's training and calories;
  - the quick actions (food, workout, weight);
  - "Próximamente" for water and heart rate.

  The existing cards (verification reminder, checklist, recommendations, sync)
  stay below. The projection is the pure, versioned `home-summary@1.0.0`. The
  design header replaces the `BrandHero` identity header on Inicio; ADR-P022
  Addendum C permits the identity header there but does not require it.
- **D4 — notifications.** `notifications@1.0.0` derives four kinds:
  - today's training or rest day;
  - the weigh-in reminder (no weight in 7 days);
  - the evaluation review (none, or older than 90 days).

  "Plan created" and "plan adjusted" are not built: the generated plan is never
  persisted, so there is no event to derive them from. Read state is stored
  locally only, in the existing `notifications` table, through a repository. It
  is never queued for sync, so the privacy and Data Safety text is unchanged.
- **D5 — welcome.**
  - It is owed once after a sign-in: a move from signed-out to signed-in. It is
    not owed for a session restored at launch.
  - The gate is held in memory for that one account. A restart, a sign-out or a
    different account clears it.
  - The 5 s auto-continue is pausable. It never runs under reduced motion or
    while a screen reader is on.
  - The evaluation-first part of the flow waits for Phase 3 (ADR-P038 and its
    SECURITY-002 gate), so onboarding stays advisory until then.
- **Account actions** (sign-out, delete account, subscription, language) move to
  Perfil. The biometric switch from PR #233 joins them when the second of the
  two PRs merges.

---

## ADR-P040 — iCoach Redesign Rules: Recipes, Ingredient Substitution, Injury Mapping, Off-Plan Adjustment, User Foods

Status: Accepted
Accepted: 2026-10-26 by the project owner (v8 Block 2). Owner decisions recorded at acceptance:
- **D4:** a marked food is either **Alergia** (blocked when logging) or **Prefiero evitar** (warning only).
- **D5:** the injury map lives in `docs/design/INJURY_EXERCISE_MAP.md`, applied in its most conservative form and marked pending the qualified review ADR-P031 D4 requires. New area values: `muscle_tear`, `shin_splints`, `plantar_fasciitis`. A new equipment value `band` arrives with band exercises.
- **D6** stays conditional on ADR-P038.
- **D7** is built in v8 as specified in ADR-P042 D8.
- **D8:** stress and sleep stay explained notes.
- **D10:** the Dominican foods seed starts with the foods from the evaluation's 10 lists that the catalog lacked, each sourced from the pinned USDA SR Legacy archive with Spanish and English names.
- **D11** (2026-10-27): the Principiante cap of 3 training days stays; after 2 consecutive weeks at ≥ 80 % workout compliance, the Monday plan proposes +1 day (never above the days chosen), confirmed through the existing prompt.
- **Portions** (2026-10-27, `meal-rules@1.2.0`): oils, nuts, seeds and nut butters stay at one catalog serving (for example 2 tbsp of chia); the single-food snack at two servings; in breakfast, lunch and dinner no food carries more than ~40 % of the meal's kcal, and lunch and dinner have four foods. The day still never falls below the engine target. Fat, as the calorie remainder, lands further from its target than protein and carbohydrate. Plan and log screens show amounts, never a serving multiplier.
- **Snack minimum** (2026-10-27, v8 Block 3, `meal-rules@1.3.0`):
  - A snack is at least 100 kcal (`SNACK_MIN_KCAL`).
  - A smaller snack is raised to the smallest serving that reaches 100 kcal, and the main meals are trimmed back toward the target around it.
  - If the day then still ends above 1.05× its target, or the snack food cannot reach 100 kcal within its two-serving cap, the earlier portions are restored, the snack is dropped and the main meals take its calories. Their per-meal targets are rescaled to cover the whole day.
  - The day still never falls below the engine target.
  - Across the reference profiles, about 9 % of days drop the snack, all of them unsweetened plant milks (26–35 kcal a serving).
- **Vegetable cap** (2026-10-27, v8 Block 3, `meal-rules@1.4.0`): a vegetable never goes above three servings (`VEGETABLE_MAX_SERVINGS`, about three cups), in every pass including the last-resort top-up, so a day is never filled with vegetables ("6 taza" of bok choy in the Block 3 review).
- **Display rounding** (2026-10-27, v8 Block 3):
  - Grams and millilitres show as whole numbers ("271 g").
  - Spoons, cups, pieces and slices show to the nearest half ("2 cda.", "½ unidad", "1½ tazas"), never as zero.
  - The unit name agrees with the amount shown ("1 taza" / "2 tazas", "1 cup" / "2 cups"); abbreviations (g, ml, cda., tbsp) do not change.
  - Only planned and logged amounts are rounded. A catalog serving definition (the "1 porción = …" line when adding a food) keeps its exact value, and stored amounts and macro totals stay exact.
- **Country and Dominican dishes** (owner decision 2026-11-02, v8.1, `meal-rules@1.5.0`, `do-dishes@1.0.0`):
  - The profile carries `country` (ISO 3166-1 alpha-2; `ZZ` = another country), NOT NULL DEFAULT `DO` on both databases (Prisma `20261102120000_user_profile_country`, SQLite migration 010). Existing profiles read `DO`. It syncs with the other profile fields; the API accepts two uppercase letters only.
  - Sign-up and Editar perfil offer "País" (a curated list: República Dominicana first, the Spanish-speaking countries of the Americas, United States, Spain, "Otro país"), preselected from the device region when listed, else `DO`. The sign-up choice waits on the device and is applied when the evaluation creates the profile; the register API is unchanged.
  - `DO` → the plan is built from named Dominican dishes (D2 recipes, `nutrition/domain/dominican-dishes.ts`): catalog foods in household portions, kcal and macros computed from the catalog, allergen tags derived. A fixed rotation per meal (11 breakfasts, 12 lunches, 12 dinners, 9 snacks) shows no dish more than twice in 15 days and never on two days running. Exclusions never change the dish: the excluded ingredient becomes the first same-role food from the line's alternatives and then the role pool that is not already in the dish, or is left out (D3). Portions are scaled to the meal's share and keep every v8 rule (caps, 40 %, snack ≥ 100 kcal with the drop rule, vegetable ceiling, day never below target, display rounding); the food furthest from its share of the recipe moves first, and a day > 10 % short of protein nudges the dish's protein line. Any other country keeps the food-based plan, unchanged.
  - The saved weekly plan records `inputs.country` and freezes `dishId`, `dishNameKey`, per-food `swappedFrom` and the dish's own substitutions; plans saved before v8.1 load unchanged, and a missing country is never reported as a change.
Date: 2026-10-22
Owner: iCoach / Nutrition / Architecture
Would revise: ADR-P031 D4 (injury-area mapping), D5 (workload signals) and D13 (nutrition restriction input), conditional on ADR-P038 for condition rules; ADR-P012 D3/D5 (custom foods); ADR-P013 acceptance (food sources); ADR-P014 (new avoid tags)

### Context

The design specifies these behaviours:

- calories and macros (Mifflin-St Jeor);
- a weekly plan by available days;
- injury and condition adaptations;
- stress and sleep notes;
- substituting only the excluded ingredient with one of the same role ("Ajustado por iCoach: X → Y");
- medical tags that exclude whole products;
- off-plan recalculation (extra cardio, a lower next-day target, alcohol advice);
- favorites and user-created foods;
- a growing food database.

The prototype's implementation has known defects: substring matching, notes that change nothing, and a "next-day target" that is display text only. The engine already exists (`icoach-rules@1.2.0`, `meal-rules@1.0.0`, `icoach-workout-rules@1.1.0`).

### Decision (proposed)

1. **The deterministic engine decides everything.**
   - Every new rule is a pure, versioned domain function with golden tests.
   - AI may only explain text the engine produced, and only within the reason codes the engine emits.
   - AI never alters plans, restrictions or targets (ADR-0007). No AI provider is introduced (ADR-P002 stays pending).
2. **Recipes.**
   - A dish is a bundled, versioned recipe: a list of catalog food lines (`catalogKey`, servings, `role` ∈ protein | carb | fruit | dairy | fat | vegetable).
   - Its calories and macros are derived from the catalog, not authored.
   - Recipes are plan groupings, not catalog foods, so the ADR-P013 A1 "no synthesized foods" rule stands.
3. **Substitution.**
   - An excluded **ingredient** (by `catalogKey` or `avoid_tag`) is replaced by the first non-excluded same-role food in a versioned pool that is not already in the dish. If there is none, it is dropped.
   - Matching is by key and tag, never by substring.
   - Each substitution emits a reason code rendered as "Ajustado por iCoach: X → Y" in ES and EN.
4. **Product-level tags.**
   - The vocabulary extends ADR-P014 with `added_sugar`, `alcohol`, `caffeine` and `fried`, alongside the existing high sodium and high purine.
   - A product carrying an excluded tag is excluded from plans.
   - In logging, the owner must choose between the design's hard block and ADR-P014's warn-and-allow.
   - Adding the tags bumps `CATALOG_VERSION` and tags the foods.
5. **Injury mapping.** A versioned map from area tokens to movement exclusions and substitutions:
   - knee → no jumping or deep squat;
   - lower back → no heavy spinal load;
   - shoulder → overhead press becomes band external rotation;
   - ankle, shin or plantar fascia → running becomes cycling;
   - others → a conservative load note.

   This requires the qualified exercise-domain review that ADR-P031 D4 demands. New area tokens (muscle tear, tibial periostitis, plantar fasciitis) come through a wellness vocabulary migration.
6. **Condition rules** (hypertension or cardiac → moderate intensity; diabetes → carbohydrates spread across meals) exist **only if ADR-P038 is accepted**. They are conservative, explained, and never presented as treatment.
7. **Off-plan adjustment layer.**
   - A versioned overlay computed from logged intake. It is not a mutation of the generated plan, so the ADR-P012 "no recomputation" rule holds for the base plan.
   - Extra cardio is clamped to 10–30 min and added to the next scheduled workout.
   - The next-day target is reduced by at most 300 kcal and never below the engine's calorie safety floor.
   - A food tagged as alcohol triggers a recovery note to avoid intense training that day.
   - All of it is deterministic and tested.
8. **Stress and sleep.** These become real, versioned prescription changes (an added breathing cooldown; longer rests when sleep is under 7 h), or are kept as notes. The owner chooses.
9. **User foods and favorites.**
   - User-created foods are a new user-scoped, synced entity, separate from the catalog: name, portion, kcal and optional macros, labelled "creado por ti".
   - The server trusts them only as the user's own data.
   - Favorites and log counts are local entities.
10. **Food sources.**
    - USDA FDC remains the only accepted public source, imported at **build time** and pinned (ADR-P013).
    - **Open Food Facts is dropped** (owner decision 2026-10-22); it is not a planned source.
    - The accepted sources are exactly three: USDA FDC (ADR-P013), a Dominican foods seed (each item with a documented source and ES/EN labels), and user-created foods.

11. **Training-days progression** (owner decision 2026-10-27, rule `plan-days@1.0.0`). The fitness level caps the weekly training days (Principiante 3, Intermedio 5, Avanzado 6), and the cap stays. The Monday plan proposes **one more day** when all of the following hold:
    - the two weeks immediately before were both planned at the current number of days;
    - each of those weeks fulfilled at least 80 % of its planned sessions.

    The proposal:
    - never goes above the days the person chose, and never above 6;
    - is offered through the existing "¿Actualizar tu plan de esta semana?" confirmation;
    - on "Sí", saves a CHANGE revision effective that day;
    - on "Ahora no", leaves the week as it is.

    Days already earned stay in force in later weeks: the engine input `unlockedTrainingDays` (`icoach-rules@1.4.0`) raises the level cap to them. Each further day is earned with two new weeks at the new count. Deterministic tests: `days-progression.spec.ts` (the rule), `weekly-plan.service.spec.ts` (proposal, prompt, accept, carry-forward), `training.spec.ts` and `engine.spec.ts` (the cap).

### Addendum v10-A — Extra activities and real-time recalculation (proposed 2026-11-04, v10 Block A items 5–6)

Status: proposed with the v10 Block A PR; the owner accepts it with that PR. Rules `extra-activity@1.0.0` (`workout/domain/extra-activity.ts`) and `realtime-recalc@1.0.0` (`weekly-plan/domain/realtime-recalc.ts`). Every rule is a pure function with deterministic tests (`extra-activity.spec.ts`, `realtime-recalc.spec.ts`, `plan-targets.spec.ts`, `home-summary.spec.ts`). Like D7, they are overlays recomputed from the logs on every render: the saved plan is never written (ADR-P042 D2, D8). Screens read them from stores that update right after each local write, never after sync.

- **A1 Extra activity.** A logged workout is classified, timed and costed:
  - type: the catalog category of its logged sets first (strength wins a tie), else a fixed keyword table on its name (accents and case ignored, whole words: "correr", "caminar", "bici", "nadar", "pesas", "levantamiento", "yoga"…), else `other`;
  - strength muscle groups: those of its sets, else the ones its name names ("piernas", "pecho", "espalda", "brazos", "hombros"), else the whole body;
  - minutes: written in the name ("Correr 15 min", "1 h"), else finish − start, else 2 minutes per logged set, else unknown; clamped to 1–240;
  - kcal: **net** = (MET − 1) × latest weight (kg) × hours, rounded. METs from the 2011 Compendium, the conservative row of each family: running 8.0, walking 3.5, cycling 7.5, swimming 6.0, other cardio 6.0, strength 3.5, bodyweight 3.8, flexibility 2.5. The resting MET is already in the day's target, so it is never counted twice. No minutes or no weight → no kcal.
- **R1 Week progress.** A planned session is fulfilled only by a finished workout linked to it — started from the plan (ADR-P042 D5 as amended 2026-11-04); a moved session (R3) is logged on its new day with the link to its planned day. Every other finished workout of the week is an **extra activity**: shown in Entrenamientos as "Actividad extra" with day, time, kcal and status ("Completada" / "En curso"), and counted on Inicio as "+N extra" beside "done/goal". An extra never counts as a planned session, so done never exceeds the goal and adherence (D7 of ADR-P042) is unchanged.
- **R2 Calorie budget.** Today's finished extra **cardio** adds its net kcal to today's calorie budget, shown as "+N kcal por actividad", capped at **300 kcal a day** (`ACTIVITY_BONUS_CAP_KCAL`). The cap mirrors D7's 300 kcal reduction, keeps a day from being "eaten back" on an overestimated session, and the estimate itself is net and conservative. Strength work and a workout that fulfils a planned session add nothing: the plan's target already includes the planned training.
- **R3 Skipped session.** A planned session whose day passed unfulfilled moves to the first free (non-training) day from today on, earliest skipped first, one session per day. Moves never take the week above min(the days the person chose, the days planned) minus the sessions done and still ahead. A workout on the new day fulfils it (R1).
- **R4 Strength recovery.** A finished extra **strength** workout lightens the next planned, unfulfilled session in the following two calendar days (48 h) that loads one of its muscle groups: **one set fewer** on each exercise that loads them, never below one set. The iCoach explains it in Entrenamientos ("tu sesión del miércoles lleva una serie menos en cuádriceps…"). No exercise is swapped in this version.
- **R5 Latest change.** Inicio's iCoach card adds one sentence for the most recent of: the R2 bonus (when the cardio finished), an R4 lightening (when the strength work finished), an R3 move (the midnight after the skipped day) and a confirmed CHANGE revision (when it was saved). On equal times: plan update > move > lightening > bonus.
- **R6 Weigh-ins and evaluation.** After a saved weigh-in (and, as before, after the evaluation), the saved week is re-checked. When no deciding input changed but the targets recomputed from today's data differ from the saved ones by ≥ 50 kcal or ≥ 10 g of any macro, the existing "¿Actualizar tu plan de esta semana?" prompt offers new targets ("plan.change.targets"). "Sí" saves a CHANGE revision effective today (ADR-P042 D3); "Ahora no" keeps the week. Smaller drifts never prompt.

### Addendum v10-B — Real-time meal rebalancing (proposed 2026-11-11, v10 rebalance block)

Status: proposed with the rebalance PR; the owner accepts it with that PR. Rule `meal-rebalance@1.0.0` (`nutrition/domain/meal-rebalance.ts`, wired by `nutrition/application/meal-rebalance.service.ts`). Pure and deterministic, with tests (`meal-rebalance.spec.ts`, `rebalance-ui.spec.tsx`, `FoodLogAddForm.preview.spec.tsx`). Like D7 and v10-A, it is an **overlay** recomputed from today's log on every render, offline and right after each local write: the saved plan is never written.

- **B1 Remaining.** remaining = today's calorie target (+ the R2 activity bonus) − everything logged today, from the plan ("Lo comí") or outside it ("fuera del plan"). The target never changes.
- **B2 Which meals.** Only today's pending meals are rebalanced: never one marked "Lo comí", never one skipped with "Omitir" (a per-day device preference, not synced).
- **B3 Re-portioning.** scale = remaining ÷ the pending meals' planned kcal. Within ±5 % the plan stays as it is. Otherwise each pending meal is portioned to its planned kcal × scale:
  - protein-rich foods (protein ≥ 35 % of their kcal) scale by a protein factor between the calorie scale and no change, chosen to keep the protein still needed today;
  - the other foods take the rest of the meal's budget;
  - portions stay in the plan's 0.25-serving steps.
- **B4 Minimum portion.** A meal whose budget falls below **150 kcal** becomes the lightest catalogue dish for its slot that fits (Dominican dishes, adapted to the person's exclusions, for country DO), or is marked **"Opcional"** where no dish fits or the plan is food-based.
- **B5 Covered day.** remaining ≤ 0: each pending meal says **"Ya cubriste tus calorías de hoy"** and offers one light option of **≤ 100 kcal** (fruit, yogurt or vegetable, rotated by slot, never an excluded food) or **"Omitir"**. Wellness wording only. The meal no longer shows its plan kcal as a suggestion: a covered or skipped meal reads **"antes ~~346 kcal~~"** (struck through, muted) (PR #253 review fix-1).
- **B6 Planned total.** The day's planned total is consumed + the pending meals' new portions, **never above the target**: food eaten beyond it is consumption, not plan (the owner repro: target 2.430, three meals 2.108 + Galleta de Soda 403 → the Merienda becomes "covered" at once and the day plans 2.430, never 2.511).
- **B7 Preview.** Before saving a food that takes today past its target, the form shows, without blocking: "Con esto llegas a X de Y kcal. El iCoach ajustará tus comidas pendientes."
- **B8 Explanation.** Inicio's iCoach card adds R5's newest change, `mealsRebalanced`, dated by the food that caused it: "Ajusté tu merienda por Galleta de Soda, que registraste." (or the covered-day sentence). On equal times: plan update > rebalance > move > lightening > bonus.
- **B9 Undo.** Deleting the logged food lowers what was consumed, so the overlay recomputes to the plan as it was; nothing is stored to undo.

### Addendum v11-A — The rebalance never plans above what is left (proposed 2026-11-12, accepted 2026-11-13, before Block D)

Status: Accepted by the owner on 2026-11-13 in the review of PR #254 (fit today's plan to today's target silently; "Ajustada" only after a log or skip changes a meal). Rule `meal-rebalance@1.1.0` amends B3, B4 and B6. Tests: `meal-rebalance.cap.spec.ts` with the owner's smoke-test day (`meal-rebalance.owner-day.fixture.ts`), `meal-rebalance.spec.ts`, `rebalance-ui.spec.tsx`, `NutritionPlanScreen.spec.tsx`.

**Found in the versionCode 11 smoke test (2026-11-12).** The account kept a week generated for **2.430 kcal** ("Ahora no" on the plan prompt) after its evaluation raised the target to **2.711**. Today's saved meals were 669 + 777 + 346 + 662 = 2.454.
- **Nothing logged:** v1.0.0 planned 739 + 865 + 433 + 740 = **2.777**, 66 over the target. Every meal read "Ajustada por el iCoach".
- **After Galleta de Soda (403):** it planned 628 + 755 + 325 + 648 = **2.356** for the 2.308 left.
- **Cause:** each scaled serving was rounded to the *nearest* quarter, and the saved plans use 0.1-serving steps. Casabe 0.8 × 1.105 = 0.88 became 1.0, +25 %.
- **Also:** the ±5 % tolerance kept a plan up to 5 % *over* what was left.

- **A1 Cap (amends B3/B6).**
  - Pending meals never plan more than what is left.
  - Each meal's budget is its planned kcal × scale, and the budgets add up to what is left.
  - Each food rounds **down** to its quarter step. Quarter steps are then given back in order of the largest remainder, only while the meal stays within its budget.
  - Each line rounds its own kcal, so the floors alone can still go over. When they do, quarters come back off, largest kcal step first.
  - "Fits as planned" now means **at most** what is left and **at most 5 % under** it. A plan over what is left is always portioned down.
- **A2 Swaps are paid for (amends B4).**
  - A lighter dish chosen for a meal under 150 kcal may still be up to 1.25 × its budget.
  - The other pending meals now share what is left **after** the swapped dishes.
  - If the swapped dishes alone exceed what is left, the swaps are not made, largest first, and those meals are portioned (or "Opcional").
- **A3 Today's plan at today's target, without a label.**
  - First, today's saved meals are portioned to today's target with the same cap, whenever they plan more than the target or more than 5 % under it. The meal status is `fitted`.
  - This is the case of a week kept until Monday after the target changed, or an activity bonus. The R2 bonus keeps its own Inicio sentence.
  - With **nothing logged or skipped today**, that plan stands with **no "Ajustada" label** and no day line.
  - The label and "antes X kcal" appear only once something logged or skipped today changes a meal. "antes" then quotes today's fitted plan, not the stale saved week; skipped and covered meals do too.
  - "Lo comí" on a fitted meal logs the portions shown.
- **Why A3 rather than relabelling only after a log.**
  - A label with nothing logged has nothing to explain, and the owner asked for that case to read as a plain plan.
  - Keeping the saved 2.454 unfitted would leave 257 kcal of today's 2.711 unplanned. Fitting is what makes "the day's plan" match "the day's target".
  - Regenerating the saved week instead would overwrite the plan the person chose to keep until Monday.
- **Result on the owner day:**
  - nothing logged: 739 + 851 + 357 + 708 = **2.655** (≤ 2.711), unlabelled;
  - after the galleta: 642 + 702 + 281 + 612 = **2.237** (≤ 2.308), the day plans 2.640.
  - A deterministic sweep (targets 1.500–3.600, closed slots, consumption, DO swaps and US) asserts the cap across more than 1.000 cases.

### Addendum v11-B — Day-to-day carry-over: food and exercise, one rule (proposed 2026-11-13, with the v11-B PR)

Status: proposed with the v11-B PR; the owner accepts it with that PR.
- **Rules:**
  - `carry-over@1.0.0` (`nutrition/domain/carry-over.ts`);
  - its cardio placement (`weekly-plan/domain/carry-over-cardio.ts`).
- **Wiring:** `dashboard/application/use-carry-over.ts` feeds the one daily-targets rule (`dailyTargets`). So Inicio, Nutrición, the food log and the rebalance all read the same adjusted target, and Entrenamientos shows the added cardio.
- **Supersedes** D7 entirely: its calorie reduction and extra cardio first, then (review, 2026-11-16) its alcohol note too, which no logged food could trigger. `off-plan` is retired.
- **Amends** the rebalance to `meal-rebalance@1.2.0` (C8).
- **Tests:** `carry-over.spec.ts`, `carry-over-cardio.spec.ts`, `carry-over-copy.spec.ts`, `WorkoutWeek.spec.tsx`, `meal-rebalance.cap.spec.ts`, `rebalance-ui.spec.tsx`, `home-cards.spec.tsx`, `NutritionPlanScreen.spec.tsx`, `weekly-plan.domain.spec.ts`.

**Owner decision (2026-11-13).** Yesterday's logged intake against yesterday's target adjusts today, deterministically. Exercise compensation is kept, and D7's two sentences become one rule.

**Why D7's calorie and cardio parts go.** The v11-B device run showed D7's banner next to the new sentence:
- D7 measured yesterday against the saved week's stale 2.169 target: "hoy tu meta es 1.869 kcal (300 menos)".
- It announced 30 min of cardio that nothing ever added.
- The carry-over said 111 kcal less.

The rule:
- **C1 Base.** A day with at least one logged food is compared with its *actual* target: today's model (base + its own carry-over + its extra-cardio bonus, R2), never a saved week's stale target. A day with nothing logged adds nothing.
- **C2 Over.**
  - Up to **10 % of the base** comes off the next day's food.
  - The excess beyond that becomes **easy cardio on the next scheduled workout**, instead of more reduced-food days.
  - Minutes = kcal ÷ (net MET × kg ÷ 60). This is the workout calorie model of `extra-activity` (net = MET − 1), with brisk walking (MET 3,5, low–moderate). Minutes come in 5-minute steps, **capped at 30**; the rest is dropped.
  - No double counting: kcal covered by food are never also covered by cardio. A block that is completed is a planned exercise, so it earns no R2 bonus.
- **C3 Under.** Food goes up, at most **+10 %** of the base a day, spread over the next **3** days, then dropped. Exercise is never reduced or changed.
  - **Only a day that looks complete counts as under** (owner, review 2026-11-16): at least **50 %** of that day's target logged, in at least **2** meal slots. A thinner day (one naranja) is most likely half-logged, so it adds nothing: no queue, no cancelling, no message.
  - A day **over** always counts, wherever and however little was logged.
- **C4 Opposites cancel first.** A day over cancels food still queued from a day under (oldest first), and the reverse.
- **C5 Safe minimum unchanged.** A day's planned target never goes below the iCoach's safe minimum, the larger of the clinical floor and BMR (`planNutrition`). Food that the floor keeps out is dropped, not moved to cardio.
- **C6 Window and base.** The queue is rebuilt from the 7 days before today, starting empty. The base target is never written: this is an overlay recomputed from local logs (offline), like D7, v10-A and v10-B.
- **C7 The cardio block.**
  - It is a real exercise appended to the first scheduled session dated after the day over (a moved session counts on its new day): `exercise.brisk_walk`, one timed set.
  - It is labelled **"Añadido por el iCoach"** and is logged like any other exercise.
  - **"Quitar"** removes it. The removal is a device preference in `app_metadata`, like "Omitir", and is never synced. It is kept by the days over the block covered, not by the session's date, so it stays removed when a missed session moves forward (found on device 2026-11-14). A later day over can still add a new block.
  - It is gone once that session's day has passed. One session takes at most 30 min.
  - **Never added** when the evaluation restricts this kind of exercise: an excluded impact movement (`high_impact_cardio`, `running`, `sprinting`, `jumping`), or the engine's `SAFETY:medical_clearance` / `SAFETY:bp_crisis_block` flags (low intensity until a professional clears more). Without a known weight there are no minutes.
- **C8 Today's plan (`meal-rebalance@1.2.0`).** A negative carry-over always falls outside the 5 % band, so v11-A A3 already fits the meals to it. A positive one within 5 % is fitted too, but only when quarter-step portioning actually plans more.
- **One message (es + en, neutral, no medical claims)** on Inicio's iCoach card and Nutrición's day header, in the iCoach's neutral text colour (`onStageVariant` on glass, 4.5:1 in both themes, `contrast.spec.ts`), never the warning orange. No other banner: D7 is retired.
  - "Ayer llegaste a 3.200 de 2.711 kcal. Hoy el iCoach reparte 271 kcal menos entre tus comidas y suma 30 min de cardio suave a tu próximo entrenamiento."
  - Without cardio (or after "Quitar") the clause is omitted. When the safe minimum leaves no food change: "… Hoy el iCoach suma N min de cardio suave a tu próximo entrenamiento."
  - Under: "… Hoy el iCoach reparte 271 kcal más entre tus comidas. El resto se reparte en los próximos días."
  - Without a logged yesterday pointing the same way: "Por lo que registraste en días anteriores, hoy el iCoach reparte X kcal menos/más entre tus comidas."
- **Alcohol note: retired (review, 2026-11-16).** The softened note ("Registraste alcohol: hoy conviene un entrenamiento suave.") fired only for a catalogue food tagged `alcohol`. The bundled catalogue has no alcoholic drink at all, and remote or custom foods carry no avoid tags, so it could never show. Tagging would mean adding sourced drinks to the catalogue (ADR-P013, a new catalogue version and API parity), which is out of this scope. The dead branch (`off-plan.ts`, the banner, its two copy keys and the `offPlan` rule version) is removed. **Owner decision (2026-11-16): removal, not tagging drinks.** The note is also close to health advice, which the app does not give. No catalogue change. `docs/design/README.md` ("Comida fuera del plan") is updated in the same PR: it describes the carry-over and no longer says the iCoach advises against intense training after alcohol.
- **Inicio agrees with Entrenamientos (TASK-v11B-4).** When a skipped session has moved to today (v10-A R3), Inicio's iCoach line treats today as a training day, as Entrenamientos shows it; a day whose session moved away is not one any more.
- **Food names: the brand is kept (decision 2, "persist from now on").**
  - A food saved on the phone keeps its brand (the local `foods.brand` column already existed, so no migration). It comes from the chosen search result; the import answer carries none.
  - A food saved earlier without one gets it when a server search returns that food again, or when a pulled meal item brings it.
  - Sync: the API's `Food.brand` exists, so a pulled `meal_items` row now carries the food's brand as `food_brand` (additive, read with the pull; redacted in conflict records like the name). The phone never sends foods.
  - A saved or logged branded food reads "Name (Brand)", unless the name already carries it. Without a brand: sentence case only. The add form's local matches and the chosen food use the same name (TASK-v11B-2). The stored snapshot never changes.
- **Owner cases, pinned in tests (base 2.711, 80 kg):**
  - over 5 % (2.847) → −136, no cardio;
  - over 18 % (3.199) → −271 and 217 kcal of cardio = 30 min;
  - 2.000 over → −271, 30 min, nothing the day after;
  - under 15 % (2.304) → +271, then +136, workout unchanged;
  - one naranja (64 kcal, one meal) → nothing; 50 % in two meal slots (1.356) → +271; 1.355 → nothing;
  - a restriction → food only;
  - an unlogged day → nothing;
  - one sentence rendered;
  - the block removable.
- **Known limit.** The extra-cardio bonus of a past day counts only within the current ISO week (where the realtime week knows it). Backlog TASK-v11B-1.

### Addendum BUG-056 — An off-plan log closes its meal slot (proposed 2026-11-27, owner decision)

Status: proposed with the BUG-056 PR; the owner accepts it with that PR (text approved by the owner on 2026-11-27). Rule `meal-rebalance@1.3.0` amends B2 and B9. ADR-P042 items 6–7 and carry-over `carry-over@1.1.0` are unchanged. No schema change. Code: `nutrition/domain/meal-slot-status.ts`; tests: `meal-slot-status.spec.ts`, `rebalance-ui.spec.tsx`, `weekly-plan.service.spec.ts`.

**Found by the owner (2026-11-27).** Logging a food other than the plan's under Desayuno left Desayuno pending. The rebalance kept a portion for a meal already eaten, and the card still offered "Lo comí".

- **S1 Slot status.** For one date, a planned meal slot is exactly one of the following, in this precedence:
  - **Comido**: at least one food-log item linked to the plan for that date and slot (ADR-P042 item 6, "Lo comí");
  - **Registrado**: no linked item, but at least one non-deleted food-log item logged under that meal type on that date;
  - **Omitida**: "Omitir" for today (v10-B B2);
  - **Pending**: none of the above.

  It is derived from the logs by a pure function and never stored.
- **S2 Rebalance (amends B2).** Only pending meals are rebalanced. Comido, Registrado and Omitida slots are closed. What a Registrado slot logged is already in "consumed" (B1), so the remaining calories spread over the pending slots and the day still never plans above its target (B6, v11-A).
- **S3 Last slot.** When no slot is pending, the day has no plan left to adjust (v10-B rule 1). Its total reaches the following days only through the carry-over (v11-B C1–C9) from the next day on, with its caps, its "day looks complete" check (C3) and its safe minimum (C5). Nothing new is computed on the day itself, and no same-day message is shown (owner, 2026-11-27).
- **S4 Adherence (ADR-P042 item 6 unchanged).** Registrado is not on-plan: meal adherence still counts only slots with a plan-linked item. Off-plan food still counts in "days within the calorie target" and in the carry-over, as before.
- **S5 Display.** A Registrado slot shows "Registrado ✓" / "Logged ✓" in place of "Lo comí". It offers no "Lo comí", skip or light option, and its plan kcal reads like a closed meal's. Comido keeps "Comido ✓". This applies to every saved day of the current week, not only today (owner, 2026-11-27): the day the food log has loaded is read live, the week's other days as the weekly plan last loaded them.
- **S6 Undo (amends B9).** Deleting the last item that made a slot Registrado makes it pending again, and the rebalance reruns. Nothing is stored to undo.

### Addendum BUG-060 — A ceiling per meal in the rebalance (proposed 2026-12-01, owner decisions)

Status: proposed with the BUG-060 PR; the owner accepts it with that PR (decisions approved 2026-12-01). Rule `meal-rebalance@1.4.0`. Carry-over `carry-over@1.1.0` is unchanged. No schema change. Code: `nutrition/domain/meal-rebalance.ts`; tests: `meal-rebalance.ceiling.spec.ts`, `rebalance-ui.spec.tsx`.

**Found on the emulator (2026-12-01).** With breakfast and lunch eaten and dinner skipped, the only pending meal, merienda, was scaled by "what's left ÷ what's planned" (≈ 3.3×) to about 1,050 kcal. The rule had no ceiling per meal.

- **M1 Ceiling (owner decision 1).** A pending meal scaled up gets at most the lower of 1.5 × its kcal as planned today and a share of the day's target: merienda 20 %, breakfast, lunch and dinner 40 %. It never drops below what was planned because of the ceiling, and scaling down is unchanged.
- **M2 Redistribute.** What a meal can't take goes to the other pending meals today, in proportion to their plan and under their own ceilings, until everything is placed or every pending meal is at its ceiling (`shareUnderCeilings`).
- **M3 What doesn't fit today (owner decision 2).** When every pending meal is at its ceiling, the rest is not planned today: `unplacedCalories` on the rebalance.
  - Nutrición's day header says "{kcal} no caben hoy en tus comidas. Mañana el iCoach puede subir un poco tu meta."
  - The existing carry-over (v11-B, C1–C9) may add it back on the coming days, with its caps (10 % a day over 3 days), its "day looks complete" check (C3) and its safe minimum (C5). If C3 isn't met, nothing carries over.
- **M4 Protein.** A meal held at its ceiling grows less than the day's scale, so its protein-rich foods grow no more than the meal itself and its other foods keep a share. Meals that aren't capped portion exactly as in v1.3.0.
- **M5 Unchanged.** The 150 kcal smallest meal and the lighter dish (B4), the light option on a covered day, quarter-serving portions, today's fitted plan (v11-A) and "never more than what is left".

### Addendum — Weekly rotation and upper/lower split (proposed 2026-12-03, owner request)

Status: accepted (PR #302, merged 2026-12-03). Rules `icoach-workout-rules@1.4.0`, catalogue `exercise-catalog@0.4.0` (65 exercises; the API seed mirrors the same UUIDv5 ids). JavaScript only, no schema or native change. Code: `icoach/domain/workout-routine-generator.ts`; tests: `workout-routine-generator.spec.ts`.

**Problem.** The generator was week-blind (`(session + slot) mod n`), and the bodyweight catalogue had one or two exercises per slot, so the same routine came back every week.

- **R1 Weekly rotation.** The request carries `weekIndex`: whole weeks from a fixed Monday (2024-01-01) to the plan's own `weekStart`. It never comes from the clock inside the generator. The pick starts at `(weekIndex × sessions + session + slot) mod n`; when `n` divides the sessions per week, `weekIndex` is added once more, because otherwise that start would land on the same exercise every week. The same week always gets the same routine, and a revision made mid-week keeps the week's rotation.
- **R2 No repeats in a row.** Within a week, a slot takes the first candidate from its start that the previous session didn't use, when there is one.
- **R3 Split.** 1–3 days stay full body. 4+ days alternate upper (push, back, core, a second push or pull) and lower (squat, hinge, core, a second squat or hinge preferring a lunge or step-up, plus conditioning at 60+ minutes). A split session only takes exercises of its own half; if that would empty a slot, any eligible exercise is used. The second exercise of each half is optional: it is left out silently when nothing unused fits. The sessions are named "Tren superior N" / "Tren inferior N" (`workout.focus.upper` / `lower`).
- **R4 Prescriptions.** The wall sit is a timed hold, like a core hold. A jumping move that is only conditioning (jumping jacks, jump rope) is timed cardio; a jump with a strength role (box jump) stays 6–8 reps (v10).
- **R6 "Ver cómo se hace" for every exercise.** Each new exercise has a figure and three tips. Where the movement matches, the figures reuse existing poses: the prototype's dead bug and bird dog, push-up, lunge, bridge, row and press. Sixteen poses are drawn in the same style, with three new props (wall, table, door): side plank, mountain climber, hollow hold, bicycle crunch, Pallof press, superman, table row, towel row, reverse fly, single-leg RDL, kettlebell swing, step-up, wall sit, pike, jumping jacks and jump rope. Twenty-three exercises have tips of their own where their movement type's tips don't describe them (dead bug, side plank, kettlebell swing, wall sit and others); the rest use their type's tips. A test fails if any catalogue exercise has no figure or would fall back to the generic mobility tips.
- **R5 Unchanged.** The user's exclusions and the ADR-P040 D5 injury substitutes work the same way. A larger catalogue means a substitute such as the glute bridge is free more often, so slots are substituted more often and left out less often.

### Addendum — The meal plan moves on week to week (proposed 2026-12-03, owner request)

Status: proposed with its PR; the owner accepts it by merging. Rules `meal-rules@1.8.0`, dishes `do-dishes@1.3.0`. JavaScript only, no schema change. Code: `dominican-meal-generator.ts`, `meal-generator.ts`, `plan-context.ts`; tests: `dominican-meal-generator.spec.ts`.

**Problem.** Every week's plan took days 1–7 of a plan that did not know its week, so all weeks were the same.

- **W1 Week index.** `weekIndex` is the number of whole weeks from 2024-01-01 (a Monday) to the plan's `weekStart`, from the same `weekIndexOf` the routine uses (R1); `plan-context` computes the week once for both. Day d of a plan is absolute day `weekIndex × 7 + (d − 1)`, in both the Dominican and the food-based generators.
  - Each week continues where the last one stopped, and days 8–15 of a plan are next week's days 1–7, so the Nutrition preview shows what next week will bring.
  - The week is never part of the seed, so the plan with exclusions and the plan without them still line up day by day (ADR-P040 D3, food-plan substitutions).
  - A food-plan pool of exactly 7 foods moves one more step a week; otherwise it would land on the same food every week.
- **W2 No repeats.** A Dominican slot cycles its everyday and its other dishes in catalogue order, three everyday days then one other (the 3-of-4 rule is unchanged).
  - With 6+ everyday and 2+ other dishes, no dish appears twice in any 7 days, across week boundaries too. Breakfast (6 everyday), lunch (8) and dinner (6) qualify.
  - The merienda has 3 everyday dishes. Its everyday dishes come back every 4th day, the widest spacing the 3-of-4 rule allows, and its other dishes never repeat within 7 days. Owner decision 2026-12-03: keep 3-of-4 for the merienda. *Superseded the same day by the merienda addendum below (meal-rules@1.9.0).*
  - A dish the person's exclusions make unusable gives way to the next usable dish of its own group, which keeps the spacing.
- **W3 Dishes.** 22 new dishes, built from catalogue foods only, under the same line, role and portion rules:
  - 6 breakfasts, 6 lunches, 5 dinners and 5 meriendas;
  - new everyday dishes: pollo guisado con arroz y habichuelas negras, revoltillo de vegetales con yuca, pescado con guineítos, and casabe con queso blanco;
  - queso blanco takes the fat role wherever an egg or nothing else carries the protein, so the protein top-up never grows the cheese.

### Addendum — 47 Dominican meriendas, rotating evenly (proposed 2026-12-03, owner-approved list)

Status: proposed with its PR; the owner accepts it by merging. Rules `meal-rules@1.9.0`, dishes `do-dishes@1.4.0`, foods `food-catalog@1.17.0`. JavaScript only (OTA-safe); the API's canonical food seed is regenerated with the 3 new foods.

- **S1 Dishes.** 32 new meriendas, 47 in all, from the list the owner approved:
  - fruit with queso blanco, requesón or a hard-boiled egg;
  - yogur or requesón with fruit;
  - nuts;
  - casabe, yuca, batata, plátano maduro, maíz and pan combinations;
  - batidas, with no added sugar.

  The same line, role and portion rules apply; queso blanco takes the fat role, and yogur and requesón carry the protein as dairy.
- **S2 Rotation (owner decision).** Every merienda is everyday, and the 3-of-4 split no longer applies to this slot. The merienda rotates evenly through all 47, so none comes back within 47 days and nothing repeats within 7 days, across week boundaries. Breakfast, lunch and dinner keep 3-of-4.
- **S3 New foods (food-catalog@1.17.0).** Three foods, at revision 1, from the same sha256-pinned SR Legacy archive, per 100 g, with calories by Atwater:
  - guanábana: SR 167761 "Soursop, raw";
  - níspero: SR 167759 "Sapodilla, raw";
  - plátano maduro al horno: SR 169131 "Plantains, yellow, baked". The archive has no boiled ripe plantain, so the approved "maduro hervido" became "maduro al horno".

  No existing food changes: the regenerated canonical artifacts differ only in the version field and the 3 added foods.
- **S4 Checked.** 13,200 generated days across 11 calorie targets, 5 profiles and 16 weeks: none outside the existing range. Meriendas run 102–606 kcal.

### Consequences

- **Positive:** the design's coaching promises become real, tested behaviour.
- **Negative:**
  - substantial engine work and new rule versions;
  - an exercise-domain review is required;
  - catalog growth is slower than the design implies, because each source needs licensing.

### Related Documents

ADR-0007, ADR-P012, ADR-P013, ADR-P014, ADR-P015, ADR-P031, ADR-P038, `.ai/07_ICOACH.md`, `docs/design/GAP_ANALYSIS.md`

---


## ADR-P041 — Mandatory Email Verification and Account Password Policy

Status: Accepted
Date: 2026-10-26
Accepted: 2026-10-26 by the project owner (v8 release scope, Block 1).
Owner: Security / Authentication / Mobile
Supersedes: ADR-P026 Decision 11 (soft gate). Refines ADR-P026 Decision 10 (legacy accounts) and the register/reset DTO password rule (8–128 characters).

### Context

The versionCode 6 Android test showed that a new account can use the whole app without ever proving it owns its email address, and that any 8-character password is accepted. For v8 the owner decided on 2026-10-26:

- a password needs at least 8 characters with an uppercase letter, a lowercase letter, a number and a symbol, in the API and in the app, with a live checklist under the field;
- email verification becomes mandatory: after sign-up nobody enters the app until the address is verified, and existing unverified accounts get the same screen at their next sign-in;
- the server enforces it now, because v6 is an internal test build only.

ADR-P026 Decision 11 had made verification a soft gate, with a persistent reminder. Verification delivery has been live in both environments since V2-E (2026-09-04), so the prerequisite for a hard gate exists.

### Decision

1. **Password policy.**
   - A new password is 8–128 characters and contains at least one uppercase letter, one lowercase letter, one digit and one symbol.
   - Letters are detected by case mapping, so "Ñ" and "á" are letters. A symbol is any character that is not a letter, digit or whitespace.
   - The API is authoritative: `api/src/modules/auth/domain/password-policy.ts`, applied by `@IsAccountPassword()` on `RegisterDto` and `ResetPasswordDto`. The 400 message names the policy, never the value.
   - The app mirrors it exactly in `mobile/src/features/authentication/domain/password-policy.ts`. Both specs assert the same vectors.
   - Sign-in is unchanged. Accounts created before the policy keep signing in with their existing password; the policy applies at the next reset.
2. **Mandatory verification, enforced by the server.**
   - A global `EmailVerifiedGuard` runs after `JwtAuthGuard`. An authenticated account with `emailVerifiedAt = NULL` is refused with `403 {"code":"EMAIL_NOT_VERIFIED"}`.
   - Exempt: `@Public()` routes and the routes marked `@AllowUnverifiedEmail()`, which are `GET /auth/me`, `POST /auth/resend-verification` and `DELETE /auth/account`. Refresh, logout, verify-email, forgot/reset password and the provider webhook are already public.
   - The state is read from the database on each request, not from a token claim, so opening the link on any device unlocks the account at once, with the same access token.
   - Fail closed: a token whose account no longer exists gets 401.
3. **The app's single access gate.**
   - `requiredAccessStep(user)` returns `verify-email` or `app`. A user saved by an older build without the field counts as unverified.
   - Sign-up, sign-in and the launch redirect go straight to `/verify-pending` when a step is owed. `AccessGateRedirect` in the root layout moves the account off any other route (a deep link, a restored stack, a typed Web URL).
   - The v8 first-run evaluation (Block 2) is added to this same gate as its next step.
4. **"Verifica tu correo" (`/verify-pending`).**
   - A stage screen that names the address and offers:
     - **Ya lo verifiqué**: re-reads `/auth/me`, rotating an expired access token once. The answer is "continue", "not verified yet", or "couldn't check" on a connectivity failure, which is never reported as "not verified".
     - **Reenviar correo**: in the app's language, with a 60-second cooldown. The cooldown starts right after sign-up, because registration has just sent the first email.
     - **Usar otra cuenta**: signs out.
   - On mount, and whenever the app returns to the foreground, it re-checks silently, so opening the link in the mail app is normally enough.
   - Registration now sends the app's language, so the first email matches it.
5. **Existing accounts (Decision 10 refined).** Legacy-unverified accounts are gated, not locked out. They see the same screen at their next sign-in and can resend. No migration and no new `UserStatus` value.
6. **The ADR-P026 reminder card** in Perfil stays in the code but can no longer render, because no unverified account reaches Perfil. It is removed in a follow-up cleanup.
7. **Test harness.** API e2e specs that are not about verification mark their disposable accounts verified through Prisma (`api/test/support/mark-email-verified.ts`). The mobile E2E harness uses `mobile/e2e/verify-email.mjs`, which refuses any non-local database host, followed by the new `registration-verified.yml` flow. The verification flow itself stays covered end to end through the emailed token.

### Consequences

- **Positive:** every account that uses the app has a reachable, owned address for recovery, and weak new passwords are refused on both sides.
- **Negative / risks:**
  - When verification mail is unavailable (`MAIL_VERIFICATION_BASE_URL` unset, or a Postmark outage), new accounts cannot get in. Both environments deliver today. Delivery is now on the critical path and has to be monitored.
  - Merging deploys to Railway Development and Production together. Unverified v6 test accounts start getting 403 on sync and profile calls. The Google Play reviewer account must be verified before the merge, using an inbox the owner controls.
  - An account verified on another device while this phone is offline stays on the verification screen until the phone is back online, because the server is the only authority.

### Related Documents

ADR-P026, ADR-P029, ADR-P030 C-1, `.ai/05_SECURITY.md`, `.ai/17_PRODUCT_FLOWS.md` §2.4, `.ai/11_BACKLOG.md` FEATURE-016

---


## ADR-P042 — Saved Weekly Plan, Plan Revisions and Adherence ("Semanas anteriores")

Status: Accepted
Date: 2026-10-26
Accepted: 2026-10-26 by the project owner (v8 Block 2 scope, design PR #238).
Owner: iCoach / Mobile Architecture / Data
Refines: ADR-P012 (no recomputation of the deterministic plan), ADR-P015, ADR-P016, ADR-P040 D7

### Context

The engine recomputed the weekly workout routine and the 15-day meal plan on every render. Weight is part of the meal-plan seed, so logging a weight changed the plan. The design (`docs/design/README.md` §Plan semanal guardado) asks for:

- a plan saved per week and synced to the account;
- regeneration on Monday, or earlier only after a confirmed important change;
- logging that updates adherence and never changes the plan;
- workouts linked to the session they fulfil;
- a "Semanas anteriores" history kept until the account is deleted.

### Decision

1. **Entity `weekly_plans`.** Synced, UUID, soft delete, with `version`/`sync_seq` like every synced entity. It needs a SQLite migration and a Prisma migration. Each row is one plan revision:
   - `week_start` (the device-local Monday, `YYYY-MM-DD`), `revision` (1…), `effective_from` (`YYYY-MM-DD`), `trigger` (`FIRST_RUN` | `WEEKLY` | `CHANGE`);
   - `load_step` (0…4), `inputs_fingerprint`, `rule_versions` (engine, workout, meal, food catalog, exercise catalog, injury map, plan contract);
   - `plan` (JSON): the 7 days of sessions with their full prescriptions, the 7 days of meals (slots, dishes, ingredient lines), and the calorie and macro targets;
   - `notes` (JSON): reason codes only — progression, the calorie-days hint, injury adjustments and ingredient substitutions.
   - Unique `(user_id, week_start, revision)`. The plan is wellness data and syncs as `sensitive`.
2. **Never mid-week.** The plan for a week is created on the first app open of that week, offline included, from the data at that moment. It is then read, never recomputed. Logging food, workouts or weight never writes `weekly_plans`.
3. **Earlier regeneration only after a confirmed change.** A saved change to goal, training days, equipment, injuries or excluded foods asks "¿Actualizar tu plan de esta semana?". On "Sí", a new revision is saved with `effective_from` = today. Days before it keep the previous revision, so history stays true. On "Ahora no", the change applies from next Monday.
4. **Progression (load step).** The next week's `load_step` is the previous step + 1 (capped at 4) when every planned session of the previous week was fulfilled; otherwise it stays the same. A confirmed change to injuries resets it to 0.
   - Each step adds +1 repetition to repetition targets, keeping the range width, and +10 s to timed targets. Sets, rest and RPE caps are untouched.
   - The iCoach note for the week is generated from this rule, plus the calorie hint when fewer than 5 of 7 days were within the calorie target.
5. **Session linking.** `workout_logs` gains `weekly_plan_id`, `plan_session_key` and `plan_date` (nullable, migrations on both sides).
   - A workout started from the plan carries its session.
   - ~~A workout logged on a training day without a link fulfils that day's session if it is still open.~~ Amended 2026-11-04 (owner, v10 Block A): only a workout started from the plan fulfils a planned session — "Serie N" in Entrenamientos or "Marcar la sesión como hecha". A workout logged any other way ("Registrar entrenamiento", e.g. "Correr 15 min") never carries a plan link and is always an extra activity, even on a training day.
   - Anything else is an extra workout outside adherence.
6. **"Lo comí".** Each planned meal can be marked eaten. That logs the dish's ingredient lines into the food log, with `meal_items.plan_id`, `plan_date` and `plan_slot` (nullable, migrations on both sides). Deleting those items undoes it.
   - Meal adherence = planned meal slots with at least one linked item ÷ planned meal slots in the week.
   - ADR-P040 Addendum BUG-056 (2026-11-27): food logged under a meal outside the plan shows that meal as "Registrado" and closes it for the rebalance, but it is not a linked item and never counts here.
7. **Adherence** = 50 % × (fulfilled sessions ÷ planned sessions) + 50 % × meal adherence, rounded to a whole percent. The ring is green at ≥ 85, cyan at ≥ 65 and orange below.
   - The week detail shows: each planned session as Cumplido / No realizado; meal %; days within the calorie target (logged kcal within ±10 % of target, of 7); average daily kcal against the target; the weight change (last weigh-in of the week minus the last one before it); and the iCoach note of the **following** week's plan.
   - All of it is computed by pure functions from the logs and the saved plan.
8. **Off-plan adjustment (ADR-P040 D7) is an overlay, never a write.**
   - **Superseded (ADR-P040 Addendum v11-B):** on 2026-11-13 the calorie reduction and the extra cardio below were replaced by the day-to-day carry-over, which measures yesterday against its actual target and really adds the cardio to the next workout. On 2026-11-16 (v11-B review) the remaining alcohol note was retired too: no catalogue food is tagged `alcohol`, so it could never show. `off-plan` no longer exists.
   - When yesterday's logged kcal exceeded the target by more than 10 %, today's target is lowered by min(excess, 300) kcal. It is never lowered below the engine's calorie floor.
   - The next scheduled session gets clamp(excess ÷ 10, 10, 30) minutes of extra cardio.
   - A food tagged `alcohol` logged yesterday or today adds the note "evita el entrenamiento intenso hoy".
   - The overlay is recomputed from the logs and is deterministic. The saved plan never changes.
9. **Meal-plan view.** The 15-day slider stays. Days 1–7 are the saved current week. Days 8–15 are an unsaved preview generated from the current data, labelled "Puede ajustarse el lunes" / "May change on Monday".
10. **Retention.** Plans and links are kept until account deletion. They are user-owned rows: the server removes them through the user's cascading foreign key, and the device database file is deleted. `docs/legal/DATA_INVENTORY.md` lists them.

### Consequences

- **Positive:** the plan the person sees is the plan they are measured against, and Semanas anteriores is honest.
- **Negative:** two devices opening a new week offline can each create revision 1. The sync conflict review resolves it. Because generation is deterministic, identical inputs produce identical plans.

### Related Documents

ADR-P012, ADR-P015, ADR-P016, ADR-P030, ADR-P040, `docs/design/README.md`, `docs/legal/DATA_INVENTORY.md`

---

## ADR-P043 — Native Date Picker Dependency

Status: Accepted
Date: 2026-10-26
Accepted: 2026-10-26 by the project owner (v8 scope: "approve @react-native-community/datetimepicker via npx expo install").
Owner: Mobile Architecture
Amends: ADR-P037 (redesign dependencies)

### Decision

- `@react-native-community/datetimepicker` is installed with `npx expo install`, so the version is the one Expo SDK 57 pins. `expo install --check` and the pinned `expo-doctor` must pass.
- A shared `DateField` primitive shows the date as DD/MM/AAAA (ES) or MM/DD/YYYY (EN) and opens the native picker.
- Values are still stored as `YYYY-MM-DD`.
- On Web, where the module has no implementation, `DateField` renders a native `<input type="date">`.
- Every text field that asks for AAAA-MM-DD migrates to `DateField`: the first-run wizard in Block 2, the remaining forms in Block 3.

### Consequences

- This is a native module, so it needs a new native build. That is already planned for versionCode 8.

### Block 3 (2026-10-27)

- The remaining forms now pick their date: goal target date, profile birth date, weight and measurement dates, and the wellness evaluation date. They use `FormDateField` (React Hook Form + `DateField`), so the form value and each feature's Zod schema are unchanged.
- Bounds:
  - target date: from today on;
  - birth date: 1900-01-01 up to today;
  - weight, measurement and evaluation dates: up to today.
  The schemas still reject an out-of-range date if the device clock moves.
- An optional date (the goal's target date) gets a "Quitar fecha" link, since a picker alone cannot empty it.
- The five typed-date placeholders left the catalogue. A guard now fails if a YYYY-MM-DD / AAAA-MM-DD hint comes back.
- The dormant medical forms (`features/medical`, no route) keep their text fields.

### v8.1 — Birth dates use an in-app wheel (owner decision 2026-11-02)

- The owner rejected the month-by-month calendar for birth dates: reaching a date ~30 years back took hundreds of taps.
- Every birth date (evaluation Medidas, Editar perfil) now opens `BirthDateField`: a bottom sheet with `DateWheelPicker`, three snapping `FlatList` columns Día / Mes / Año and a "Listo" button. It is plain React Native — no new dependency, no native module — and renders the same on iOS, Android and Web. The system back gesture closes the sheet without saving.
- Range: ages 16 to 100, so a birth date lies in [today − 100 years, today − 16 years] (`shared/application/birth-date.ts`). An empty field starts exactly 30 years ago; 29 February falls back to the 28th. The evaluation's Medidas step validates the same range (it was 13–120, the engine's `BOUNDS.age`, which is unchanged and still contains it). This replaces the Block 3 profile bound of 1900-01-01 up to today. The stored value is still `YYYY-MM-DD`; the profile's Zod schema is unchanged.
- Accessibility: each column is one `adjustable` element with a localized name and value (the month by name in the app language) and increment/decrement actions; Web adds the arrow keys. Focus starts on the year: the columns are rendered Año, Mes, Día and laid out with `row-reverse`, and the sheet moves screen-reader focus to the year column when it opens (VoiceOver may order siblings by position). Rows are at least 48 dp and grow with the OS text size; reduce motion turns off the animated scroll.
- Every other date (evaluation date, goal target date, weight, measurement and wellness dates) keeps the native picker.

---

## ADR-P044 — Native Swipe Navigation for the Five Main Tabs

Status: Accepted
Date: 2026-10-27
Accepted: 2026-10-27 by the project owner (versionCode 8 Block 4 scope).
Owner: Mobile Architecture / Accessibility
Amends: ADR-P039 D1

### Context

The owner requires Instagram-like horizontal paging between Inicio,
Entrenamientos, Nutrición, Progreso and Perfil. The page must follow the finger
and the selected tab treatment must animate with it. Stack screens and Web keep
their existing navigation, and nested horizontal controls retain their gesture.

### Decision

1. Install Expo's compatible `react-native-pager-view` version with
   `npx expo install`. It is used only by the native five-tab shell.
2. The native tab shell is expo-router's vendored material top tabs
   (`expo-router/js-top-tabs`, `withLayoutContext`) with
   `tabBarPosition="bottom"`, the design's `AppTabBar` as the custom tab bar,
   `lazy` pages (one neighbour preloaded) and the five tabs in the order
   defined by `tab-config.ts`. The navigator owns the pages, so they stay
   mounted while the URL changes. It needs `react-native-tab-view` (JS only,
   pinned exactly), which renders over `react-native-pager-view`.

   Amended 2026-11-02 by the owner: the first implementation drove
   `PagerView` by hand from the URL. On an Android device the pager never
   swiped, and a tab press under reduce motion crashed in ViewPager2
   ("Scrapped or attached views may not be recycled"). The navigator replaces
   it.
3. Web renders the active route and tab bar without importing or enabling the
   native pager. Stack routes remain outside the pager, preserving back gestures.
4. While a screen reader or reduce-motion preference is active, the navigator
   runs with `swipeEnabled=false` and `animationEnabled=false`. Tab-bar
   selection then changes pages instantly, and the new active tab is announced.
5. Horizontal scrollers inside a tab retain their gesture. The current five
   top-level tab surfaces contain no horizontal scroller; the 15-day strip and
   workout-week strip live on Stack spokes and therefore never compete with the
   pager. A future horizontal control added directly to a main tab requires a
   gesture-conflict regression test before shipping.

### Consequences

- Positive: native users can move between the five primary destinations with a
  direct gesture while URLs, tab presses and accessibility state stay aligned.
- Negative: this adds a native dependency (`react-native-pager-view`) plus a
  JS one (`react-native-tab-view`), and requires a new store binary. Visited
  tab surfaces stay mounted; their focus-driven refreshes must remain
  idempotent and performance must be checked on the release build.

### Related Documents

ADR-P039, ADR-P035 D5, `docs/design/README.md` §Panel, `.ai/11_BACKLOG.md` FEATURE-016

---

## ADR-P045 — External Food Search, the Shared Self-Growing Catalogue and Private Custom Foods

Status: Accepted
Date: 2026-11-05
Accepted: 2026-11-05 by the project owner (v10 Block B item 7, `docs/design/FOCUS.md`).
Owner: Backend Architecture / Nutrition
Amends: ADR-P040 D9 and D10 (food sources, user foods), ADR-P013 acceptance (FDC used only at build time), ADR-P012 D3/D5 (custom foods)

### Context

The owner requires that a food missing from the bundled catalogue can still be
found and logged: the server searches USDA FoodData Central (FDC) and Open Food
Facts (OFF), returns Spanish-friendly results, and the chosen food joins a
shared catalogue that grows with use. When nothing is found, the user creates a
custom food. "Chicharrón de cerdo" must work.

This reverses the 2026-10-22 decision that dropped OFF (ADR-P040 D10) and adds
a runtime FDC path beside the pinned build-time import (ADR-P013). Custom foods
are stored as private `foods` rows rather than the separate entity ADR-P040 D9
sketched, because a `meal_items` row already references `foods.id` and the
server derives every snapshot from that row (ADR-P012).

### Decision

1. **Endpoints** (JWT; the two writes are paid mutations under ADR-P034):
   - `GET /foods/search?q=&limit=` (q 2..80 chars, limit 1..20, default 15) →
     `{ results, external: 'ok' | 'partial' | 'unavailable' }`.
   - `POST /foods/import { source: 'fdc' | 'off', sourceId }` → the stored food.
   - `POST /foods/custom { name, servingAmount, servingUnit, gramsPerServing?,
     caloriesPerServing, proteinPerServing, carbsPerServing, fatPerServing }` →
     `201` with the stored food.
2. **Search order.** The database first: active foods that are global
   (`created_by IS NULL`) or the caller's own, matched word by word,
   accent- and case-insensitively (SQL `translate` + `lower`; no `unaccent`
   extension and no migration). Then OFF and FDC in parallel. External hits
   whose name holds every query word come first, and within each group OFF
   Spanish names come first. Duplicates by (source, sourceId) are dropped, and
   a hit already imported (`fdc.<id>` / `off.<code>` exists) is returned as
   that catalogue food.
3. **Spanish-friendly.** OFF is queried with `lc=es` and `product_name_es`
   wins over `product_name`. FDC is searched both as typed and with a
   deterministic ES→EN translation from a small reviewed term table
   (`ES_EN_FOOD_TERMS` in `nutrition/catalog/external-food.ts`; accent-
   insensitive whole words, Spanish connector words dropped). The FDC
   description is kept as the name.
4. **Normalization.** Every external item is stored per 100 g (`servingAmount
   100`, `servingUnit 'g'`, `gramsPerServing 100`), rounded to one decimal.
   FDC nutrients 1008 (kcal, else Atwater 2048/2047), 1003, 1005, 1004, 1079;
   OFF `energy-kcal_100g`, `proteins_100g`, `carbohydrates_100g`, `fat_100g`,
   `fiber_100g`. Items missing kcal, protein, carbs or fat, or with kcal above
   900, a macro outside 0..100 g, or macros summing above 100 g, are dropped.
5. **Import re-fetches.** The server fetches the item again by id from its
   source and never accepts client-sent names or macros. It stores it in the
   shared catalogue as `catalogKey fdc.<fdcId>` / `off.<code>`, `foodRevision
   1`, id `deriveFoodId(catalogKey, 1)`, `catalogVersion 'external@1'`,
   `createdBy NULL`, `isVerified false`. The import is idempotent: an existing
   row is returned unchanged, and concurrent imports insert once (`ON CONFLICT
   DO NOTHING`). A missing or unusable item is `404`; an unreachable source is
   `503`. Imported revisions are immutable like every catalogue revision.
6. **Custom foods are private.** `catalogKey custom.<uuid v4>`, id
   `deriveFoodId(catalogKey, 1)`, `catalogVersion 'custom@1'`, `createdBy` the
   caller, `isVerified false`. When the portion weight is known (given, or the
   unit is `g`), more than 9 kcal per gram or macros heavier than the portion
   are rejected. Only their creator sees them in search, and `meal_items` sync
   resolves a food only when it is global or the syncing user's own; another
   user's custom food is the non-retryable `CATALOG_REVISION_UNSUPPORTED`.
7. **Availability.** Each external call has a 4 s timeout. A failed source
   never fails the search: `external` is `ok` when both answered, `partial`
   when one failed or was skipped, `unavailable` when both failed, and the
   database results are always returned. `/foods/search` and
   `/foods/import` are limited to 30 requests per 60 s per client.
8. **Secrets.** `FDC_API_KEY` is optional and server-only. Without it, FDC is
   skipped and a single warning is logged at startup. The value is never
   logged, returned or shipped to the app, and error messages never include
   the request URL.
9. **Attribution.** OFF data is ODbL-licensed. The app shows "Datos de Open
   Food Facts" (EN "Data from Open Food Facts") wherever OFF-sourced food data
   is displayed: search results with `source: 'off'` and foods whose
   `catalogKey` starts with `off.`. OFF requests identify the client with the
   User-Agent `AppFitnessRD/1.0 (+https://appfitnessrd.com)`. FDC data is
   public domain.

### Consequences

- Positive: any packaged food or common dish can be found and logged, and each
  import makes the next search answer from the database alone.
- Negative: imported foods are unverified third-party data (`isVerified
  false`), mostly English names for FDC, and per-100 g only (liquids are
  stored per 100 g as well). OFF limits search requests per IP (about 10 per
  minute) and FDC keys allow about 1,000 requests per hour, so a busy server
  will see `partial` answers; a short-lived result cache is the follow-up if
  that happens. This ADR does not feed imported or custom foods into the
  deterministic iCoach plan engine; they are for logging.

### Amendment BUG-057 — Spanish/Dominican Search Aliases on the Phone

Accepted: 2026-11-27 by the project owner (BUG-057; decision 1(a), no server
term changes, alias list approved).

Searching "Mangú" in Spanish found only English FDC/OFF products, because no
bundled food has "mangu" in its name. The phone's bundled search gains a
reviewed alias table:

1. `FOOD_SEARCH_ALIASES` (`mobile/.../nutrition/infrastructure/food-aliases.es.ts`)
   maps folded words (accent-free, lower-case) to bundled catalogue ids. It is
   used **only to find foods**: what is stored and what is shown never
   change, so "mangú" finds and logs "Plátano verde hervido".
2. An alias matches when it contains what is typed so far, or the query
   contains it as whole words. It applies in both languages and offline.
3. Foods whose name or alias equals the query come first; the rest keep the
   catalogue order.
4. An alias never points at a near-miss. A Dominican food with no bundled
   match waits for a sourced catalogue entry under ADR-P013 (FEATURE-021);
   "mangú" moves to the real food once it is added.
5. Extending the table is a reviewed code change. The server's
   `ES_EN_FOOD_TERMS` is unchanged.

### Amendment BUG-059 — Spanish Names and Spanish-First Ranking

Accepted: 2026-12-01 by the project owner. Decisions:
1. Spanish names are made at display time; the stored name is unchanged.
2. Ranking changes on both the server and the phone.
3. A name is translated all or nothing.
4. All branded USDA products wait behind "Ver más".

With the app in Spanish, searching "maduro" still listed USDA's English names first ("Maduros sweet plantain chips", "Plantain, raw"). BUG-057 only widened search; it changed no displayed name.

1. **Spanish display names for USDA foods**, rule `food-names-es@1.0.0` in `mobile/.../nutrition/domain/food-names-es.ts`. It is pure and deterministic, and a change in wording is a new rule version.
   - **Generic foods:** the first comma segment is the food (singular when more segments follow), and later segments describe it. "Plantains, yellow, raw" reads "Plátano maduro, crudo".
   - **Branded foods:** these have a brand or an all-capitals description. The brand is shown apart, segments naming the brand or repeating the product are dropped, and English noun order becomes Spanish. "MADUROS SWEET PLANTAIN CHIPS, MADUROS" reads "Chips de plátano maduro".
   - **Word tables:** reviewed tables of nouns (with gender), adjectives, multi-word foods and food-specific meanings ("yellow"/"sweet" plantain → "maduro").
   - **All or nothing:** any unknown word keeps the English name.
   - **Applied at one point.** `shownFoodName` / `loggedFoodName` apply the rule in Spanish to USDA foods, so search results, saved foods and logged items all read in Spanish. A USDA food is one from `fdc` results or with a `fdc.` key, also while it is chosen and not yet saved.
   - **English is unchanged.** Open Food Facts is unchanged; it already sends `product_name_es`.
2. **The stored name is unchanged (ADR-P012).** The server derives `food_name_snapshot` from the catalogue food and never takes a phone-sent name, so the USDA description stays the stored source name. Older logs read in Spanish too.
3. **Spanish-first ranking, on the server.** `externalRank` is the source group × 2, plus 1 for a partial match. The groups, in order:
   1. the shared catalogue's own foods and custom foods;
   2. Open Food Facts with a Spanish name;
   3. other Open Food Facts;
   4. generic USDA;
   5. branded USDA.
   
   Stored foods are ranked together with live hits by their key (`storedFoodGroup`: `fdc.` ranks with USDA, `off.` with Open Food Facts), before the limit, so an imported USDA food no longer pushes Spanish results out of the 15.
4. **On the phone.** `orderRemoteResults` applies the same groups as a safety net. It hides branded USDA products behind "Ver más productos (N)" unless they are all there is or the search names their brand. Within a group the server order stays.
5. **Shipping.** The phone side is JS only, with no native change, so it ships via EAS Update to builds with expo-updates. The server side ships with an API deploy; no migration, no contract change.

### Related Documents

ADR-P012, ADR-P013, ADR-P014, ADR-P034, ADR-P040 D9/D10, `docs/design/FOCUS.md` Block B item 7, `api/DEPLOYMENT.md`

---

## ADR-P046 — API Security Hardening S1 (Sessions, Brute Force, Payments, Sync, Telemetry)

Status: Proposed with the S1 PR; the owner accepts it by merging that PR
Date: 2026-11-16
Owner: Security / Backend
Supersedes: nothing. Refines ADR-P006 (sessions), ADR-P011 (account deletion), ADR-P020 (throttling), ADR-P030 (sync conflicts) and ADR-P034 (entitlements).

### Context

The owner's audit of main `7eaf97c` (OWASP ASVS L2, MASVS, API Top 10) found no Critical or High issue and a set of Medium ones. S1 fixes the API side. S2 (mobile) and S3 (dependencies) follow as separate PRs.

### Decision

**D1 Sessions.**
- **Token version:** `users.token_version`, carried in every access token as `tv`. The JWT guard reloads the account on each request and rejects:
  - an account that is missing, deleted or not ACTIVE;
  - a token on an older version.
  The role comes from the database.
- **Version bumps:** a password reset and the new `POST /auth/logout-all` bump the version, ending every access token at once. `logout-all` also revokes every refresh token.
- **Atomic rotation:** inside one transaction, the old refresh token is revoked by an `updateMany` that must match exactly one still-active row, then the successor is created. A concurrent loser gets 401 and no token. The existing reuse detection is unchanged.
- **Absolute lifetime:** `refresh_tokens.session_started_at` is copied along the chain, and a session ends 30 days after sign-in. No refresh token outlives that limit.
- **No caching:** every `/auth` response, errors included, is sent with `Cache-Control: no-store`.

**D2 JWT.**
- HS256 only, with issuer `appfitness-api` and audience `appfitness-app`, pinned on both signing and verification.
- Boot fails if `JWT_ACCESS_SECRET` is shorter than 32 bytes.
- Tokens signed before this change fail verification once. The app refreshes on 401, so it is transparent.

**D3 Brute force and enumeration.**
- **Per-account backoff:** a `login_attempts` table keyed by the SHA-256 of the normalized email (trim, NFKC, lower case).
  - After 5 failures within 24 h, sign-in is locked for 1 minute, doubling up to 1 hour. A success clears it.
  - Unknown addresses are counted and locked the same way, with the same 429 `LOGIN_TEMPORARILY_LOCKED`.
- **Timing:** an unknown email spends one real Argon2 verification against a dummy hash.
- **Register:** answers a taken email or username with one generic 409.

**D4 Account deletion.**
- `DELETE /auth/account` requires the current password (`{ password }`). A wrong password counts as a sign-in failure and is audited. The route is throttled to 5 per hour per IP.
- The account's own foods and exercises (`created_by`, which has no foreign key) are deleted in the same transaction. Any still referenced elsewhere is anonymized instead.

**D5 Payments.**
- **Sandbox purchases in production:** a SANDBOX entitlement grants nothing, except for tester accounts in `REVENUECAT_SANDBOX_USER_IDS` (comma-separated UUIDs). One rule (`entitlementGrantsAccess`) serves the paid-write guard and the status view.
- **Newest wins:** reconcile and webhook writes store `last_fetched_at`. A write lands only if the stored snapshot is older; the predicate runs in PostgreSQL, behind an `ON CONFLICT DO NOTHING` insert.
- **Reconcile limits:** `/subscriptions/reconcile` is limited to 5 per minute per account, by a guard that runs after authentication. A call within 30 s of the last reconcile answers from the mirror.
- **Explicit mode:** production refuses to boot without an explicit `REVENUECAT_PROVIDER` (`disabled` or `revenuecat`), and every instance logs its payments mode at boot.
- **Webhook:** the RevenueCat webhook skips the per-IP throttle. It stays authenticated by its token and HMAC.

**D6 Sync.**
- **Conflict payloads:** `sync_conflicts.client_payload` keeps only the entity's own fields, those present in the server snapshot. Values must be plain and bounded: strings of at most 1,000 characters and arrays of at most 50 items. The handler's redaction then still runs.
- **Conflict caps:**
  - A single entity row keeps at most 5 unresolved conflicts; past that, the newest is replaced.
  - An account with 200 unresolved conflicts gets `CONFLICT_LIMIT_REACHED`.
- **Retention:** best-effort and run at most hourly per account. It purges resolved conflicts after 90 days and operation ids after 30 days.
- **Op ids:** an op id recorded for another account answers `OP_ID_IN_USE`. It is never replayed as a duplicate and never recorded.
- **Device ids:** a `deviceId` must be one of the account's own active devices; otherwise the request gets 403.
- **Text limits:** every text field in a sync payload has a maximum length:
  - names: 200;
  - notes, instructions and descriptions: 2,000;
  - dietary notes: 1,000;
  - tokens: 64.

**D7 Telemetry.**
- Sentry exception values and messages are scrubbed: emails, bearer tokens, JWTs, long opaque tokens and quoted values are replaced, URLs lose their query and fragment, and the text is cut to 200 characters.
- A Prisma error keeps its class name only.
- The audit writer logs an error's class and Prisma code, never the error itself.

### Consequences

- **Positive:**
  - A stolen access token stops working on "log out everywhere" or a password reset.
  - Distributed password guessing is bounded per account.
  - Sandbox purchases cannot unlock production.
  - Stale provider data cannot overwrite fresh data.
  - The sync tables cannot be filled with arbitrary data.
- **Negative:**
  - One extra indexed user read per authenticated request (D1).
  - Clients must send the password to delete an account. App versions before S2 cannot delete an account until S2 ships.
  - Production deploys fail until `REVENUECAT_PROVIDER` is set explicitly.
- **Migration:** `20261116150818_security_hardening_s1` is additive only: new columns with defaults and one new table. Existing refresh tokens take their own `created_at` as the session start.

### Related Documents

`.ai/05_SECURITY.md` (Session Management, Account Deletion), `.ai/10_DEPLOYMENT.md` (environment), `dist/security/S1/INDEX.md`, ADR-P006, ADR-P011, ADR-P020, ADR-P030, ADR-P034

---

## ADR-P047 — Mobile Security Hardening S2 (Device Data, Account Deletion, Config, Telemetry)

Status: Proposed with the S2 PR; the owner accepts it by merging that PR
Date: 2026-11-16
Owner: Security / Mobile
Supersedes: nothing. Refines ADR-P001 (field cipher), ADR-P008 (e2e build), ADR-P010 (Sentry), ADR-P026 (reset link) and ADR-P030 Decision 8 (data kept at sign-out).

### Context

S2 is the mobile half of the owner's 2026-11-16 audit of main `7eaf97c` (SECURITY-003). It also makes the app use the account-deletion contract that ADR-P046 D4 put on the API.

### Decision

**D1 Backup and transfer.**
- `android.allowBackup: false`.
- A local config plugin (`plugins/with-backup-exclusion.js`) adds data-extraction rules that exclude every domain from cloud backup and from device-to-device transfer. That is needed because on Android 12+ `allowBackup=false` alone does not stop a device transfer. The plugin also adds `fullBackupContent` rules for Android 11 and older.
- expo-secure-store's own backup rules are turned off (`configureAndroidBackup: false`) so they cannot replace these.

**D1b Permissions.** `android.blockedPermissions` removes `SYSTEM_ALERT_WINDOW`, `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE` and `DUMP` from the merged manifest (`tools:node="remove"`). `INTERNET`, the biometric permissions and `com.android.vending.BILLING` stay.

**D2 Account deletion.**
- The delete screen asks for the current password next to the typed `DELETE` phrase, and sends it as `{ password }` (ADR-P046 D4).
- The session is rotated just before the call, so a 401 from the deletion means a wrong password and not an expired token.
- Refusals map to safe copy: wrong password, too many attempts (429), session ended, offline, server.
- The password lives in component state only, is cleared after a refusal, and is never stored or logged.
- A completed deletion also erases the device field key (D4).

**D2b Sign-in lock.** A 429 on sign-in, from ADR-P046's per-account backoff or from the per-IP throttle, shows "Demasiados intentos" with a pointer to the password reset. It never says whether the account exists.

**D3 Notes encrypted at rest.**
- **Columns:** the free-text `notes` columns of `body_weights`, `body_measurements`, `workout_logs`, `workout_sets`, `nutrition_logs` and `health_logs`.
- **Format:** `enc:v1:<base64>`, which is AES-256-GCM under the existing device field key (ADR-P001). The key lives only in SecureStore.
- **No schema change:** the column stays TEXT, so there is no migration. At every database open, an idempotent backfill seals any legacy plaintext note. It changes only `notes`, never `version`, `updated_at` or `sync_status`.
- **Plaintext stays in memory:**
  - repositories open notes before the domain sees them;
  - server-pull appliers seal what they write;
  - sync payloads keep carrying plaintext inside the queue's own encrypted envelope.
  The server contract is unchanged.
- **Unreadable notes:** a note that no longer decrypts reads as empty. The server still holds the synced copy.
- **No plaintext left in the file:** the connection runs with `PRAGMA secure_delete = ON`, and the backfill ends with `PRAGMA wal_checkpoint(TRUNCATE)` when it sealed anything. Device evidence showed a replaced plaintext note surviving in free page space without them.

**D3b SQLCipher (design note, not implemented).** Whole-database encryption through expo-sqlite's `useSQLCipher` option is the next step. The key would be a random 256-bit value in SecureStore, set with `PRAGMA key` on open. It is not low risk today, for three reasons:
1. It switches the native SQLite build to SQLCipher. That interacts with the expo-sqlite 57.0.4 prebuilt-AAR pin (BUG-052, `verify:native-abis`) and needs its own ABI evidence.
2. An installed database must be migrated with `sqlcipher_export` into a new file and swapped atomically, with a recovery path when the key is missing.
3. It costs CPU on every query on low-end devices.

It is proposed as its own slice with an ADR amendment. D3 covers the free-text columns meanwhile, and the medical columns were already sealed.

**D4 "Borrar datos de este teléfono".**
- Perfil gains "Cerrar sesión y borrar datos de este teléfono" under the plain sign-out. The plain sign-out still keeps local data (ADR-P030 D8), and its one tap is unchanged.
- The new action asks once, and shows how many changes have not synced and would be lost.
- It then signs out, deletes the database file and deletes the field key (crypto-shred). Anything sealed under that key cannot be read again.
- Language and unit preferences are not personal data and stay.

**D5 One API config module.**
- `shared/infrastructure/config/api-config.ts` is the only reader of `EXPO_PUBLIC_API_URL`, and a source test enforces that.
- A development bundle falls back to `http://localhost:3001`.
- A release bundle throws at load if the URL is missing, not absolute, or not `https:`.
- The one exception is the e2e variant (`EXPO_PUBLIC_APP_VARIANT=e2e`, set next to `APP_VARIANT=e2e`), which may use plain http to `127.0.0.1` or `localhost` only. `app.config.js` refuses `APP_VARIANT=e2e` without the matching public variable.

**D6 Reset link.**
- The reset route reads the token only from the emailed HTTPS link's fragment.
- `appfitness://reset-password?token=…` and a `?token=` query on Web are refused, because any app can claim a custom scheme and the server never sends that form.
- On a phone the emailed link opens the Web recovery page.
- **Amendment (owner, 2026-11-16):** verify-email follows the same rule. `appfitness://verify-email?token=…` and a `?token=` query are refused, and `readTokenParam` is removed.

**D7 Sentry parity with ADR-P046 D7.**
- The mobile scrubber uses the API's key list.
- Exception values, `message`, `logentry` and breadcrumb messages pass through the same `scrubText`: emails, bearer tokens, JWTs, long tokens and quoted values are replaced, URLs of any scheme lose their query and fragment, and the text is cut to 200 characters.

**D8 E2E builds are local only.**
- The `e2e` profile no longer has internal distribution.
- `app.config.js` throws when `APP_VARIANT=e2e` runs on an EAS cloud worker (`EAS_BUILD_RUNNER=eas-build`).
- `mobile-e2e.yml` builds the APK on the runner (prebuild + Gradle) instead of downloading an EAS build, so it no longer needs `EXPO_TOKEN`.
- Testers install only from Google Play (`.ai/10_DEPLOYMENT.md`).
- **Amendment (owner, 2026-11-16):**
  - `preview`, `internal-apk` and `production-validation` are removed.
  - `development` stays, for local use only. It is a second local variant (`APP_VARIANT` and `EXPO_PUBLIC_APP_VARIANT` = `development`) that, like `e2e`, is refused on an EAS cloud worker and may use http to loopback only.
  - No profile declares internal distribution any more, and a source test enforces that.

### Consequences

- **Positive:**
  - No health data leaves the phone through backup or transfer.
  - Free-text notes are unreadable from a copied database file.
  - A shared phone can be wiped on sign-out.
  - A misconfigured release cannot talk to an http API.
  - A reset token cannot be captured by another app.
- **Negative:**
  - A reinstall or a new phone always restores from the server, never from a backup.
  - Each note read and write costs one AES-GCM operation.
  - The e2e workflow builds its APK, which takes about 20 more minutes per run.
- **Native build:** the manifest changes (D1, D1b) need a new native build. It is versionCode 13, after this merges.

### Related Documents

`.ai/05_SECURITY.md` (Secure Storage, Mobile Security), `.ai/10_DEPLOYMENT.md` (mobile build types), `mobile/e2e/README.md`, `dist/security/S2/INDEX.md`, ADR-P001, ADR-P008, ADR-P010, ADR-P026, ADR-P030, ADR-P046

---

## ADR-P048 — Health Connect, Read-Only and On-Device (Block D)

Status: Proposed with the Block D PR; the owner accepts it by merging that PR
Date: 2026-11-17
Owner: Mobile / iCoach
Supersedes: nothing. Amends ADR-P040 Addendum v11-B (`carry-over@1.0.0` → `1.1.0`, C9) and replaces the "Próximamente" watch placeholder (ADR-P039, docs/design).

### Context

Block D is the minimum smartwatch integration that can pass Play review. Owner decisions (2026-11-17): Android Health Connect only, read-only and foreground-only, four data types, everything processed on the phone, and the carry-over rule below. A new dependency was approved for it.

### Decision

**D1 Dependency.** `react-native-health-connect@4.1.3` (MIT), pinned exactly. It ships its own Expo module (no `MainActivity` change for the permission delegate) and config plugin (the rationale intent filter and the Android 14 `ViewPermissionUsageActivity` alias), and brings Google's `androidx.health.connect:connect-client`. No other npm dependency; `expo-build-properties` is not added. The expo-sqlite 57.0.4 pin and `verify:native-abis` are unchanged.

**D2 Manifest.** A local config plugin (`plugins/with-health-connect.js`), loaded for every variant:

- `android.minSdkVersion=26` in gradle.properties (Expo 57 reads it into its version catalog). Android 7.0/7.1 phones can no longer install new versions; Health Connect itself needs Android 9+.
- Exactly four permissions: `READ_STEPS`, `READ_ACTIVE_CALORIES_BURNED`, `READ_EXERCISE`, `READ_HYDRATION`. Any other `android.permission.health.*` in the app config is dropped. No write, no `READ_HEALTH_DATA_IN_BACKGROUND`, no history permission, no other type (no heart rate, no sleep).
- `MainActivity` turns Health Connect's rationale intents (`androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE`, and `VIEW_PERMISSION_USAGE` from Android 14) into `appfitness://health-connect`, so Expo Router opens the rationale screen.

**D3 Flag.** `EXPO_PUBLIC_HEALTH_CONNECT=on` in the `internal`, `e2e` and `development` profiles; absent (off) in `production` until the owner turns it on. Off, the app is exactly as before ("Próximamente" stays). The permissions are declared either way, so Play reviews the declaration regardless.

**D4 On-device only.** The app reads Health Connect while it is open: on app open, on return to the foreground and when the day changes. Read values live in memory; nothing is written to SQLite except the person's own water goal, and nothing is sent to the API. No derived value is synced. Data safety: no new data type is "collected" (Play's definition: transmitted off the device); the Health Connect declaration form is still required.

**D5 Rationale screen** (`/health-connect`): what each of the four types is for, in plain es/en, that the data stay on the phone, that it is optional, and the privacy policy. It shows without a signed-in account (Health Connect may open it from its dialog); connecting needs one. Denied, or no Health Connect: a neutral note, and the app works as before.

**D6 Inicio and Perfil.** With Health Connect available, the watch card replaces "Próximamente" on Inicio and "Reloj y Health Connect" replaces it in Perfil. The card shows the water line and today's steps and active kcal for the granted types only; a type not shared says so. Water:

- No goal (the default; there is none): "Tu reloj registró X ml hoy".
- With the person's goal, set in Perfil (250–6000 ml, local per account in `app_metadata`, never synced): "Tu reloj registró X ml; tu meta es Y" and a progress bar.
- Neutral wording only: no advice, no medical claim, no recommended amount.

**D7 `watch-activity@1.0.0`** (`health-connect/domain/watch-activity.ts`), pure:

- Only exercise sessions count; all-day steps and calories do not (the daily target already includes the activity level).
- Session kcal: the active kcal Health Connect recorded inside the session (its aggregate de-duplicates phone and watch); else the steps inside it as walking minutes at 100 steps a minute, never longer than the session, at the brisk-walk net rate (`CARDIO_MET` 3,5 − 1); else the session's length at that rate. Without a weight only recorded kcal count. Sessions over 6 hours are ignored.
- A session that overlaps a workout logged in the app is ignored. An app workout never finished covers 3 hours from its start.

**D8 `carry-over@1.1.0`, C9.** The watch's sessions cover the cardio a day over owes: a session covers days over on or before its date, up to today; each kcal once, oldest day over first. What is owed is the capped cardio (30 min); the minutes are recomputed from what is left, and a block fully covered is not added. Food never changes. "Quitar" and the 30-minute cap are unchanged. Without Health Connect the rule gives exactly 1.0.0's result.

### Amendment 1 (2026-11-23) — data source selection, `health-source@1.0.0`

**Context.** A device report showed an Honor phone with a Samsung watch (Samsung Health) where the watch counted 1,117 steps and the app showed 156. Health Connect's unfiltered aggregate follows the phone's app priority, so the phone's own app (Honor Health) won and the watch's data was dropped.

**Decision.** All of D1–D8 still apply: read-only, foreground-only, the same four types, everything stays on the phone, and nothing is synced. Only which records are counted changes.

- **Origins.** On each refresh the app reads today's Steps, ActiveCaloriesBurned and Hydration records for the granted types. It reads them page by page through `pageToken`, with a bounded number of pages. It collects each record's `metadata.dataOrigin` (the writing app's package name) and whether any of that origin's records come from a watch (`metadata.device.type` = 1, `TYPE_WATCH`).
- **Per-origin totals.** Each origin's totals use `aggregateRecord` with `dataOriginFilter: [origin]`. Origins are never added together.
- **Source choice** (`health-connect/domain/data-source.ts`, pure). The order is:
  1. the person's pick in Perfil, kept locally per account in `app_metadata` (`health-source:<userId>`) and never synced;
  2. else an origin with watch records (most steps first);
  3. else the origin with the most steps today.

  Ties break by package name. The source is used for all three totals. For a type it has no data for, the total falls back to the unfiltered aggregate. With no origin found, everything is unfiltered, exactly as before.
- **Sessions (D7).** When exercise sessions from different origins overlap in time, only one origin's are kept: the source's if it is in the overlap, else the earliest session's origin. One origin's sessions never knock each other out. Each kept session's kcal and steps are aggregated with its own origin's filter, so the source's sessions use the source's filter.
- **Perfil.** "Fuente de datos: <app>" and a radio picker: "Automática" plus the apps found today. Known apps have readable names (Samsung Health, Google Fit, Huawei Health, Honor Salud / Honor Health, Fitbit, Garmin Connect); any other app shows its package name.
- **Sync row.** Perfil's sync row also re-reads Health Connect for today unless its status is `off`.

**Library (4.1.3, verified in its sources).** It supports `dataOriginFilter` on `aggregateRecord` and `readRecords` for the three types and ExerciseSession, and `pageToken`/`pageSize` paging (default 1000). `metadata.dataOrigin` is the package name, and `metadata.device` carries `{ type, manufacturer, model }`. Its TypeScript `DeviceType` enum omits `TYPE_WATCH`, so the app compares the raw value 1. No dependency changes; the 4.1.3 and expo-sqlite 57.0.4 pins are unchanged.

**Consequence.** More Health Connect reads per refresh: one paged read per granted total type, plus up to three aggregates per origin. All of them run on the phone, in the foreground.

### Amendment 2 (2026-12-02) — readable source names (BUG-061)

Replaces the Perfil line's "any other app shows its package name". Display only: `health-source@1.0.0` (which origin is read) is unchanged.

- **Never a package name** in "Fuente de datos: …" or the option pills. The phone's own data (`com.android.healthconnect.phone`, with or without a `.<suffix>`) reads **"Teléfono (Health Connect)" / "Phone (Health Connect)"**. Known apps: Samsung Health, Google Fit, Huawei Health, Honor Salud / Honor Health, Fitbit, Garmin Connect, Mi Fitness, Zepp, Zepp Life, WHOOP. Any other app reads **"Otra app (Health Connect)" / "Other app (Health Connect)"**. When two apps would share a name they are numbered "… 1", "… 2" in package-name order.
- **"Detalles técnicos" / "Technical details"**, collapsed by default under the picker, lists each listed origin as "<name>: <package>". This is the only place a package name appears.
- **Not done (owner decision, Option A):** reading the app's own name from Android's PackageManager. It needs a local native module and a manifest `<queries>` entry, so it waits for its own ADR (backlog task).

### Consequences

- **Positive:** watch activity reduces cardio the person already did; water from the watch is visible; nothing leaves the phone.
- **Negative:** minSdk 26; one more native dependency to keep current; Health Connect's own UI differs between Android 13 (app) and 14+ (system).
- **Native build:** needs a new versionCode; the production flag stays off until Play approves the Health Connect declaration.
- **Play Console texts** (data-type justifications, Data safety draft, privacy-policy section for counsel): `dist/blockD/`.

### Related Documents

ADR-P039, ADR-P040 (Addendum v11-B), ADR-P047, `.ai/05_SECURITY.md`, `docs/design/README.md`, `dist/blockD/`

---

## ADR-P049 — Staff Backoffice (Custom Panel): Staff Identity, RBAC, Audit, Support

Status: Proposed with PR 1 of the backoffice; the owner accepts it by merging that PR
Date: 2026-11-24
Owner: Backend / Security
Supersedes: nothing. Adds technologies to `.ai/02_TECH_STACK.md` for `admin/` only (D10).

### Context

The owner needs a backoffice to support users (verification, password reset, lockouts, sessions, suspension, deletion), see account metrics and, in a later PR, manage the catalogue, app config and promotional subscriptions. Owner choice (2026-11-24): a custom panel — NestJS API routes plus a Vite/React SPA in `admin/`, served at `/admin`, Spanish UI — delivered in two PRs. This ADR covers PR 1 (foundation and support); PR 2 adds an amendment.

### Decision

**D1 Separate staff identity.** Staff are `staff_users`, never rows of `users`: no foreign key, no shared session, no shared audit table. A staff member is `INVITED`, `ACTIVE` or `DISABLED` and holds exactly one role. Emails are normalized like app emails.

**D2 Sign-in.** Email + password (Argon2, via the app's `PasswordService`) opens a 5-minute MFA-pending session; a TOTP code (RFC 6238, SHA-1, 6 digits, 30 s, ±1 step, each step accepted once) replaces it with a new ACTIVE session. A pending session is never accepted by any route. Sessions are opaque 32-byte tokens; only HMAC-SHA256(`ADMIN_SESSION_SECRET`, token) is stored. A session ends on logout, after 15 minutes idle, 8 hours after sign-in, or when the staff member's `session_version` moves (disable, role change). Five wrong codes revoke a pending session. TOTP is implemented on `node:crypto` (no dependency); secrets are AES-256-GCM encrypted with `ADMIN_TOTP_ENC_KEY`.

**D3 Brute force and CSRF.** Per-IP route throttles (10 sign-in attempts / 15 min per step, 20 invite calls / 15 min) and the per-account backoff of ADR-P046 (`login_attempts`, key `staff:<email>`), counting password and TOTP failures. Unknown addresses pay a dummy Argon2 run and get the same answer. The session cookie is `__Host-af_admin` (Secure, HttpOnly, SameSite=Strict, Path=/). Every state-changing request must carry `X-Admin-CSRF: 1`; the API's CORS stays fail-closed, so a cross-site page cannot send it. All `/admin/api` responses are `no-store`.

**D4 Invites.** Staff are created only by invite: a one-time token (HMAC stored), 72 h (24 h for the owner bootstrap), emailed as `<ADMIN_PUBLIC_URL>/#/invitacion?token=…` (fragment, never in a request line). The invitee sets their own password (12–128 characters, not their email) and enrolls TOTP by confirming a code; only then is the account ACTIVE and the invite spent. Creating a new invite invalidates the previous one. Nobody else ever sees or sets a staff password.

**D5 Bootstrap.** `npm run admin:bootstrap -- <email>` (from `api/`, with the target environment's variables) creates the owner as an INVITED `SUPER_ADMIN`, prints the invite link to that terminal, and emails it when mail is configured. It is refused once an owner is ACTIVE. There are no default credentials.

**D6 RBAC.** Twelve permissions: `users.read`, `users.support`, `users.suspend`, `users.delete`, `subscriptions.read`, `subscriptions.grant`, `metrics.read`, `catalog.manage`, `config.manage`, `audit.read`, `staff.manage`, `roles.manage`. `SUPER_ADMIN` is a seeded system role (fixed id) with all of them. Custom roles are sets of permissions edited in the UI, but `staff.manage` and `roles.manage` are reserved for the system role, so only the owner manages staff, roles and permissions. The owner cannot be deleted, demoted, disabled or edited, a system role cannot be assigned, edited or deleted, and nobody can change their own account. Each rule is enforced in the service and again by database triggers. Every backoffice route declares its permission; `StaffSessionGuard` refuses a route that declares none (fail closed). Role and permissions are read from the database on every request, so changes apply at once.

**D7 No health data.** The backoffice reads only `users.id, email, username, status, email_verified_at, created_at`, plus activity facts: last login (from `audit_logs`), device rows, last sync time, failed sync operations (entity type, verb, status, error code, time — never payloads), the login-throttle row, and whether a Pro entitlement is active. It never reads profiles, goals, evaluations, wellness answers, meals, weights, measurements, progress or Health Connect data. A unit spec pins the selected columns, and an e2e test seeds health values and proves none appear in list or detail responses.

**D8 Support actions reuse the app's flows.** Resend verification and send password reset call the existing services (staff never see or set passwords). Clear throttle deletes the account's `login_attempts` row. Log out everywhere is ADR-P046's `logoutAll`. Suspend sets `SUSPENDED` and logs out everywhere; reactivate restores `ACTIVE`. **Delete is permanent**: it is the person's own account-deletion erase (ADR-P011 cascade, RevenueCat customer first), split into `AuthService.eraseAccount` so staff can call it after typing the account's exact email. AppFitness has no soft delete for accounts. Each action needs its permission (`users.support`, `users.suspend`, `users.delete`).

**D9 Staff audit trail.** `staff_audit_logs` records every staff action, sign-in, failed sign-in (step only) and logout: staff id and email snapshot, action, target type and id, before and after (account fields only), client address (resolved like the rate limiter's), time. It is append-only: triggers refuse UPDATE, DELETE and TRUNCATE. Unlike the app's audit writer, a failed staff audit write fails the request. A deleted person's email never enters the trail. Staff with `audit.read` can view and filter it.

**D10 Front end.** `admin/` is a Vite 8 + React 19 + TypeScript 5 SPA, tested with Vitest and Testing Library, linted with ESLint 9 and Prettier, with exact pinned versions at least 14 days old and no router, UI kit or state library. Hash routes; Spanish copy in one module; light and dark themes; 44 px targets. It never stores a token: the session is the HttpOnly cookie. These technologies are approved for `admin/` only. A separate `admin-ci` workflow checks it. The API serves `admin/dist` at `/admin` only when the backoffice is configured and the build exists.

**D11 Configuration.** `ADMIN_SESSION_SECRET` (≥32 bytes), `ADMIN_TOTP_ENC_KEY` (base64 of 32 bytes) and `ADMIN_PUBLIC_URL` (HTTPS) are set together or not at all; with none, every `/admin/api` route answers 503 and the SPA is not served; a partial or malformed set fails boot. `ADMIN_STATIC_DIR` optionally points at the SPA build.

### Amendment 1 (2026-11-25) — app management (PR 2)

**A1 App config.** One `app_config` row (CHECK: single row, tone `info|warning`, minimum > 0, banner text in both languages when enabled), edited by `config.manage` and audited (`config.update`, before/after). The app reads it at `GET /app-config` (public, no account data, `Cache-Control: public, max-age=60`) on start and on returning to the foreground, and shows the maintenance banner in its own language at the top of the tab shell and on sign-in. Failures are silent; the last good value is kept. There were no server-driven feature flags to bring under this; build-time flags (`EXPO_PUBLIC_*`) stay as they are.

**A2 Minimum app version.** `minAndroidVersionCode` is stored, published and enforced on Android: the app reads its own versionCode with `expo-application` (`~57.0.3`, SDK-bundled; approved by the owner 2026-11-25, because expo-constants no longer provides it) and, when it is below the minimum, covers its UI with a blocking "Actualiza la app" screen that opens the Play Store listing. It fails open: an unknown installed version, no config yet (offline), iOS and Web never block. The navigator stays mounted underneath (hidden from touch and screen readers) so Expo Router calls keep working; local data, the session and pending sync are untouched. Builds before the first one that includes this can never show it.

**A3 Promotional Pro.** `subscriptions.grant` grants (`weekly` … `lifetime`) or revokes promotional access through RevenueCat v1 (`…/entitlements/{id}/promotional`, `…/revoke_promotionals`); RevenueCat stays the authority (ADR-P034). The mirror is refreshed from a fresh fetch at once (not subject to the 30 s reconcile spacing) and the app audit records `source: staff`; the staff trail records before/after state. `subscriptions.read` shows the mirror and the live RevenueCat view. With payments off, reads show the mirror and changes answer 503.

**A4 CSV export.** `GET /admin/api/export/users.csv` requires its own permission `users.export` (owner decision 2026-11-25; the 13th permission, seeded by migration `20261125130000_catalog_admin` and granted only to the SUPER_ADMIN system role — the owner adds it to other roles explicitly). It exports the list's own account columns with the list's filter: CSV-injection safe (formula prefixes neutralized), UTF-8 with BOM, at most 50,000 rows, audited with the filter and row count (never the rows).

**A5 Catalogue management (owner decision 2026-11-25).** Phones receive the built-in foods and exercises only from the app bundle (foods also from search/import results); there is no pull of shared catalogue rows, and a soft delete (`deleted_at`) would make later meal items and workout sets fail sync (`CATALOG_REVISION_UNSUPPORTED`, `assertExerciseReady`). Revisions stay immutable (ADR-P012, ADR-P013, ADR-P045). So, under `catalog.manage`:
- **Add** a food: key `staff.<uuid>`, revision 1, stamp `staff@1`; it reaches phones through server search like an imported food.
- **Correct** a food: revision N+1 under the same key (id = UUIDv5 of `key:N+1`), the previous revision retired in the same transaction; only the newest revision can be corrected (409 otherwise or on a race). Search and import serve the newest revision; a phone that already saved the food keeps its revision, which stays valid.
- **Retire** (new `foods.retired_at`, `retired_by_staff_id`; never `deleted_at`): hidden from search, from import and as a fresh external hit, but meal items referencing any revision keep syncing. **Restore** undoes it on the newest revision.
- **Built-in (bundled) foods are read-only** here: phones always use their bundled copy, so a server change would never reach them; they change through the catalogue release pipeline (ADR-P013).
- **Exercises are read-only** until phones can download catalogue updates (that needs its own ADR and an app build).
Every change is audited (`catalog.food_create|revise|retire|restore`, target `food`, before/after).

### Amendment 2 — audit tools and separate app settings

The audit viewer uses the existing `audit.read` permission for the filtered CSV export, capped at 10,000 rows. The CSV includes only fields already available in the audit viewer, neutralizes spreadsheet formulas, and records the export and row count as `audit.export`. The optional username filter resolves current user accounts and matches user targets only. Audit paging accepts at most 1,000 rows per request.

The notice and minimum Android version are independently updated through `PATCH /admin/api/config/notice` and `PATCH /admin/api/config/version` under `config.manage`. The full `PUT` remains available. All writes serialize on the existing global row and append their before and after values in the same transaction.

### Consequences

- **Positive:** support work no longer needs database access; every staff action is attributable and permanent in the trail; staff cannot reach health data.
- **Negative:** a second front end and toolchain to keep current; staff accounts need an authenticator app; the owner must set three secrets per environment.
- **Deployment (not in PR 1):** the API image does not yet build or include `admin/dist`; serving `/admin` on Railway needs a Dockerfile and build change, done when the owner chooses to deploy.
- **PR 2:** catalogue management, app config (maintenance banner, minimum app version), RevenueCat promotional grants and CSV export, as amendment 1 to this ADR.

### Related Documents

ADR-P011, ADR-P026, ADR-P034, ADR-P041, ADR-P046, `.ai/05_SECURITY.md`, `api/DEPLOYMENT.md`, `admin/README.md`

---

## ADR-P053 — "Pregúntale al Coach": Guided Questions (Pro)

Status: Proposed with FEATURE-026 slices 1–2; the owner accepts it by merging that PR (decisions 1–4 approved 2026-12-01)
Date: 2026-12-01
Owner: Mobile
Numbering: ADR-P050/P051 are taken by PR #289 and ADR-P052 by PR #293.

### Context

The owner asked for guided Coach questions: no free text and no language model, with answers from the deterministic engine and local data. Each answer says why and offers one action that applies it.

### Decision

1. **Guided only.** A fixed list of questions on the `/ask-coach` screen, opened from Inicio's Coach card. Each answer is a pure, versioned rule (`features/coach-ask/domain`) fed by the stores Nutrición and Entrenamientos already use.
   - An answer is a plain sentence, plus a "¿Por qué?" toggle that shows the reason and the rule id, plus one action button.
2. **`coach-ask-remaining@1.0.0` — "¿Qué como con las kcal que me quedan?"**
   - The next open meal's budget is the kcal today's rebalance (`meal-rebalance@1.3.0`) gives it, never more than what is left of the day.
   - It offers up to 3 catalogue dishes for that meal, adapted to the person's exclusions (`lighterDishesFor`), within the budget and at least half of it, closest first, then richest in protein.
   - If nothing is left: "Ya cubriste tu meta de hoy". If no meal is open: says so. If no dish fits: the planned meal is the answer.
   - Action: "Registrar" logs the dish to that meal, like "Lo comí" with the light option (ADR-P040 v10-B).
3. **`coach-ask-skip@1.0.0` — "Me salté una comida o un entreno"**
   - **Meal:** previews "Omitir" with today's rebalance with that meal closed, showing the other meals' new kcal. When the day would end below the engine's safe minimum (`floorCalories`), it says so and offers no "Omitir". Action: "Omitir mi {comida}" (the existing skipped-meals store).
   - **Workout:** for each of this week's sessions before today that wasn't done, it shows where R3 (`realtime-recalc@1.0.0`) moved it, or that the week has no room left. Action: "Ver entrenamientos".
4. **Phone-only changes (owner decision 2).** Applied answers use the existing local stores (food log, skipped meals). A dish swap is stored on the phone per account and day, never synced; the saved plan is never edited mid-week (ADR-P042 D2).
   - **`coach-ask-swap@1.0.0` — "Cambia este plato" (slice 2), today's open meals only.**
     - **What it offers:** catalogue dishes for the same meal, adapted to exclusions, within ±10 % of the saved plan's meal kcal and with at least 80 % of its protein; up to 3, closest first, then richest in protein. The yardstick is the saved plan's meal, never a previous swap, so swaps can't drift.
     - **Applying it:** "Cambiar" stores the swap (`app_metadata` key `meal-swaps:<userId>:<date>`, an overlay like "Omitir"). `applyMealSwaps` puts the dish into today's rebalance input, so the other open meals are re-portioned around it, Nutrición shows it ("Cambiado hoy"), and "Lo comí" logs it.
     - **Undo:** "Volver al plato del plan".
     - **No longer offered:** a swap whose dish later becomes excluded is ignored.
     - **Entry from the meal:** today's open meals in Nutrición get "Cambiar plato", which opens the question on that meal. It stays visible but disabled in read-only.
5. **Pro (ADR-P034 Amendment A, owner decision 4).** In read-only the entry and the questions stay visible but disabled, with one "Activar Pro"; nothing is computed or applied. While access is unknown, they are disabled with no call to action.
6. **Later slices.**
   - "Me duele X hoy" (`coach-ask-pain@1.0.0`) is built behind a feature flag that stays **off** until a qualified professional approves the red-flag list (owner decision 1). The review doc is sent separately. The injury map (ADR-P040 D5) is still pending review, and ADR-P031 D4 stands.
   - "¿Por qué cambió mi plan?" comes after #293 merges, reusing its Coach sentences (owner decision 3).

### Consequences

- **Positive:** answers explain themselves and reuse the engine's rules, so they can't contradict Nutrición or Entrenamientos; it is JS only, so it ships via EAS Update (ADR-P051).
- **Negative:** dish suggestions exist only for Dominican dish plans (`country DO`), like the rebalance's lighter dish; other plans get the planned meal as the answer.

### Related Documents

ADR-P031, ADR-P034 (Amendment A), ADR-P040 (D5, Addenda v10-A, v10-B, v11-B), ADR-P042, ADR-P051, FEATURE-026

---

## ADR-P052 — Sunday Coach Report (Weekly Report, Pro)

Status: Proposed with FEATURE-025 slice 1; the owner accepts it by merging that PR (decisions 1–4 approved 2026-12-01)
Date: 2026-12-01
Owner: Mobile
Numbering: ADR-P050 and ADR-P051 are taken by PR #289 (local reminders, expo-updates).

### Context

The owner asked for a Sunday Coach report: plan adherence by meal slot, workouts done against planned, weight against the goal, average calories against the target, and what the Coach adjusted and why, with a history of past weeks. It must be deterministic, versioned, built from local data, without a language model, and Pro-gated under ADR-P034 Amendment A, with past reports readable in read-only. "Semanas anteriores" (ADR-P042 D7, `plan-adherence@1.0.0`) already computed most of it.

### Decision

1. **One history (owner decision 1).** "Semanas anteriores" lists the reports; a row opens the week's report at `/weekly-report?week=YYYY-MM-DD`, which replaces the old detail sheet. The design README is updated to match.
2. **Rule `weekly-report@1.0.0`** (`features/weekly-report/domain`). It is pure and makes no clock, store or database access. It reuses `computeWeekAdherence` (score, sessions, meals, calories), `computeWeekProgress` (extras), `completedMoves` (R3) and `progressionNotes`; nothing is copied. It adds:
   - **Meals by slot:** planned, done and percent for each slot (Desayuno, Almuerzo, Merienda, Cena).
   - **Extras:** finished workouts that fulfilled no planned session.
   - **Weight:** the change over the week, the latest weigh-in, the distance to the goal, and the direction (`toward`, `away`, or `steady` below 0.1 kg).
   - **Calories:** the logged days.
   - **Coach lines:** each is a `{code, params, ruleId, date?}`:
     - during the week: confirmed plan updates (`plan-update (ADR-P042 D3)`, `realtime-recalc@1.0.0 R6` for new targets, `plan-days@1.0.0` for an accepted day) and sessions the Coach moved (`realtime-recalc@1.0.0 R3`).
       - **Moved sessions** are listed as soon as they are moved, done or not (owner, 2026-12-01). The week is replayed day by day, each day seeing only the workouts logged before it; each skipped session keeps its last destination, and a session that lost that day to another is dropped.
       - "Days in force" are the plan's training days. A session done on its new day reads "lo completaste".
     - for the following week: the notes it was actually built with (`plan-progression@1.0.0`, `plan-days@1.0.0`).
3. **Local snapshot (owner decision 2).** SQLite migration 011 adds `weekly_reports (user_id, week_start)`, holding the report JSON and its rule version.
   - **When a week is frozen:** once it has ended and the following week either has a plan or has also ended (`canFreeze`).
   - **No rewrites:** `INSERT OR IGNORE`, so a later rule version never rewords a past week.
   - **Local only:** it is not synced and is erased with the account (`local_user` cascade, and the database file deleted on account deletion). A new phone rebuilds missing weeks from the synced plan and logs, but only while the account has Pro.
4. **Sunday (owner decision 3).** The current week's report opens on Sunday, labelled "Provisional: se cierra a la medianoche del domingo". Its next-week lines preview the same `progressionNotes` that Monday's plan will use. The days proposal is not previewed, so it appears only in the final report.
5. **Plain reasons (owner decision 4).** Each Coach line is one sentence that says what changed and why. The rule id appears only under that line's "¿Por qué?" toggle (`accessibilityState.expanded`).
6. **Pro gating (ADR-P034).** Access is read from the entitlement boundary (`unregulated`/`active` → allowed).
   - **With access:** ended weeks are frozen, and Sunday shows the provisional report.
   - **Read-only, or while access is unknown:**
     - nothing new is frozen or previewed, and there is no Sunday report;
     - frozen reports stay readable;
     - an ended week that was never frozen is still shown from its saved plan and logs, as "Semanas anteriores" always was, so nothing is hidden (Amendment A item 4), without the next-week preview;
     - the report screen shows one "Activar Pro".
   - **Pending:** when the paywall stack lands, the frozen instant of Amendment A item 3 also bounds which weeks count as ended.
7. **Not in `weekly-report@1.0.0`.** Mid-week calorie overlays (meal rebalance, carry-over, the R2 activity bonus) and R4 lightening are not listed. Their inputs (Health Connect sessions, the assessment at the time, removed cardio kept 14 days) are not stored per day, so recomputing them later would not be faithful. Listing them needs a local journal of the changes as they are shown, and that would be a new rule version.

### Consequences

- **Positive:**
  - one deterministic, explainable weekly summary;
  - past weeks stay exactly as they were;
  - no server, sync or native change: JS and a SQLite migration only, so it can ship through EAS Update (ADR-P051) to builds that include expo-updates (#289).
- **Negative:** a second local table to keep in step with the history; snapshots don't follow the account to a new phone (they are rebuilt while Pro).
- **Slice 2 (Inicio card, `reportCardFor`):** the card shows above the other Inicio blocks.
  - On Sunday it offers this week's provisional report; on Monday and Tuesday, last week's.
  - It stays until that week's report is opened. The last opened week is a device preference per account (`app_metadata` key `weekly-report-seen:<userId>`), never synced.
  - In read-only it shows on Sunday as one "Activar Pro"; while access is unknown, it doesn't show.
- **Slice 3:** the Sunday reminder (off by default, 18:00) through ADR-P050, after #289 merges.

### Related Documents

ADR-P034 (Amendment A), ADR-P040 (Addendum v10-A), ADR-P042, ADR-P050, ADR-P051, `docs/design/README.md`, FEATURE-025

---

## ADR-P050 — Local Reminders for Meals and Training (Pro)

Status: Accepted (owner approval of the plan, 2026-11-30); in force once its PR merges
Date: 2026-11-30
Owner: Mobile
Supersedes: nothing. Amends ADR-P039 D4 (the bell stays in-app; reminders are a separate, local-only feature) and lifts the redesign ADR's "not added: `expo-notifications`" note for local use only.

### Context

The owner asked for reminders at each meal and on training days, with a "Ya comí" action that also shows on Wear OS and Apple Watch. The app had no notifications outside the in-app bell. Meal slots have no times in the data model.

### Decision

1. **Local only.** `expo-notifications` (Expo SDK 57, already on the approved stack) schedules local notifications. No push token, no server, no API change; nothing leaves the phone.
2. **Rule `reminders@1.0.0`, pure and deterministic.** One-off reminders per date over a rolling 7-day window (at most 35, under iOS's 64), never repeating triggers, so a slot can be skipped on one date:
   - a meal reminder per meal slot of the plan, at the person's time for that slot; none when the slot is already eaten, logged or skipped (`MealSlotStatus`);
   - a training reminder on the plan's training days; none once a workout is logged that day;
   - none in quiet hours (skipped, never moved), none in the past.
3. **Rebuilt, never patched.** The phone's schedule is cancelled and rebuilt from the rule on launch and return to foreground, a new local day, every meal or workout log and "Omitir", plan regeneration or rebalance, a settings change, and an access change. Sign-out or an account switch cancels everything.
4. **Times.** Defaults: breakfast 7:30, lunch 12:30, snack 16:00, dinner 19:30, training 17:30. Each is editable in Perfil → Recordatorios, with one switch for meals, one for training and optional quiet hours (off by default). Settings are kept on the phone per account and never synced.
5. **"Ya comí".** An action on every meal reminder (and the tap itself) opens the food log with that meal preselected (the food log is today's). It never logs on its own: a background log would bypass the paid-write boundary and the sync queue. Reminders are not `localOnly`, so Wear OS bridging and Apple Watch mirroring show them with the action, which opens the app on the phone. The library opens the app with its own `expo-notifications://` URL; `app/+native-intent.tsx` keeps Expo Router from navigating to it (cold start: `/`, then the reminder's screen; app running: no navigation), otherwise it overrode the reminder's screen (emulator, 2026-11-30).
6. **Permission.** Asked only when the person turns a switch on, after a short rationale. Denied: the switch stays off and "Abrir ajustes" is offered. Android: one "Recordatorios" channel; no exact-alarm permission (Play restricts `USE_EXACT_ALARM`), so delivery may be a few minutes late under battery saving. The library adds only `POST_NOTIFICATIONS` and `RECEIVE_BOOT_COMPLETED`.
7. **Pro (ADR-P034 Amendment A).** Scheduled only while access is active (or the build is unregulated). Read-only cancels all and schedules none. The window also stops at the instant access ends, so a lapsed account gets nothing while the app is closed.
8. **Privacy.** Neutral text with no calories, weights or medical data, because it can show on a lock screen or a watch. Nothing is collected or sent.
9. **Build.** A native module: it needs a new EAS build, not an EAS Update.

### Consequences

- A meal logged on another device clears its reminder only once this phone opens and syncs.
- Without exact alarms, a reminder can arrive a few minutes late.
- The watch behaviour can only be proven on real paired devices.

### Related Documents

ADR-P034 (Amendment A), ADR-P039 D4, ADR-P040 Addendum BUG-056 (`MealSlotStatus`), ADR-P051

---

## ADR-P051 — Over-the-Air JavaScript Updates (expo-updates)

Status: Accepted (owner decision, 2026-11-30); in force once its PR merges
Date: 2026-11-30
Owner: Mobile / Deployment
Supersedes: nothing.

### Context

Every change, even JavaScript-only, needed a new EAS build because `expo-updates` was not installed. The owner chose to add it in the same build as ADR-P050 to save future builds.

### Decision

1. **`expo-updates`** (Expo SDK 57, already on the approved stack), served by EAS Update at `https://u.expo.dev/<projectId>`.
2. **One channel per EAS profile:** `development`, `internal`, `production`, `e2e`. An update published to a channel reaches only builds of that profile.
3. **`runtimeVersion` policy `appVersion`.** An update reaches only builds with the same `expo.version`. **Rule: any native change (a new native dependency, an SDK upgrade, a config plugin or permission change) must raise `expo.version` in `app.json`**, or an update with incompatible JavaScript could reach older builds. Store `versionCode` stays remote and auto-incremented as before.
4. **Default behaviour:** the app starts with the JavaScript it has and downloads a newer update in the background for the next launch. Updates are published only on purpose (`eas update --channel …`), never from CI automatically.
5. **Privacy.** At launch the app asks EAS for updates, sending its platform, runtime version, channel and an anonymous per-install id; no account data. The owner should check whether the Play Data Safety form needs a note.

### Consequences

- JavaScript-only fixes can ship without a build. Builds made before this ADR have no `expo-updates` and never receive updates.
- Forgetting to raise `expo.version` after a native change is the main risk; the release checklist should say so.

### Related Documents

ADR-P050, ADR-P047 (local variants), `.ai/10_DEPLOYMENT.md`

---

# AI Instructions

Every AI agent working on AppFitness must read this file before proposing architectural changes.

Do not suggest alternatives that contradict accepted ADRs unless explicitly asked to reconsider the decision.

If a new decision is needed, propose a new ADR using the official template.

Never silently override accepted decisions.

### ADR-P049 amendment — temporary maintenance notices and read receipts

The current global notice has a publication UUID and optional UTC expiration.
Each explicit publication creates a new UUID. Retiring it or reaching expiry
removes it from the public app configuration. Legacy clients still understand
the bilingual notice payload. Mobile clients with the modal show a notice until
acknowledged or expired. Guest receipts stay on the device. Signed-in receipts
are scoped to the authenticated account and synchronized on foreground; the API
only accepts the current active notice. Publishing and retiring still require
config.manage and use the existing staff audit transaction.
