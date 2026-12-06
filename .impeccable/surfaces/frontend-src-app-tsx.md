---
version: 1
slug: "frontend-src-app-tsx"
primary_target: "frontend/src/App.tsx"
related_targets: []
---

# Surface: Workout Log app (all authenticated screens + auth)

Mode: Operate. Build path: code-led.
Audience/job: people logging workouts on a phone at the gym between sets; planning and reviewing on desktop.
Constraints: MUI standard controls and navigation; English; SRS scope only.

## Direction contract

THESIS: Training data set like an athletics results sheet — every number tabular, ranked and trustworthy; only actual completed sets make the sheet. Refuses the category default of a dark neon "fitness" dashboard with glowing rings.

OWN-WORLD: Cool white "results paper" ground (one tonal neutral ramp is the only neutral scale), near-black ink, deep Berlin-track-blue nav rail/top bar, lane-yellow reserved for PB marks and the timing board. Muscle groups each own one disciplined ink used for small tags only. Hairline 1px rules separate rows, results-sheet style; tabular lining figures everywhere; one workhorse sans, condensed-feeling caps for column heads.

STORY: The user sees what to do next (start workout / routine), logs sets in seconds, and trusts results because PB flags and volumes read like official results.

FIRST VIEWPORT: Phone: top app bar in track blue, bottom navigation (Today/Workout, Library, Routines, History, Stats); desktop: left track-blue rail. Home leads with "Start workout" primary action and routine list; live workout shows exercise blocks as results-sheet tables (set #, target, kg, reps, done check) with a sticky timing board.

FORM: Athletics results sheet + stadium timing board, position 7 of 7 on ordered list. seed:afacb6fbdb7c65a6. Signature interaction: rest timer as a trackside timing board — huge tabular seconds, lane-yellow; at zero it holds its "rest done" state until acknowledged (raise from boarding-pass/gate-board challenger). Raises: muscle-group inks (transit diagram); single tonal ramp (exposure record). PB/SB-style "PB" marks on records.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
