---
version: 1
slug: "frontend-src-app-tsx"
primary_target: "frontend/src/App.tsx"
related_targets: []
---

# Surface: Workout Log app (all authenticated screens + auth)

Mode: Operate. Build path: code-led.
Audience/job: people logging workouts on a phone at the gym between sets; planning and reviewing on desktop.
Constraints: re-themed MUI, English, SRS scope only. System: DESIGN.md. Decisions: ADR 0002 and ADR 0003.

## Direction: Focus (chosen by the user from three prototypes, for phone and desktop)

- Home: one routine on stage with its exercises and one Start button. Phone swipes between routines; desktop lists them beside the stage.
- Live workout: one exercise at a time, its current set enlarged. A single bottom button completes the set, becomes the rest bar, then leads to the next exercise and finally to finishing.
- Library: tap a muscle on the body figure to filter an illustrated gallery.
- Navigation: five-tab bottom bar on phone, slim 88px rail on desktop, resume bar on the other tabs while a workout runs.

Delivery: foundation first, then live workout, library and routines, history and stats, auth and account, whole-app polish.
