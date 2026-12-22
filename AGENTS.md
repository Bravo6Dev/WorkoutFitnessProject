# AGENTS.md — Workout Log & Fitness Tracker

Authoritative requirements: `docs/workout-srs.md` (SRS v1.1). Summary/decisions: `docs/project-reference.md`. If they conflict, the SRS wins. Implement only SRS scope; never add out-of-scope features (see project-reference §3).

## Hard rules

- **No automated tests.** Do not write unit, integration, E2E, or any test files/frameworks (no PHPUnit, Vitest, Jest, Playwright). Verify by running the app and calling the API (curl) instead.
- **Backend is native PHP 8.3** — no Laravel or any other application framework, no Laravel components (no Eloquent/Illuminate). Use PDO with prepared statements. No Composer dependencies are needed; use a small PSR-4-style `spl_autoload_register` in `backend/src/bootstrap.php`.
- Keep it simple: no Clean Architecture/CQRS/generic repositories/DI containers. Controllers call services for rules and transactions, or models directly when no rules apply. Models own application SQL and return plain rows or scalars. Controllers pass results to static, pure views for JSON shaping. See [ADR 0001](docs/adr/0001-mvc-backend-structure.md).
- Do not run `git add` / `git commit`. The orchestrator commits.
- Do not put requirement IDs, "sprint", "MVP", "for now", or "TODO" in code comments. Comments explain *why*, sparingly.

## Layout

```
docker-compose.yml          db (postgres:16, named volume), api (php:8.3-apache + pdo_pgsql), web (nginx serving built frontend, proxies /api to api)
backend/
  public/index.php          front controller (bootstrap and dispatch)
  routes/api.php            API route table (method, path, controller, action)
  src/bootstrap.php         autoloader, config from env, error handling
  src/Controllers/          authenticate, parse requests, call services or models, send responses
  src/Services/             validation, business rules, transactions (only where rules exist)
  src/Models/               models by area (e.g. Account uses UserModel and TokenModel), plain rows or scalars, shared base Model::query
  src/Views/                static, pure JSON response shapers
  src/Http/                 Router, ControllerFactory, Request, Response, ApiException, Validator
  src/Auth/                 token auth (bearer tokens, sha256-hashed in DB)
  database/migrations/*.sql ordered SQL migrations applied by bin/migrate.php at container start (schema_migrations table)
  database/seeds/*.sql      idempotent seed data (muscle groups, shared exercises)
  bin/migrate.php
frontend/                   Vite + React 18 + TypeScript (strict) + MUI v6 + react-router v6 + @mui/x-charts
  src/api/                  fetch client (bearer token from localStorage, JSON, typed errors) + one module per area
  src/theme/                MUI theme = the design tokens (see Design)
  src/components/           shared UI (AppShell, ConfirmDialog, EmptyState, PageHeader, FormErrors…)
  src/features/<area>/      pages and area components
docs/api/openapi.yaml       OpenAPI 3.1 contract for Apidog import — update it whenever an endpoint changes
```

## API conventions

- Base path `/api`. JSON in/out. Auth: `Authorization: Bearer <token>`. Missing/invalid token → 401. Accessing another user's resource → 404 (do not reveal existence). Editing a shared system exercise → 403.
- Error body: `{"error": {"code": "validation_error"|"unauthorized"|"forbidden"|"not_found"|"conflict"|"server_error", "message": "Human readable", "fields": {"fieldPath": "message"}}}`. Validation → 422 with `fields` (nested paths like `exercises.0.sets.2.reps`). Never leak SQL, stack traces or paths; log them with `error_log`.
- DB unreachable or any unexpected exception → 503/500 with a generic message; never report success when a write failed. Multi-record writes run inside a PDO transaction.
- Server-side validation is authoritative; trim text before validating; lengths counted with `mb_strlen`.
- Dates are `YYYY-MM-DD` strings; weights are decimals (NUMERIC(7,2)) serialized as JSON numbers.
- camelCase JSON keys; snake_case DB columns.

## Gates (run before finishing; all must pass)

```
docker compose up -d --build            # stack must start; api runs migrations on boot
docker compose ps                        # db, api, web healthy/running
docker compose exec -T api sh -c 'for f in $(find /var/www/html -name "*.php"); do php -l "$f" >/dev/null || exit 1; done'
cd frontend && npm run build             # tsc --noEmit + vite build, zero errors
cd frontend && npm run lint              # eslint, zero errors
curl smoke checks of every endpoint you add/change, via http://localhost:8088/api (valid + invalid + unauthorized cases)
```

App URL: http://localhost:8088 (web). Postgres exposed on 5434 for local inspection.

## Design (UI): dark athletic minimalist

Operate-mode product UI on re-themed MUI. Full system: [DESIGN.md](DESIGN.md). Decisions: [ADR 0002](docs/adr/0002-dark-athletic-redesign.md), [ADR 0003](docs/adr/0003-bundled-exercise-imagery.md). Tokens live in `frontend/src/theme/` and nowhere else (no hard-coded colors in components).

- Dark only. Three tonal steps: ground `#0D0F12` (`background.default`), surface `#171A1F` (`background.paper`), raised `#20242B` (`background.raised`). Text `#F5F7FA`, secondary `#9CA3AF`, hairlines `#2A2E35`, control outlines `#6B7280`.
- Lime `#C4F948` (`primary.main`, dark ink on it) means action or progress: the primary button, active navigation, completed sets, progress and chart data, focus, the rest timer. Never decoration. One lime button per view region.
- Gold `#F5B83D` (`record.main`) marks personal records only.
- Muscle groups use neutral tags. Semantic colors always come with an icon or text; color is never the only signal.
- Type: Inter (self-hosted via `@fontsource-variable/inter`), fixed rem sizes from the theme, tabular figures everywhere, sentence case everywhere.
- Containers use the `surface` token (surface color, 16px radius, no border or shadow). Controls and set rows are 12px, tags are pills, rows inside a surface are square with hairlines between them. No nested surfaces, card grids, gradients, glass, glows or eyebrow labels.
- Icons: `lucide-react` only, 1.75 stroke, 20px inline and 24px in navigation (sizes come from the theme). No emoji icons.
- Layout: phone-first, 8px spacing, touch targets ≥44px. Phone: bottom navigation (Workout, Library, Routines, History, Stats) with Account in the page header menu. ≥900px: slim 88px left rail. Anything fixed to the bottom offsets by `dockHeight`.
- A running workout stays reachable from every tab through the resume bar.
- Motion is brief feedback (≤240ms, ease-out) and is removed under `prefers-reduced-motion`.
- UI copy says "workout", never "session"; "personal record" in full, "PB" only on the badge. Terms: [GLOSSARY.md](GLOSSARY.md).
- Every form: required fields marked, field-level errors from API `fields`, disabled+loading submit, success Snackbar. Every list: skeleton loading, error state with retry, empty state that tells the user what to do next. Removing a set, or an exercise from a routine being edited, happens at once with an Undo snackbar; deleting library exercises, routines or workouts, removing an exercise from a workout, and discarding a workout or unsaved routine or workout edits confirm in a ConfirmDialog.
