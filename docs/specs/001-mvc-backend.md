# Spec 001: MVC backend restructure

**Status:** Approved (2026-12-21)
**Date:** 2026-12-21
**Decision record:** [ADR 0001](../adr/0001-mvc-backend-structure.md)

## Problem

The course requires the backend to follow MVC visibly. Today `backend/src` is organised by area (`Account/`, `Exercise/`, `Routine/`, `Session/`, `Stats/`), and each area has only a Controller and a Service. The services mix three jobs: validation and business rules, raw SQL, and JSON shaping (camelCase keys, casts, date formats). There is no Model or View anyone could point to. SQL also sits outside the services: `MuscleGroupController` queries the database directly, and `TokenAuth` runs its own queries. `public/index.php` holds the route table and also builds every controller inside closures. A reviewer cannot see M, V and C.

Success means a reviewer opening `backend/src` sees `Controllers/`, `Models/` and `Views/` at once, and every class's role follows from its folder and name. The public API behaves byte-for-byte as before.

## Scope

### In

- New folder layout under `backend/src`: `Controllers/`, `Models/`, `Views/`, `Services/`. `Http/` and `Auth/` stay.
- Abstract `App\Models\Model` (holds `PDO $db` and a `query()` helper).
- Abstract `App\Controllers\Controller` (holds `TokenAuth`, with `user()` and `parseId()` helpers).
- One model per area, a `UserModel` for the `users` table, and a `TokenModel` for `auth_tokens`.
- One static View class per area.
- Services only where business rules exist.
- Routes split out of `public/index.php` into `backend/routes/api.php`, and controller construction moved into `App\Http\ControllerFactory`.
- `Router` dispatches to `[ControllerClass, action]` pairs.
- The Dockerfile copies `routes/`.
- The old area folders (`src/Account`, `src/Exercise`, `src/Routine`, `src/Session`, `src/Stats`) are removed once they are empty.
- Docs: AGENTS.md (Layout and Layers), `docs/project-reference.md` §5 architecture sentence, README layout block, `docs/verification.md` evidence entry, and ADR 0001 (written).

### Out

- Any change to endpoints (other than the strict exercise-id rule in Resolved Decisions), request or response bodies, status codes, headers, error messages or `docs/api/openapi.yaml`.
- Any frontend change.
- Any database schema, migration or seed change.
- New features, new validation rules, or fixes to behaviour found along the way (these are recorded as follow-ups, not fixed here).
- DI containers, frameworks, Composer packages, generic CRUD or repository base classes.
- Automated tests of any kind (AGENTS.md rule).
- Renaming `Session*` to `WorkoutSession*`.

## Architecture (the "domain model" of this change)

### Request flow

```
public/index.php
  → bootstrap.php (autoload, config, error handler)
  → Router built from routes/api.php
  → match route → ControllerFactory::make(ControllerClass) → $controller->action(Request, ...params)
        Controller: authenticate, parse ids/query, call Service (or Model directly when no rules)
        Service:    validate, apply rules, own transactions, call one or more Models
        Model:      SQL only, returns plain rows (snake_case arrays) / scalars
        Controller: pass rows through View → Response::json / Response::noContent
```

### Layer rules

| Layer | Lives in | May call | Must not |
|---|---|---|---|
| Route table | `backend/routes/api.php` | nothing; returns an array of `[method, path, ControllerClass::class, action]` | build objects or touch the database |
| ControllerFactory | `src/Http/ControllerFactory.php` | constructors of controllers, services, models and `TokenAuth`; the `database()` helper | hold routes |
| Controller | `src/Controllers/` | Services, Models (only where the area has no service), Views, `Response`, `Request` | run SQL, build JSON shapes by hand |
| Service | `src/Services/` | Models, `Validator`, `ApiException`; transactions on the shared PDO | run SQL directly, shape JSON, read `Request` |
| Model | `src/Models/` | `$this->query()` / PDO | validate input, throw business errors, shape JSON, start or commit transactions |
| View | `src/Views/` | nothing (pure static functions) | touch the database, throw HTTP errors |

`TokenAuth` (`src/Auth/`) stays infrastructure: it parses and hashes the bearer header and calls `TokenModel`.

### Class map

| Area | Controller | Service | Model(s) | View |
|---|---|---|---|---|
| Account | `AccountController` | `AccountService` (register, login, updateName, changePassword, password hashing rules) | `UserModel` | `AccountView` |
| Auth | (via `AccountController` and the base `Controller`) | — | `TokenModel` | — |
| Muscle groups | `MuscleGroupController` | — (no rules) | `MuscleGroupModel` | `MuscleGroupView` |
| Exercise | `ExerciseController` | `ExerciseService` | `ExerciseModel` (includes `lockAvailable`, shared with routines and sessions) | `ExerciseView` |
| Routine | `RoutineController` | `RoutineService` | `RoutineModel`, `ExerciseModel` | `RoutineView` |
| Session | `SessionController` | `SessionService` | `SessionModel`, `ExerciseModel` | `SessionView` |
| Stats | `StatsController` | `StatsService` (date-range validation, empty-week filling) | `StatsModel` | `StatsView` |

