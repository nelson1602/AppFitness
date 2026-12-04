# AppFitnessRD EN/ES State Copy Decks (V1)

Version: 1.20
Status: Active
Last Updated: 2026-10-01

---

# Purpose

This document is the **UX-3C** high-fidelity copy specification named in
`.ai/11_BACKLOG.md` (FEATURE-010). It binds the state-bearing surfaces audited
by `.ai/18_SCREEN_STATE_MATRICES.md` to exact English and Spanish copy, and
defines the copy candidates needed by the already-recorded V1 conformance gaps.

It covers, in order:

1. the cross-cutting session-loading label;
2. the four live product areas — Dashboard, Workout Log, Nutrition and Progress;
3. the advisory first-run checklist approved by ADR-P027;
4. the direct Food Log dashboard shortcut approved by ADR-P027; and
5. the conflict-resolution family worded by ADR-P030 slice **C-5** and shipped
   by slice **C-6**; and
6. the subscription family worded and wired by ADR-P034 slice **S-3**, and
   the read-only access copy added by slice **S-4**.

This document is a **specification**, not an implementation. A `PROPOSED` row
authorizes copy for a later owning slice and does not make the key or behaviour
exist; a `SHIPPED` row records copy that its owning slice has since added to
both catalogues and wired through `t()`. Editing this deck changes no runtime.

---

# What this document is not

- **Not a ninth state.** The eight ADR-P022 states remain Loading, Empty,
  Data-gap, Error, Offline, Pending sync, Conflict and Web unavailable.
- **Not implementation.** No key listed as `PROPOSED` exists until its owning
  runtime slice adds it to both catalogues and wires it through `t()`.
- **Not the conflict-resolution surface itself.** Slice **C-6 has shipped** the
  `/sync-conflicts` route, the dashboard button and the 152 keys worded by C-5,
  which are therefore `SHIPPED` under §Conflict resolution. This deck still
  defines no route, screen, component or behaviour — it records the wording those
  surfaces render. **C-7** verified the end-to-end journeys on 2026-09-15 and
  **BUG-012 is Done**. Conflict copy on the *existing* seven report-only
  surfaces is unchanged.
- **Not the UX-3D specification.** `.ai/20_PROGRESS_NONVISUAL.md` owns the
  non-visual equivalent for `TrendBars` and `WeeklySnapshotSummary` — its
  structure, accessibility semantics, ordering and test contract, including the
  rule that no wrapper may be marked accessible. This deck owns only the
  **wording** of the seven keys that equivalent proposes, listed under §Progress.
