# Requirements traceability

**122 rows covering all 122 IDs in [SRS v1.1](workout-srs.md).** The 118 functional, interface, quality, and data requirements are listed separately from the four assumptions (`A-01`–`A-04`).

Paths are relative to the repository root. API calls use `http://localhost:8088/api`; use a signed-in user's bearer token unless checking access denial. Use disposable local records for edits and deletions. These steps are proposed checks, not pass results; see [executed evidence](verification.md). **Partial** marks a behavior gap; **unverified** marks a limit on the available evidence.

## Assumptions

| ID | Short name | Where implemented | How to verify manually |
| --- | --- | --- | --- |
| A-01 | Browser and connection | Environment assumption; `docker-compose.yml`, `frontend/nginx.conf` | From Chrome, open the running application's sign-in page. |
| A-02 | Runtime and database | Environment assumption; `docker-compose.yml`, `backend/src/bootstrap.php` | Start Compose and confirm `docker compose ps` reports the database and API healthy. |
| A-03 | Manual entry | User assumption; `frontend/src/features/workout/components/WorkoutEditor.tsx` | Start a blank workout and enter actual weight and reps for a set. |
| A-04 | Seed catalog | `backend/bin/migrate.php`, `backend/database/seeds/001_catalog.sql` | In a fresh database, count 12 muscle groups and 40 shared exercises via the authenticated catalog endpoints. |

## Interface and database

| ID | Short name | Where implemented | How to verify manually |
| --- | --- | --- | --- |
| UI-01 | Authentication | `frontend/src/App.tsx`, `frontend/src/features/auth/screens/`, `frontend/src/features/account/screens/AccountScreen.tsx` | Open Register, switch to Sign in, then sign in and open Account. |
| UI-02 | Navigation | `frontend/src/App.tsx`, `frontend/src/components/shell/` | From the signed-in shell, open Workout, Library, Routines, History, Stats, and Account. |
| UI-03 | Data entry | `frontend/src/features/library/components/ExerciseForm.tsx`, `frontend/src/features/routines/screens/RoutineEditorScreen.tsx`, `frontend/src/features/workout/components/WorkoutEditor.tsx`, `frontend/src/components/sets/EditorSetRow.tsx` | Inspect the exercise, routine, and workout forms for labeled required inputs and optional description or notes. |
| UI-04 | Results display | `frontend/src/features/stats/screens/StatsScreen.tsx`, `frontend/src/features/stats/components/StatsCharts.tsx` | With a saved workout, open Stats and change the selected period to update the totals and charts. |
| UI-05 | Confirmation | `frontend/src/features/library/components/DeleteExerciseDialog.tsx`, `frontend/src/features/history/screens/SessionDetailScreen.tsx`, `frontend/src/components/ConfirmDialog.tsx` | Start deleting an owned exercise and a session, then cancel both confirmation dialogs and verify both remain. |
| UI-06 | Feedback | `frontend/src/components/forms/useApiForm.ts`, `frontend/src/components/feedback/SnackbarProvider.tsx`, `frontend/src/features/account/components/ProfileForm.tsx` | Submit a one-character name in Account, then correct it and check the field error and success message. |
| API-01 | Data exchange | `frontend/src/api/client.ts`, `backend/public/index.php`, `backend/src/Http/Request.php` | Open Library and inspect the JSON response to `GET /exercises` in the browser network panel. |
| API-02 | Request protection | `backend/public/index.php`, `backend/src/Auth/TokenAuth.php`, `backend/src/Session/SessionService.php` | Request an owned session without a token and with a second user's token; expect `401` and `404`, respectively. |
| API-03 | Operation results | `backend/src/Http/Response.php`, `backend/src/bootstrap.php` | Send an empty JSON object to `POST /sessions` with a token and inspect the field-error envelope for absence of internals. |
| DB-01 | Storage and retrieval | `backend/database/migrations/001_schema.sql`, `backend/src/bootstrap.php`, `backend/src/Session/SessionService.php` | Save a workout with one set; check its database rows and retrieve the same workout through History. |
| DB-02 | Connection failure | `backend/src/bootstrap.php`, `docker-compose.yml` | With the local database container stopped, submit a login and check for `503` with a generic message; bring the database back afterward. |

## Account and exercise library

