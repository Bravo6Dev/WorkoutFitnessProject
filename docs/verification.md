# Verification evidence

This records checks executed by the orchestrator, not a new test run or an automated test suite. See [requirements traceability](traceability.md) for additional manual checks.

## API smoke checks

API smoke checks run with curl against the running Docker stack on 2026-12-06 (Windows 11, Docker Desktop, PHP 8.3-apache, PostgreSQL 16), and re-run in full after the final frontend changes with the same results:

- Accounts 23/23 passed (registration validation incl. phone formats 0812345678 / 091234567 / +963912345678 / 09abc45678 rejected, duplicate phone 409, name/password limits, login, wrong password 401, name update, password change rules, old password rejected after change, logout invalidates token, 12 muscle groups).
- Exercise library 18/18 (search, filter, case-insensitive uniqueness vs system and own names, 500-char description limit, system exercise 403, other user's exercise 404, same name allowed for another user, hard delete).
- Routines 16/16 (create/order/default rest 120, empty/duplicate/out-of-range values rejected incl. rest 601, weight 1000.01, 1.234, reps 0/101/2.5, string numbers; boundaries 0/1000 kg and 1/100 reps accepted; reorder update; exercise in routine cannot be deleted (409 with routine names); ownership 404; deleting a routine keeps the exercise).
- Workout sessions 18/18 (save with volume totals, same-day sessions, past date accepted, future/empty/invalid dates rejected, empty workout rejected with message, invalid sets rejected, bounds accepted, duplicate exercise rejected, soft delete keeps exercise visible in history marked deleted, deleted exercise cannot be used in a new session, name reuse creates a new exercise id, ownership 404, unauthenticated 401).
- History 14/14. Two of these first reported FAIL because the check script expected 422 for edits that only removed a soft-deleted exercise from a session; removing it is allowed (HIS-04), so the API's 200 was correct and the expectation was fixed. Covered: newest first by date then id, edit keeps soft-deleted linked exercise, deleted exercise cannot be added to a session that didn't contain it, failed edit leaves saved data unchanged, ownership on edit/delete/list, delete keeps library exercise.
- Statistics/records 11/11 (empty period → zero totals, inclusive boundaries 2026-11-01..2026-11-30 gave sessions 3 / sets 6 / reps 53 / volume 2007.5 kg matching hand calculation, zero-filled ISO weeks, invalid range 422, PR ties resolved to earliest date, zero-weight set counted for reps, deleted and re-created exercise keep separate records, records recalculated after session delete, other user sees zeros, unauthenticated 401).

## Performance, persistence, and failure

- NFR-04 measurement: 240 sequential authenticated requests from one local client (curl) across GET /exercises, /routines, /sessions, /stats (all-time and last 30 days), /records, /account and POST /sessions, for a user with 60 saved sessions (300 sets), stack on the same machine: p50 0.016 s, p95 0.018 s, max 0.026 s — all under 2 s. Conditions: single user, no concurrency, localhost network; not a load test.
- NFR-05: registered a user, ran `docker compose down` then `up -d`; login succeeded afterwards.
- DB-02: with the db container stopped, login returned HTTP 503 with "The service is temporarily unavailable. Please try again." and no success.

## Browser and build checks

- Browser checks: screens reviewed via headless Chrome screenshots at 390×844 and 1440×900; Edge/Firefox not separately verified (unverified for NFR-07).
- Build gates: frontend `npm run build` (tsc + vite) and `npm run lint` pass; `php -l` passes for all PHP files in the api container.
- Not done: no automated test suite (by decision), no load/concurrency test, no cross-browser run in Edge/Firefox, no screen-reader audit.

## MVC backend restructure (spec 001)

Verified on 2026-12-21 against the Docker stack built from the `mvc-backend` branch.

- A curl baseline of 194 requests, covering every route with valid, 400, 401, 403, 404, 409 and 422 cases, was recorded before any code change. It was re-run after each converted area and at the end. The final diff differs only in the three literal `+5` exercise-id cases (GET 200 → 404; PUT and DELETE 403 → 404), as spec 001 expects.
- With the database stopped, an unknown route returns 404 and login returns 503 with the generic message. An unknown controller class returns the generic 500.
- A failed routine save leaves the routine list unchanged. Editing a session that contains a soft-deleted exercise succeeds. Adding a soft-deleted exercise to another session, or to a new one, returns 422 and leaves the existing session unchanged.
- After a password change the old password returns 401, and a logged-out token returns 401.
- Gates: `docker compose up -d --build` and `ps` show db, api and web up; `php -l` passes for all 38 PHP files in the api container; frontend `npm run build` and `npm run lint` pass.

### Preserved quirks (follow-ups)

- For a missing record and malformed JSON, `PUT /api/sessions/{id}` returns 400 and `PUT /api/routines/{id}` returns 404. This order was kept deliberately under the spec's Resolved Decisions.
- Through the web proxy, URL-encoded exercise IDs such as `%2B5` and `%205` already returned 404 before the restructure. Only the literal `+5` changed from 200/403 to 404.
- The `muscleGroupId` query filter on `GET /api/exercises` still accepts a leading plus or surrounding whitespace after URL decoding. The strict ID rule applies to path parameters.
- For an authenticated `PUT /api/exercises/{id}`, a missing exercise returns 404 and a shared exercise returns 403 before the body is read, even if the JSON is malformed.

## Known limitations

- In-progress workouts are stored in browser `localStorage` until finished, so they are per-device.
- "Today" for date validation is the server timezone (`APP_TIMEZONE`), while the UI defaults to the browser date.
- No password recovery by design (SRS).
- Vite bundle size warning (~550 kB).
