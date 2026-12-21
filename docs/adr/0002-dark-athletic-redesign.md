---
status: accepted
---

# Dark athletic redesign replaces the light results-sheet system

The first design system ("The Official Results Sheet": cool white paper, track-blue rail, lane-yellow timing board, twelve muscle-group inks, Inter Tight, MUI icons) explicitly rejected a dark fitness look. We now reverse that: the product's primary scene is a phone at the gym between sets, and the team wants the app to feel like the dark, minimal logging apps its users already know. The frontend is redesigned around a dark-only theme (background `#0D0F12`, surfaces `#171A1F` / `#20242B`, lime `#C4F948` accent, Inter, Lucide icons, 8px spacing, 16px surface radius). React, TypeScript and MUI stay; MUI is fully re-themed rather than replaced. Business behaviour and the SRS are unchanged.

Colour meaning is deliberately narrow: lime marks primary actions, active navigation, completed sets, progress and the running rest timer; a separate warm gold marks personal records so a record never reads as a merely completed set; muscle groups use neutral tags instead of twelve inks; semantic success/warning/error/info colours are always paired with an icon or text. Radii: 16px surfaces and dialogs, 12px controls and set rows, pill chips, square rows inside a surface.

Three interactive layouts were prototyped inside this system. Direction B, "Focus", was chosen for phone and desktop: Home puts one routine on stage with its exercises; the live workout shows one exercise at a time, driven by a single large button that completes the set, becomes the rest bar, then leads to the next exercise; the library filters by tapping a muscle on a body figure; desktop navigation is a slim icon-and-label rail.

## Considered Options

- **Keep the light results-sheet system and polish it.** Rejected: does not match the requested identity or the users' reference apps.
- **Dark by default with a light variant.** Rejected: doubles contrast verification for little benefit in a university-scope project.
- **Keep lime for records too.** Rejected: lime already means "done"; records need their own signal.
- **Layout A, "Logbook"** (every exercise in one scroll) and **layout C, "Board"** (all exercises side by side, training calendar on Home). Rejected in favour of B, whose one-thumb flow best fits use between sets.
- **Mix Lucide with `@mui/icons-material`.** Rejected: two stroke languages; Lucide replaces it entirely.

## Consequences

- `AGENTS.md` (Design section), `DESIGN.md` and the design parts of `PRODUCT.md` are rewritten to the new system; the old docs would otherwise steer agents back.
- `@mui/icons-material` and `@fontsource-variable/inter-tight` are removed.
- Delivered in phases (foundation, live workout, library and routines, history and stats, auth and account, whole-app polish), each passing the AGENTS gates plus an impeccable audit.