| ID | Short name | Where implemented | How to verify manually |
| --- | --- | --- | --- |
| AUTH-01 | Account creation | `backend/src/Account/AccountService.php`, `frontend/src/features/auth/screens/RegisterScreen.tsx` | Register with all four fields and an unused local number; check that the app signs in. |
| AUTH-02 | Phone format | `backend/src/Account/AccountService.php` | Submit otherwise valid registration with `+963912345678` and expect a phone field error. |
| AUTH-03 | Unique phone | `backend/src/Account/AccountService.php`, `backend/database/migrations/001_schema.sql` | Register the same phone twice and expect `409` on the second request. |
| AUTH-04 | Name validation | `backend/src/Account/AccountService.php`, `backend/src/Http/Validator.php` | Register with a name of ` A ` and expect a name error after trimming. |
| AUTH-05 | Password validation | `backend/src/Account/AccountService.php` | Submit a seven-character password with a different confirmation and check both field errors. |
| AUTH-06 | Login | `backend/src/Account/AccountService.php`, `frontend/src/features/auth/screens/LoginScreen.tsx` | Try a wrong password, then the correct one; expect rejection and then sign-in. |
| AUTH-07 | Access protection | `frontend/src/App.tsx`, `backend/src/Auth/TokenAuth.php`, `backend/public/index.php` | Without a token, request `GET /account`, `/exercises`, `/routines`, `/sessions`, and `/stats`; expect `401` each. |
| AUTH-08 | Data ownership | `backend/src/Exercise/ExerciseService.php`, `backend/src/Routine/RoutineService.php`, `backend/src/Session/SessionService.php`, `backend/src/Stats/StatsService.php` | Use a second account to attempt reading, editing, or deleting a private exercise (`404`) and editing a system exercise (`403`). |
| AUTH-09 | Logout | `backend/src/Auth/TokenAuth.php`, `frontend/src/features/auth/context/AuthProvider.tsx` | Call `POST /auth/logout`, then replay the old token to `GET /account`; expect `401`. |
| AUTH-10 | Update name | `backend/src/Account/AccountService.php`, `frontend/src/features/account/components/ProfileForm.tsx` | Save a valid new name in Account and reload to confirm it persists. |
| AUTH-11 | Change password | `backend/src/Account/AccountService.php`, `frontend/src/features/account/components/PasswordForm.tsx` | Submit a password change with the correct current password but the same new password; expect rejection. |
| AUTH-12 | Reject old password | `backend/src/Account/AccountService.php` | After a valid password change, submit the old password to `POST /auth/login`; expect `401`. |
| EX-01 | Mixed library | `backend/src/Exercise/ExerciseService.php`, `frontend/src/features/library/screens/LibraryScreen.tsx` | Create a personal exercise in one account; in a second account check that shared exercises appear but that exercise does not. |
| EX-02 | Shared read-only | `backend/src/Exercise/ExerciseService.php`, `backend/src/Routine/RoutineService.php`, `backend/src/Session/SessionService.php` | Add a shared exercise to a routine and session, then try editing and deleting it through the API; expect `403` for both writes. |
| EX-03 | Add exercise | `frontend/src/features/library/components/ExerciseForm.tsx`, `backend/src/Exercise/ExerciseService.php` | Create an exercise with a name and muscle group but no description. |
| EX-04 | Name validation | `backend/src/Exercise/ExerciseService.php`, `backend/src/Http/Validator.php` | Submit a name made of spaces and expect a required-field error. |
| EX-05 | Name uniqueness | `backend/src/Exercise/ExerciseService.php`, `backend/database/migrations/001_schema.sql` | Create a personal name, retry it with different case in the same account, then create it in a second account; only the same-account duplicate should fail. |
| EX-06 | Predefined group | `backend/src/Exercise/MuscleGroupController.php`, `backend/src/Exercise/ExerciseService.php` | Try to create an exercise with a positive `muscleGroupId` absent from `GET /muscle-groups`; expect `422`. |
| EX-07 | Description length | `backend/src/Exercise/ExerciseService.php` | Submit descriptions of 500 and 501 non-whitespace characters; expect only the first to save. |
| EX-08 | Edit personal exercise | `frontend/src/features/library/screens/LibraryScreen.tsx`, `backend/src/Exercise/ExerciseService.php` | Change an owned exercise's muscle group and reopen it to verify the change. |
| EX-09 | Routine association | `backend/src/Exercise/ExerciseService.php` | Delete an exercise used by a routine; expect `409` with the routine's name. |
| EX-10 | Hard deletion | `frontend/src/features/library/components/DeleteExerciseDialog.tsx`, `backend/src/Exercise/ExerciseService.php` | Confirm deletion of an exercise used nowhere, then request it by ID; expect `404`. |
| EX-11 | Soft deletion | `backend/src/Exercise/ExerciseService.php`, `frontend/src/features/library/components/DeleteExerciseDialog.tsx` | Confirm deletion of an exercise used only in history and verify it leaves Library but its saved sets remain. |
| EX-12 | Prevent new use | `backend/src/Session/SessionService.php`, `frontend/src/components/session/SessionExercisePicker.tsx` | Try adding a soft-deleted exercise to a saved session that never used it; expect rejection. |
| EX-13 | Historical data | `backend/src/Session/SessionService.php`, `frontend/src/features/history/components/SessionExerciseTitle.tsx`, `frontend/src/features/history/screens/SessionEditScreen.tsx` | Open a session containing a soft-deleted exercise, check the Deleted label, and save a change to its set. |
| EX-14 | Name reuse | `backend/src/Exercise/ExerciseService.php`, `backend/src/Stats/StatsService.php` | Re-create a soft-deleted exercise by name and log a set; check for distinct IDs in `GET /records`. |
| EX-15 | Search | `backend/src/Exercise/ExerciseController.php`, `backend/src/Exercise/ExerciseService.php`, `frontend/src/features/library/hooks/useExerciseSearch.ts` | Search Library for a substring common to a shared and an owned exercise; check both appear. |

