# Workout Log & Fitness Tracker

Workout Log & Fitness Tracker is a web application for planning workouts, recording actual sets, and reviewing training history and results. It serves the Web Design and Software Testing courses. The [SRS v1.1](docs/workout-srs.md) is authoritative.

## Features

- **Accounts:** Register with a local phone number, sign in and out, and change your name or password.
- **Exercise library:** Search and filter shared and personal exercises. Shared exercises are read-only. Removing a personal exercise used in saved workouts preserves its history; routine references block deletion.
- **Routines:** Create, edit, reorder, and delete templates with target weights, reps, and per-exercise rest durations.
- **Workouts:** Start from scratch or from a routine, work through one exercise at a time, mark actual sets complete, and use the rest timer. Removing a set can be undone. Finishing saves only completed sets and shows a summary with personal records; discarding throws the workout away.
- **History:** View saved workouts newest first, edit them, or delete them after confirmation.
- **Statistics:** Review period totals, weekly charts, progress by exercise, and all-time personal records for weight, reps, and set volume.

## Artwork credits

- Exercise illustrations are adapted from [Everkinetic](https://github.com/everkinetic/data), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). They were recoloured, cropped and had their background removed; the adapted files in `frontend/public/illustrations/` are shared under the same licence.
- The muscle figure uses path data from MuscleMap (`@musclemap/assets`), MIT, © 2026 Jsplice / MuscleMap contributors.

Full notices: [THIRD-PARTY.md](frontend/public/illustrations/THIRD-PARTY.md).

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, TypeScript, MUI 6, MUI X Charts, React Router 6, Vite 6 |
| API | Native PHP 8.3 on Apache, with PDO PostgreSQL and no application framework |
| Database | PostgreSQL 16 |
| Local runtime | Docker Compose v2; Nginx serves the built frontend and proxies `/api` |

## Quick start

Install Docker Desktop or Docker Engine with Compose v2. With Docker running, execute from the repository root:

```sh
docker compose up -d --build
docker compose ps
```

Open `http://localhost:8088` and register an account. Allow extra time on the first build for image downloads, dependency installation, and frontend compilation.

### Configuration

Set these variables in your shell or a local `.env` beside `docker-compose.yml`. The host ports were chosen to avoid common conflicts.

| Variable | Default | Purpose |
| --- | --- | --- |
| `WEB_PORT` | `8088` | Host port mapped to Nginx port `80` |
| `DB_PORT_HOST` | `5434` | Host port mapped to PostgreSQL port `5432` |
| `DB_NAME` | `workout` | Database name |
| `DB_USER` | `workout` | Database user |
| `DB_PASSWORD` | `workout` | Database password (local default) |
| `APP_TIMEZONE` | `Asia/Damascus` | PHP timezone used for server-side date rules |

From a PostgreSQL client on the host, connect to `localhost:5434`, with database, user, and password all set to `workout` by default. Use the configured values if overridden. Inside Compose the API connects to `db:5432`; changing the host port does not change that connection. Changing database initialization variables does not reinitialize an existing volume.

### Database startup and persistence

On API startup, `backend/docker/entrypoint.sh` waits for PostgreSQL and runs `backend/bin/migrate.php` before starting Apache. The runner applies pending SQL migrations, records their filenames in `schema_migrations`, and reruns the idempotent seed of 12 muscle groups and 40 shared exercises.

PostgreSQL stores data in the named volume `pgdata`. `docker compose down` keeps it. `docker compose down -v` **deletes it and all saved database data**.

### Local frontend development

The container build uses Node.js 20. With Node.js and npm installed locally, run:

```sh
cd frontend && npm install && npm run dev
```

`frontend/vite.config.ts` configures only the React plugin, not an `/api` proxy. The frontend sends requests to `/api` on its own origin. API-backed flows require the running stack **and** same-origin forwarding to its web port; starting the stack alone does not route Vite's requests. To run the full app without additional proxy setup, use `http://localhost:8088`.

## Project structure

```text
docker-compose.yml            Local services and database volume
backend/
  public/index.php            API bootstrap and dispatch
  routes/api.php              API route table
  src/Controllers/            Request and response handling
  src/Services/               Validation, business rules, and transactions
  src/Models/                 SQL queries and plain rows
  src/Views/                  Static JSON response shapers
  src/Http/                   Router, controller factory, and HTTP helpers
  src/Auth/                   Bearer token authentication
  bin/migrate.php             Migration and seed runner
  database/                   SQL migrations and seed data
frontend/
  src/features/               Screens and feature components
  src/api/                    REST client and endpoint modules
  nginx.conf                  SPA serving and /api proxy
docs/
  workout-srs.md              Authoritative requirements
  project-reference.md        Project context and decisions
  api/openapi.yaml            Importable API contract
  traceability.md             Requirements, source paths, and manual checks
  verification.md             Executed checks and verification limits
```

## API

Paths are relative to `http://localhost:8088/api`. Register or log in to receive a token, then send `Authorization: Bearer <token>` on every other operation. Logout revokes the current token. Send JSON objects for requests with bodies.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/auth/register` | Register and issue a token |
| POST | `/auth/login` | Verify credentials and issue a token |
| POST | `/auth/logout` | Revoke the current token |
| GET | `/account` | Read the signed-in account |
| PATCH | `/account` | Change the account name |
| PUT | `/account/password` | Change the password |
| GET | `/muscle-groups` | List predefined muscle groups |
| GET | `/exercises` | Search or filter the active library |
| POST | `/exercises` | Create a personal exercise |
| GET | `/exercises/{id}` | Read a shared or owned exercise, including an owned soft-deleted exercise |
| PUT | `/exercises/{id}` | Update an active personal exercise |
| DELETE | `/exercises/{id}` | Hard-delete or soft-delete a personal exercise |
| GET | `/routines` | List owned routines |
| POST | `/routines` | Create a routine |
| GET | `/routines/{id}` | Read routine details and targets |
| PUT | `/routines/{id}` | Replace routine details and targets |
| DELETE | `/routines/{id}` | Delete a routine |
| GET | `/sessions` | List owned workout sessions |
| POST | `/sessions` | Save a completed workout |
| GET | `/sessions/{id}` | Read session details and recorded sets |
| PUT | `/sessions/{id}` | Replace saved session details and sets |
| DELETE | `/sessions/{id}` | Delete a saved session |
| GET | `/stats` | Read totals, weekly series, and exercise progress, optionally filtered by `from` and `to` |
| GET | `/records` | Read all-time personal records |

API errors contain `error.code`, `error.message`, and `error.fields` (a map of field paths to messages, or an empty object). A routine blocking exercise deletion also produces `error.details.routines`. For example:

```json
{"error":{"code":"validation_error","message":"The request body must be a JSON object.","fields":{}}}
```

Malformed JSON or a non-object body returns `400`; field validation returns `422`. With the database available, protected requests without valid credentials return `401`, another user's private resource returns `404`, and attempts to edit or delete a system exercise return `403`.

### Import into Apidog

In an Apidog project, choose **Import** from the API list's **+** menu (or **Settings → Import Data**). Select [docs/api/openapi.yaml](docs/api/openapi.yaml), confirm the detected **OpenAPI/Swagger** format, and preview the endpoints before importing. In **Environment Management**, set the local base URL to `http://localhost:8088/api` (substitute `WEB_PORT` if overridden). Check that requests prefix endpoint paths with `/api` only once. Supply the bearer token from registration or login for protected calls.

## Quality gates

With the stack running, lint PHP from the repository root:

```sh
docker compose exec -T api sh -c 'for f in $(find /var/www/html -name "*.php"); do php -l "$f" >/dev/null || exit 1; done'
```

In Git Bash on Windows, prefix the command with `MSYS_NO_PATHCONV=1` so `/var/www/html` is not rewritten to a Windows path.

With dependencies installed, run `npm run build` (TypeScript check and Vite build) and `npm run lint` from `frontend/`. See [verification evidence](docs/verification.md) and [manual checks by requirement](docs/traceability.md). The project deliberately has **no automated test suite**: the owner decided the team will write its own suite for the Software Testing course.

## Troubleshooting

- **Port in use:** Choose a free `WEB_PORT` or `DB_PORT_HOST`, run `docker compose up -d --build`, and update the browser, Apidog, or database client address.
- **Stale schema in a disposable local database:** A recorded migration filename will not be applied again. Only if the data is disposable or backed up, run `docker compose down -v`, then `docker compose up -d --build`. This is a reset, not an upgrade procedure for data you need to keep.
- **Slow first build:** Allow time for image downloads and dependency installation. Check service state with `docker compose ps` after startup.

## Scope and limitations

- **Out of scope (SRS):** Nutrition plans, automated coaching, AI, fitness device integration, social features, subscriptions, and administrative permission management. The SRS also excludes phone number changes, password recovery, phone verification, account deletion, external login, and restoring deleted exercises.
- In-progress workouts live in browser `localStorage` until finished; drafts are not synchronized across devices or browser profiles.
- The UI defaults to the browser date, while PHP validates against "today" in `APP_TIMEZONE`. They can differ near midnight.
- The Vite build reports a chunk-size warning (the main JavaScript chunk is roughly 550 kB before compression).
