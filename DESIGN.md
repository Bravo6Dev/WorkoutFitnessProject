---
name: Workout Log & Fitness Tracker
description: Dark, quiet training log where lime means go, done or progress.
colors:
  ground: "#0D0F12"
  surface: "#171A1F"
  raised: "#20242B"
  hairline: "#2A2E35"
  control: "#6B7280"
  text: "#F5F7FA"
  text-secondary: "#9CA3AF"
  lime: "#C4F948"
  lime-hover: "#D3FF66"
  on-lime: "#11150A"
  record-gold: "#F5B83D"
  on-gold: "#1A1204"
  danger: "#FF6262"
  success: "#3FCFA3"
  warning: "#FF9F5A"
  info: "#7DB4FF"
typography:
  headline:
    fontFamily: "Inter Variable, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 750
    lineHeight: 1.15
    letterSpacing: "-0.025em"
    fontFeature: "lnum, tnum"
  title:
    fontFamily: "Inter Variable, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.015em"
    fontFeature: "lnum, tnum"
  title-small:
    fontFamily: "Inter Variable, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 650
    lineHeight: 1.3
    letterSpacing: "-0.01em"
    fontFeature: "lnum, tnum"
  body:
    fontFamily: "Inter Variable, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
    fontFeature: "lnum, tnum"
  body-small:
    fontFamily: "Inter Variable, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "normal"
    fontFeature: "lnum, tnum"
  label:
    fontFamily: "Inter Variable, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "normal"
    fontFeature: "lnum, tnum"
  button:
    fontFamily: "Inter Variable, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 650
    lineHeight: 1.75
    letterSpacing: "normal"
    fontFeature: "lnum, tnum"
  nav:
    fontFamily: "Inter Variable, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 550
    lineHeight: 1.4
    letterSpacing: "normal"
    fontFeature: "lnum, tnum"
rounded:
  badge: "6px"
  control: "12px"
  surface: "16px"
  pill: "16px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "40px"
  touch: "44px"
components:
  button-primary:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.on-lime}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.lime-hover}"
  button-outlined:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "44px"
  button-text:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    height: "44px"
  surface:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.surface}"
  input-outlined:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
  nav-rail:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-secondary}"
    width: "88px"
  nav-rail-item-active:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.lime}"
    typography: "{typography.nav}"
    rounded: "{rounded.control}"
    height: "60px"
  bottom-nav:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-secondary}"
    height: "56px"
  resume-bar:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.text}"
    height: "60px"
  muscle-tag:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.text-secondary}"
    rounded: "{rounded.pill}"
    height: "24px"
  pb-mark:
    backgroundColor: "{colors.record-gold}"
    textColor: "{colors.on-gold}"
    rounded: "{rounded.badge}"
    height: "20px"
  rest-timer:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.text}"
    rounded: "{rounded.surface}"
  rest-timer-done:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.on-lime}"
---

# Design System: Workout Log & Fitness Tracker

## Overview

**Creative North Star: "One thing at a time"**

The app is used on a phone in a gym, one-handed, in short glances between sets. The interface recedes to near-black and lets one thing speak: the next action. Lime is that voice. It says go, done, or this far along, and it stays silent everywhere else.

It is a full re-theme of MUI, not a custom widget kit. Tokens live in `frontend/src/theme/index.ts`. The reasons behind the system, and the chosen "Focus" layout, are in ADR 0002.

**Key Characteristics:**
- Dark only, with three tonal steps instead of borders and shadows.
- One accent, always meaningful.
- Large, heavy, tabular numbers.
- 44px minimum targets, with the main action in thumb reach.

## Colors

Near-black neutrals with a cool cast, one electric accent and one reserved gold.

### Primary
- **Lime** (lime): primary buttons, active navigation, completed sets, progress and chart data, focus rings, caret, links, and the rest timer once rest is done. Text on it is on-lime.

### Secondary
- **Record Gold** (record-gold): the PB badge.

