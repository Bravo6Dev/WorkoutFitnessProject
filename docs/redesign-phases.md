# Redesign phases

Delivery order for the redesign described in [ADR 0002](adr/0002-dark-athletic-redesign.md). Each phase passes the gates in [AGENTS.md](../AGENTS.md) plus an Impeccable audit and critique, and is committed separately.

| Phase | Scope | State |
| --- | --- | --- |
| 1 | Foundation: theme, navigation, icons, resume bar, wording | Done |
| 2 | Home, live workout, rest timer, exercise imagery | Next |
| 3 | Library and routines | |
| 4 | History and statistics | |
| 5 | Login, registration and account | |
| 6 | Whole-app polish | |

## Findings held for a later phase

### Phase 2: home, live workout and rest timer

- The rest timer covers focused set controls and takes 58% of a landscape phone.
- The "Got it" focus ring is lime on lime.
- Focus is lost after removing a set and after Skip.
- Typing re-renders the whole workout and writes localStorage on each keystroke.
- Headings skip from h1 to h3 at Details.
- Home hides the rest countdown, and "Resume workout" wraps at 390px.
- "Cancel workout" should read as discarding.

### Phase 3: library and routines

- Repeated tags, an empty Actions column and dense routine editor controls.
- The empty Routines message has no button.
- Browser Back to the library returns to the top, because the list reloads before the position can be restored.

### Phase 4: history and statistics

- Empty chart states are oversized: a period without workouts still draws a full-height chart with axes around one line of text. Give each section one compact empty state instead.
- Headings skip from h1 to h3 on Stats.
- The period toggle overflows by 28px at 390px with 200% text.
- The records "Open" button is 28px.
- Edit is a lime primary on the review page.
- The review page has a flat ending.
- History clips the Volume column on a phone at 200% text.

### Phase 5: login, registration and account

- Login lacks product character.