## Routines, workout, and timer

| ID | Short name | Where implemented | How to verify manually |
| --- | --- | --- | --- |
| RTN-01 | Create routine | `backend/src/Routine/RoutineService.php`, `frontend/src/features/routines/screens/RoutineEditorScreen.tsx` | Save a named routine with one library exercise and one valid target set, leaving description blank. |
| RTN-02 | Routine ownership | `backend/src/Routine/RoutineService.php` | With another account's token, try reading, updating, and deleting a known routine ID; expect `404`. |
| RTN-03 | Exercise selection | `backend/src/Routine/RoutineService.php`, `frontend/src/components/session/SessionExercisePicker.tsx` | Send a routine containing another user's exercise ID; expect an exercise field error. |
| RTN-04 | Exercise count | `backend/src/Routine/RoutineService.php` | Submit routines with zero exercises, 51 exercises, and a repeated exercise ID; expect `422` in each case. |
| RTN-05 | Target sets | `backend/src/Routine/RoutineService.php`, `frontend/src/features/routines/components/RoutineExerciseEditor.tsx` | Save two target sets with different weights and reps and verify both display independently. |
| RTN-06 | Target limits | `backend/src/Routine/RoutineService.php`, `backend/src/Http/Validator.php` | Try a target set with `1000.01` kg and `101` reps; expect errors for both fields. |
| RTN-07 | Rest duration | `backend/src/Routine/RoutineService.php`, `frontend/src/features/routines/components/RoutineExerciseEditor.tsx` | Set two exercises to 0 and 600 seconds and verify both values persist after save. |
| RTN-08 | Ordering | `frontend/src/features/routines/components/RoutineExerciseEditor.tsx`, `backend/src/Routine/RoutineService.php` | Move an exercise and one of its target sets up, save, and reopen to verify both orders. |
| RTN-09 | View routines | `frontend/src/features/routines/screens/RoutineListScreen.tsx`, `frontend/src/features/routines/screens/RoutineDetailScreen.tsx` | Open a listed routine and check its exercise names, sets, target weights, reps, and rest durations. |
| RTN-10 | Edit routine | `backend/src/Routine/RoutineService.php`, `frontend/src/features/routines/screens/RoutineEditorScreen.tsx` | After saving a session from a routine, edit the routine's name and targets and check the saved session is unchanged. |
| RTN-11 | Delete routine | `backend/src/Routine/RoutineService.php`, `backend/database/migrations/001_schema.sql`, `frontend/src/features/routines/screens/RoutineDetailScreen.tsx` | Delete a routine used for a workout and verify the exercises and saved workout remain. |
| RTN-12 | Performance independence | `backend/src/Stats/StatsService.php` | Compare Stats before and after adding and editing a routine without logging a session; totals should not change. |
| SES-01 | Start routine | `frontend/src/features/routines/screens/RoutineDetailScreen.tsx`, `frontend/src/features/workout/screens/WorkoutScreen.tsx`, `frontend/src/features/workout/workoutDraft.ts` | Start a routine with distinct target values and rest durations and inspect the prefilled workout. |
| SES-02 | Start from scratch | `frontend/src/features/workout/components/HomeView.tsx`, `frontend/src/features/workout/components/WorkoutEditor.tsx` | Start a blank workout, pick an exercise, and record an actual set. |
| SES-03 | Record performance | `frontend/src/features/workout/components/WorkoutEditor.tsx`, `frontend/src/features/workout/components/SetRow.tsx` | Enter actual weight and reps and mark that set complete. |
| SES-04 | Template independence | `frontend/src/features/workout/workoutDraft.ts`, `backend/src/Session/SessionService.php` | Change a set while performing a routine, save the workout, and reopen the routine to compare its unchanged targets. |
| SES-05 | Exercise selection | `frontend/src/components/session/SessionExercisePicker.tsx`, `frontend/src/features/workout/components/WorkoutEditor.tsx`, `backend/src/Session/SessionService.php` | In a blank workout, add a shared and a personal exercise, then remove the personal exercise before finishing. |
| SES-06 | Exercise count | `backend/src/Session/SessionService.php`, `frontend/src/features/workout/components/WorkoutEditor.tsx` | Submit 51 exercises or a repeated ID in `POST /sessions`; expect rejection. |
| SES-07 | Set count | `backend/src/Session/SessionService.php`, `frontend/src/features/workout/components/ExerciseFocus.tsx`, `frontend/src/features/workout/workoutDraft.ts` | Finish with one completed set on the first exercise and none on the second, confirm, and verify only the first exercise is saved. |
| SES-08 | Weight limits | `backend/src/Http/Validator.php`, `backend/src/Session/SessionService.php`, `frontend/src/utils/sessionInput.ts` | Try to save a completed set with `1.234` kg; expect a weight error. |
| SES-09 | Rep limits | `backend/src/Http/Validator.php`, `backend/src/Session/SessionService.php`, `frontend/src/utils/sessionInput.ts` | Try to save a completed set with `2.5` reps; expect a reps error. |
| SES-10 | Finish workout | `frontend/src/features/workout/components/WorkoutEditor.tsx`, `frontend/src/features/workout/useFinishWorkout.ts`, `frontend/src/features/workout/workoutDraft.ts`, `backend/src/Session/SessionController.php` | Try finishing with two unchecked sets, then mark one done, finish and confirm; only that set should appear in History. |
| SES-11 | Cancel workout | `frontend/src/features/workout/components/WorkoutEditor.tsx`, `frontend/src/features/workout/screens/WorkoutScreen.tsx` | Complete a set, choose Discard workout in the workout options and confirm, then verify no new session appears in History. |
| SES-12 | Session name | `frontend/src/features/workout/workoutDraft.ts`, `backend/src/Session/SessionService.php` | Start from a routine and check its name is copied; try replacing the workout name with one character and finishing. |
| SES-13 | Session date | `frontend/src/utils/sessionInput.ts`, `backend/src/Session/SessionService.php`, `backend/src/bootstrap.php` | Check the browser-date default, then try an old past date and a future date relative to the server; only the past date should save. |
| SES-14 | Multiple sessions | `backend/src/Session/SessionService.php`, `backend/database/migrations/001_schema.sql` | Finish two workouts on the same day and verify History shows both. |
| SES-15 | Notes | `backend/src/Session/SessionService.php`, `frontend/src/features/workout/components/WorkoutEditor.tsx` | Try 1,001 non-whitespace characters in notes, then clear the field and save. |
| SES-16 | Ordering | `frontend/src/features/workout/workoutDraft.ts`, `backend/src/Session/SessionService.php` | Finish a workout with two distinct exercises and distinct set values; check their order in session details. |
| SES-17 | Invalid inputs | `backend/src/Http/Validator.php`, `backend/src/Session/SessionService.php`, `frontend/src/features/workout/components/WorkoutEditor.tsx` | Finish with a padded valid name and one invalid completed set; verify the draft stays, then fix the set and check the name is trimmed on save. |
| TMR-01 | Set duration | `backend/src/Routine/RoutineService.php`, `frontend/src/features/workout/components/WorkoutEditor.tsx`, `frontend/src/features/workout/workoutDraft.ts` | Add an exercise to a blank workout, check the 120-second default, and enter 601 to see the duration error. |
| TMR-02 | Start timer | `frontend/src/features/workout/workoutDraft.ts` | With a positive rest duration and valid set values, mark the set complete and check the timer starts. |
| TMR-03 | Disable timer | `frontend/src/features/workout/workoutDraft.ts` | In a fresh workout set rest to zero and mark a valid set complete; no countdown should start. |
| TMR-04 | Display time | `frontend/src/features/workout/components/RestBar.tsx` | Complete a set with a 10-second rest and watch the remaining seconds decrease. |
| TMR-05 | Rest completion | `frontend/src/features/workout/components/RestBar.tsx` | Start a short countdown and wait for the in-app Rest done alert. |
| TMR-06 | Skip and stop | `frontend/src/features/workout/components/RestBar.tsx`, `frontend/src/features/workout/useWorkoutActions.ts` | Press Skip during an active countdown and verify it stops immediately. |
| TMR-07 | Modify duration | `frontend/src/features/workout/components/ExerciseOptions.tsx` (per-exercise rest field, 0–600 s), `frontend/src/features/workout/components/RestBar.tsx` and `frontend/src/features/workout/workoutDraft.ts` (`clampRestSeconds` keeps −15 s/+15 s adjustments within 0–600 s; +15 s is disabled at 600). Neither modifies the routine. | Start a 600-second rest and check that +15 s is disabled; change an exercise's rest during the workout and confirm the routine detail still shows its original duration. |
| TMR-08 | Exclude rest | `frontend/src/features/workout/workoutDraft.ts`, `backend/src/Stats/StatsService.php` | Save identical sets from workouts with different rest durations and compare their equal set volumes and record values. |