### Neutral
- **Ground** (ground): the page.
- **Surface** (surface): containers, the rail and bottom navigation.
- **Raised** (raised): anything above a surface: tags, menus, alerts, snackbars, the resume bar, the running rest timer, hover fills.
- **Hairline** (hairline): dividers between rows, dialog and menu edges.
- **Control** (control): outlines of inputs and outlined buttons (≥3:1 against ground and surface).
- **Text** and **Secondary text** (text, text-secondary): both clear 4.5:1 on all three tonal steps.
- **Semantic** (danger, success, warning, info): validation, destructive actions and alert icons, always with an icon or words.

### Named Rules
**The Lime Means Something Rule.** Lime marks an action, a completion or progress. If removing it loses no information, it should not be there.

**The Gold Is Earned Rule.** Gold marks a personal record and nothing else, so a record never looks like an ordinary completed set.

## Typography

**Font:** Inter Variable (with system-ui, sans-serif), self-hosted.

**Character:** One neutral sans. Hierarchy comes from weight and size, and figures are tabular everywhere so columns and countdowns do not shift.

### Hierarchy
- **Headline** (750, 1.75rem, 1.15): the page title, one per screen.
- **Title** (700, 1.25rem, 1.25): section heads, exercise names, dialog titles, total figures.
- **Title small** (650, 1.0625rem, 1.3): headings inside a surface.
- **Body** (400, 1rem, 1.5) and **Body small** (400, 0.875rem, 1.45): default text and supporting text. Prose stays within 70ch.
- **Label** (600, 0.8125rem): column heads and tags.
- **Button** (650, 0.9375rem) and **Nav** (550, 700 when active, 0.75rem).

### Named Rules
**The Sentence Case Rule.** Nothing is uppercased: not buttons, not column heads, not labels.

## Layout

Phones get a bottom navigation with five destinations; Account sits in a menu in the page header. From 900px a sticky 88px rail holds the same destinations with Account at its foot. The current section stays lit on its detail pages.

Content caps at 1120px (760px for detail and editor pages). Page padding is 16px, 24px from 600px and 40px from 900px. Spacing follows an 8px unit. The combined height of the bars at the bottom is published as `dockHeight`; sticky and floating elements offset by it.

## Elevation & Depth

Flat. Depth is tonal: ground, surface, raised. MUI's default shadows remain only on true overlays (dialogs, menus), which also carry a 1px hairline edge because shadows barely show on near-black.

## Shapes

16px on surfaces and dialogs, 12px on controls, pills for tags, 6px on the PB badge. Rows inside a surface are square, divided by hairlines, with no line after the last row. Surfaces are never nested.

## Components

### Buttons
- **Primary:** lime fill, one per view region. **Quiet:** raised fill (`color="inherit"`, contained) for choices and adjustments. **Outlined:** control-grey outline, light text. **Text:** light text, raised fill on hover. **Destructive:** danger, filled only inside confirm dialogs.
- **Feedback:** 160ms color change and a slight press (scale 0.98). No ripple.
- **Focus:** 2px lime ring, 2px offset; inset inside navigation bars. On a lime background the ring uses on-lime.

### Chips
- **Muscle tag:** raised pill with secondary text. No per-group color.

### Cards / Containers
- The `surface` token is the only container. Padding is 8 to 16px around tables and forms, 16 to 24px in empty states.

### Inputs / Fields
- Outlined, 12px radius, control-grey outline, lime when focused, danger with helper text on error. Set inputs use numeric keyboards.

### Navigation
- 24px Lucide icons over 0.75rem labels. Active: lime and heavier; on the rail also a raised fill.

### Resume bar
- While a workout runs, every other tab shows a raised bar above the navigation with the workout name, its progress or rest countdown, and Resume. When rest ends the bar turns lime and says "Rest done".

### Workout dock
- One 56px lime button above the navigation drives the workout: "Complete set N" with weight × reps, then "Next: exercise", then "Finish workout"; in an empty workout it is "Add exercises". While a rest runs the rest timer takes its place. It is part of `dockHeight`.

### Rest timer
- Raised bar with a draining line, large digits, −15s, +15s and Skip; the digits open a full-screen timer. On phones one line under them names the next set. At zero it turns lime, announces "Rest done" and holds until "Got it". It vibrates once unless reduced motion is on.