Namespaces: `App\Controllers`, `App\Services`, `App\Models`, `App\Views`, `App\Http`, `App\Auth`.

### Base classes

- `abstract class Model`: `__construct(protected readonly PDO $db)`, `protected function query(string $sql, array $params = []): PDOStatement`. No other methods.
- `abstract class Controller`: `__construct(protected readonly TokenAuth $auth)`, `protected function user(Request $request): array` and `protected function parseId(string $id, string $notFoundMessage): int`.

### Routine pilot method split (the pattern the other areas follow)

- `RoutineModel`: `listForOwner($owner)`, `detailRows($owner, $id)` (flat joined rows), `lockForOwner($owner, $id): bool`, `insert($owner, $name, $description): int`, `update($id, $name, $description)`, `deleteExercises($id)`, `insertExercises($id, $exercises)`, `deleteForOwner($owner, $id): bool`.
- `ExerciseModel::lockAvailable($owner, $ids): array` (takes the `FOR SHARE` lock; returns available ids).
- `RoutineService`:
  - `list` returns rows.
  - `show` returns rows and throws `not_found` when there are none.
  - `save` runs the transaction, the validation (unchanged messages and paths) and the model calls, and returns the detail rows.
  - `delete`.
- `RoutineView`: `list(array $rows)`, `detail(int $id, array $rows)` (groups flat rows into exercises → sets; applies casts and camelCase).
- `RoutineController`: `Response::json(RoutineView::detail(...))`, etc.

The exact method names for the other areas are settled when each area is converted. They follow the same split and are reported in the area's review.

## API Contract

No change, apart from the strict exercise-id rule in Resolved Decisions. Every route currently listed in `public/index.php` keeps its method, path, status codes, headers (`Cache-Control: no-store`, `WWW-Authenticate: Bearer` on 401), JSON keys, value types, number formats and error messages:

`POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET|PATCH /api/account`, `PUT /api/account/password`, `GET /api/muscle-groups`, `GET|POST /api/exercises`, `GET|PUT|DELETE /api/exercises/{id}`, `GET|POST /api/routines`, `GET|PUT|DELETE /api/routines/{id}`, `GET|POST /api/sessions`, `GET|PUT|DELETE /api/sessions/{id}`, `GET /api/stats`, `GET /api/records`.

`docs/api/openapi.yaml` is not modified.

## Authorization

Unchanged. Missing or invalid token → 401. Another user's resource → 404. Editing a shared system exercise → 403. Ownership checks stay in the same SQL `WHERE owner_id = …` clauses, which now live in the models, and the base `Controller::user()` replaces direct `requireUser` calls without changing their behaviour.

## Edge Cases & Failure Modes

1. **Unknown route with the database down** must still return 404, not 503. The factory builds the controller (and connects to the DB) only after a route matches, which matches today's lazy behaviour.
2. **Database unreachable on a matched route** still returns 503 with the generic message, through the existing exception handler.
3. **Transactions**: every multi-record write (routine save, session create and update, exercise save and delete) stays inside one service-owned transaction, with rollback on any `Throwable`. Models must never begin or commit transactions.
4. **Lock order and lock types are unchanged**: `FOR UPDATE` on the parent row before child writes, `FOR SHARE` on exercises in ascending id order.
5. **Validation order and messages are unchanged.** That includes the routine rule that a missing or not-found routine returns 404 *before* the body is read, and the lazy body read (`callable $readInput`) that keeps that order. Sessions keep today's order: the controller reads the body first, so malformed JSON returns 400 even when the session is missing, and the 404 ownership check runs before body validation.
6. **Id parsing**: `Controller::parseId` uses the strict rule for every area (see Resolved Decisions). Exercise ids such as `+5` or ` 5` now return 404, the same as routines and sessions do today.
7. **The Exercise list query-parameter checks** (`search`, `muscleGroupId`) currently sit in `ExerciseController`. They move into `ExerciseService::list` with the same field names and messages.
8. **JSON number shapes**: weights stay JSON numbers via `(float)`, counts via `(int)`, and timestamps via `DATE_ATOM`. A View must reproduce each cast exactly as today.
9. **Empty JSON objects**: wherever today's code emits `(object) []` (e.g. `fields`), the output stays an object, not `[]`.

## Non-Functional Requirements

- The number of queries per request does not increase for any endpoint.
- Latency stays within the existing NFR-04 evidence (p95 well under 2 s locally). No new measurement is required unless the query count changes.
- PHP 8.3, `declare(strict_types=1)`, `final` on concrete classes, readonly constructor promotion, matching the current code style.
- Comments follow AGENTS.md: sparse, explaining *why*, with no requirement IDs, "TODO" or "for now".

## Integrations

- Frontend (`frontend/src/api/*`): unaffected; the contract does not change.
- Docker: `backend/Dockerfile` gains `COPY routes/ /var/www/html/routes/`. `apache.conf`, `entrypoint.sh` and `bin/migrate.php` are unchanged (`migrate.php` uses `database()` from bootstrap, which stays).
- Apidog / OpenAPI: unchanged.

## Verification approach (no automated tests)