- **Not password-recovery or verification copy.** Both have since shipped —
  recovery merged in PR #102 (`724a18e7`, Production-validated 2026-09-02) and
  verification completed ADR-P026 Vertical 2 with both V2-E halves passing
  2026-09-04 — so this exclusion is now one of **ownership**, not of readiness:
  their copy is owned by FEATURE-011 and is not re-tabulated in this deck. The
  earlier wording ("Recovery remains outside `main` in PR #102; verification
  awaits ADR-P026 Vertical 2 authorization") is corrected. See §Deferred copy.
- **Not accessibility proof.** Labels are specified or exposed by source. Their
  VoiceOver, TalkBack and browser-AT behaviour remains unverified until UX-4C.

---

# Evidence baseline

Verified against `origin/main` at
`a24b4b69f477028cbc5022186773486b4f2f1a14` (PR #106 merge) on 2026-08-28.

**Re-verified for ADR-P031 W-4E against `origin/main`
`bd71092cfec8e06b51bbe034f00d73a1b88a6da7`.** At that commit the catalogues
contain **904 keys each with identical sorted key sets** — read from
`mobile/src/shared/localization/resources/{en,es}.ts`, which remains the sole
authority for every value in this deck. The **109** W-3 keys move from TARGET
to **SHIPPED**: each one was compared byte-for-byte against both catalogues
and all 109 match exactly, in both languages. The **7** W-4 keys are added
below with their runtime values. The `wellness.*` namespace now holds **110**
keys — 107 `wellness.safety.*` (including 18 area and 18 movement labels) and
3 `wellness.plan.*`.

- EN and ES catalogues contained **696 keys each** with identical sorted key
  sets at the original baseline; **904 each** at `bd71092`.
- The ten state-bearing surfaces, their triggers and applicability were audited
  in `.ai/18_SCREEN_STATE_MATRICES.md` v1.1; this slice cross-links the deck in
  v1.2 without changing any state or applicability.
- `mobile/src/shared/localization/resources/{en,es}.ts` is the authority for
  every `SHIPPED` value below.
- Candidate key names were checked against both catalogues and do not exist.
- The shared `DashboardSkeleton` still carries the hardcoded English label
  `Loading dashboard section`; its bilingual replacement is `PROPOSED` under
  BUG-010.

Status vocabulary:

| Status | Meaning in this deck |
|---|---|
| **SHIPPED** | Exact key and value exist on the evidence baseline and are rendered by the cited surface. |
| **SHIPPED — non-conformant** | The copy exists, but the state/tone mapping is known to violate the accepted model. |
| **PROPOSED** | Exact future key and copy are specified, but neither the key nor its treatment exists on `main`. |

---

# Copy rules

1. **Fitness and wellness, never clinical authority.** Copy may explain a
   calculation or local-first condition; it must not diagnose, prescribe,
   promise medical safety or imply professional supervision.
2. **State names carry information.** Empty never substitutes for Error;
   Offline never reads as failure; Pending sync says the write is safe locally;
   Conflict reports divergence without pretending a resolution path exists;
   detailed new copy says both versions are preserved only where repository
   behaviour supports that statement.
3. **No raw errors.** Store, SQLite, HTTP, Prisma and stack text never reaches a
   user-facing string.
4. **Spanish carries the same intent, not English word order.** Both variants
   must fit the same treatment at maximum supported text scale; compact row
   hints stay short.
5. **Counts remain compositional.** Existing `*One` / `*Many` fragments are
   preserved because their components prepend a localized number.
6. **No unsupported action.** A message may report that a record needs review,
   or ask the user to repeat an operation they can actually repeat. It must not
   imply a dedicated review/retry destination, name a control, or promise a
   resolution path unless that affordance exists in the treatment.

---

# Cross-cutting session resolution

The route gate is a pre-screen phase rather than a canonical state. BUG-010 owned
the only missing bilingual string; it has shipped.

| Key | EN | ES | Status |
|---|---|---|---|
| `common.loadingContentAccessibility` | Loading content | Cargando contenido | **SHIPPED** |

**Shipped by BUG-010.** The hardcoded English label in `dashboard-skeleton.tsx`
is replaced by this key, and **no accessibility outcome is claimed** — when or
how assistive technology announces it remains UX-4C. Whether the label belongs on
one container or on repeated placeholder blocks is likewise UX-4C verification,
not a copy decision, and was left unchanged.

This key opens the `common.*` namespace, the first genuinely cross-cutting entry
in the catalogue.

---

# Dashboard

## Dashboard screen — Loading, Error and Web unavailable

Loading is visual skeleton treatment; apart from the cross-cutting candidate
above, it carries no visible sentence.

| Key | EN | ES | Status |
|---|---|---|---|
| `dashboard.unavailable` | Dashboard unavailable | Panel no disponible | **SHIPPED** |
| `dashboard.errorMessage` | Your dashboard could not be loaded right now. Please try again. | No se pudo cargar tu panel en este momento. Inténtalo de nuevo. | **SHIPPED** |
| `dashboard.webUnavailableTitle` | Dashboard isn't available on the web | El panel no está disponible en la web | **SHIPPED** |
| `dashboard.webUnavailableBody` | Your dashboard data lives on your device. Use the AppFitnessRD mobile app for the full offline experience. | Los datos de tu panel se guardan en tu dispositivo. Usa la app móvil de AppFitnessRD para la experiencia completa sin conexión. | **SHIPPED** |

The Web-unavailable treatment remains terminal and therefore gets no retry copy.

## Sync banner — Offline, Error, Pending sync and Conflict

The banner remains single-slot with the shipped priority
`syncing → offline → error → conflict → pending → ready`. Copy does not conceal
that Conflict can be masked by a higher-priority arm.

| Key | EN | ES | Status |
|---|---|---|---|
| `dashboard.sync.syncingTitle` | Syncing | Sincronizando | **SHIPPED** — transient, not a ninth state |
| `dashboard.sync.syncingMessage` | Sending local changes. | Enviando cambios locales. | **SHIPPED** |
| `dashboard.sync.offlineTitle` | Offline | Sin conexión | **SHIPPED** |
| `dashboard.sync.offlineMessage` | Showing local data. | Mostrando datos locales. | **SHIPPED** |
| `dashboard.sync.errorTitle` | Sync needs attention | La sincronización necesita atención | **SHIPPED** |
| `dashboard.sync.errorMessage` | Your local changes are safe. We will try again. | Tus cambios locales están seguros. Intentaremos sincronizarlos nuevamente. | **SHIPPED** |
| `dashboard.sync.conflictsTitle` | Conflicts pending | Conflictos pendientes | **SHIPPED** — reporting only |
| `dashboard.sync.conflictOne` | item needs review. | elemento necesita revisión. | **SHIPPED** — reporting only |
| `dashboard.sync.conflictMany` | items need review. | elementos necesitan revisión. | **SHIPPED** — reporting only |
| `dashboard.sync.pendingTitle` | Local changes pending | Cambios locales pendientes | **SHIPPED** |
| `dashboard.sync.pendingOne` / `dashboard.sync.pendingMany` | pending / pending | pendiente / pendientes | **SHIPPED** |
| `dashboard.sync.failedOne` / `dashboard.sync.failedMany` | failed retry. / failed retries. | reintento fallido. / reintentos fallidos. | **SHIPPED** |
| `dashboard.sync.readyTitle` | Local data ready | Datos locales disponibles | **SHIPPED** — success confirmation |
| `dashboard.sync.readyMessage` | Dashboard is available offline. | El panel está disponible sin conexión. | **SHIPPED** |

“Needs review” describes the unresolved record; it does not imply a review
destination exists. No resolution CTA is added under UX-3C.

## Data-gap card

The copy names the prerequisite and routes to its owner. Empty-language such as
“nothing here” is forbidden because the user must act elsewhere.

| Key | EN | ES | Status |
|---|---|---|---|
| `dashboard.gap.accessibility` | Dashboard setup requirements | Requisitos de configuración del panel | **SHIPPED** |
| `dashboard.gap.title` | Finish your baseline | Completa tus datos iniciales | **SHIPPED** |
| `dashboard.gap.description` | The dashboard runs entirely from local data. Add the basics below to unlock your first iCoach assessment. | El panel funciona completamente con datos locales. Agrega la información básica para obtener tu primera evaluación de iCoach. | **SHIPPED** |
| `dashboard.gap.profileTitle` | Create your profile | Crea tu perfil | **SHIPPED** |
| `dashboard.gap.profileDetail` | The dashboard needs your profile to calculate safe targets. | El panel necesita tu perfil para calcular objetivos seguros. | **SHIPPED** |
| `dashboard.gap.birthDateTitle` | Add your birth date | Agrega tu fecha de nacimiento | **SHIPPED** |
| `dashboard.gap.birthDateDetail` | Age is required for BMR and safety checks. | La edad es necesaria para calcular el metabolismo basal y aplicar controles de seguridad. | **SHIPPED** |
| `dashboard.gap.heightTitle` | Add your height | Agrega tu estatura | **SHIPPED** |
| `dashboard.gap.heightDetail` | Height is required for BMI and calorie calculations. | La estatura es necesaria para calcular el IMC y las calorías. | **SHIPPED** |
| `dashboard.gap.weightTitle` | Record a weight measurement | Registra una medición de peso | **SHIPPED** |
| `dashboard.gap.weightDetail` | Weight is required for body composition and nutrition targets. | El peso es necesario para calcular la composición corporal y los objetivos de nutrición. | **SHIPPED** |
| `dashboard.gap.goalTitle` | Using maintenance goal | Usando el objetivo de mantenimiento | **SHIPPED** |
| `dashboard.gap.goalDetail` | Set a goal to personalize calorie and training adjustments. | Define un objetivo para personalizar los ajustes de calorías y entrenamiento. | **SHIPPED** |
| `dashboard.gap.sexTitle` | Using undisclosed sex coefficients | Usando coeficientes sin sexo especificado | **SHIPPED** |
| `dashboard.gap.sexDetail` | Add sex in your profile to improve BMR precision. | Agrega el sexo en tu perfil para mejorar la precisión del metabolismo basal. | **SHIPPED** |
| `dashboard.gap.fixAccessibility` | Fix | Corregir | **SHIPPED** |
| `dashboard.gap.addNow` | Add now | Agregar ahora | **SHIPPED** |

The development-only sample-data action is not product copy and must not be
carried into the first-run checklist.

## Progress summary card

| Key | EN | ES | Status |
|---|---|---|---|
| `progress.card.loading` | Loading… | Cargando… | **SHIPPED** |
| `progress.card.noWeight` | No weight yet | Sin peso aún | **SHIPPED** |
| `progress.card.prompt` | Tap to record and track your progress. | Toca para registrar y seguir tu progreso. | **SHIPPED** |
| `progress.webUnavailableCard` | Not available on the web | No disponible en la web | **SHIPPED** |
| `progress.card.errorTitle` | Progress unavailable | Progreso no disponible | **SHIPPED** |
| `progress.card.errorBody` | We couldn't load your progress right now. | No pudimos cargar tu progreso en este momento. | **SHIPPED** |

**Shipped by BUG-009.** The Error copy contains no false Empty claim and
promises no retry control. The open question this deck left to implementation —
whether the card stays pressable in Error — was **decided: it stays pressable**,
matching its own Loading branch, because the owning Progress screen reports the
failure properly and is one tap away. Only Web unavailable removes the
`Pressable`, since there is nowhere useful to go.

---

# Workout Log

The mid-workout surface stays action-first and compact. Loading and Empty are
section-local; Error does not erase the working surface.

| State / key | EN | ES | Status |
|---|---|---|---|
| Loading — `workout.log.loading` | Loading… | Cargando… | **SHIPPED** |
| Loading label — `workout.log.loadingAccessibility` | Loading workouts | Cargando entrenamientos | **SHIPPED** |
| Empty open list — `workout.log.openEmpty` | No open workouts. | No hay entrenamientos abiertos. | **SHIPPED** |
| Empty custom list — `workout.log.customEmpty` | No custom exercises yet. | Todavía no hay ejercicios personalizados. | **SHIPPED** |
| Empty set list — `workout.log.setsEmpty` | No sets logged yet. | Todavía no hay series registradas. | **SHIPPED** |
| Error title — `workout.log.errorTitle` | Something went wrong | Algo salió mal | **SHIPPED** |
| Error body — `workout.log.errorMessage` | Your workouts could not be loaded right now. Try again. | Tus entrenamientos no se pudieron cargar en este momento. Inténtalo de nuevo. | **SHIPPED** |
| Pending workout — `workout.log.savedOnDevice` | Saved on this device | Guardado en este dispositivo | **SHIPPED** |
| Pending workout label — `workout.log.savedAccessibility` | Workout saved on this device | Entrenamiento guardado en este dispositivo | **SHIPPED** |
| Pending set — `workout.log.syncPending` | Pending sync | Pendiente de sincronización | **SHIPPED** |
| Pending set label — `workout.log.syncPendingAccessibility` | Sync pending | Sincronización pendiente | **SHIPPED** |
| Conflict row — `workout.log.syncConflict` | Conflict | Conflicto | **SHIPPED** |
| Conflict row label — `workout.log.syncConflictAccessibility` | Workout sync conflict | Conflicto de sincronización del entrenamiento | **SHIPPED** |
| Web unavailable title — `workout.log.webUnavailableTitle` | Workout logging isn't available on the web | El registro de entrenamientos no está disponible en la web | **SHIPPED** |
| Web unavailable body — `workout.log.webUnavailableBody` | Use the AppFitnessRD mobile app for the complete workout-logging experience. | Usa la app móvil de AppFitnessRD para la experiencia completa de registro de entrenamientos. | **SHIPPED** |

**Shipped** by the first BUG-011 feature slice. The Conflict hint reports the row
state only: it adds no choose action, and it uses `warning`, never `error`. One
pair serves both workout rows and set rows (`WorkoutLogScreen.tsx:55-67`).

---

# Nutrition

## Targets and Meal Plan

Targets and Plan share the dashboard read. Data-gap copy is shared, except that
Plan adds its suffix. A failed dietary-preference read must not cause copy to
claim exclusions were applied.

| Key | EN | ES | Status |
|---|---|---|---|
| `nutrition.plan.loading` | Loading… | Cargando… | **SHIPPED** |
| `nutrition.targets.loadingAccessibility` | Loading nutrition targets | Cargando objetivos nutricionales | **SHIPPED** |
| `nutrition.plan.loadingAccessibility` | Loading meal plan | Cargando el plan alimentario | **SHIPPED** |
| `nutrition.targets.unavailable` | Nutrition unavailable | Nutrición no disponible | **SHIPPED** |
| `nutrition.targets.errorMessage` | Your nutrition targets could not be loaded right now. | No se pudieron cargar tus objetivos nutricionales. | **SHIPPED** |
| `nutrition.plan.unavailable` | Meal plan unavailable | Plan alimentario no disponible | **SHIPPED** |
| `nutrition.plan.errorMessage` | Your meal plan could not be built right now. Try again later. | No se pudo crear tu plan alimentario en este momento. Inténtalo más tarde. | **SHIPPED** |
| `nutrition.targets.webUnavailableTitle` | Nutrition targets aren't available on the web | Los objetivos nutricionales no están disponibles en la web | **SHIPPED** |
| `nutrition.targets.webUnavailableBody` | Use the AppFitnessRD mobile app to view your personalized calorie and macro targets. | Usa la app móvil de AppFitnessRD para ver tus objetivos personalizados de calorías y macronutrientes. | **SHIPPED** |
| `nutrition.plan.webUnavailableTitle` | Your meal plan isn't available on the web | Tu plan alimentario no está disponible en la web | **SHIPPED** |
| `nutrition.plan.webUnavailableBody` | Use the AppFitnessRD mobile app to view and follow your 15-day meal plan. | Usa la app móvil de AppFitnessRD para ver y seguir tu plan alimentario de 15 días. | **SHIPPED** |

Shared Data-gap deck:

| Key | EN | ES | Status |
|---|---|---|---|
| `nutrition.gap.targetsAccessibility` | Nutrition needs more data | La nutrición necesita más datos | **SHIPPED** |
| `nutrition.gap.planAccessibility` | Meal plan needs more data | El plan alimentario necesita más datos | **SHIPPED** |
| `nutrition.gap.title` | Finish your baseline first | Completa primero tus datos básicos | **SHIPPED** |
| `nutrition.gap.description` | Nutrition targets need your profile (birth date and height) and a recent weight. | Los objetivos de nutrición necesitan tu perfil (fecha de nacimiento y estatura) y un peso reciente. | **SHIPPED** |
| `nutrition.gap.planSuffix` | Your 15-day meal plan builds on those targets. | Tu plan alimentario de 15 días se basa en esos objetivos. | **SHIPPED** |
| `nutrition.gap.profileTitle` | Add your profile details | Agrega los datos de tu perfil | **SHIPPED** |
| `nutrition.gap.profileDetail` | A profile is required. | Se requiere un perfil. | **SHIPPED** |
| `nutrition.gap.birthDateDetail` | Your birth date is required. | Se requiere tu fecha de nacimiento. | **SHIPPED** |
| `nutrition.gap.heightDetail` | Your height is required. | Se requiere tu estatura. | **SHIPPED** |
| `nutrition.gap.weightTitle` | Record a weight | Registra un peso | **SHIPPED** |
| `nutrition.gap.weightDetail` | A recent weight is required. | Se requiere un peso reciente. | **SHIPPED** |
| `nutrition.gap.profileButton` | Create or edit profile | Crear o editar perfil | **SHIPPED** |
| `nutrition.gap.profileAccessibility` | Create or edit your profile | Crear o editar tu perfil | **SHIPPED** |
| `nutrition.gap.weightButton` | Record weight | Registrar peso | **SHIPPED** |
| `nutrition.gap.weightAccessibility` | Record your body weight | Registrar tu peso corporal | **SHIPPED** |
| `nutrition.gap.dashboardButton` | Go to dashboard | Ir al panel | **SHIPPED** |
| `nutrition.gap.dashboardAccessibility` | Go to the dashboard to finish your baseline | Ir al panel para completar tus datos básicos | **SHIPPED** |
| `nutrition.gap.wellnessNotice` | AppFitnessRD uses self-entered wellness data for these suggestions. It does not request diagnoses, prescriptions, doctor notes, or professional medical restrictions. | AppFitnessRD usa datos de bienestar ingresados por ti para estas sugerencias. No solicita diagnósticos, recetas, notas médicas ni restricciones médicas profesionales. | **SHIPPED** |

## Food Log

### Shipped read, sync and Empty copy

| Key | EN | ES | Status |
|---|---|---|---|
| `nutrition.log.loadingAccessibility` | Loading food log | Cargando registro de alimentos | **SHIPPED** |
| `nutrition.log.unavailable` | Food log unavailable | Registro de alimentos no disponible | **SHIPPED** |
| `nutrition.log.errorMessage` | Your food log could not be loaded right now. Please try again. | No se pudo cargar tu registro de alimentos. Inténtalo de nuevo. | **SHIPPED** |
| `nutrition.log.emptyTitle` | Nothing logged yet | Todavía no has registrado alimentos | **SHIPPED** |
| `nutrition.log.emptyMessage` | Search the catalog above and add your first food to see your daily totals. | Busca en el catálogo y agrega tu primer alimento para ver los totales diarios. | **SHIPPED** |
| `nutrition.log.emptyAccessibility` | No food logged yet | Todavía no hay alimentos registrados | **SHIPPED** |
| `nutrition.log.syncingTitle` | Syncing | Sincronizando | **SHIPPED** — transient, not a ninth state |
| `nutrition.log.syncingMessage` | Sending your food log. | Enviando tu registro de alimentos. | **SHIPPED** |
| `nutrition.log.offlineTitle` | Offline | Sin conexión | **SHIPPED** |
| `nutrition.log.offlineMessage` | Your log is saved on this device and will sync later. | Tu registro está guardado en este dispositivo y se sincronizará más tarde. | **SHIPPED** |
| `nutrition.log.syncErrorTitle` | Sync needs attention | La sincronización necesita atención | **SHIPPED** |
| `nutrition.log.syncErrorMessage` | Your log is saved locally. We will try again. | Tu registro está guardado localmente. Lo intentaremos de nuevo. | **SHIPPED** |
| `nutrition.log.pendingTitle` | Changes pending | Cambios pendientes | **SHIPPED** |
| `nutrition.log.pendingMessageOne` / `nutrition.log.pendingMessageMany` | change is waiting to sync. / changes are waiting to sync. | cambio está en espera de sincronización. / cambios están en espera de sincronización. | **SHIPPED** |
| `nutrition.log.pendingShort` | Pending sync | Sincronización pendiente | **SHIPPED** |
| `nutrition.log.pendingAccessibility` | Sync pending | Sincronización pendiente | **SHIPPED** |
| `nutrition.log.syncedTitle` | Log up to date | Registro actualizado | **SHIPPED** — success confirmation |
| `nutrition.log.syncedMessage` | Your food log is saved and synced. | Tu registro de alimentos está guardado y sincronizado. | **SHIPPED** |
| `nutrition.log.webUnavailableTitle` | Food logging isn't available on the web | El registro de alimentos no está disponible en la web | **SHIPPED** |
| `nutrition.log.webUnavailableBody` | Use the AppFitnessRD mobile app to log meals and track your daily nutrition. | Usa la app móvil de AppFitnessRD para registrar tus comidas y seguir tu nutrición diaria. | **SHIPPED** |

### Catalog incompatibility versus Conflict

The existing `action*` keys describe a server-catalog incompatibility and stay
assigned to that cause. **BUG-007 shipped**, so they no longer carry a version
conflict: the repository separates the two causes at the read
(`food-log.repository.ts:205-215`, `:389`) and the screen renders the catalog
cause as `error` and the conflict as `warning`.

| Key | EN | ES | Status |
|---|---|---|---|
| `nutrition.log.actionTitle` | Action needed | Acción necesaria | **SHIPPED** — catalog incompatibility only, since BUG-007 |
| `nutrition.log.actionMessageOne` | item cannot sync because the food is not available on the server. Remove and re-add it to continue. | elemento no puede sincronizarse porque el alimento no está disponible en el servidor. Elimínalo y agrégalo nuevamente para continuar. | **SHIPPED** — catalog incompatibility only |
| `nutrition.log.actionMessageMany` | items cannot sync because the food is not available on the server. Remove and re-add them to continue. | elementos no pueden sincronizarse porque el alimento no está disponible en el servidor. Elimínalos y agrégalos nuevamente para continuar. | **SHIPPED** — catalog incompatibility only |
| `nutrition.log.actionShort` | Action needed | Acción necesaria | **SHIPPED** — catalog incompatibility only, since BUG-007 |
| `nutrition.log.actionAccessibility` | Sync action required | Se requiere una acción de sincronización | **SHIPPED** — catalog incompatibility only, since BUG-007 |
| `nutrition.log.conflictTitle` | Food log conflict | Conflicto en el registro de alimentos | SHIPPED |
| `nutrition.log.conflictMessageOne` | food log item has changes from another device. Both versions are preserved. | elemento del registro tiene cambios de otro dispositivo. Ambas versiones se conservan. | SHIPPED |
| `nutrition.log.conflictMessageMany` | food log items have changes from another device. Both versions are preserved. | elementos del registro tienen cambios de otro dispositivo. Ambas versiones se conservan. | SHIPPED |
| `nutrition.log.conflictShort` | Conflict | Conflicto | SHIPPED |
| `nutrition.log.conflictAccessibility` | Food log sync conflict | Conflicto de sincronización del registro de alimentos | SHIPPED |

The banner prepends the localized count, matching the shipped `*One` / `*Many`
composition pattern. The Conflict copy is deliberately report-only. There is no
action sentence or resolution CTA because BUG-012 has no authorized resolution
flow.

### Write failures

These messages are separate from the shipped load failure and never render raw
store text. **Shipped by BUG-008**: the store exposes a `FoodLogWriteOperation`
discriminant (`food-log.store.ts:30`) that the screen maps to one of the three
title/body pairs below (`FoodLogScreen.tsx:88-112`). The banner renders
**alongside** the log rather than in place of it, which is what lets the add
copy promise *"Your selections are still here."*

| Key | EN | ES | Status |
|---|---|---|---|
| `nutrition.log.writeError.addTitle` | Couldn't add food | No se pudo agregar el alimento | SHIPPED |
| `nutrition.log.writeError.addBody` | Your food wasn't added. Your selections are still here. Try again. | El alimento no se agregó. Tus selecciones siguen aquí. Inténtalo de nuevo. | SHIPPED |
| `nutrition.log.writeError.servingsTitle` | Couldn't update servings | No se pudieron actualizar las porciones | SHIPPED |
| `nutrition.log.writeError.servingsBody` | Your serving change wasn't saved. Try again. | El cambio de porciones no se guardó. Inténtalo de nuevo. | SHIPPED |
| `nutrition.log.writeError.removeTitle` | Couldn't remove food | No se pudo eliminar el alimento | SHIPPED |
| `nutrition.log.writeError.removeBody` | The food is still in your log. Try again. | El alimento sigue en tu registro. Inténtalo de nuevo. | SHIPPED |

## Dietary Preferences

| Key | EN | ES | Status |
|---|---|---|---|
| `nutrition.preferences.loadingAccessibility` | Loading dietary preferences | Cargando preferencias alimentarias | **SHIPPED** |
| `nutrition.preferences.empty` | No exclusions yet. | Todavía no hay exclusiones. | **SHIPPED** |
| `nutrition.preferences.errorTitle` | Something went wrong | Algo salió mal | **SHIPPED** |
| `nutrition.preferences.errorMessage` | Your dietary preferences could not be loaded right now. | No se pudieron cargar tus preferencias alimentarias. | **SHIPPED** |
| `nutrition.preferences.webUnavailableTitle` | Dietary preferences aren't available on the web | Las preferencias alimentarias no están disponibles en la web | **SHIPPED** |
| `nutrition.preferences.webUnavailableBody` | Use the AppFitnessRD mobile app to manage your allergies and food preferences. | Usa la app móvil de AppFitnessRD para gestionar tus alergias y preferencias de alimentos. | **SHIPPED** |
| `nutrition.preferences.syncPending` | Saved on this device | Guardado en este dispositivo | **SHIPPED** |
| `nutrition.preferences.syncPendingAccessibility` | Preference saved on this device; sync pending | Preferencia guardada en este dispositivo; sincronización pendiente | **SHIPPED** |
| `nutrition.preferences.syncConflict` | Conflict | Conflicto | **SHIPPED** |
| `nutrition.preferences.syncConflictAccessibility` | Dietary preference sync conflict | Conflicto de sincronización de la preferencia alimentaria | **SHIPPED** |
| `nutrition.preferences.notePlaceholder` | Optional note | Nota opcional | **SHIPPED** (shortened by BUG-027) |
| `nutrition.preferences.noteHelper` | Encrypted on your device. | Cifrada en tu dispositivo. | **SHIPPED** (added by BUG-027) |

**BUG-027 (2026-09-28, UX-5 Nutrition slice).** The note placeholder used to
read "Optional note (encrypted on your device)" / "Nota opcional (cifrada en tu
dispositivo)". That notice was cut off at large text and vanished once the user
typed, so it moved into `noteHelper`, a persistent muted caption directly below
the field. The claim was checked against the repository: the note is encrypted
before SQLite, in the sync queue and in stored conflicts. It is not end-to-end
encryption — the server receives the note over TLS — so the copy says "on your
device" and nothing more. The field's accessible name stays "Optional note" /
"Nota opcional"; no field-to-helper association or screen-reader outcome is
claimed. The catalogues move from 1067 to **1068 keys each**, parity exact.

---

# Progress

The full screen keeps load and save failures distinct. Copy reports recency and
change without praise, diagnosis or instruction.

| Key | EN | ES | Status |
|---|---|---|---|
| `progress.screen.loading` | Loading… | Cargando… | **SHIPPED** |
| `progress.screen.loadingAccessibility` | Loading progress | Cargando progreso | **SHIPPED** |
| `progress.screen.loadErrorTitle` | Progress unavailable | Progreso no disponible | **SHIPPED** |
| `progress.screen.loadErrorBody` | Your progress could not be loaded right now. Please try again. | No se pudo cargar tu progreso en este momento. Inténtalo de nuevo. | **SHIPPED** |
| `progress.screen.saveErrorTitle` | Couldn’t save your changes | No se pudieron guardar tus cambios | **SHIPPED** |
| `progress.screen.saveErrorBody` | We could not save your changes. Please try again. | No se pudieron guardar tus cambios. Inténtalo de nuevo. | **SHIPPED** |
| `progress.screen.noWeight` | No weight recorded yet. | Aún no has registrado tu peso. | **SHIPPED** |
| `progress.webUnavailableTitle` | Progress isn't available on the web | El progreso no está disponible en la web | **SHIPPED** |
| `progress.webUnavailableBody` | Use the AppFitnessRD mobile app to record and track your progress. | Usa la app móvil de AppFitnessRD para registrar y seguir tu progreso. | **SHIPPED** |
| `progress.syncPending` | Saved on this device | Guardado en este dispositivo | **SHIPPED** |
| `progress.syncPendingAccessibility` | Progress entry saved on this device; sync pending | Registro de progreso guardado en este dispositivo; sincronización pendiente | **SHIPPED** |
| `progress.syncConflict` | Conflict | Conflicto | **SHIPPED** |
| `progress.syncConflictAccessibility` | Progress entry sync conflict | Conflicto de sincronización del registro de progreso | **SHIPPED** |

Pending and Conflict apply to listed rows, not to the aggregate dashboard card
(surface 4, whose Error gap is BUG-009's and is untouched here).

**Correction.** This section previously said "listed weight, measurement and
snapshot rows". Implementation found that **body measurements are never listed
individually** on the Progress screen — they reach the UI only as a count and as
an aggregated trend series. The four keys ship on the listed **weight** row and
the listed **snapshot** rows; there is no measurement row to attach them to.
The residual is recorded against BUG-011, which stays open.

## Progress trends and weekly semantics (UX-3D)

Seven keys from `.ai/20_PROGRESS_NONVISUAL.md`. That document owns
composition — where each string renders and whether it is visible, announced or
both; this table owns wording. **All seven landed 2026-09-07** at exactly these
values, in both catalogues, with EN/ES parity preserved. They were absent from
the 696-key catalogues when this section was written.

| Key | EN | ES | Status |
|---|---|---|---|
| `progress.trends.orderOldestFirst` | oldest to newest | de la más antigua a la más reciente | **SHIPPED** — UX-3D |
| `progress.trends.readingOne` | reading | lectura | **SHIPPED** — UX-3D |
| `progress.trends.readingMany` | readings | lecturas | **SHIPPED** — UX-3D |
| `progress.trends.windowNotice` | Showing only the most recent readings | Mostrando solo las lecturas más recientes | **SHIPPED** — UX-3D |
| `progress.trends.latestMarker` | latest | última | **SHIPPED** — UX-3D |
| `progress.weekly.notRecorded` | Not recorded | Sin registrar | **SHIPPED** — UX-3D |
| `progress.weekly.newestFirst` | newest first | de la más reciente a la más antigua | **SHIPPED** — UX-3D |

`progress.weekly.weekOf` ("Week of" / "Semana del") and
`progress.weekly.earlierWeeks` ("Earlier weeks" / "Semanas anteriores") are
**reused** and stay **SHIPPED** — no duplicate key was proposed for either, and
none was added. `earlierWeeks` now renders with the `newestFirst` suffix
appended after a separator; its own value is unchanged.

Copy notes:

- **Descriptive, never evaluative.** None of these strings characterises a trend
  as good, bad or expected (ADR-P017).
- **Five of the seven are visible text**, not accessibility-only. The window
  notice in particular is visible, because truncation misleads sighted users too.
  Only `latestMarker` (inside a bar label) and `notRecorded` (the accessible
  value where `—` is shown) are announced without being separately visible.
- **`latest` and the two order phrases are lower-case** in both languages
  because each is appended after a separator, never used as a heading.
- **ES gender.** `última` agrees with *lectura*, and both order phrases agree
  with *lectura* / *semana*; none may be rewritten to a masculine form without
  re-checking agreement against the noun it follows.
- **`notRecorded` is not "zero", "none" or "unknown".** The visible `—` means
  the value was never recorded; any other wording would be an invention.
- The window notice is deliberately unquantified — it states that truncation
  happened, while the descriptor beside it states how many readings are shown.

---

# First-run checklist — shipped copy

ADR-P027 approves an advisory dashboard checklist derived from the existing
Data-gap source. UX-3C specifies three copy-level steps by grouping the five
gap ids without changing their routing:

1. Profile basics — `profile`, `birth-date`, `height` → `/profile-edit`.
2. Goal — `default-goal` → `/goal-edit`.
3. First weight — `weight` → `/progress`.

| Key | EN | ES | Status |
|---|---|---|---|
| `dashboard.onboarding.accessibility` | Getting started checklist | Lista de primeros pasos | **SHIPPED** |
| `dashboard.onboarding.title` | Finish setting up AppFitnessRD | Termina de configurar AppFitnessRD | **SHIPPED** |
| `dashboard.onboarding.description` | Complete these steps at your pace. You can use the rest of the app now. | Completa estos pasos a tu ritmo. Ya puedes usar el resto de la app. | **SHIPPED** |
| `dashboard.onboarding.progress` | {completed} of {total} complete | {completed} de {total} completados | **SHIPPED** |
| `dashboard.onboarding.profile` | Add your profile basics | Agrega los datos básicos de tu perfil | **SHIPPED** |
| `dashboard.onboarding.goal` | Choose your goal | Elige tu objetivo | **SHIPPED** |
| `dashboard.onboarding.weight` | Record your first weight | Registra tu primer peso | **SHIPPED** |

`{completed}` and `{total}` are value placeholders. **UX-4B resolves them** with
the repository's existing manual-replacement pattern — a local `template()`
reducer over `String.replaceAll`, matching `recommendation-copy.ts`, with counts
formatted by `formatNumber` in the active language. **No localization API
changed.**

The checklist adds no “welcome”, “skip”, “dismiss” or completion-celebration
copy. ADR-P027 leaves persistence/dismissal semantics undecided, and UX-3C does
not decide behaviour through strings. The progress sentence supplies
non-visual intent only; its actual AT output remains a UX-4C gate.

**UX-4B implementation note.** Because no status word was approved, the shipped
card renders a row **only for an outstanding step**; a resolved step disappears
and is counted in the progress line instead. Adding a per-step “done” / “to do”
tag would require two further keys and is a **UX-3C** copy decision, not a UX-4B
one.

---

# Direct Food Log dashboard shortcut — shipped copy

| Key | EN | ES | Status |
|---|---|---|---|
| `dashboard.foodLog` | Log food | Registrar alimentos | **SHIPPED** |
| `dashboard.foodLogAccessibility` | Open today's food log | Abrir el registro de alimentos de hoy | **SHIPPED** |

The shortcut is additive and routes directly to `/food-log`. It does not rename
Nutrition or remove the targets → plan → log path.

**Shipped by UX-4A** in PR #110, merged at
`5643303a7d173690fba5921e4c97c737288e5f00` — 4 mobile files, +28/−0.

---

# Email verification — V2-B (ADR-P026 Vertical 2)

**PROPOSED. No key here exists on `main`**, and no runtime, schema or route is
authorized by this section. It freezes the copy and the state mapping so that
V2-C (backend) and V2-D (mobile/Web) implement against a fixed contract rather
than inventing copy mid-slice.

## Owner decisions applied

These four were ruled by the owner on 2026-09-02 and are the reason this section
can be written at all; every one of them was previously open:

1. **Reminder lifetime.** The dashboard reminder **persists until the address is
   verified**, but is **dismissible for the current session** and **returns in the
   next session**. This resolves the tension between ADR-P026 Decision 11
   ("persistent reminder") and `.ai/17_PRODUCT_FLOWS.md` §2.4
   ("dismissible-per-session"): both are honoured — persistent across sessions,
   dismissible within one.

   **"Dismissed for the current session" is defined precisely:** in-memory state
   tied to the authenticated session, **cleared on sign-out, on session loss, and
   on app restart**. It is **never written to SQLite** and **never sent to the
   server** — no column, no sync field, no preference row. A dismissal that
   survived a restart would be a persisted preference, which is a different
   feature and is not authorized here.
2. **Automatic issuance.** Registration issues the first verification email
   automatically. **A mail failure must not roll back registration**; the account
   is created and the user resends.
3. **Link host.** `https://account.appfitnessrd.com/verify-email#token=…` — a
   neutral account hostname, not the recovery host. **Live and in Production
   use since 2026-09-04.** Development builds its links from the separate
   `account-dev.appfitnessrd.com` host, so the two environments never share a
   link origin.
4. **Token cleanup.** V1 uses **per-user opportunistic cleanup during issuance
   and reissuance**. No scheduler is introduced (ADR-P026 Decision 12). Global
   scheduled purging is tracked as **post-V1 hardening**.

## Copy family — 23 keys, EN/ES parity

### Dashboard reminder

Tone is **`info`**, never `warning` or `error`: nothing is broken, and the body
says what verifying **enables** rather than what it withholds (§2.4 copy intent).

**The body claims only what is true.** It does **not** say verification keeps the
account recoverable: password recovery is shipped and works on an unverified
address — `forgot-password` looks up the account by email and never consults a
verification flag. Copy implying otherwise would misdescribe shipped behaviour
and pressure the user with a false risk.

| Key | EN | ES | Status |
|---|---|---|---|
| `auth.verify.reminderTitle` | Verify your email | Verifica tu correo | **PROPOSED** — V2-D |
| `auth.verify.reminderBody` | Verifying confirms this address belongs to you and enables email updates when they arrive. | Verificar confirma que esta dirección es tuya y habilita las novedades por correo cuando estén disponibles. | **PROPOSED** — V2-D |
| `auth.verify.reminderResend` | Send verification email | Enviar correo de verificación | **PROPOSED** — V2-D |
| `auth.verify.reminderDismiss` | Not now | Ahora no | **PROPOSED** — V2-D |
| `auth.verify.reminderDismissAccessibility` | Hide this reminder until your next session | Ocultar este recordatorio hasta tu próxima sesión | **PROPOSED** — V2-D |

### Resend outcome

| Key | EN | ES | Status |
|---|---|---|---|
| `auth.verify.resendSending` | Sending… | Enviando… | **PROPOSED** — V2-D |
| `auth.verify.resentTitle` | Check your email | Revisa tu correo | **PROPOSED** — V2-D |
| `auth.verify.resentBody` | If your address needs verifying, a link is on its way. It expires in 24 hours. | Si tu dirección necesita verificación, el enlace está en camino. Caduca en 24 horas. | **PROPOSED** — V2-D |
| `auth.verify.resendFailedTitle` | Couldn't send right now | No se pudo enviar en este momento | **PROPOSED** — V2-D |
| `auth.verify.resendFailedBody` | Your account is unaffected. Try again in a moment. | Tu cuenta no se ve afectada. Inténtalo de nuevo en un momento. | **PROPOSED** — V2-D |

**`resentBody` is the throttle-safe and enumeration-safe acknowledgement.** It is
the *same* string whether a mail was sent, the per-IP or per-account limit was
hit, the address was already verified, or no such account exists — matching the
identical `202` that ADR-P026 Decision 8 requires. Its conditional phrasing
("if your address needs verifying") is deliberate: it is true in every one of
those cases, so the UI never has to lie. **`resendFailedTitle/Body` is reserved
for a failure the client itself observed** — no network, or mail globally
disabled (a `503`) — never for a throttled or unknown-account response.

### Verification landing (`/verify-email`)

| Key | EN | ES | Status |
|---|---|---|---|
| `auth.verify.screenTitle` | Verify email | Verificar correo | **PROPOSED** — V2-D |
| `auth.verify.checkingTitle` | Verifying your email | Verificando tu correo | **PROPOSED** — V2-D |
| `auth.verify.checkingBody` | This only takes a moment. | Esto solo toma un momento. | **PROPOSED** — V2-D |
| `auth.verify.successTitle` | Email verified | Correo verificado | **PROPOSED** — V2-D |
| `auth.verify.successBody` | Thanks — your address is confirmed. You can close this page. | Gracias, tu dirección está confirmada. Puedes cerrar esta página. | **PROPOSED** — V2-D |
| `auth.verify.invalidTitle` | This link is no longer valid | Este enlace ya no es válido | **PROPOSED** — V2-D |
| `auth.verify.invalidBody` | Verification links expire after 24 hours and can be used once. Request another from your account. | Los enlaces de verificación caducan a las 24 horas y se usan una sola vez. Solicita otro desde tu cuenta. | **PROPOSED** — V2-D |
| `auth.verify.missingTokenTitle` | This link is incomplete | Este enlace está incompleto | **PROPOSED** — V2-D |
| `auth.verify.missingTokenBody` | Open the verification link from your email again, or return to your account to request another. | Abre de nuevo el enlace de verificación de tu correo o vuelve a tu cuenta para solicitar otro. | **PROPOSED** — V2-D |
| `auth.verify.errorTitle` | Something went wrong | Algo salió mal | **PROPOSED** — V2-D |
| `auth.verify.errorBody` | We couldn't verify your email right now. Try the link again in a moment. | No pudimos verificar tu correo en este momento. Inténtalo de nuevo en un momento. | **PROPOSED** — V2-D |
| `auth.verify.continue` | Continue | Continuar | **PROPOSED** — V2-D |
| `auth.verify.goToSignIn` | Go to sign in | Ir a iniciar sesión | **PROPOSED** — V2-D |

**One generic message covers expired, already-used and unrecognised tokens.**
*(**ADR-P029 (Accepted, implemented)** narrows "already-used": a replay of
the token that successfully verified an active account renders the
**success** copy instead, until its original expiry. The invalid copy still
covers expired, superseded, invalidated, unrecognised and
consumed-without-success tokens, and a claim on an account already verified
beforehand. **No key was added, removed or reworded.**)*
`invalidTitle`/`invalidBody` never disclose which of the three occurred — the
same discipline the shipped reset landing applies, and the behaviour Production
validation confirmed for recovery on 2026-09-02. `errorTitle`/`errorBody` is a
*different* fact: the request itself failed, so the token may still be good and
retrying the same link is the right advice.

**The landing cannot resend, and must not pretend it can.** It is Web-first and
**session-agnostic**: it may be opened with an authenticated session or without
one, on the registering device or another. It therefore **cannot rely on a
session or on account context**, and it holds **no email address** — the token
arrives in the fragment, not an identifier. **V2-B defines no email input and no
anonymous resend form**, so an action labelled "send a new link" would have
nothing to send to. **Resend happens only from the authenticated dashboard
reminder**, which does have an account context.

**Both failure bodies are worded to stay true in either session state.**
"Request another from your account" and "return to your account to request
another" describe *where* resend lives without asserting whether the reader is
currently signed in — so the same string is honest for a signed-in reader who is
one tap from the dashboard and for a signed-out reader who must sign in first.

**Failure-state navigation is conditional, not fixed.** When a session exists the
landing shows **`auth.verify.continue`** and navigates to the **dashboard**,
where the reminder can resend. When none exists it shows
**`auth.verify.goToSignIn`** and navigates to **sign-in**, after which the
authenticated dashboard reminder provides resend. Both keys are retained for this
reason; neither replaces the other.

**`auth.verify.continue` — frozen behaviour.** On success it navigates to the
**dashboard when an authenticated session already exists**, and to **sign-in
otherwise**. **Redeeming a verification token does not create, extend or restore
a session** — it sets `emailVerifiedAt` and nothing else. No copy may imply the
user has been signed in by following the link.

**No key promises a retry control on a failed verification** beyond re-opening
the link, and none claims a delivery guarantee — `MailDispatcher` is explicitly
best-effort with no persistence or retry.

## Copy this section deliberately does **not** define

The **email body** for the verification message (subject, greeting, button,
sign-off) belongs to the **V2-C** backend template alongside
`password-reset.template.ts`, not to this deck — exactly as Vertical 1's reset
email body lives in code rather than here. This section covers only in-app copy.

---

# Evaluation and limitations — W-3 (ADR-P017)

**Status: SHIPPED.** ADR-P017 **W-3** authored these **109** keys — **71**
surface strings, **18** affected-area labels, **18** movement labels and the
**2** dashboard navigation strings — in EN and ES with exact key parity, and
they merged as `8cb9271`. Every row below was re-read at `bd71092` and matches
the shipped catalogues byte-for-byte in both languages, which is what promotes
them from TARGET to SHIPPED under §AI Instructions rule 2.

**The product is named AppFitnessRD** in this family, per ADR-P028 §Decision.
UX-4B-1 synchronized every current SHIPPED product-name row in this deck with
`AppFitnessRD`; dated historical implementation records remain unchanged.

## What this copy family may and may not say

Beyond §Copy rules, four constraints are specific to a safety surface and are
enforced by a dedicated spec
(`mobile/src/features/wellness/presentation/wellness-safety-copy.spec.ts`),
not left to review:

1. **It positions the product, not the person.** AppFitnessRD is fitness and
   general-wellness software; it does not diagnose, treat, or decide whether
   exercise is safe for anyone, and it recommends a qualified professional.
2. **No string ever describes the user as safe, cleared, approved or medically
   fit.** Where those words appear at all, they appear only inside a denial —
   the spec requires a negation in the same string.
3. **It states what is never collected**: no provider identity, finding,
   diagnosis, condition, medication, treatment, rehabilitation instruction,
   document, clearance, severity, dosage, supplement or free text. There is no
   input in which any of them could be typed.
4. **An empty selection is a declaration, not a clearance.**
   `wellness.safety.nothingDeclared` says both halves explicitly, because the
   dangerous reading of an empty limitation list is "you are fine to train".

## Write outcomes are exhaustive over sync state

A write confirmation has **two** inputs, not one: what the user did, and where
that change currently stands. Treating "not pending" as "synchronized" put a
`success` "up to date" banner directly above the Conflict warning — a
contradiction, and a claim the repository cannot support. The deck therefore
words **six** confirmations, and the screen selects between them with a
`Record` keyed by both unions, so a missing pair fails `tsc`.

| Outcome | `synced` | `pending` | `conflict` |
|---|---|---|---|
| Save | `savedTitle` / `savedBody` — success wording is honest, the write reached the server | `savedPendingTitle` / `savedPendingBody` — `info`: stored on this device, waiting to synchronize | `savedConflictTitle` / `savedConflictBody` — `warning`: acknowledges the **local** action only and says the difference remains |
| Removal | `removedTitle` / `removedBody` | `removedPendingTitle` / `removedPendingBody` | `removedConflictTitle` / `removedConflictBody` |

The `conflict` wording **never** says complete, current everywhere, up to date
or resolved — a spec asserts that against all six `*Conflict*` keys in both
catalogs — and the separate report-only Conflict banner still renders beneath
the confirmation. **No resolution copy is added** (BUG-012), and the "both
versions preserved" claim is still withheld (BUG-014).

The standing Conflict banner (`syncConflictTitle` / `syncConflictBody`) was
also corrected: it previously ended "saving again records your current
answers", which reads as a remedy for the divergence and is not one. It now
reports only that the local and synchronized copies differ and that **this
screen cannot settle that difference**, which is exactly BUG-012's
report-only position. The local save and removal acknowledgements are
unaffected — they still confirm what happened on the device.

## Removal is from the active profile, not erasure

W-2 removal is a **soft delete**: `deleted_at` / `deleted_by` are set, the
version is bumped and the tombstone keeps synchronizing — the stored field
values are **not** blanked. Copy that promised "the app will stop keeping your
evaluation date and the limitations you declared" was therefore inaccurate and
is replaced. The wording now:

- says the details **stop being part of the active profile** and are no longer
  shown or used;
- says a **record of the removal stays on this device** and synchronizes to the
  user's other devices;
- describes **account deletion** the way ADR-P011 and
  `docs/legal/PRIVACY_POLICY.md` §6 do: it permanently removes the account and
  its data, **keeping only an anonymized security audit record** — the
  exception is stated rather than omitted, because the immutable audit trail
  is retained (de-identified) by decision;
- states **no retention period** and makes no other legal or regulatory
  promise;
- reflects synchronization status honestly in the pending and conflict arms.

A spec asserts the positive wording and rejects the erasure vocabulary ("stop
keeping", "permanently deleted", "erased from this device", "from every
device", and the ES equivalents) across the whole family.

## Pending copy is factual, not absolute

`savedPendingBody` previously opened with "Nothing is lost." — a guarantee the
product cannot make, because the queue lives on a device that can be lost
before it drains. It now states only what is true: the answers are stored on
this device and are waiting to synchronize. A spec rejects absolute wording
("nothing is lost", "no se pierde nada", "guaranteed", "safe forever" and
kin) anywhere in the family. Pending still **reassures** — distinction 4 is
about not alarming the user, not about promising the impossible.

Two further rules follow the existing deck:

- **Token labels are presentation only.** Each label maps one way, token →
  label. The stored value is always the language-neutral W-1 token, so
  switching language cannot change what is persisted.
- **No system vocabulary and no raw token** reaches a sentence, asserted for
  both catalogs.

**This deck opens the `wellness.*` namespace**, the second cross-cutting
family after `common.*`.

## Surface, state and action copy — 71 keys

| Key | EN | ES | Status |
|---|---|---|---|
| `wellness.safety.routeTitle` | Evaluation and limitations | Evaluación y limitaciones | **SHIPPED** |
| `wellness.safety.title` | Evaluation and limitations | Evaluación y limitaciones | **SHIPPED** |
| `wellness.safety.subtitle` | Optional details that help us keep your training conservative. | Datos opcionales que nos ayudan a mantener tu entrenamiento conservador. | **SHIPPED** |
| `wellness.safety.disclaimerTitle` | This is fitness software, not a medical opinion | Esto es software de fitness, no una opinión médica | **SHIPPED** |
| `wellness.safety.disclaimerBody` | AppFitnessRD is a fitness and general-wellness app. It does not diagnose, treat, or decide whether exercise is safe for you, and it never says that you are cleared or medically fit. Talk to a qualified professional about your health. | AppFitnessRD es una app de fitness y bienestar general. No diagnostica, no trata y no decide si el ejercicio es seguro para ti, y nunca dice que estés autorizado ni en condiciones médicas para entrenar. Consulta tu salud con un profesional cualificado. | **SHIPPED** |
| `wellness.safety.privacyNote` | We record only whether you completed an evaluation, its date, and the areas and movements you pick from the lists. We never ask who evaluated you or what was found, and we never ask about conditions, medications or treatments. There is nowhere here to write notes. | Solo registramos si completaste una evaluación, su fecha y las zonas y movimientos que eliges de las listas. Nunca preguntamos quién te evaluó ni qué se encontró, y nunca preguntamos por condiciones, medicamentos o tratamientos. Aquí no hay ningún lugar para escribir notas. | **SHIPPED** |
| `wellness.safety.empty` | You have not declared anything yet. | Todavía no has declarado nada. | **SHIPPED** |
| `wellness.safety.loading` | Loading… | Cargando… | **SHIPPED** |
| `wellness.safety.loadingAccessibility` | Loading your evaluation and limitations | Cargando tu evaluación y limitaciones | **SHIPPED** |
| `wellness.safety.errorTitle` | Something went wrong | Algo salió mal | **SHIPPED** |
| `wellness.safety.errorMessage` | Your evaluation and limitations could not be loaded right now. | No se pudieron cargar tu evaluación y limitaciones en este momento. | **SHIPPED** |
| `wellness.safety.retry` | Try again | Intentar de nuevo | **SHIPPED** |
| `wellness.safety.retryAccessibility` | Try loading your evaluation and limitations again | Volver a intentar cargar tu evaluación y limitaciones | **SHIPPED** |
| `wellness.safety.invalidTitle` | These details cannot be shown | No podemos mostrar estos datos | **SHIPPED** |
| `wellness.safety.invalidMessage` | The copy saved on this device cannot be read safely, so we left it exactly as it is. Fill in the form and save to replace it. | La copia guardada en este dispositivo no se puede leer de forma segura, así que la dejamos tal como está. Completa el formulario y guarda para reemplazarla. | **SHIPPED** |
| `wellness.safety.saveErrorTitle` | Not saved | No se guardó | **SHIPPED** |
| `wellness.safety.saveErrorMessage` | Your evaluation and limitations could not be saved. Please try again. | No se pudieron guardar tu evaluación y limitaciones. Inténtalo de nuevo. | **SHIPPED** |
| `wellness.safety.invalidInputTitle` | Check your answers | Revisa tus respuestas | **SHIPPED** |
| `wellness.safety.invalidInputMessage` | Some of what you entered could not be accepted. Review the date and your selections, then save again. | Algo de lo que ingresaste no se pudo aceptar. Revisa la fecha y tus selecciones, y vuelve a guardar. | **SHIPPED** |
| `wellness.safety.removeErrorTitle` | Not removed | No se eliminó | **SHIPPED** |
| `wellness.safety.removeErrorMessage` | Your evaluation and limitations could not be removed. Please try again. | No se pudieron eliminar tu evaluación y limitaciones. Inténtalo de nuevo. | **SHIPPED** |
| `wellness.safety.webUnavailableTitle` | Evaluation and limitations aren't available on the web | La evaluación y las limitaciones no están disponibles en la web | **SHIPPED** |
| `wellness.safety.webUnavailableBody` | Use the AppFitnessRD mobile app to add or change these details. | Usa la app móvil de AppFitnessRD para agregar o cambiar estos datos. | **SHIPPED** |
| `wellness.safety.evaluation.legend` | Have you completed a professional physical evaluation? | ¿Has completado una evaluación física profesional? | **SHIPPED** |
| `wellness.safety.evaluation.yes` | Yes | Sí | **SHIPPED** |
| `wellness.safety.evaluation.no` | Not yet | Todavía no | **SHIPPED** |
| `wellness.safety.evaluation.hint` | Either answer is fine. Nothing in the app is locked or unlocked by it. | Cualquier respuesta está bien. Nada en la app se bloquea ni se desbloquea por ella. | **SHIPPED** |
| `wellness.safety.evaluation.dateLabel` | Date of the evaluation | Fecha de la evaluación | **SHIPPED** |
| `wellness.safety.evaluation.datePlaceholder` | YYYY-MM-DD | AAAA-MM-DD | **SHIPPED** |
| `wellness.safety.evaluation.dateHint` | Just the date. We do not ask who performed it or what it found. | Solo la fecha. No preguntamos quién la realizó ni qué encontró. | **SHIPPED** |
| `wellness.safety.validation.dateRequired` | Add the date of the evaluation | Agrega la fecha de la evaluación | **SHIPPED** |
| `wellness.safety.validation.dateFormat` | Use the date format YYYY-MM-DD | Usa el formato de fecha AAAA-MM-DD | **SHIPPED** |
| `wellness.safety.validation.validDate` | Enter a real calendar date | Introduce una fecha real del calendario | **SHIPPED** |
| `wellness.safety.validation.dateNotFuture` | The date cannot be in the future | La fecha no puede estar en el futuro | **SHIPPED** |
| `wellness.safety.areas.legend` | Body areas to treat carefully | Zonas del cuerpo que debemos tratar con cuidado | **SHIPPED** |
| `wellness.safety.areas.hint` | Pick from the list. Areas of the body only — never a condition, a cause or how severe it is. | Elige de la lista. Solo zonas del cuerpo: nunca una condición, una causa ni su gravedad. | **SHIPPED** |
| `wellness.safety.movements.legend` | Movements you would rather avoid | Movimientos que prefieres evitar | **SHIPPED** |
| `wellness.safety.movements.hint` | Pick from the list. You can change this whenever you want. | Elige de la lista. Puedes cambiarlo cuando quieras. | **SHIPPED** |
| `wellness.safety.nothingDeclared` | Selecting nothing records that you declared no limitations. It does not mean you are cleared or medically fit to train. | No seleccionar nada registra que no declaraste limitaciones. No significa que estés autorizado ni en condiciones médicas para entrenar. | **SHIPPED** |
| `wellness.safety.save` | Save | Guardar | **SHIPPED** |
| `wellness.safety.saveAccessibility` | Save your evaluation and limitations | Guardar tu evaluación y limitaciones | **SHIPPED** |
| `wellness.safety.savedTitle` | Saved | Guardado | **SHIPPED** |
| `wellness.safety.savedBody` | Your evaluation and limitations are up to date. | Tu evaluación y limitaciones están actualizadas. | **SHIPPED** |
| `wellness.safety.savedPendingTitle` | Saved on this device | Guardado en este dispositivo | **SHIPPED** |
| `wellness.safety.savedPendingBody` | Your answers are stored on this device and are waiting to synchronize. | Tus respuestas están guardadas en este dispositivo y esperan sincronizarse. | **SHIPPED** |
| `wellness.safety.savedConflictTitle` | Saved here; a synchronization difference remains | Guardado aquí; la diferencia de sincronización sigue ahí | **SHIPPED** |
| `wellness.safety.savedConflictBody` | Your change is stored on this device. This record still differs from the synchronized copy, and saving does not change that difference. | Tu cambio está guardado en este dispositivo. Este registro sigue siendo distinto de la copia sincronizada, y guardar no cambia esa diferencia. | **SHIPPED** |
| `wellness.safety.syncPending` | Saved on this device | Guardado en este dispositivo | **SHIPPED** |
| `wellness.safety.syncPendingAccessibility` | Saved on this device; sync pending | Guardado en este dispositivo; sincronización pendiente | **SHIPPED** |
| `wellness.safety.syncConflictTitle` | These details need review | Estos datos necesitan revisión | **SHIPPED** |
| `wellness.safety.syncConflictBody` | What is saved on this device and what came back from the server no longer match, and this screen cannot settle that difference. You can keep using the app. | Lo guardado en este dispositivo y lo que llegó del servidor ya no coinciden, y esta pantalla no puede solucionar esa diferencia. Puedes seguir usando la app. | **SHIPPED** |
| `wellness.safety.remove` | Remove from my profile | Quitar de mi perfil | **SHIPPED** |
| `wellness.safety.removeAccessibility` | Remove your evaluation and limitations from your active profile | Quitar tu evaluación y limitaciones de tu perfil activo | **SHIPPED** |
| `wellness.safety.removeConfirmTitle` | Remove these details from your profile? | ¿Quitar estos datos de tu perfil? | **SHIPPED** |
| `wellness.safety.removeConfirmBody` | They stop being part of your active profile and the app no longer shows or uses them. A record of the removal stays on this device and synchronizes to your other devices. Deleting your account permanently removes the account and its data, keeping only an anonymized security audit record. | Dejarán de formar parte de tu perfil activo y la app ya no los muestra ni los usa. En este dispositivo queda un registro de la eliminación, que se sincroniza con tus otros dispositivos. Eliminar tu cuenta quita de forma permanente la cuenta y sus datos, y conserva solo un registro de seguridad anonimizado. | **SHIPPED** |
| `wellness.safety.removeConfirm` | Remove from profile | Quitar del perfil | **SHIPPED** |
| `wellness.safety.removeConfirmAccessibility` | Confirm removing your evaluation and limitations from your active profile | Confirmar que quitas tu evaluación y limitaciones de tu perfil activo | **SHIPPED** |
| `wellness.safety.removeCancel` | Keep them | Conservarlos | **SHIPPED** |
| `wellness.safety.removeCancelAccessibility` | Keep your evaluation and limitations | Conservar tu evaluación y limitaciones | **SHIPPED** |
| `wellness.safety.removedTitle` | Removed from your profile | Quitado de tu perfil | **SHIPPED** |
| `wellness.safety.removedBody` | Nothing is declared in your profile now. You can add these details again whenever you want. | Ahora no hay nada declarado en tu perfil. Puedes agregar estos datos de nuevo cuando quieras. | **SHIPPED** |
| `wellness.safety.removedPendingTitle` | Removed on this device | Quitado en este dispositivo | **SHIPPED** |
| `wellness.safety.removedPendingBody` | These details are no longer part of your active profile here. The removal is stored on this device and is waiting to synchronize. | Estos datos ya no forman parte de tu perfil activo aquí. La eliminación está guardada en este dispositivo y espera sincronizarse. | **SHIPPED** |
| `wellness.safety.removedConflictTitle` | Removed here; a synchronization difference remains | Quitado aquí; la diferencia de sincronización sigue ahí | **SHIPPED** |
| `wellness.safety.removedConflictBody` | These details are no longer part of your active profile on this device. This record still differs from the synchronized copy, and removing does not change that difference. | Estos datos ya no forman parte de tu perfil activo en este dispositivo. Este registro sigue siendo distinto de la copia sincronizada, y quitarlos no cambia esa diferencia. | **SHIPPED** |
| `wellness.safety.recommendation.accessibility` | Professional evaluation recommendation | Recomendación de evaluación profesional | **SHIPPED** |
| `wellness.safety.recommendation.title` | Consider a professional physical evaluation | Considera una evaluación física profesional | **SHIPPED** |
| `wellness.safety.recommendation.body` | A qualified professional can tell you what suits your body. AppFitnessRD is fitness and general-wellness software and cannot make that judgement for you. | Un profesional cualificado puede indicarte qué es adecuado para tu cuerpo. AppFitnessRD es software de fitness y bienestar general y no puede hacer ese juicio por ti. | **SHIPPED** |
| `wellness.safety.recommendation.optional` | This is a recommendation, not a requirement. Everything in the app stays available either way. | Es una recomendación, no un requisito. Todo en la app sigue disponible de cualquier manera. | **SHIPPED** |
| `wellness.safety.recommendation.cta` | Add these details | Agregar estos datos | **SHIPPED** |
| `wellness.safety.recommendation.ctaAccessibility` | Add your evaluation and limitations | Agregar tu evaluación y limitaciones | **SHIPPED** |

## Affected-area labels — 18 keys

Anatomical regions, never conditions, causes or severities. Chip order is
**token order**, identical in both languages. `head` is absent because W-1
deliberately excludes it.

| Key | EN | ES | Status |
|---|---|---|---|
| `wellness.safety.area.abdomen` | Abdomen | Abdomen | **SHIPPED** |
| `wellness.safety.area.ankle` | Ankle | Tobillo | **SHIPPED** |
| `wellness.safety.area.chest` | Chest | Pecho | **SHIPPED** |
| `wellness.safety.area.elbow` | Elbow | Codo | **SHIPPED** |
| `wellness.safety.area.foot` | Foot | Pie | **SHIPPED** |
| `wellness.safety.area.forearm` | Forearm | Antebrazo | **SHIPPED** |
| `wellness.safety.area.groin` | Groin | Ingle | **SHIPPED** |
| `wellness.safety.area.hand` | Hand | Mano | **SHIPPED** |
| `wellness.safety.area.hip` | Hip | Cadera | **SHIPPED** |
| `wellness.safety.area.knee` | Knee | Rodilla | **SHIPPED** |
| `wellness.safety.area.lowerBack` | Lower back | Espalda baja | **SHIPPED** |
| `wellness.safety.area.lowerLeg` | Lower leg | Pierna inferior | **SHIPPED** |
| `wellness.safety.area.neck` | Neck | Cuello | **SHIPPED** |
| `wellness.safety.area.shoulder` | Shoulder | Hombro | **SHIPPED** |
| `wellness.safety.area.thigh` | Thigh | Muslo | **SHIPPED** |
| `wellness.safety.area.upperArm` | Upper arm | Brazo superior | **SHIPPED** |
| `wellness.safety.area.upperBack` | Upper back | Espalda alta | **SHIPPED** |
| `wellness.safety.area.wrist` | Wrist | Muñeca | **SHIPPED** |

## Movement labels — 18 keys

Movement patterns drawn from the shipped exercise catalog (W-1).
`behind_neck_press` is absent because no shipped exercise declares it.

| Key | EN | ES | Status |
|---|---|---|---|
| `wellness.safety.movement.bridging` | Glute bridge | Puente de glúteos | **SHIPPED** |
| `wellness.safety.movement.deepSquat` | Deep squat | Sentadilla profunda | **SHIPPED** |
| `wellness.safety.movement.dips` | Dips | Fondos en paralelas | **SHIPPED** |
| `wellness.safety.movement.frontRackLoading` | Front-rack loading | Carga en rack frontal | **SHIPPED** |
| `wellness.safety.movement.goodMorning` | Barbell good morning | Flexión de tronco con barra | **SHIPPED** |
| `wellness.safety.movement.heavyHinge` | Heavy hip hinge | Bisagra de cadera con carga alta | **SHIPPED** |
| `wellness.safety.movement.heavyPressing` | Heavy pressing | Empujes con carga alta | **SHIPPED** |
| `wellness.safety.movement.highImpactCardio` | High-impact cardio | Cardio de alto impacto | **SHIPPED** |
| `wellness.safety.movement.jumping` | Jumping | Saltos | **SHIPPED** |
| `wellness.safety.movement.loadedCarries` | Loaded carries | Transportes con carga | **SHIPPED** |
| `wellness.safety.movement.loadedSpinalFlexion` | Loaded spinal flexion | Flexión de columna con carga | **SHIPPED** |
| `wellness.safety.movement.lunge` | Lunge | Zancada | **SHIPPED** |
| `wellness.safety.movement.maxEffortLifts` | Maximum-effort lifts | Levantamientos al máximo esfuerzo | **SHIPPED** |
| `wellness.safety.movement.overheadPress` | Overhead press | Press por encima de la cabeza | **SHIPPED** |
| `wellness.safety.movement.running` | Running | Correr | **SHIPPED** |
| `wellness.safety.movement.skullCrushers` | Lying triceps extension | Extensión de tríceps tumbado | **SHIPPED** |
| `wellness.safety.movement.sprinting` | Sprinting | Esprintar | **SHIPPED** |
| `wellness.safety.movement.valsalvaHeavyLifts` | Heavy lifts while holding your breath | Levantamientos pesados aguantando la respiración | **SHIPPED** |

## Dashboard navigation entry — 2 keys

The persistent way back into the surface, present whether or not a profile
exists. It is **not** a fourth first-run checklist step: the checklist keeps
its three steps and its `{completed} of {total}` line unchanged.

| Key | EN | ES | Status |
|---|---|---|---|
| `dashboard.wellnessSafety` | Evaluation and limitations | Evaluación y limitaciones | **SHIPPED** |
| `dashboard.wellnessSafetyAccessibility` | View or edit your evaluation and limitations | Ver o editar tu evaluación y limitaciones | **SHIPPED** |

## A first for this deck: a retry control

`wellness.safety.retry` / `retryAccessibility` are the **first**
retry-related keys in the product. `.ai/08_UI_UX.md` §Current implementation
evidence recorded "Retry-related localization keys: **0**" at `2692e589`, and
was reconciled to record **2**; both are **SHIPPED** as of `8cb9271`. The Error state has
always specified "retry, or abandon" as its user action; W-3 is the first
surface to implement the retry half. No other surface gains one, and the
Web-unavailable state still has **no** retry, by decision (ADR-P019 §5).

---

# Deterministic consumption — W-4 (ADR-P031)

**Status: SHIPPED.** ADR-P031 **W-4C/W-4D** add these **7** keys in EN and ES
with exact key parity, merged as `bd71092` (PR #146). They are the whole
user-facing vocabulary of consumption: one recommendation that explains what a
declaration did to the plan, and two canonical **Error** treatments. Values
below are byte-exact from
`mobile/src/shared/localization/resources/{en,es}.ts` at that commit.

## What these seven strings render

The `wellness.plan.*` family is the assessment recommendation
(`WELLNESS:movement_exclusions`), resolved through
`dashboard/presentation/recommendation-copy.ts`. The engine emits these keys
as the rule’s `title` / `explanation` / `scientificBasis`, and the
presentation adapter translates them — the raw keys are never rendered.

The two `workout.plan.*` pairs are the W-4D Error treatments recorded in
`.ai/18_SCREEN_STATE_MATRICES.md` §1 and §12: the dashboard and generated-plan
wellness-unreadable state, and the insufficient-catalogue-coverage state.

## What these strings must and must not say

Beyond §Copy rules, ADR-P031 §Decision 10 and §Decision 15 add obligations
that a dedicated spec enforces
(`mobile/src/features/dashboard/presentation/wellness-activation-copy.spec.ts`),
not review:

1. **Movements act; areas and evaluation fields do not.** The body copy says
   both halves: the declared movements were left out of the plan, and the
   marked body areas are recorded for the user’s own reference and change no
   exercise, set or calorie on their own.
2. **Every declared exclusion is kept when coverage runs out.** The coverage
   copy states that all declared limitations are respected and that **nothing
   was added back**, and offers reviewing the declarations without implying
   that removing one is required, expected or "the fix".
3. **Nothing is rendered that could identify or expose a declaration.** No
   raw movement or area token, no count, no evaluation date, no
   `missingPatterns` value, no conflict payload and no decoder reason or field
   name appears in any of the seven strings — the spec asserts each of those
   absences, and none of the seven contains a digit.
4. **No prohibited wellness vocabulary.** A 31-pattern denylist over both
   languages rejects medical and clinical framing, practitioners, clearance,
   authorization, approval and permission, diagnosis, treatment,
   rehabilitation, injury, symptoms and pathology, and any safety or
   fitness-to-train claim, plus prescriptive advice. An earlier draft of
   `limitationsAppliedBasis` said "medical opinion" and "clearance" (ES:
   "opinión médica", "autorización"); it was replaced before merge with the
   neutral explainability wording below, which states only that the
   adjustment uses the entered movement choices and infers nothing beyond
   them.

## The seven keys

| Key | EN | ES | Status |
|---|---|---|---|
| `wellness.plan.limitationsAppliedTitle` | Your plan follows your declared limitations | Tu plan sigue las limitaciones que declaraste | **SHIPPED** |
| `wellness.plan.limitationsAppliedBody` | The movements you said you would rather avoid have been left out of your plan. The body areas you marked are recorded for your own reference and do not change any exercise, set or calorie on their own. | Los movimientos que dijiste que preferías evitar quedaron fuera de tu plan. Las zonas del cuerpo que marcaste se guardan como referencia para ti y por sí solas no cambian ningún ejercicio, serie ni caloría. | **SHIPPED** |
| `wellness.plan.limitationsAppliedBasis` | This adjustment uses only the movement choices you entered, exactly as you entered them. Nothing else is assumed or inferred from them. | Este ajuste usa solo las opciones de movimiento que escribiste, tal como las escribiste. No se supone ni se deduce nada más a partir de ellas. | **SHIPPED** |
| `workout.plan.wellnessUnavailableTitle` | Your plan is on hold | Tu plan está en espera | **SHIPPED** |
| `workout.plan.wellnessUnavailableBody` | Your declared limitations could not be read on this device right now, so no plan is shown — showing one that ignored them would not be right. Open your evaluation and limitations to check the answers, then come back. | Las limitaciones que declaraste no se pudieron leer en este dispositivo ahora mismo, así que no se muestra ningún plan: mostrar uno que las ignore no sería correcto. Abre tu evaluación y limitaciones para revisar tus respuestas y vuelve luego. | **SHIPPED** |
| `workout.plan.coverageTitle` | A full week could not be built yet | Todavía no se pudo armar una semana completa | **SHIPPED** |
| `workout.plan.coverageBody` | Your declared limitations are all being respected, so some sessions have no exercise left to offer with your current equipment. Nothing has been added back. You can review your declarations whenever you want, or add equipment later. | Se respetan todas las limitaciones que declaraste, así que algunas sesiones se quedaron sin ejercicios disponibles con tu equipo actual. No se volvió a agregar nada. Puedes revisar lo que declaraste cuando quieras, o agregar equipo más adelante. | **SHIPPED** |

**Localization changes no computed value.** Switching language changes these
strings and nothing else — not the exclusion set, not the recommendation’s
stable rule id or `inputs`, not the rule version and not the routine identity.

---
# Proposed-key handoff

UX-3C handed off **33** proposed keys. **All thirty-three have now shipped**,
leaving **none outstanding**:

> **Count correction.** The previous revision read "Thirty-two have since
> shipped, leaving **3 outstanding**" — arithmetically wrong in two ways: 33 − 32
> is 1, not 3, and the owner table below listed only one outstanding row. The
> stale "3" survived an edit that updated the shipped figure but not the
> remainder. Both are corrected here.

| Owner | Keys | Purpose | Status |
|---|---:|---|---|
| BUG-010 | 1 | Shared bilingual loading label | **SHIPPED** |
| BUG-009 | 2 | Progress-card Error distinct from Empty | **SHIPPED** |
| BUG-007 | 5 | Food Log Conflict distinct from catalog incompatibility | **SHIPPED** |
| BUG-008 | 6 | Food Log add/edit/remove failures distinct from load failure | **SHIPPED** |
| BUG-011 | 10 | Pending/Conflict row reporting across Workout, Preferences and Progress | **SHIPPED** — all 10 keys land. BUG-011 is **Done** (2026-09-15); its measurement-listing residual was never a copy gap, and it was closed by correcting the acceptance criterion rather than adding a list this deck has no keys for |
| UX-4B | 7 | Advisory first-run checklist | **SHIPPED** |
| UX-4A | 2 | Direct Food Log dashboard shortcut | **SHIPPED** |

Every implementation slice must add EN and ES entries together, preserve exact
key parity, add component/regression coverage, and keep raw technical messages
out of presentation. No owning slice may import the remaining keys merely
because they share this document.

**A second, separate handoff opens with V2-B**: the **23** `auth.verify.*` keys
above are PROPOSED and owned by **V2-D**. They are counted apart from the UX-3C
set on purpose — UX-3C's 33 are closed, and folding a new batch into that total
would erase the fact that it completed.

---

# Conflict resolution — ADR-P030 slice C-5

**Wording, owned here; behaviour, owned by the slices.** Every key below is
`SHIPPED`: **C-6** added all 152 to both catalogues and renders them from the
`/sync-conflicts` surface and the dashboard entry button. This section words the
families ADR-P030 §Decision 15 named and deliberately left unworded. It still
defines **no** route, component, control, state machine or behaviour.

**Authorization.** ADR-P030 is Accepted and C-0 … C-7 are all implemented: the
wording below is authorized by C-5 and rendered by C-6's `/sync-conflicts` route
and dashboard button, and **C-7** verified the end-to-end journeys on
2026-09-15. **BUG-012 is Done.**

## What the copy is written against

Every key maps to a state the **C-4 review model already produces**
(`mobile/src/shared/infrastructure/sync/conflict-presenter.ts` and
`conflict-resolution.ts`). Nothing here anticipates behaviour C-4 does not
expose:

| C-4 model member | Values C-6 must render |
|---|---|
| `LocalConflictView.notResolvableReason` | `REMOTE_ORIGIN` · `UNSUPPORTED_ENTITY` · `ENCRYPTED_PAYLOAD` · `null` |
| `LocalConflictView.availableResolutions` | `RESOLVED_LOCAL_WINS` · `RESOLVED_SERVER_WINS` · empty |
| `LocalConflictView.lastFailureCode` | `RESTORE_UNSUPPORTED` (the only code C-4 writes) |
| `ConflictReview.status` | `REVIEWABLE` · `UNSUPPORTED` |
| `ConflictReview.reason` | `UNKNOWN_ENTITY` · `UNKNOWN_FIELD` · `MALFORMED_PAYLOAD` |
| `ConflictReviewModel.entityKind` | the **13** registered entity types |
| `ConflictReviewModel.settlement` | `UNDECIDED` · `CHOICE_RECORDED` · `RETRYING` · `BLOCKED` · `SETTLED` |
| `ConflictFieldComparison.field` | the **75** allow-listed field identifiers |
| `ConflictFieldValue.state` | `value` · `hidden` · `absent` |
| `ConflictFieldComparison.comparison` | `same` · `different` · `unknown` |
| metadata | `entityKind` · `comparisonDate` · `baseVersion` · `currentServerVersion` · `detectedAt` · `settlement` |

## Interpolation: none, by repository convention

The shipped catalogues contain **zero** `{{placeholder}}` tokens across all 904
keys. The established idiom is **compositional fragments** a component prepends
a localized value to — `sync-status-banner.tsx:34` renders
`{count} {t('dashboard.sync.conflictOne')}`.

This family follows that idiom: **no key interpolates**, and every key that
accompanies a value is written as a **label** the surface pairs with the value
it already holds. Consequently **no placeholder can ever carry an id, a version
string, a payload field or any other sensitive value** — there are none to
carry.

## Voice constraints applied

- "This device" and "your account" throughout — never client/server, local/remote,
  row, record id, payload, version conflict, HTTP or store vocabulary.
- Conflict stays **`warning`**, never `error` (ADR-P022; BUG-007).
- Chosen-but-unsettled borrows the **Pending sync** reassurance; it is a content
  condition inside the ready arm, **not a ninth state**.
- Both sides are distinguishable **in text**; nothing depends on colour.
- Every consequence is stated before the choice, and every screen says plainly
  that **nothing changes until the user chooses**.
- No key contains an id, UUID, JSON, payload name, token, database term, error
  code, ciphertext or `[REDACTED]`.
- No medical, diagnostic, treatment, clearance or supplement claim appears.

---

## Screen shell — 9 keys

| Key | EN | ES | Status |
|---|---|---|---|
| `sync.conflicts.screenTitle` | Changes to review | Cambios por revisar | **SHIPPED** |
| `sync.conflicts.intro` | The same record changed here and in your account. Choose the version you want to keep — nothing changes until you do. | El mismo registro cambió aquí y en tu cuenta. Elige la versión que quieres conservar: nada cambia hasta que lo hagas. | **SHIPPED** |
| `sync.conflicts.loading` | Loading your changes… | Cargando tus cambios… | **SHIPPED** |
| `sync.conflicts.emptyTitle` | Nothing to review | Nada por revisar | **SHIPPED** |
| `sync.conflicts.emptyBody` | Your records match on this device and in your account. Anything that needs a decision will show up here. | Tus registros coinciden en este dispositivo y en tu cuenta. Lo que necesite una decisión aparecerá aquí. | **SHIPPED** |
| `sync.conflicts.errorTitle` | We couldn't load your changes | No pudimos cargar tus cambios | **SHIPPED** |
| `sync.conflicts.errorBody` | Something went wrong while opening this list. Nothing was changed, and everything is still saved. | Algo salió mal al abrir esta lista. No se cambió nada y todo sigue guardado. | **SHIPPED** |
| `sync.conflicts.retry` | Try again | Reintentar | **SHIPPED** |
| `sync.conflicts.retryAccessibility` | Try loading your changes again | Volver a cargar tus cambios | **SHIPPED** |

## Sides — 2 keys

Both sides must read differently **as text**, at any text size, with no colour.

| Key | EN | ES | Status |
|---|---|---|---|
| `sync.conflicts.side.thisDevice` | On this device | En este dispositivo | **SHIPPED** |
| `sync.conflicts.side.account` | Saved in your account | Guardado en tu cuenta | **SHIPPED** |

## Metadata labels — 6 keys

Labels only; the surface pairs each with the value the review model already
carries.

**Correction 2026-09-15 (`.ai/21_BILINGUAL_SURFACE_AUDIT.md`, finding F-8).**
Five of the six ship as described. `sync.conflicts.meta.record` does **not**:
the card names the record by its kind in its own title, through `recordLabel()`
→ `sync.conflicts.record.*` (`conflict-card.tsx:51`, `:57`), and renders no
`Record:` metadata row. The key is in both catalogues and is reachable from no
surface. Its row below is restated accordingly. Adding the row would change the
card, which is a design decision this deck does not make.

| Key | EN | ES | Model source | Status |
|---|---|---|---|---|
| `sync.conflicts.meta.record` | Record | Registro | `entityKind` | **CATALOGUED, NOT RENDERED** — see the correction above |
| `sync.conflicts.meta.entryDate` | Entry date | Fecha del registro | `comparisonDate` | **SHIPPED** |
| `sync.conflicts.meta.startingVersion` | You started from version | Versión de este dispositivo | `baseVersion` | **SHIPPED** |
| `sync.conflicts.meta.accountVersion` | Your account is on version | Versión de tu cuenta | `currentServerVersion` | **SHIPPED** |
| `sync.conflicts.meta.noticed` | Noticed | Detectado | `detectedAt` | **SHIPPED** |
| `sync.conflicts.meta.status` | Status | Estado | `settlement` | **SHIPPED** |

## Settlement condition — 5 keys

Short chips, one per `SettlementCondition`. Longer explanations live in
§Treatments.

| Key | EN | ES | Condition | Status |
|---|---|---|---|---|
| `sync.conflicts.status.undecided` | Waiting for you | Esperando tu decisión | `UNDECIDED` | **SHIPPED** |
| `sync.conflicts.status.choiceRecorded` | Saving your choice | Guardando tu elección | `CHOICE_RECORDED` | **SHIPPED** |
| `sync.conflicts.status.retrying` | We'll try again | Lo intentaremos de nuevo | `RETRYING` | **SHIPPED** |
| `sync.conflicts.status.blocked` | Needs another option | Necesita otra opción | `BLOCKED` | **SHIPPED** |
| `sync.conflicts.status.settled` | Done | Listo | `SETTLED` | **SHIPPED** |

## Treatments — 14 keys

| Key | EN | ES | Status |
|---|---|---|---|
| `sync.conflicts.pendingTitle` | Your choice is saved | Tu elección está guardada | **SHIPPED** |
| `sync.conflicts.pendingBody` | We'll finish this the next time you're connected. You don't need to do anything else. | Terminaremos la próxima vez que tengas conexión. No necesitas hacer nada más. | **SHIPPED** |
| `sync.conflicts.failedTitle` | We'll try again shortly | Lo intentaremos de nuevo en breve | **SHIPPED** |
| `sync.conflicts.failedBody` | Your choice is safe and still counts. We just couldn't reach your account this time. | Tu elección está a salvo y sigue vigente. Solo que esta vez no pudimos conectar con tu cuenta. | **SHIPPED** |
| `sync.conflicts.failedRetry` | Try now | Intentar ahora | **SHIPPED** |
| `sync.conflicts.settledTitle` | All set | Todo listo | **SHIPPED** |
| `sync.conflicts.settledBody` | This record now matches on this device and in your account. | Este registro ya coincide en este dispositivo y en tu cuenta. | **SHIPPED** |
| `sync.conflicts.staleTitle` | This changed again | Esto volvió a cambiar | **SHIPPED** |
| `sync.conflicts.staleBody` | Your account has newer information than what you reviewed, so we didn't apply your choice. Have a look at the new version and choose again. | Tu cuenta tiene información más reciente que la que revisaste, así que no aplicamos tu elección. Mira la nueva versión y elige de nuevo. | **SHIPPED** |
| `sync.conflicts.staleAction` | Review again | Revisar de nuevo | **SHIPPED** |
| `sync.conflicts.restoreUnsupportedTitle` | We can't bring this one back | No podemos recuperar este registro | **SHIPPED** |
| `sync.conflicts.restoreUnsupportedBody` | This record was deleted in your account, and keeping your version isn't possible for this kind of record. You can still keep the version saved in your account. | Este registro se eliminó en tu cuenta y conservar tu versión no es posible para este tipo de registro. Aún puedes conservar la versión guardada en tu cuenta. | **SHIPPED** |
| `sync.conflicts.alreadyResolvedTitle` | Already decided | Ya se decidió | **SHIPPED** |
| `sync.conflicts.alreadyResolvedBody` | This one was decided somewhere else first, so that choice is the one that stands. We've matched this device to it. | Este caso se decidió antes en otro lugar, así que esa elección es la que queda. Ya ajustamos este dispositivo para que coincida. | **SHIPPED** |

## Choices — 7 keys

Both labels must be unambiguous read alone, out of context, with no colour and
no surrounding layout.

| Key | EN | ES | Status |
|---|---|---|---|
| `sync.conflicts.choice.keepThisDevice` | Keep this device's version | Conservar la versión de este dispositivo | **SHIPPED** |
| `sync.conflicts.choice.keepThisDeviceDescription` | Your account will be updated to match what you see under "On this device". | Tu cuenta se actualizará para coincidir con lo que ves en «En este dispositivo». | **SHIPPED** |
| `sync.conflicts.choice.keepThisDeviceAccessibility` | Keep the version on this device | Conservar la versión de este dispositivo | **SHIPPED** |
| `sync.conflicts.choice.keepAccount` | Keep my account's version | Conservar la versión de mi cuenta | **SHIPPED** |
| `sync.conflicts.choice.keepAccountDescription` | This device will be updated to match what you see under "Saved in your account". | Este dispositivo se actualizará para coincidir con lo que ves en «Guardado en tu cuenta». | **SHIPPED** |
| `sync.conflicts.choice.keepAccountAccessibility` | Keep the version saved in your account | Conservar la versión guardada en tu cuenta | **SHIPPED** |
| `sync.conflicts.choice.noChangeYet` | Nothing changes until you choose. | Nada cambia hasta que elijas. | **SHIPPED** |

## Deleted elsewhere — 2 keys

Shown when the reviewed account state is a deletion and keeping this device's
version would restore the record.

| Key | EN | ES | Status |
|---|---|---|---|
| `sync.conflicts.deletedElsewhereTitle` | Deleted in your account | Eliminado en tu cuenta | **SHIPPED** |
| `sync.conflicts.deletedElsewhereBody` | This record was removed somewhere else. Keeping this device's version brings it back. | Este registro se eliminó en otro lugar. Conservar la versión de este dispositivo lo restaura. | **SHIPPED** |

## Value conditions — 5 keys

`hidden` must never read as empty: it states that a value exists and is not
shown. `absent` is the different, truthful case where that side carries no
value for the field at all.

| Key | EN | ES | Model source | Status |
|---|---|---|---|---|
| `sync.conflicts.value.hidden` | Saved, not shown here | Guardado, no se muestra aquí | `state: 'hidden'` | **SHIPPED** |
| `sync.conflicts.value.absent` | Not part of this change | No forma parte de este cambio | `state: 'absent'` | **SHIPPED** |
| `sync.conflicts.compare.same` | Same on both | Igual en ambos | `comparison: 'same'` | **SHIPPED** |
| `sync.conflicts.compare.different` | Different | Diferente | `comparison: 'different'` | **SHIPPED** |
| `sync.conflicts.compare.unknown` | Can't be compared | No se puede comparar | `comparison: 'unknown'` | **SHIPPED** |

## Not resolvable on this device — 8 keys

Each pair is listed with the record's kind and dates and offers **no** choice
(ADR-P030 §Decisions 9 and 12).

| Key | EN | ES | Model source | Status |
|---|---|---|---|---|
| `sync.conflicts.blocked.remoteTitle` | Changed on another device | Se cambió en otro dispositivo | `REMOTE_ORIGIN` | **SHIPPED** |
| `sync.conflicts.blocked.remoteBody` | The edit behind this is on the device where you made it. Open AppFitnessRD there to choose. Nothing here was changed or lost. | La edición que causó esto está en el dispositivo donde la hiciste. Abre AppFitnessRD ahí para elegir. Aquí no se cambió ni se perdió nada. | `REMOTE_ORIGIN` | **SHIPPED** |
| `sync.conflicts.blocked.unsupportedTitle` | Not reviewable here | No se puede revisar aquí | `UNSUPPORTED_ENTITY` · `UNKNOWN_ENTITY` | **SHIPPED** |
| `sync.conflicts.blocked.unsupportedBody` | This kind of record can't be reviewed in this version. Both versions are still saved, and nothing was changed or lost. | Este tipo de registro no se puede revisar en esta versión. Ambas versiones siguen guardadas y no se cambió ni se perdió nada. | `UNSUPPORTED_ENTITY` · `UNKNOWN_ENTITY` | **SHIPPED** |
| `sync.conflicts.blocked.updateAppTitle` | Update to review this | Actualiza para revisar esto | `UNKNOWN_FIELD` | **SHIPPED** |
| `sync.conflicts.blocked.updateAppBody` | This record includes something this version doesn't recognize yet. Update AppFitnessRD to review it. Nothing was changed or lost. | Este registro incluye algo que esta versión aún no reconoce. Actualiza AppFitnessRD para revisarlo. No se cambió ni se perdió nada. | `UNKNOWN_FIELD` | **SHIPPED** |
| `sync.conflicts.blocked.unreadableTitle` | We can't open this one | No podemos abrir este registro | `ENCRYPTED_PAYLOAD` · `MALFORMED_PAYLOAD` | **SHIPPED** |
| `sync.conflicts.blocked.unreadableBody` | We couldn't read the details saved for this record on this device, so it can't be reviewed here. Nothing was changed or lost. | No pudimos leer los detalles guardados de este registro en este dispositivo, así que no se puede revisar aquí. No se cambió ni se perdió nada. | `ENCRYPTED_PAYLOAD` · `MALFORMED_PAYLOAD` | **SHIPPED** |

## Offline — 2 keys

Truthful about both halves: the choice is stored on the device now, and the
round trip finishes later.

| Key | EN | ES | Status |
|---|---|---|---|
| `sync.conflicts.offlineTitle` | You're offline | Estás sin conexión | **SHIPPED** |
| `sync.conflicts.offlineBody` | You can still choose now. We'll save it on this device and finish when you're connected again. | Aún puedes elegir ahora. Lo guardaremos en este dispositivo y terminaremos cuando vuelvas a tener conexión. | **SHIPPED** |

## Dashboard entry — 2 keys

The button C-6 adds to the dashboard. Listed here so C-6 needs no fallback.

| Key | EN | ES | Status |
|---|---|---|---|
| `sync.conflicts.dashboardButton` | Review changes | Revisar cambios | **SHIPPED** |
| `sync.conflicts.dashboardButtonAccessibility` | Review changes that need your decision | Revisar los cambios que necesitan tu decisión | **SHIPPED** |

## Action needed — withdrawn

**C-5 over-assigned this case and C-6 removed it.** A catalog-revision park
(A-8 / BUG-007) carries `CATALOG_REVISION_UNSUPPORTED`: it is a sync-**queue**
condition with no two versions to choose between, it is not a conflict, and
C-4's application service does not expose it. Reaching it from
`/sync-conflicts` would mean bypassing that service to read the queue directly,
which §Decision 2 forbids. The Food Log already owns the shipped, actionable
treatment for it (`nutrition.log.actionMessage*`), unchanged.

The two keys `sync.conflicts.actionNeededTitle` and
`sync.conflicts.actionNeededBody` are therefore **withdrawn**: they exist in
neither catalogue and are not part of the family total.

## Record labels — 13 keys

One per registered entity type, read from the `registerApplier` call sites wired
in `src/app/_layout.tsx`. The two medical types are **absent**: they are never
registered, so they can never reach this surface (ADR-P017).

| Key | EN | ES | Status |
|---|---|---|---|
| `sync.conflicts.record.user_profiles` | Profile | Perfil | **SHIPPED** |
| `sync.conflicts.record.goals` | Goal | Meta | **SHIPPED** |
| `sync.conflicts.record.body_weights` | Weight entry | Registro de peso | **SHIPPED** |
| `sync.conflicts.record.body_measurements` | Body measurements | Medidas corporales | **SHIPPED** |
| `sync.conflicts.record.progress_snapshots` | Weekly summary | Resumen semanal | **SHIPPED** |
| `sync.conflicts.record.dietary_preferences` | Food preference | Preferencia alimentaria | **SHIPPED** |
| `sync.conflicts.record.meal_items` | Food log entry | Elemento del registro de alimentos | **SHIPPED** |
| `sync.conflicts.record.exercises` | Exercise | Ejercicio | **SHIPPED** |
| `sync.conflicts.record.routines` | Routine | Rutina | **SHIPPED** |
| `sync.conflicts.record.routine_exercises` | Exercise in a routine | Ejercicio de una rutina | **SHIPPED** |
| `sync.conflicts.record.workout_logs` | Workout | Entrenamiento | **SHIPPED** |
| `sync.conflicts.record.workout_sets` | Set | Serie | **SHIPPED** |
| `sync.conflicts.record.wellness_safety_profiles` | Wellness profile | Perfil de bienestar | **SHIPPED** |
| `sync.conflicts.record.weekly_plans` | Weekly plan | Plan semanal | **SHIPPED** (v8, ADR-P042) |

## Field labels — 75 keys

One per allow-listed field identifier the presenter can emit — **69 shown plus
the 6 excluded ones**, because an excluded field still renders a row saying a
value exists and is not shown. Identifiers are shared across entities where the
meaning is shared, so the set is deduplicated.

| Key | EN | ES | Status |
|---|---|---|---|
| `sync.conflicts.field.activity_level` | Activity level | Nivel de actividad | **SHIPPED** |
| `sync.conflicts.field.affected_areas` | Body areas to treat carefully | Zonas del cuerpo a tratar con cuidado | **SHIPPED** |
| `sync.conflicts.field.avg_calories` | Average calories | Calorías promedio | **SHIPPED** |
| `sync.conflicts.field.avg_weight_kg` | Average weight | Peso promedio | **SHIPPED** |
| `sync.conflicts.field.avoid_tag` | Ingredient to avoid | Ingrediente a evitar | **SHIPPED** |
| `sync.conflicts.field.birth_date` | Date of birth | Fecha de nacimiento | **SHIPPED** |
| `sync.conflicts.field.body_fat_pct` | Body fat | Grasa corporal | **SHIPPED** |
| `sync.conflicts.field.calories_per_serving_snapshot` | Calories per serving | Calorías por porción | **SHIPPED** |
| `sync.conflicts.field.carbs_per_serving_snapshot` | Carbs per serving | Carbohidratos por porción | **SHIPPED** |
| `sync.conflicts.field.catalog_key` | Food | Alimento | **SHIPPED** |
| `sync.conflicts.field.catalog_key_snapshot` | Food chosen | Alimento elegido | **SHIPPED** |
| `sync.conflicts.field.catalog_version_snapshot` | Food list version | Versión de la lista de alimentos | **SHIPPED** |
| `sync.conflicts.field.category` | Category | Categoría | **SHIPPED** |
| `sync.conflicts.field.chest_cm` | Chest | Pecho | **SHIPPED** |
| `sync.conflicts.field.completed` | Completed | Completada | **SHIPPED** |
| `sync.conflicts.field.date` | Date | Fecha | **SHIPPED** |
| `sync.conflicts.field.description` | Description | Descripción | **SHIPPED** |
| `sync.conflicts.field.ended_at` | Ended | Finalizado | **SHIPPED** |
| `sync.conflicts.field.equipment` | Equipment | Equipo | **SHIPPED** |
| `sync.conflicts.field.evaluation_completed` | Professional evaluation completed | Evaluación profesional completada | **SHIPPED** |
| `sync.conflicts.field.evaluation_date` | Date of the evaluation | Fecha de la evaluación | **SHIPPED** |
| `sync.conflicts.field.exclusion_type` | Kind of exclusion | Tipo de exclusión | **SHIPPED** |
| `sync.conflicts.field.fat_per_serving_snapshot` | Fat per serving | Grasa por porción | **SHIPPED** |
| `sync.conflicts.field.fiber_per_serving_snapshot` | Fiber per serving | Fibra por porción | **SHIPPED** |
| `sync.conflicts.field.finished_at` | Finished | Terminado | **SHIPPED** |
| `sync.conflicts.field.fitness_level` | Fitness level | Nivel de condición física | **SHIPPED** |
| `sync.conflicts.field.food_name_snapshot` | Food name | Nombre del alimento | **SHIPPED** |
| `sync.conflicts.field.food_revision_snapshot` | Food version | Versión del alimento | **SHIPPED** |
| `sync.conflicts.field.gender` | Sex | Sexo | **SHIPPED** |
| `sync.conflicts.field.goal_type` | Goal type | Tipo de meta | **SHIPPED** |
| `sync.conflicts.field.grams_per_serving_snapshot` | Grams per serving | Gramos por porción | **SHIPPED** |
| `sync.conflicts.field.height_cm` | Height | Estatura | **SHIPPED** |
| `sync.conflicts.field.hip_cm` | Hips | Cadera | **SHIPPED** |
| `sync.conflicts.field.instructions` | Instructions | Instrucciones | **SHIPPED** |
| `sync.conflicts.field.is_active` | Active | Activo | **SHIPPED** |
| `sync.conflicts.field.is_deload_week` | Lighter (deload) week | Semana ligera | **SHIPPED** |
| `sync.conflicts.field.kind` | Kind | Tipo | **SHIPPED** |
| `sync.conflicts.field.left_arm_cm` | Left arm | Brazo izquierdo | **SHIPPED** |
| `sync.conflicts.field.movements_to_avoid` | Movements to avoid | Movimientos a evitar | **SHIPPED** |
| `sync.conflicts.field.muscle_group` | Muscle group | Grupo muscular | **SHIPPED** |
| `sync.conflicts.field.muscle_mass_kg` | Muscle mass | Masa muscular | **SHIPPED** |
| `sync.conflicts.field.name` | Name | Nombre | **SHIPPED** |
| `sync.conflicts.field.neck_cm` | Neck | Cuello | **SHIPPED** |
| `sync.conflicts.field.note` | Note | Nota | **SHIPPED** |
| `sync.conflicts.field.notes` | Notes | Notas | **SHIPPED** |
| `sync.conflicts.field.occupation` | Occupation | Ocupación | **SHIPPED** |
| `sync.conflicts.field.order_index` | Position in the routine | Posición en la rutina | **SHIPPED** |
| `sync.conflicts.field.protein_per_serving_snapshot` | Protein per serving | Proteína por porción | **SHIPPED** |
| `sync.conflicts.field.reps` | Reps | Repeticiones | **SHIPPED** |
| `sync.conflicts.field.right_arm_cm` | Right arm | Brazo derecho | **SHIPPED** |
| `sync.conflicts.field.rpe` | Effort | Esfuerzo | **SHIPPED** |
| `sync.conflicts.field.rule_version` | Calculation version | Versión del cálculo | **SHIPPED** |
| `sync.conflicts.field.serving_amount_snapshot` | Serving size | Tamaño de la porción | **SHIPPED** |
| `sync.conflicts.field.serving_count` | Servings | Porciones | **SHIPPED** |
| `sync.conflicts.field.serving_unit_snapshot` | Serving unit | Unidad de la porción | **SHIPPED** |
| `sync.conflicts.field.session_duration_mins` | Session length | Duración de la sesión | **SHIPPED** |
| `sync.conflicts.field.set_number` | Set number | Número de serie | **SHIPPED** |
| `sync.conflicts.field.sleep_hours_baseline` | Usual sleep | Sueño habitual | **SHIPPED** |
| `sync.conflicts.field.started_at` | Started | Iniciado | **SHIPPED** |
| `sync.conflicts.field.stress_level_baseline` | Usual stress | Estrés habitual | **SHIPPED** |
| `sync.conflicts.field.target_calories` | Calorie target | Meta de calorías | **SHIPPED** |
| `sync.conflicts.field.target_carbs_g` | Carb target | Meta de carbohidratos | **SHIPPED** |
| `sync.conflicts.field.target_date` | Target date | Fecha meta | **SHIPPED** |
| `sync.conflicts.field.target_fat_g` | Fat target | Meta de grasa | **SHIPPED** |
| `sync.conflicts.field.target_protein_g` | Protein target | Meta de proteína | **SHIPPED** |
| `sync.conflicts.field.target_reps` | Target reps | Repeticiones objetivo | **SHIPPED** |
| `sync.conflicts.field.target_sets` | Target sets | Series objetivo | **SHIPPED** |
| `sync.conflicts.field.target_weight_kg` | Target weight | Peso meta | **SHIPPED** |
| `sync.conflicts.field.total_volume_kg` | Total volume | Volumen total | **SHIPPED** |
| `sync.conflicts.field.training_days_per_week` | Training days per week | Días de entrenamiento por semana | **SHIPPED** |
| `sync.conflicts.field.waist_cm` | Waist | Cintura | **SHIPPED** |
| `sync.conflicts.field.week_start` | Week of | Semana del | **SHIPPED** |
| `sync.conflicts.field.effective_from` | In effect from | Vigente desde | **SHIPPED** (v8, ADR-P042) |
| `sync.conflicts.field.generation_trigger` | Plan reason | Motivo del plan | **SHIPPED** (v8, ADR-P042) |
| `sync.conflicts.field.load_step` | Load level | Nivel de carga | **SHIPPED** (v8, ADR-P042) |
| `sync.conflicts.field.revision` | Plan version | Versión del plan | **SHIPPED** (v8, ADR-P042) |
| `sync.conflicts.value.planTrigger.firstRun` | First plan | Primer plan | **SHIPPED** (v8, ADR-P042) |
| `sync.conflicts.value.planTrigger.weekly` | Monday plan | Plan del lunes | **SHIPPED** (v8, ADR-P042) |
| `sync.conflicts.value.planTrigger.change` | Confirmed change | Cambio confirmado | **SHIPPED** (v8, ADR-P042) |
| `sync.conflicts.field.country` | Country | País | **SHIPPED** (v8.1, meal-rules@1.5.0) |
| `sync.conflicts.record.water_logs` | Water entry | Registro de agua | **PROPOSED** (ADR-P048 amendment 3) |
| `sync.conflicts.field.ml` | Amount (ml) | Cantidad (ml) | **PROPOSED** (ADR-P048 amendment 3) |
| `sync.conflicts.field.source` | How it was logged | Cómo se registró | **PROPOSED** (ADR-P048 amendment 3) |
| `sync.conflicts.field.logged_at` | Time logged | Hora del registro | **PROPOSED** (ADR-P048 amendment 3) |
| `sync.conflicts.field.water_goal_ml` | Water goal (ml) | Meta de agua (ml) | **PROPOSED** (ADR-P048 amendment 3) |
| `sync.conflicts.field.water_unit` | Water unit | Unidad del agua | **PROPOSED** (ADR-P048 amendment 3) |
| `sync.conflicts.value.waterSource.quick` | Quick button | Botón rápido | **PROPOSED** (ADR-P048 amendment 3) |
| `sync.conflicts.value.waterSource.manual` | Typed amount | Cantidad escrita | **PROPOSED** (ADR-P048 amendment 3) |
| `sync.conflicts.record.meal_day_choices` | Meal choice | Elección de comida | **PROPOSED** (FEATURE-032) |
| `sync.conflicts.field.slot` | Meal | Comida | **PROPOSED** (FEATURE-032) |
| `sync.conflicts.field.skipped` | Skipped | Omitida | **PROPOSED** (FEATURE-032) |
| `sync.conflicts.field.swap_dish_id` | Dish instead of the plan | Plato en lugar del plan | **PROPOSED** (FEATURE-032) |
| `sync.conflicts.field.weight_kg` | Weight | Peso | **SHIPPED** |
| `sync.conflicts.field.workout_count` | Workouts | Entrenamientos | **SHIPPED** |
| `sync.conflicts.field.years_training` | Years training | Años entrenando | **SHIPPED** |

---

## Write failure — 2 keys

**Added by C-6, not by C-5.** C-5 worded one failure — "Something went wrong
while opening this list" — which is true of a **read**. A choice that could not
be saved is a different event and needs different words: the load copy would
misdescribe it, and reusing it would leave the user unsure whether anything
changed. Loading failures keep the existing wording.

| Key | EN | ES | Status |
|---|---|---|---|
| `sync.conflicts.choiceErrorTitle` | We couldn't save your choice | No pudimos guardar tu elección | **SHIPPED** |
| `sync.conflicts.choiceErrorBody` | Nothing changed. Review the options and try again. | Nada cambió. Revisa las opciones e inténtalo de nuevo. | **SHIPPED** |

---

## Value words — 3 keys

**Added by C-6, not by C-5.** The comparison rows have to say "yes", "no" and
"nothing recorded", and C-5 worded none of them. Borrowing `progress.weekly.*`
would have coupled this surface's wording to another feature's, so the family
owns its own. `No` is identical in both languages by nature; the Spanish is not
distorted to make the strings differ.

| Key | EN | ES | Status |
|---|---|---|---|
| `sync.conflicts.value.yes` | Yes | Sí | **SHIPPED** |
| `sync.conflicts.value.no` | No | No | **SHIPPED** |
| `sync.conflicts.value.notRecorded` | Nothing recorded | Sin datos registrados | **SHIPPED** |

---

## Web unavailable — 2 keys

**Added by C-6, not by C-5.** ADR-P030 §Decision 1 requires a terminal
Web-unavailable early return on this route, and every one of the twelve shipped
Web-unavailable surfaces owns its own title/body pair. C-5 worded none for
`/sync-conflicts`, so these two were written to the established pattern when the
surface shipped. They take the catalogue to **1058/1058**, not 1056/1056.

| Key | EN | ES | Status |
|---|---|---|---|
| `sync.conflicts.webUnavailableTitle` | Reviewing changes isn't available on the web | La revisión de cambios no está disponible en la web | **SHIPPED** |
| `sync.conflicts.webUnavailableBody` | Use the AppFitnessRD mobile app to review these changes and choose which version to keep. | Usa la app móvil de AppFitnessRD para revisar estos cambios y elegir qué versión conservar. | **SHIPPED** |

---

## Family total and catalogue arithmetic

| Group | Keys |
|---|---|
| Screen shell | 9 |
| Sides | 2 |
| Metadata labels | 6 |
| Settlement condition | 5 |
| Treatments | 14 |
| Choices | 7 |
| Deleted elsewhere | 2 |
| Value conditions | 5 |
| Not resolvable on this device | 8 |
| Offline | 2 |
| Dashboard entry | 2 |
| Record labels | 13 |
| Field labels | 75 |
| **C-5 rows still standing** | **150** |
| Action needed (**withdrawn** by C-6) | −2 |
| Write failure (added by C-6) | 2 |
| Value words (added by C-6) | 3 |
| Web unavailable (added by C-6) | 2 |
| **Family total on `main`** | **157** |

**157 EN and 157 ES**, exact key-set parity, all `SHIPPED`.

The catalogues held **904 keys in EN and 904 in ES** before this family, with
**no** existing `sync.conflicts.*` key, so it collided with nothing. C-5 worded
**152**; C-6 withdrew **2**, added **7**, and took both catalogues to
**1061/1061**.

ADR-P030 §Decision 15 projected 1056/1056 from a 152-key family. That projection
stands corrected by implementation, not by preference: the Web-unavailable arm
§Decision 1 mandates was unworded, a write failure and a read failure had been
given one set of words, and the action-needed case did not belong to this
family at all.

ADR-P030 §Decision 15 recorded the parity target as "788/788 + N". That figure
was accurate when the ADR was written on 2026-09-07 and has since been
overtaken by shipped work; the current baseline is **904/904 + 152**.

## Decision 15 family coverage

| ADR-P030 §Decision 15 family | Keys |
|---|---|
| screen title / empty / error | `screenTitle`, `intro`, `loading`, `emptyTitle`, `emptyBody`, `errorTitle`, `errorBody`, `retry`, `retryAccessibility` |
| the two choice labels | `choice.keepThisDevice*`, `choice.keepAccount*`, `choice.noChangeYet` |
| chosen-but-unsettled | `status.choiceRecorded`, `pendingTitle`, `pendingBody` |
| settlement-failed-retry | `status.retrying`, `failedTitle`, `failedBody`, `failedRetry` |
| already-settled | `status.settled`, `settledTitle`, `settledBody` |
| stale-comparison / review-again | `staleTitle`, `staleBody`, `staleAction` |
| deleted-elsewhere / keeping-yours-restores-it | `deletedElsewhereTitle`, `deletedElsewhereBody` |
| restore-not-possible (account version only) | `status.blocked`, `restoreUnsupportedTitle`, `restoreUnsupportedBody` |
| not-resolvable-on-this-device | `blocked.remoteTitle`, `blocked.remoteBody` |
| offline notice | `offlineTitle`, `offlineBody` |
| the withheld-field phrase | `value.hidden` (with `value.absent` for the different, truthful case) |
| the unsupported-entity fallback | `blocked.unsupportedTitle`, `blocked.unsupportedBody`, `blocked.updateApp*`, `blocked.unreadable*` |
| the action-needed distinction (A-8) | `actionNeededTitle`, `actionNeededBody` |

Additionally covered because C-4 exposes them and C-6 would otherwise need
hardcoded copy: the opposite-choice explanation (`alreadyResolved*`), the two
side labels, the six metadata labels, the three comparison conditions, the 13
record labels and the 75 field labels.

## What this family deliberately does not word

- **`SettlementOutcome` values `unauthenticated` and `session-changed`.** Both
  are handled by the existing session surfaces — a signed-out or switched
  account leaves this screen entirely — so wording them here would invent an
  unreachable state.
- **`ConflictFieldKind`.** `number`, `text`, `date`, `timestamp`, `boolean`,
  `enum` and `tokens` are formatting hints for the surface, not copy.
- **Enum *values*.** A goal type or activity level renders through whatever
  vocabulary its own feature already ships; this family labels the field, not
  its values.
- **Any control, route, screen, layout, icon or navigation entry.** Those are
  C-6's.
- **Any accessibility outcome.** These are copy contracts only. VoiceOver,
  TalkBack, browser-AT, large-text and physical-device verification remain
  **UX-4C**, unrun. No live region and no announcement is prescribed
  (ADR-P024; `.ai/20_PROGRESS_NONVISUAL.md` R-13).

---

# Subscription — ADR-P034 slice S-3

Worded and wired by the S-3 in-repo candidate on 2026-09-30 (base `356bebd`).
The keys below exist in both catalogues and are rendered by `/subscription`
and its dashboard entry; values are read from
`mobile/src/shared/localization/resources/{en,es}.ts`. **SHIPPED here means
present and wired in the candidate — not store-verified.** No purchase, trial,
restore or management call has run against App Store, Google Play or
RevenueCat, and the renewal, cancellation and charge wording remains a draft
for Decision 12 counsel approval.

## What this copy may and may not say

- **Prices and trials come only from the store.** Every price is a
  `{price}` substitution of the store-localized string, rendered verbatim;
  no key contains a currency, an amount or a hardcoded `$5`. Trial wording
  (`trial*`, `startTrial*`, `trialRenewalTerms`) is rendered only when the
  normalized offer carries store trial-eligibility evidence; unknown
  eligibility uses the ordinary paid keys. The trial length is one complete
  phrase per unit and count form (`…One` / `…Many`), never a fragment.
- **Honest renewal and cancellation.** Renewal is automatic until cancelled in
  the store; the 24-hour cancellation lead time is stated; the charge names the
  store account; account deletion does not cancel a store subscription
  (Decision 9). No urgency, countdown, scarcity or discount framing.
- **No outcome or medical claim.** Benefits describe product capabilities
  only. The ownership line restates Decision 6: without an active entitlement
  the user can still see what is already saved on the device.
- **Outcomes are not states.** Purchased, restored and nothing-to-restore are
  confirmations after an operation. Pending stays on screen for as long as the
  store has not confirmed the purchase, never reads as active, and disables a
  second purchase while Restore purchases stays available. A cancelled store
  sheet renders nothing.
- **Offline ≠ Error; session change ≠ failure.** A network failure loading the
  offer is Offline (`warning`). A session-generation change is neutral retry
  copy (`info`) that points to the one affordance present, Restore purchases.
- **Web unavailable has no action** (ADR-P019 §5), and an unconfigured build
  says plainly that subscriptions are unavailable, with no retry.

## Dashboard entry — 2 keys

| Key | EN | ES | Status |
|---|---|---|---|
| `dashboard.subscription` | Subscription | Suscripción | **SHIPPED** |
| `dashboard.subscriptionAccessibility` | View your AppFitness Pro subscription | Ver tu suscripción a AppFitness Pro | **SHIPPED** |

## Screen shell — 4 keys

| Key | EN | ES | Status |
|---|---|---|---|
| `subscription.routeTitle` | Subscription | Suscripción | **SHIPPED** |
| `subscription.title` | AppFitness Pro | AppFitness Pro | **SHIPPED** |
| `subscription.subtitle` | Train, eat and track your progress with plans built from your own data. | Entrena, come y sigue tu progreso con planes creados a partir de tus propios datos. | **SHIPPED** |
| `subscription.loadingAccessibility` | Loading subscription | Cargando suscripción | **SHIPPED** |

## Benefits and ownership — 5 keys

| Key | EN | ES | Status |
|---|---|---|---|
| `subscription.benefitsTitle` | What's included | Qué incluye | **SHIPPED** |
| `subscription.benefitTracking` | Log workouts, meals and body progress | Registra entrenamientos, comidas y progreso corporal | **SHIPPED** |
| `subscription.benefitPlans` | Get new workout routines and meal plans from iCoach | Recibe nuevas rutinas de entrenamiento y planes de comidas de iCoach | **SHIPPED** |
| `subscription.benefitSync` | Keep your records backed up and in sync across your devices | Mantén tus registros respaldados y sincronizados entre tus dispositivos | **SHIPPED** |
| `subscription.ownership` | Your records stay yours. Without an active subscription you can still see what's already saved on this device. | Tus registros siguen siendo tuyos. Sin una suscripción activa, puedes seguir viendo lo que ya está guardado en este dispositivo. | **SHIPPED** |

## Offer — price and trial — 10 keys

| Key | EN | ES | Status |
|---|---|---|---|
| `subscription.pricePerMonth` | {price} per month | {price} al mes | **SHIPPED** |
| `subscription.thenPricePerMonth` | Then {price} per month | Después, {price} al mes | **SHIPPED** |
| `subscription.trialDaysOne` | {count} day free | {count} día gratis | **SHIPPED** |
| `subscription.trialDaysMany` | {count} days free | {count} días gratis | **SHIPPED** |
| `subscription.trialWeeksOne` | {count} week free | {count} semana gratis | **SHIPPED** |
| `subscription.trialWeeksMany` | {count} weeks free | {count} semanas gratis | **SHIPPED** |
| `subscription.trialMonthsOne` | {count} month free | {count} mes gratis | **SHIPPED** |
| `subscription.trialMonthsMany` | {count} months free | {count} meses gratis | **SHIPPED** |
| `subscription.trialYearsOne` | {count} year free | {count} año gratis | **SHIPPED** |
| `subscription.trialYearsMany` | {count} years free | {count} años gratis | **SHIPPED** |

## Offer — actions — 4 keys

| Key | EN | ES | Status |
|---|---|---|---|
| `subscription.subscribe` | Subscribe | Suscribirme | **SHIPPED** |
| `subscription.subscribeAccessibility` | Subscribe to AppFitness Pro for {price} per month | Suscribirme a AppFitness Pro por {price} al mes | **SHIPPED** |
| `subscription.startTrial` | Start free trial | Comenzar prueba gratis | **SHIPPED** |
| `subscription.startTrialAccessibility` | Start the AppFitness Pro free trial, then {price} per month | Comenzar la prueba gratis de AppFitness Pro; después, {price} al mes | **SHIPPED** |

## Disclosures — 5 keys

| Key | EN | ES | Status |
|---|---|---|---|
| `subscription.renewalTerms` | Renews automatically each month at {price} until you cancel. Cancel at least 24 hours before the renewal date to avoid the next charge. | Se renueva automáticamente cada mes por {price} hasta que la canceles. Cancela al menos 24 horas antes de la fecha de renovación para evitar el siguiente cargo. | **SHIPPED** |
| `subscription.trialRenewalTerms` | When the free trial ends, it renews automatically each month at {price} until you cancel. Cancel at least 24 hours before the trial ends and you won't be charged. | Al terminar la prueba gratis, se renueva automáticamente cada mes por {price} hasta que la canceles. Cancela al menos 24 horas antes de que termine la prueba y no se te cobrará. | **SHIPPED** |
| `subscription.chargeTermsApple` | Payment is charged to your Apple Account. Manage or cancel anytime in your App Store account settings. | El pago se carga a tu cuenta de Apple. Administra o cancela cuando quieras en la configuración de tu cuenta del App Store. | **SHIPPED** |
| `subscription.chargeTermsGoogle` | Payment is charged to your Google Play account. Manage or cancel anytime in your Google Play subscriptions. | El pago se carga a tu cuenta de Google Play. Administra o cancela cuando quieras en tus suscripciones de Google Play. | **SHIPPED** |
| `subscription.deletionTerms` | Deleting your AppFitnessRD account doesn't cancel a store subscription. Cancel it in the store first. | Eliminar tu cuenta de AppFitnessRD no cancela una suscripción de la tienda. Cancélala primero en la tienda. | **SHIPPED** |

## Account actions — 6 keys

| Key | EN | ES | Status |
|---|---|---|---|
| `subscription.restore` | Restore purchases | Restaurar compras | **SHIPPED** |
| `subscription.restoreAccessibility` | Restore subscriptions bought with this store account | Restaurar suscripciones compradas con esta cuenta de la tienda | **SHIPPED** |
| `subscription.manage` | Manage subscription | Administrar suscripción | **SHIPPED** |
| `subscription.manageAccessibility` | Manage or cancel your subscription in the store | Administrar o cancelar tu suscripción en la tienda | **SHIPPED** |
| `subscription.retry` | Try again | Intentar de nuevo | **SHIPPED** |
| `subscription.retryAccessibility` | Try loading your subscription again | Intentar cargar tu suscripción de nuevo | **SHIPPED** |

## Active status — 4 keys

| Key | EN | ES | Status |
|---|---|---|---|
| `subscription.activeTitle` | AppFitness Pro is active | AppFitness Pro está activo | **SHIPPED** |
| `subscription.activeRenewsOn` | Renews on {date} | Se renueva el {date} | **SHIPPED** |
| `subscription.activeEndsOn` | Access continues until {date}. It won't renew. | El acceso continúa hasta el {date}. No se renovará. | **SHIPPED** |
| `subscription.activeNoDate` | Your subscription is active on this account. | Tu suscripción está activa en esta cuenta. | **SHIPPED** |

## Outcomes (not canonical states) — 8 keys

| Key | EN | ES | Status |
|---|---|---|---|
| `subscription.purchasedTitle` | Welcome to AppFitness Pro | Te damos la bienvenida a AppFitness Pro | **SHIPPED** |
| `subscription.purchasedBody` | Thanks for subscribing. Your subscription is now active. | Gracias por suscribirte. Tu suscripción ya está activa. | **SHIPPED** |
| `subscription.pendingTitle` | Purchase pending | Compra pendiente | **SHIPPED** |
| `subscription.pendingBody` | The store hasn't confirmed this purchase yet. Your subscription activates once it does. | La tienda aún no ha confirmado esta compra. Tu suscripción se activará cuando lo haga. | **SHIPPED** |
| `subscription.restoredTitle` | Purchases restored | Compras restauradas | **SHIPPED** |
| `subscription.restoredBody` | Your AppFitness Pro subscription is active on this account. | Tu suscripción a AppFitness Pro está activa en esta cuenta. | **SHIPPED** |
| `subscription.nothingToRestoreTitle` | No active subscription found | No se encontró una suscripción activa | **SHIPPED** |
| `subscription.nothingToRestoreBody` | This store account has no active AppFitness Pro subscription to restore. | Esta cuenta de la tienda no tiene una suscripción activa a AppFitness Pro para restaurar. | **SHIPPED** |

## Surface states — 10 keys

| Key | EN | ES | Status |
|---|---|---|---|
| `subscription.webUnavailableTitle` | Subscriptions aren't available on the web | Las suscripciones no están disponibles en la web | **SHIPPED** |
| `subscription.webUnavailableBody` | Use the AppFitnessRD mobile app to subscribe, restore purchases or manage your subscription. | Usa la app móvil de AppFitnessRD para suscribirte, restaurar compras o administrar tu suscripción. | **SHIPPED** |
| `subscription.unavailableTitle` | Subscriptions aren't available in this version | Las suscripciones no están disponibles en esta versión | **SHIPPED** |
| `subscription.unavailableBody` | You can keep using AppFitnessRD as usual. | Puedes seguir usando AppFitnessRD como siempre. | **SHIPPED** |
| `subscription.noOfferTitle` | No subscription option is available right now | No hay una opción de suscripción disponible en este momento | **SHIPPED** |
| `subscription.noOfferBody` | The store didn't return a subscription option. Try again later. | La tienda no devolvió una opción de suscripción. Inténtalo más tarde. | **SHIPPED** |
| `subscription.errorTitle` | We couldn't load your subscription | No pudimos cargar tu suscripción | **SHIPPED** |
| `subscription.errorBody` | Something went wrong. Try again in a moment. | Algo salió mal. Inténtalo de nuevo en un momento. | **SHIPPED** |
| `subscription.offlineTitle` | You're offline | Estás sin conexión | **SHIPPED** |
| `subscription.offlineBody` | Connect to the internet to see subscription options. The rest of AppFitnessRD keeps working offline. | Conéctate a internet para ver las opciones de suscripción. El resto de AppFitnessRD sigue funcionando sin conexión. | **SHIPPED** |

## Operation failures and neutral retry — 12 keys

| Key | EN | ES | Status |
|---|---|---|---|
| `subscription.networkTitle` | No connection | Sin conexión | **SHIPPED** |
| `subscription.networkBody` | Check your connection and try again. | Revisa tu conexión e inténtalo de nuevo. | **SHIPPED** |
| `subscription.purchaseFailedTitle` | The purchase didn't go through | La compra no se completó | **SHIPPED** |
| `subscription.purchaseFailedBody` | Try again. If it keeps happening, check your store account. | Inténtalo de nuevo. Si sigue ocurriendo, revisa tu cuenta de la tienda. | **SHIPPED** |
| `subscription.purchaseNotAllowedTitle` | Purchases aren't allowed | Las compras no están permitidas | **SHIPPED** |
| `subscription.purchaseNotAllowedBody` | This device or store account restricts purchases. Check your store settings. | Este dispositivo o cuenta de la tienda restringe las compras. Revisa la configuración de la tienda. | **SHIPPED** |
| `subscription.restoreFailedTitle` | We couldn't restore purchases | No pudimos restaurar las compras | **SHIPPED** |
| `subscription.restoreFailedBody` | Try again in a moment. | Inténtalo de nuevo en un momento. | **SHIPPED** |
| `subscription.manageFailedTitle` | We couldn't open subscription settings | No pudimos abrir la configuración de la suscripción | **SHIPPED** |
| `subscription.manageFailedBody` | You can also manage your subscription in your store account settings. | También puedes administrar tu suscripción en la configuración de tu cuenta de la tienda. | **SHIPPED** |
| `subscription.sessionChangedTitle` | Please try again | Inténtalo de nuevo | **SHIPPED** |
| `subscription.sessionChangedBody` | Your session changed while this was in progress. If you already completed a purchase, Restore purchases brings it back. | Tu sesión cambió mientras esto estaba en curso. Si ya completaste una compra, Restaurar compras la recupera. | **SHIPPED** |

## Family total and catalogue arithmetic

- `subscription.*`: **68** keys; dashboard entry: **2** keys;
  **70** added in EN and ES with identical key sets.
- The catalogues held **1068** keys each before S-3 and hold **1138** each
  after it, asserted by `conflict-catalogue.spec.ts`.
- Every substitution token appears on both sides of every key, and every key is
  referenced literally by production source (`surface-coverage.spec.ts`).

## S-4 read-only access — 5 keys

Worded and wired by the ADR-P034 **S-4** in-repo candidate on 2026-10-01. These
keys render only in a configured native build, while the entitlement is
being checked or is inactive (`.ai/18_SCREEN_STATE_MATRICES.md` §14).
**SHIPPED here means present and wired in the candidate.** Enforcement is
dormant until provider activation.

- **Calm and factual.** `checking` reassures that saved data stays available.
  `read-only` states plainly what is paused (saving changes, syncing edits,
  resolving conflicts, new iCoach plans) and that saved data is safe. There is
  no urgency, no discount and no outcome claim.
- **One affordance.** *View subscription* opens `/subscription`. No other
  control is named.

| Key | EN | ES | Status |
|---|---|---|---|
| `subscription.accessCheckingTitle` | Checking your access | Comprobando tu acceso | **SHIPPED** |
| `subscription.accessCheckingBody` | Your saved data stays available while AppFitnessRD confirms your subscription. | Tus datos guardados siguen disponibles mientras AppFitnessRD confirma tu suscripción. | **SHIPPED** |
| `subscription.readOnlyTitle` | AppFitnessRD is in read-only mode | AppFitnessRD está en modo de solo lectura | **SHIPPED** |
| `subscription.readOnlyBody` | Your saved data is safe and available. Renew or restore your subscription to save changes, sync edits, resolve conflicts, or generate a new iCoach plan. | Tus datos guardados están seguros y disponibles. Renueva o restaura tu suscripción para guardar cambios, sincronizar ediciones, resolver conflictos o generar un plan nuevo de iCoach. | **SHIPPED** |
| `subscription.open` | View subscription | Ver suscripción | **SHIPPED** |

The catalogues held **1138** keys each before S-4 and hold **1143** each
after it (`conflict-catalogue.spec.ts`). The `subscription.*` family now
holds 73 keys.

---

# Deferred copy

| Area | Why no copy appears here |
|---|---|
| Password recovery | **No longer deferred — shipped.** PR #102 merged as `724a18e7`: the `forgot-password` / `reset-password` endpoints (`auth.controller.ts:107`, `:133`), the `/forgot-password` and `/reset-password` routes, and the EN/ES copy are all on `main`, and Production validation on **2026-09-02** exercised a real delivery end to end. This row previously read "TARGET in PR #102, not on `main`"; that is corrected. The shipped recovery copy is not re-tabulated here — this deck's scope is state copy, and recovery's is owned by FEATURE-011 Vertical 1. |
| Email verification | **All 23 keys above are now in the catalogues** in EN and ES (`mobile/src/shared/localization/resources/`), imported by **V2-D** and rendered by the `/verify-email` route and the dashboard reminder. The EN/ES *email* copy is a separate surface owned by V2-C and lives in `api/src/modules/mail/domain/email-verification.template.ts`, not in this deck. **Verification email is now sent** — this row previously read "No verification email is sent yet (V2-E)", which is corrected: **both V2-E halves passed 2026-09-04** and Production now attempts verification delivery for registrations (issuance stays best-effort; a mail failure is non-blocking, with resend available). Users therefore **do** reach the landing from a real link. **Deep-link completion remains a separate open V1 gate** — an emailed link still opens the Web portal, not the app. |
| Conflict resolution actions/screens | **No longer deferred — worded and shipped.** ADR-P030 **C-5** worded the `sync.conflicts.*` family in EN and ES; **C-6** added the keys and built the `/sync-conflicts` route and the dashboard button, so every key is `SHIPPED` (157 in the family, 1061/1061 catalogue parity); **C-7** verified the journeys end to end on 2026-09-15 and **BUG-012 is Done**. Conflict copy on the existing report-only surfaces stays reporting-only and is unchanged, and chosen-but-unsettled reuses the **Pending sync** tone rather than introducing a ninth state. |
| Trend-chart and weekly structure | Specified in `.ai/20_PROGRESS_NONVISUAL.md` (UX-3D), and implemented 2026-09-07. Its seven keys are worded above and are now **SHIPPED**; composition, accessibility structure and the no-nesting rule are not repeated here. |
| Bottom tabs | Deferred by ADR-P027; the non-binding map is not a copy target. |
| Dormant medical domain | Out of public V1 under ADR-P017. |

---

# Accessibility scope

This deck proves only that copy exists or has been specified.

- Existing `accessibilityLabel` and `accessibilityRole` props do not prove an
  announcement.
- Proposed `*Accessibility` strings are names, not verified screen-reader
  output.
- `aria-live="polite"` on FormField remains the limited ADR-P024 request; it
  does not apply automatically to state banners. *(Reconciled 2026-09-25,
  BUG-025: the ADR-P024 bounded extension adds the same polite request to
  error-tone `Banner`s only. It is a request, not a proven announcement, and
  other banner tones get none.)*
- Manual VoiceOver, TalkBack and browser-AT verification remains UX-4C and must
  be recorded per surface before any outcome is marked satisfied.

---

# Related documents

- `.ai/00_PROJECT.md` — wellness scope, bilingual delivery and decision order.
- `.ai/06_MOBILE.md` — localization, error handling and applicable-state rule.
- `.ai/08_UI_UX.md` — voice, bilingual layout, canonical states and component contracts.
- `.ai/11_BACKLOG.md` — FEATURE-010, BUG-007 through BUG-012.
- `.ai/12_DECISIONS.md` — ADR-P017, P019, P022–P027, **P030** (conflict resolution; C-5 owns §Conflict resolution).
- `.ai/17_PRODUCT_FLOWS.md` — flow intent and UX-3 sequencing.
- `.ai/18_SCREEN_STATE_MATRICES.md` — authoritative state applicability and triggers.

---

# AI Instructions

1. Read `.ai/18_SCREEN_STATE_MATRICES.md` before adding state copy. Never add
   copy for a state marked `n/a` without first authorizing the source-state
   change.
2. Preserve the exact SHIPPED / PROPOSED distinction. A specified key does not
   exist until it is present on `origin/main` in both catalogues and wired by a
   reachable surface.
3. Conflict **reporting** copy on the existing surfaces stays reporting-only.
   The resolution wording lives in one place — §Conflict resolution, authorized
   by ADR-P030 C-5 — and is entirely `PROPOSED`. Do not scatter resolution copy
   into other families, and do not describe those keys as shipped or reachable
   until C-6 has added them to both catalogues on `origin/main`.
4. Add EN and ES keys in the same change and verify exact key-set parity.
5. Do not claim an accessibility outcome before the UX-4C manual AT record.
