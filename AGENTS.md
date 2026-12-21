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

## Design (UI) — "athletics results sheet"

Operate-mode product UI: standard MUI components and navigation; the world contributes only type, palette, density and one signature move. Tokens live in `frontend/src/theme/` and nowhere else (no hard-coded colors in components).

- Ground: cool white "results paper" (`#F7F8FA` page, `#FFFFFF` surfaces); one tonal neutral ramp (slate, e.g. 50–900) is the only neutral scale. Ink near-black `#14171C`; secondary text from the ramp with ≥4.5:1 contrast.
- Shell: deep "Berlin track blue" `#1B3F8F` (primary) for the app bar / navigation rail; white text on it. Primary buttons use it.
- Lane yellow `#F5C400` (with dark ink text on it) is reserved for: personal-record "PB" marks and the rest-timer timing board. Never decoration.
- Muscle groups each own one muted ink (defined in theme as a map) used only for small tags/chips.
- State colors: error red, success green, warning amber — only where they carry meaning; never color as the only signal (pair with icon/text).
- Type: one workhorse sans ("Inter Tight" or system-ui stack via @fontsource — self-hosted, no Google Fonts CDN). Fixed rem scale ratio ~1.2. **All numbers use tabular lining figures** (`font-variant-numeric: tabular-nums`). Column heads in small uppercase with slight letter-spacing (results-sheet style).
- Data presented as results-sheet tables/lists: 1px hairline row rules, dense but ≥44px touch targets on phone. Avoid card grids of icon+heading+text; no nested cards; no gradient text, no glassmorphism, no colored thick left borders, no eyebrow labels above headings, no emoji as icons (use @mui/icons-material).
- Layout: phone-first. Phone: top app bar + bottom navigation (Workout, Library, Routines, History, Stats; Account in app bar menu). ≥900px: permanent left navigation rail in track blue.
- Signature move: the rest timer is a trackside timing board — sticky bar on the live workout screen, huge tabular seconds on lane yellow/ink, -15s/+15s, skip; when it reaches zero it holds a "Rest done" state (and in-app Snackbar/Alert) until the user acknowledges it.
- Every form: required fields marked, field-level errors from API `fields`, disabled+loading submit, success Snackbar. Every list: skeleton loading, error state with retry, empty state that tells the user what to do next. Deletions behind a ConfirmDialog.
- Theme browser surfaces: focus-visible rings in primary, `::selection` tint, scrollbar color.
