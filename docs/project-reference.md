# Project Reference — Workout Log & Fitness Tracker

## 1. Purpose and source of truth

Build a complete, usable fitness-tracking web application for two university courses: Web Design and Software Testing. This is an academic project, not an enterprise production platform. Prioritize correct behavior, a polished interface, simplicity, and demonstrable test coverage.

The approved **Workout_SRS.pdf (v1.1)** is the authoritative requirements specification. Keep it in the repository (preferably `docs/Workout_SRS.pdf`). Read all six pages before implementation. This reference summarizes the scope and engineering decisions; it does not replace any SRS requirement. In case of conflict, follow the SRS. Preserve requirement IDs for verification. Do not silently change the requirements or invent product features.

## 2. Fixed technology stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, MUI |
| Backend | Native PHP (no application framework) |
| Database | PostgreSQL |
| Communication | REST API |
| Runtime | Docker and Docker Compose |
| API documentation | Apidog |
| Version control | Git / GitHub |

Supporting libraries, versions, build tools, testing tools and database implementation details are delegated to the implementing agent, provided they remain compatible with this stack. Keep the frontend independent of PHP internals through the REST contract.

## 3. Functional scope

Implement all 92 functional requirements, plus the interface, data and non-functional requirements in the SRS (118 numbered requirements in total, including four assumptions).

| Area | SRS IDs | Scope |
|---|---|---|
| Accounts | AUTH-01–12 | Registration, login, logout, name and password changes, ownership |
| Exercise library | EX-01–15 | Shared read-only exercises, personal exercises, muscle groups, search, editing and deletion |
| Routines | RTN-01–12 | Reusable personal templates, ordered exercises and target sets, weights, reps and rest duration |
| Workout execution | SES-01–17 | Start from routine or scratch, record actual sets, finish or cancel |
| Rest timer | TMR-01–08 | Countdown after completing a set, skip/stop, adjust duration, in-app notification |
| Session history | HIS-01–07 | List, inspect, edit and delete saved sessions |
| Records and volume | PR-01–11 | Best weight, best repetitions, best single-set volume, aggregate volume |
| Statistics | STAT-01–10 | Date filters, totals, weekly charts, exercise progress and all-time records |

### Out of scope

Nutrition plans, automated coaching, AI features, fitness-device integrations, social features, subscriptions, administrative roles/permissions, SMS/email services, phone verification, phone-number changes, password recovery, account deletion, external sign-in, and restoring deleted exercises. Do not add these or unrelated product features.

## 4. Core business rules

### Accounts and isolation

- Register using name, local phone number, password and confirmation (all required). Phone: exactly 10 digits beginning with `09`; unique; no international format. Trim names; length 2–100 characters. Password length 8–64 characters; confirmation must match.
- Authenticate using phone and password. Logout invalidates the current authentication session. Password changes require the correct current password and a different valid new password; the old password must no longer authenticate.
- All personal resources and statistics are restricted to their owner. Enforce authentication and authorization on the backend, not just in the UI. Shared system exercises are read-only.

### Exercise library

- Seed a predefined muscle-group list and shared exercise catalog. Personal exercise name and muscle group are mandatory; description is optional (max 500 characters). Trim names; length 2–100 characters. Active exercise names must be unique within the user's available library, ignoring English letter case; different users may use the same personal name.
- Reject deletion while an exercise belongs to any routine. After confirmation, hard-delete an unreferenced personal exercise; soft-delete one referenced by historical sessions. Preserve its historical relationships and visibility in those sessions. It cannot be selected for new additions, even when editing a historical session. Existing historical sets may still be edited or removed.
- A new exercise with a previously deleted name is a separate identity; never merge their results.

### Routines and workouts

- An exercise defines what the movement is. A routine is a reusable template; it is not a completed workout. Each routine contains 1–50 distinct exercises, each with 1–50 ordered target sets (individual target weight and reps) and a rest duration. Routine name is mandatory; description optional. Support reordering exercises and sets.
- Starting a routine immediately prepares the workout; do not require manual session creation. Also support starting from scratch. Copy targets into the working workout and keep actual performance independent of the original routine. Editing or deleting a routine must not change historical sessions or delete library exercises.
- During a workout, allow adding/removing available exercises and sets, editing actual weight/reps and marking sets complete. Maximum 50 distinct exercises and 50 sets per exercise. Weight: 0–1000 kg inclusive, at most two decimal places. Reps: integer 1–100 inclusive. Reject missing or nonnumeric values for saved sets.
- Finish requires at least one completed set. Save automatically on finish, including only completed sets and their exercises; every saved exercise has at least one completed set. Cancel saves no session or results. Preserve exercise and set order.
- Use the routine name automatically when starting from a routine. Session name length: 2–100 characters. Session date defaults to today; past dates have no time limit, future and empty dates are rejected. Multiple sessions on the same day are allowed. Optional notes: max 1000 characters. Trim applicable text before validation. Reject invalid saves without losing valid input.

### Rest timer

