---
status: accepted
---

# MVC backend structure

The course requires the PHP backend to follow MVC visibly, so a reviewer must be able to see Model, View and Controller from the folder and class names alone. The original layering (Router → Controller → Service, with SQL and JSON shaping both inside services) worked, but it had no Model or View that anyone could point to. We therefore restructure `backend/src` into `Controllers/`, `Models/`, `Views/` and `Services/`, keeping the HTTP and auth infrastructure in `Http/` and `Auth/`. Routes move out of `public/index.php` into `backend/routes/api.php`, a plain route table, and controller construction moves into a single factory, `App\Http\ControllerFactory`, so that `index.php` only bootstraps and dispatches. The public API does not change.

## Considered Options

- **Rename services as "models" and stop there.** Rejected: SQL, business rules and JSON shaping would stay mixed together, so the M/V split would exist in name only.
- **Fat models (classic Active Record-style MVC, no service layer).** Rejected: the validation and transaction logic in today's services would just move into a different class name, and every model would mix rules with SQL.
- **One model per table.** Rejected: routines and sessions are always read and written together with their exercises and sets, so splitting per table would turn one joined read into several queries or force joins to cross model boundaries.
- **A DI container or framework router.** Rejected: AGENTS.md forbids frameworks, and a `match`-based factory is enough for five areas.

## Consequences

- Models extend a small abstract `Model` that has only a shared `query()` helper and no generic CRUD methods, so it stays within the "no generic repositories" rule in `docs/project-reference.md`.
- Services exist only where there are business rules. Controllers may call a model directly (muscle groups), and any service may call any model (for example, `ExerciseModel` is used by both routines and sessions).
- Views are static and pure: they turn database rows into the camelCase JSON contract, which now lives in one place per area.
- Transactions are owned by services, never by models.