## History and results

| ID | Short name | Where implemented | How to verify manually |
| --- | --- | --- | --- |
| HIS-01 | View history | `backend/src/Session/SessionService.php`, `frontend/src/features/history/screens/HistoryScreen.tsx` | Save sessions on two dates in reverse entry order; History should sort by date, newest first. |
| HIS-02 | Session details | `frontend/src/features/history/screens/SessionDetailScreen.tsx`, `backend/src/Session/SessionService.php` | Open a saved session with notes and verify its name, date, notes, exercises, weights, and reps. |
| HIS-03 | Edit session | `frontend/src/features/history/screens/SessionEditScreen.tsx`, `backend/src/Session/SessionService.php` | Edit an old session's name, date, notes, exercise selection, and sets, then verify the changes in details. |
| HIS-04 | Editing rules | `backend/src/Session/SessionService.php`, `frontend/src/features/history/screens/SessionEditScreen.tsx` | Save a valid set change on a linked deleted exercise, then submit 101 reps and expect rejection. |
| HIS-05 | Edit failure | `backend/src/Session/SessionService.php` | Submit an edit with invalid reps and fetch the session again; its previously saved values should remain. |
| HIS-06 | Delete session | `frontend/src/features/history/screens/SessionDetailScreen.tsx`, `backend/database/migrations/001_schema.sql`, `backend/src/Session/SessionService.php` | Confirm deletion, then check the session is gone from History but its exercise remains in Library. |
| HIS-07 | Empty history | `frontend/src/features/history/screens/HistoryScreen.tsx` | Sign in as a new user and check History displays an empty message. |
| PR-01 | Highest weight | `backend/src/Stats/StatsService.php`, `frontend/src/features/stats/components/RecordsTable.tsx` | Save 30 kg × 5 and 20 kg × 10 on one exercise; check the best weight is 30 kg. |
| PR-02 | Highest reps | `backend/src/Stats/StatsService.php`, `frontend/src/features/stats/components/RecordsTable.tsx` | Save sets of 5 and 10 reps on one exercise; check the best reps is 10. |
| PR-03 | Highest set volume | `backend/src/Stats/StatsService.php`, `frontend/src/features/stats/components/RecordsTable.tsx` | Save 30 kg × 5 and 20 kg × 10 on one exercise; check the best set volume is 200 kg. |
| PR-04 | Calculation scope | `backend/src/Stats/StatsService.php`, `frontend/src/features/stats/screens/StatsScreen.tsx` | Save a record outside the selected period and check it still appears for that user under all-time records. |
| PR-05 | Tied results | `backend/src/Stats/StatsService.php`, `frontend/src/features/stats/components/RecordsTable.tsx` | Log identical best sets on two dates and check the record links to the earlier date. |
| PR-06 | No results | `backend/src/Stats/StatsService.php` returns only exercises with saved sets; `frontend/src/features/stats/components/RecordsTable.tsx` provides a "Look up an exercise" field over the library that states "No results recorded for <name> yet." for exercises without sets, and an empty state when no records exist at all. | On Stats, pick an exercise you never logged in "Look up an exercise" and confirm the no-results message appears instead of zeros. |
| PR-07 | Set volume | `backend/src/Session/SessionService.php`, `frontend/src/features/history/screens/SessionDetailScreen.tsx` | Save a 12.5 kg × 8 set and check its displayed volume is 100 kg. |
| PR-08 | Total volume | `backend/src/Session/SessionService.php`, `backend/src/Stats/StatsService.php`, `frontend/src/features/history/screens/SessionDetailScreen.tsx` | In an otherwise empty period, log two exercises with 40 kg and 60 kg of set volume; compare exercise, session, and period totals. |
| PR-09 | Zero weight | `backend/src/Stats/StatsService.php` | In an empty period, save a single 0 kg × 8 set and verify one set, eight reps, and zero volume. |
| PR-10 | Display precision | `frontend/src/utils/formatNumber.ts`, `frontend/src/features/history/screens/SessionDetailScreen.tsx` | Save a 1.23 kg × 3 set and check that details display 3.69 kg. |
| PR-11 | Update results | `backend/src/Stats/StatsService.php`, `backend/src/Session/SessionService.php` | Soft-delete an exercise with two saved sessions, delete its best session, and check that the remaining result becomes its record. |
| STAT-01 | General metrics | `backend/src/Stats/StatsService.php`, `frontend/src/features/stats/screens/StatsScreen.tsx` | Save 10 kg × 5 and 20 kg × 4 in one session in an empty period; check 1 session, 2 sets, 9 reps, and 130 kg. |
| STAT-02 | Select period | `frontend/src/features/stats/screens/StatsScreen.tsx`, `frontend/src/features/stats/components/PeriodControl.tsx`, `frontend/src/features/stats/utils/dates.ts` | Open Stats and check the 30-day default and the 7-day, 90-day, custom, and all-time options. |
| STAT-03 | Period boundaries | `backend/src/Stats/StatsService.php` | Enter two workouts dated exactly at the endpoints of a past custom range and verify both count. |
| STAT-04 | Session chart | `backend/src/Stats/StatsService.php`, `frontend/src/features/stats/components/StatsCharts.tsx` | Save two sessions in one ISO week and none the next; check the weekly counts are two and zero. |
| STAT-05 | Volume chart | `backend/src/Stats/StatsService.php`, `frontend/src/features/stats/components/StatsCharts.tsx` | Save 100 kg total in one week and 200 kg the next; check the weekly volume bars. |
| STAT-06 | Exercise progress | `backend/src/Stats/StatsService.php`, `frontend/src/features/stats/components/StatsCharts.tsx` | Log one exercise on two dates and compare the plotted maximum weights and total volumes to the saved sets. |
| STAT-07 | Display records | `frontend/src/features/stats/screens/StatsScreen.tsx`, `frontend/src/features/stats/components/RecordsTable.tsx` | Select a period excluding your best session and check that all three all-time record columns remain unchanged. |
| STAT-08 | Empty period | `backend/src/Stats/StatsService.php`, `frontend/src/features/stats/screens/StatsScreen.tsx` | Choose a period without sessions and verify zero totals and no plotted activity. |
| STAT-09 | Statistics consistency | `backend/src/Stats/StatsService.php`, `frontend/src/features/stats/hooks/useResults.ts` | Log a set under a re-created exercise name, edit its weight, and check progress still separates it from the deleted original. |
| STAT-10 | Statistics privacy | `backend/src/Stats/StatsController.php`, `backend/src/Stats/StatsService.php` | After logging activity in one account, query Stats and Records with a fresh account; expect zero totals and no records. |