1. **Before any code change**, a curl script kept in the session scratchpad (never committed) records the status line, the relevant headers and the body of every endpoint across valid, invalid (422), unauthorized (401), not-found / other-user (404), forbidden (403) and conflict (409) cases. It uses fresh users created by the script. Volatile values (ids, tokens, timestamps) are normalised.
2. After each area is converted, the script runs again and is diffed against the baseline. The diff must be empty.
3. AGENTS.md gates: `docker compose up -d --build`, `docker compose ps`, `php -l` across the container, and `npm run build` plus `npm run lint` in `frontend/`.
4. The final run is recorded in `docs/verification.md`.

## Rollout

1. Record the baseline (no code changes yet).
2. Add the shared pieces: `Model`, `Controller`, `TokenModel`, `UserModel` (only the queries `TokenAuth` needs at this point), `MuscleGroupModel` + `MuscleGroupView` + moved `MuscleGroupController`, `ExerciseModel::lockAvailable`, `routes/api.php`, `ControllerFactory`, router dispatch to `[class, action]`, and the Dockerfile `COPY`. Areas not yet converted are wired through the factory in their old namespaces.
3. **Pilot:** convert Routine end to end. Run the gates and the diff, then **stop for the developer's review**.
4. After approval, convert Exercise, Session, Account and Stats, with a gate and diff after each.
5. Remove the empty old folders. Update AGENTS.md, project-reference §5, the README and `docs/verification.md`.
6. No `git add` or `git commit`; the orchestrator commits, referencing "spec 001".

## Acceptance Criteria

- **AC-1** Given the restructured backend, when listing `backend/src`, then it contains exactly `Auth/`, `Controllers/`, `Http/`, `Models/`, `Services/`, `Views/` and `bootstrap.php`. The old area folders are gone.
- **AC-2** Given any file in `src/Controllers`, `src/Services` or `src/Views`, when searched for SQL keywords (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) or `->prepare(` / `->query(` on PDO, then there are no matches. All SQL is in `src/Models`.
- **AC-3** Given any file in `src/Models`, when searched, then it contains no `beginTransaction`, `commit`, `rollBack`, `ApiException` or `Validator` usage.
- **AC-4** Given any file in `src/Views`, when inspected, then every method is `public static`, and none of them references `PDO`, `Model`, `Request` or `ApiException`.
- **AC-5** Given `public/index.php`, when read, then it only requires the bootstrap, builds the `Router` from `routes/api.php`, and dispatches. It contains no route definitions and no `new …Controller`.
- **AC-6** Given `backend/routes/api.php`, when read, then it returns an array of `[method, path, ControllerClass::class, action]` entries covering every route listed in the API Contract, and nothing else.
- **AC-7** Given `ControllerFactory`, when asked for each controller class in the route table, then it returns a fully built instance. When asked for an unknown class, it throws, which the existing handler turns into a 500.
- **AC-8** Given the baseline recorded before step 2, when the full curl script runs after each converted area and after the final step, then the normalised diff is empty, apart from the exercise-id cases expected under Resolved Decisions.
- **AC-9** Given the database container is stopped, when `GET /api/nope` is requested, then the response is 404 `not_found`. When `POST /api/auth/login` is requested, then the response is 503 with the generic message.
- **AC-10** Given a routine save whose body fails validation, when the request completes, then no partial rows exist (the transaction rolled back), exactly as in the baseline.
- **AC-11** Given the AGENTS.md gates, when run, then they all pass (stack healthy, `php -l` clean, frontend build and lint with zero errors).
- **AC-12** Given AGENTS.md, `docs/project-reference.md` §5 and the README, when read, then they describe the Controller → Service → Model / View layering and the new layout, and ADR 0001 is linked from AGENTS.md.
- **AC-13** Given the Routine pilot is complete, when step 3 ends, then work stops and no other area is converted until the developer approves.

## Deferred Decisions

| Decision | Chosen fallback | Revisit trigger |
|---|---|---|
| Exact model, service and view method names for Exercise, Session, Account and Stats | Follow the Routine pattern; report the split in each area's review | Developer review of each area |
| Session's exercise-availability variant (also returns `deleted_at` and keeps already-linked exercises) | A second `ExerciseModel` method or a parameter, chosen during the Session conversion | Session conversion |
| Behaviour quirks found during the move | Preserve them; list them as follow-ups in the final report | After AC-8 passes |

## Open Questions

None.

## Resolved Decisions

- **Id parsing (was Open Question 1):** one strict rule everywhere. `Controller::parseId` accepts only `^[1-9][0-9]*$` up to 2147483647, and anything else returns 404 with the area's not-found message. This is the single deliberate exception to "no API change": `/api/exercises/{id}` stops accepting forms such as `+5` or ids padded with whitespace. The baseline diff (AC-8) is expected to differ only in the exercise cases that cover those forms.
- **Session update order (found during implementation, 2026-12-21):** the spec first said sessions return 404 before reading the body, like routines. Today's session code reads the body first, so `PUT /api/sessions/{id}` on a missing session with malformed JSON returns 400. The developer chose to keep 400 (no API change), and Edge Case 5 was corrected.