### Live workout
- Header with name, elapsed time, set count, options and Finish; an empty workout shows only the name, time and options. Finishing with sets left asks first. A film strip (phone) or list (desktop) of exercises with one segment per set and a tick when done. One exercise at a time: artwork, name, rest options, and its sets.
- The set being worked on is shown large on a surface; the others are compact rows. Done rows have a faint lime wash.
- A set is removed by swiping it left (touch and pen) or with its remove button. Both act at once and offer Undo in the snackbar.

### Home
- One routine on stage with its exercises and Start: a swipeable strip on phones, a list beside a large stage from 900px. While a workout runs, a raised card with its progress and rest countdown leads, and Start buttons drop to outlined.

### Library
- Front and back body map with the muscle group chips under it: a sticky left column from 900px, above the results on phones. The chips are the accessible control; the map is a pointer shortcut hidden from assistive technology. The chosen group is lime on both.
- Results are an artwork gallery with name and group. Only the user's own exercises are marked ("Personal"). A tile opens a sheet with the description and, for own exercises, Edit and Delete.
- Search and group live in the URL. Back restores them with the scroll position.

### Routines
- List: full-width link rows on one surface with a totals line. Detail: exercises on one surface; equal sets collapse to "3 × 10 at 60 kg", differing sets are listed.
- Editor: large kg and reps fields per set. The set number opens Move up and Move down; the exercise's options menu holds Move and Remove. Removals act at once with Undo; Cancel asks only when something changed.
- On phones Start workout and Save routine sit in the bottom dock. Start drops to outlined while a workout runs.

### History
- The list groups workouts by month, one surface each. A row is one link: day, name, then sets, reps and volume, which become columns with heads from 900px.
- A workout's review has no lime button: totals, then its personal records, then each exercise with its sets, a closing workout total, and a quiet "Delete workout". Editing uses the same rows and menus as the routine editor.

### Stats
- The period is a radio group drawn as chips that wrap; the selected one is lime. Changing it keeps the previous figures dimmed until the new ones arrive.
- One lime series per chart, one y axis, no legend. Bars are at most 24px wide with 4px tops. Each chart has a visually hidden table with the same figures.
- A section without data shows one line of text, never empty axes.
- Personal records are a list on phones and a table from 900px. Their figures are plain text; gold stays on the PB badge.

### Log in and register
- The muscle figure, front and back with a few muscles lit, is the product's picture: beside the form from 900px, cropped above it on phones. It is hidden from screen readers and its space is reserved.
- Both screens share one frame placed from the top, so the fields don't jump between them.

### Account
- Who is signed in comes first, then titled sections, with the title beside its fields from 900px. Save name is the only lime button, and only once the name has changed. Log out is outlined; artwork credits come last.

### Sheet
- A task over the current screen: bottom sheet on phones, dialog from 900px.

### Exercise imagery
- Shared exercises with a licensed drawing use it (recoloured to a light grey, `#C9CED6`, a step brighter than secondary text so line art balances the solid figures); every other exercise shows the muscle figure with its group in lime. Tiles are 12px-radius raised squares; large artwork sits in a 16px panel.

### PB badge
- Gold block reading "PB", titled "Personal record". The saved-workout summary adds a trophy and which best it was.

### Icons
- `lucide-react` only: 1.75 stroke, 20px inline, 24px in navigation, set by the theme.

## Do's and Don'ts

### Do:
- **Do** use theme tokens; no color literals in components.
- **Do** keep one lime button per view region.
- **Do** pair every semantic color with an icon or words.
- **Do** offset anything fixed to the bottom by `dockHeight`.
- **Do** keep targets at 44px or more.

### Don't:
- **Don't** use gradients, glass, glows or resting shadows.
- **Don't** nest surfaces or build grids of identical cards.
- **Don't** use lime or gold as decoration.
- **Don't** mix in another icon set or typeface.
- **Don't** add motion that carries no feedback, or that ignores reduced motion.