## Quality and data

| ID | Short name | Where implemented | How to verify manually |
| --- | --- | --- | --- |
| NFR-01 | Data privacy | `backend/src/Auth/TokenAuth.php`, `backend/src/Session/SessionService.php` and feature services | With a second account's token, request the first account's session by ID and expect `404`. |
| NFR-02 | Password protection | `backend/src/Account/AccountService.php`, `backend/database/migrations/001_schema.sql` | In a disposable database, inspect the registered user's `users.password_hash` and confirm it is not the plaintext you entered. |
| NFR-03 | Data integrity | `backend/src/Account/AccountService.php`, `backend/src/Routine/RoutineService.php`, `backend/src/Session/SessionService.php` | Update a saved session with one valid set and one invalid set, then compare a fresh read to the pre-edit record. |
| NFR-04 | Response time | API routes in `backend/public/index.php`; [local measurement](verification.md) is not a load test. | Time a representative authenticated mix under the intended operating conditions and check that its p95 is no more than two seconds. |
| NFR-05 | Persistence | `docker-compose.yml`, `backend/bin/migrate.php` | Register, run `docker compose down` without `-v` and then `docker compose up -d`, and sign in again. |
| NFR-06 | Error handling | `backend/src/bootstrap.php`, `backend/src/Http/Response.php`, `frontend/src/api/client.ts` | With the database stopped, try signing in; check the user sees a generic failure without SQL, paths, or stack trace. |
| NFR-07 | Browser compatibility | `frontend/src/App.tsx`, `frontend/nginx.conf`; Chrome screenshots reviewed; Edge and Firefox **unverified**. | Repeat sign-in, workout save, and History retrieval in Chrome, Edge, and Firefox. |
| NFR-08 | Responsive UI | `frontend/src/components/shell/AppShell.tsx`, `frontend/src/theme/index.ts`; screenshots cover phone and desktop, tablet **unverified**. | Resize from phone through tablet to desktop and check navigation and workout form controls remain usable. |
| NFR-09 | Usability | `frontend/src/components/forms/useApiForm.ts`, `frontend/src/components/feedback/SnackbarProvider.tsx`, `frontend/src/features/account/components/ProfileForm.tsx` | Check Account's name field is marked required, submit an invalid value, then correct it and check the success feedback. |
| NFR-10 | Maintainability | `frontend/src/features/`, `frontend/src/api/client.ts`, `backend/src/Session/SessionController.php`, `backend/src/Session/SessionService.php` | Trace a workout save from its editor through the API controller to the service that validates and writes the data. |
| NFR-11 | Testability | `backend/src/Http/Validator.php`, `backend/src/Session/SessionService.php`, `backend/src/Session/SessionController.php`; no automated suite by decision. | Without opening the UI, submit a fractional rep count with curl and inspect the API's field validation. |
| DATA-01 | Relationship integrity | `backend/database/migrations/001_schema.sql`, `backend/src/Routine/RoutineService.php`, `backend/src/Session/SessionService.php` | Save a routine and session using a system exercise, then try substituting another user's personal exercise; expect rejection. |
| DATA-02 | Record uniqueness | `backend/database/migrations/001_schema.sql`, `backend/src/Account/AccountService.php`, `backend/src/Exercise/ExerciseService.php` | Try a duplicate phone and a case-variant duplicate active exercise name in the same account; neither should save. |
| DATA-03 | Historical preservation | `backend/src/Exercise/ExerciseService.php`, `backend/src/Routine/RoutineService.php`, `backend/database/migrations/001_schema.sql` | Save a session from a routine, edit and delete the routine, then delete its personal exercise; check the original saved set remains. |
| DATA-04 | Result consistency | `frontend/src/features/workout/workoutDraft.ts`, `backend/src/Session/SessionService.php`, `backend/src/Stats/StatsService.php` | Compare Stats before and after creating targets, canceling a workout, submitting invalid data, and finishing with one of two sets checked and confirming; only the final saved set should count. |