- Per-exercise rest duration: 0–600 seconds, default 120. Automatically start countdown on set completion when duration is positive; zero disables automatic start. Show remaining time and an in-app alert at completion. Support skipping/stopping and adjusting the duration during training without changing the original routine. Rest duration does not contribute to performance or records.

### History and calculations

- Show sessions newest first by session date, with full details and an explicit empty state. Allow edits without a time restriction under the same saved-session rules; preserve previous persisted data if validation or saving fails. Confirm permanent session deletion; delete its associations and sets, not library exercises.
- Set volume = actual weight × actual repetitions. Sum set volumes for exercise volume, exercise volumes for session volume, and session volumes for period volume. Zero-weight sets contribute zero volume but count toward sets and repetitions. Display kg with up to two decimal places as needed.
- For each user and exercise identity, calculate all-time best weight, best repetitions and best single-set volume independently from saved actual sets only. On ties show the earliest session date achieving the record. No recorded sets means no results, not zero records.
- Statistics: totals of sessions, sets, reps and volume; weekly session-count and volume charts; exercise maximum weight and volume progression by session date. Filters: last 7/30/90 days, custom range, all history; default last 30 days. Include both boundary dates and use session date, not entry date. Empty periods show zero totals and empty charts. All-time records remain independent of the selected filter.
- Recalculate results after session creation, edit or deletion. Include historical sets from deleted exercises without merging their identity with new exercises. Never count targets, incomplete sets, cancelled workouts or rejected data.

## 5. Data, architecture and security

Follow SRS §3.4 logical data requirements: User, Muscle Group, Exercise, Routine, Routine Exercise, Routine Set, Workout Session, Session Exercise and Workout Set. Physical tables, identifiers, relationships, constraints and migration strategy are implementation decisions.

Keep the system simple and maintainable. PHP controllers call services for validation, business rules and transactions, or call models directly where no rules apply. Models own SQL and return plain rows or scalars. Controllers pass results to views that shape JSON responses. Do not introduce Clean Architecture, CQRS, microservices, generic repositories, custom frameworks or other enterprise patterns merely for their own sake. Use straightforward PHP and the simplest suitable structure.

Hash passwords securely; use parameterized database queries; validate input server-side; enforce record ownership and protect authentication credentials. Ensure atomic multi-record writes and durable PostgreSQL storage across restarts. Return clear errors without leaking sensitive or internal details; do not report success when database operations fail. Follow all UI-01–06, API-01–03, DB-01–02, NFR-01–11 and DATA-01–04 requirements. The SRS performance target is 95% of requests within two seconds under normal conditions; record the conditions used to verify it rather than claiming an unmeasured result.

## 6. UI and UX

Deliver a cohesive, responsive web application with MUI, suitable for desktop, tablet and phone, supporting Chrome, Edge and Firefox. Make registration/login, account, exercise library, routines, workout execution, history and statistics easy to navigate. Provide clear required/optional fields, field-level validation, feedback, loading/error/empty states as appropriate, and confirmation before deleting exercises or sessions. Show statistics with readable charts and date filters.

Visual identity, colors, layouts, navigation pattern and supporting UI libraries are delegated decisions. The SRS does not mandate a UI language or theme; choose a consistent approach appropriate for the academic audience. Do not add product features solely for visual polish.

## 7. Testing and academic delivery

Testing is a core deliverable, not an optional cleanup task. Develop incrementally and verify each functional area as it is built. The agent chooses suitable test tools and test organization; no specific test framework, test count or coverage percentage is mandated here.

- Test business rules independently of the UI, plus API/database integration and representative browser workflows.
- Cover valid/invalid input, boundary values, equivalence classes, ownership, deletion rules, workout completion/cancellation, transaction failures, timer behavior, history preservation, calculations, date ranges and empty states.
- Maintain concise test documentation with requirement IDs, preconditions, inputs/steps, expected results and actual results/status. Include a test plan, test cases, requirements traceability and a final test report in whatever simple format is practical.
- Run the actual tests; distinguish passed, failed, skipped and unexecuted checks. Never fabricate results or treat generated tests as evidence that they passed. Keep code and tests understandable enough for a university demonstration and discussion.

## 8. Agent autonomy and completion

**Strict requirements. Flexible implementation.** Use controlled vibe coding. The agent owns the implementation approach, database schema, folder structure, UI design, libraries, API route design, development order, tests and supporting documentation. Choose reasonable defaults for unspecified technical details and record material assumptions concisely. Escalate genuine requirements conflicts or decisions that change the agreed scope, not routine implementation choices.

No mandatory separate DESIGN.md or AGENTS.md, detailed ticket breakdown, per-feature PR workflow, heavyweight planning ceremony or production-grade deployment pipeline. Work incrementally without requiring human approval at each step. Preserve the SRS and this reference; do not rewrite the approved scope to match the implementation.

The project is done when all SRS requirements are implemented and traceable; the application runs locally with Docker Compose and persistent PostgreSQL data; shared exercise data is available; primary workflows work end to end; API documentation is available in Apidog (or a clearly identified importable contract if access is unavailable); testing evidence and known limitations are documented; and the README provides reproducible setup, usage and test instructions. Report unresolved requirements and unverified checks explicitly.
