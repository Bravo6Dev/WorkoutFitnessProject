---
name: Workout Log & Fitness Tracker
description: Training data set like an athletics results sheet, on cool white paper with a track-blue rail.
colors:
  track-blue: "#1B3F8F"
  lane-yellow: "#F5C400"
  paper: "#FFFFFF"
  slate-50: "#F7F8FA"
  slate-100: "#EDF0F5"
  slate-200: "#D8DEE8"
  slate-400: "#8E9BB0"
  slate-600: "#49576D"
  slate-900: "#14171C"
  error-red: "#B32B37"
  success-green: "#25613B"
  warning-amber: "#8A520C"
  ink-chest: "#873A40"
  ink-back: "#295580"
  ink-shoulders: "#5A467C"
  ink-biceps: "#6A4D2F"
  ink-triceps: "#7A3E67"
  ink-forearms: "#4E596B"
  ink-core: "#376463"
  ink-quadriceps: "#3C6743"
  ink-hamstrings: "#7B4B32"
  ink-glutes: "#783D55"
  ink-calves: "#555F36"
  ink-full-body: "#344D72"
typography:
  timing-board:
    fontFamily: "Inter Tight Variable, system-ui, sans-serif"
    fontSize: "clamp(4.5rem, 22vw, 6rem)"
    fontWeight: 750
    lineHeight: 1
    fontFeature: "lnum, tnum"
  headline:
    fontFamily: "Inter Tight Variable, system-ui, sans-serif"
    fontSize: "2.074rem"
    fontWeight: 750
    lineHeight: 1.15
    letterSpacing: "-0.025em"
    fontFeature: "lnum, tnum"
  title:
    fontFamily: "Inter Tight Variable, system-ui, sans-serif"
    fontSize: "1.44rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.015em"
    fontFeature: "lnum, tnum"
  title-small:
    fontFamily: "Inter Tight Variable, system-ui, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 700
    lineHeight: 1.3
    fontFeature: "lnum, tnum"
  body:
    fontFamily: "Inter Tight Variable, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "lnum, tnum"
  body-small:
    fontFamily: "Inter Tight Variable, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "lnum, tnum"
  label-column-head:
    fontFamily: "Inter Tight Variable, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    letterSpacing: "0.02em"
    fontFeature: "lnum, tnum"
  label-button:
    fontFamily: "Inter Tight Variable, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 650
    fontFeature: "lnum, tnum"
rounded:
  base: "6px"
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
    backgroundColor: "{colors.track-blue}"
    textColor: "{colors.paper}"
    typography: "{typography.label-button}"
    rounded: "{rounded.base}"
    padding: "6px 16px"
    height: "44px"
  button-outlined:
    backgroundColor: "transparent"
    textColor: "{colors.track-blue}"
    typography: "{typography.label-button}"
    rounded: "{rounded.base}"
    padding: "5px 15px"
    height: "44px"
  button-text:
    backgroundColor: "transparent"
    textColor: "{colors.track-blue}"
    typography: "{typography.label-button}"
    rounded: "{rounded.base}"
    padding: "6px 8px"
    height: "44px"
  nav-rail:
    backgroundColor: "{colors.track-blue}"
    textColor: "{colors.paper}"
    width: "224px"
  nav-rail-item:
    textColor: "{colors.paper}"
    rounded: "{rounded.base}"
    height: "48px"
  top-bar-mobile:
    backgroundColor: "{colors.track-blue}"
    textColor: "{colors.paper}"
  bottom-nav:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.slate-600}"
    height: "56px"
  table-cell:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.slate-900}"
    typography: "{typography.body-small}"
    height: "44px"
  table-head-cell:
    textColor: "{colors.slate-600}"
    typography: "{typography.label-column-head}"
  muscle-tag:
    backgroundColor: "transparent"
    rounded: "{rounded.pill}"
    typography: "{typography.label-column-head}"
    height: "24px"
  pb-mark:
    backgroundColor: "{colors.lane-yellow}"
    textColor: "{colors.slate-900}"
    typography: "{typography.label-column-head}"
    padding: "1px 4px"
  timing-board:
    backgroundColor: "{colors.lane-yellow}"
    textColor: "{colors.slate-900}"
    typography: "{typography.timing-board}"
    rounded: "{rounded.base}"
    padding: "16px"
  timing-board-done:
    backgroundColor: "{colors.slate-900}"
    textColor: "{colors.lane-yellow}"
  input-outlined:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.slate-900}"
    rounded: "{rounded.base}"
    height: "44px"
---

# Design System: Workout Log & Fitness Tracker

## Overview

**Creative North Star: "The Official Results Sheet"**

Every screen reads like an athletics results sheet pinned trackside: cool white paper, near-black ink, rows divided by hairline rules, and every figure set in tabular lining numerals so columns line up the way official results do. A deep track-blue rail (desktop) or top bar (phone) frames the sheet; lane-yellow appears only where the stadium would put it, on the rest-timer timing board and on PB marks.

The system is a disciplined restyle of MUI standard controls, not a custom widget kit. Density is working density: 44px touch rows, compact tables, white paper strips laid on a barely-cool grey ground with no cards floating in shadow. Colour carries meaning, never decoration: blue for the frame and primary actions, yellow for records and the clock, one ink per muscle group for small tags.

The build rejects the category default of a dark neon fitness dashboard with glowing rings: the ground is light, the charts are flat single-colour bars and lines, and nothing glows.

**Key Characteristics:**
- Cool white results paper on a slate-50 ground; one slate ramp is the only neutral scale.
- Tabular lining figures globally (set on the root element).
- Hairline 1px slate-200 rules separate rows, sections, and page headers.
- Track-blue frame: desktop rail, mobile top bar, primary buttons, chart series, focus ring.
- Lane-yellow reserved for the timing board and PB marks.
- Flat throughout: no resting elevation anywhere in the shell or content.

## Colors

A cool, near-monochrome results paper with one deep blue frame, one rationed signal yellow, and twelve muted inks for muscle groups.

### Primary
- **Berlin Track Blue** (track-blue): the nav rail and mobile top bar, contained primary buttons, text-button and link colour, chart bars and lines, the 2px focus ring, caret, and (at 20% alpha) text selection.

### Secondary
- **Lane Yellow** (lane-yellow): the rest-timer timing board ground (and its ink once rest is done) and the PB mark. Nowhere else.

### Tertiary
- **Muscle-Group Inks** (ink-chest through ink-full-body): one muted, mid-dark ink per muscle group, used only as the text and outline colour of the small outlined muscle tag. Unknown groups fall back to slate-600.

### Neutral
- **Results Paper** (paper): table, list, chart, and empty-state surfaces; the mobile bottom navigation; text on track blue.
- **Cool Ground** (slate-50): the page background behind paper strips; scrollbar track.
- **Pale Slate** (slate-100): the info-tone light role (selected toggle and info alert fills).
- **Hairline Slate** (slate-200): every divider: row rules, page-header underline, bottom-nav top rule, chart grid and axes.
- **Field Slate** (slate-400): outlined input borders and scrollbar thumb.
- **Secondary Ink** (slate-600): secondary text, column heads, axis tick labels.
- **Results Ink** (slate-900): primary text; the timing board's ground once rest is done.
- **Status** (error-red, success-green, warning-amber): MUI status roles only (destructive actions, validation, alerts); darkened to hold contrast on paper.

### Named Rules
**The Lane-Yellow Rule.** Lane yellow marks the clock and records only: the timing board and the PB mark. Never a button, highlight, chart series, or background accent.

**The One Ramp Rule.** The slate ramp is the only neutral scale. Do not introduce warm greys, MUI grey, or ad-hoc hex neutrals.

**The Tag-Only Ink Rule.** Muscle-group inks colour the small outlined tag and nothing larger: no filled chips, row tints, or chart series.

## Typography

**Display Font:** Inter Tight Variable (with system-ui, sans-serif)
**Body Font:** Inter Tight Variable (same family)

**Character:** One condensed-feeling workhorse sans carries everything, from 6rem timing-board seconds to 0.75rem column heads; hierarchy comes from weight (400 to 750) and size, never a second family. Tabular lining figures are on globally so every number aligns in its column.

### Hierarchy
- **Timing board** (750, clamp(4.5rem, 22vw, 6rem) on phones, 6rem from sm, line-height 1): rest-timer seconds only.
- **Headline** (750, 2.074rem, 1.15, -0.025em): the page title in the page header. One per screen.
- **Title** (700, 1.44rem, 1.25, -0.015em): section heads and exercise names in workout blocks.
- **Title small** (700, 1.2rem, 1.3): chart titles and the product name in the rail and auth frame (1rem in the mobile top bar).
- **Body** (400, 1rem, 1.5): default text; row primary lines set at 700.
- **Body small** (400, 0.875rem, 1.5): table cells, row meta lines, the timing board's exercise name (700).
- **Column head** (700, 0.75rem, 0.02em, uppercase): table head cells. The totals strip uses the same uppercase label at caption weight with 0.06em tracking.
- **Button label** (650, sentence case, no text-transform).

### Named Rules
**The Tabular Everything Rule.** Lining tabular numerals apply to the whole document. Never switch a number to proportional figures; right-align numeric columns.

**The Sentence-Case Action Rule.** Buttons and nav labels are sentence case. Uppercase belongs only to column heads and data labels, the results-sheet heading row.

## Layout

An app shell: on desktop (md and up) a sticky full-height 224px track-blue rail beside the content column; below md a sticky track-blue top bar plus a fixed 56px bottom navigation (with safe-area padding) for the five main destinations. Account lives in the rail on desktop and in the top-bar menu on phones.

The content column caps at 1040px plus padding (wide pages); a 760px detail width exists for focused pages. Page padding is 16px (xs), 24px (sm), 40px (md); top padding 24px / 40px; bottom padding clears the mobile nav plus 32px. Spacing follows MUI's 8px unit; screens stack sections at 24px, with 8 to 12px inside sections.

Grids are simple: two columns from lg on Home, two chart columns from md, totals at 2-up on phones and 4-up from sm. Wide tables scroll horizontally in a focusable region rather than squeeze; the workout set table hides the Target column below sm and folds the target under the set number.

**The 44px Floor Rule.** Every interactive target, table row, and input is at least 44px tall (nav rail items 48px, bottom-nav 56px).

## Elevation & Depth

Flat. Buttons disable elevation; the app bar, bottom nav, rest timer, and accordions all render at elevation 0. Depth comes from tone instead: white paper strips on the slate-50 ground, separated by 1px slate-200 hairlines. The only shadows are MUI's defaults on true overlays (menus, dialogs, select popovers, snackbars), where they mark something floating above the sheet.

The focus ring is the one structural ornament: a 2px solid track-blue outline at 3px offset, inverted to white (offset -3px) on the blue rail and top bar.

**The Paper-Not-Cards Rule.** Content sits on paper strips divided by rules, not in floating shadowed cards. The auth frame is the only bordered card (outlined, 1px).

## Shapes

Gentle, small corners (6px) on buttons, inputs, nav items, the timing board, and the auth card. Muscle tags are MUI's small outlined pill (16px radius). Paper strips and tables run square-edged into their hairline rules. The timing board carries a full 1px results-ink border; the PB mark is a square-cornered yellow block.

## Components

### Buttons
Standard MUI buttons, sentence case, 650 weight, 44px minimum height, no elevation.
- **Shape:** gently rounded (6px).
- **Primary (contained):** track-blue fill, white label. One per view region: Start workout, Save, Finish workout, Log in.
- **Outlined:** track-blue label and outline for secondary actions (Add exercises, Create routine, Start empty workout while a workout is in progress).
- **Text:** track-blue label for row actions (Start, View all, Add set, Retry).
- **Destructive:** error-red contained, inside confirm dialogs only.
- **Focus:** 2px track-blue ring, 3px offset.

### Chips
- **Muscle tag:** small outlined chip, text and outline in that group's ink, transparent fill. Sits beside the exercise name in workout blocks, tables, and records.

### Cards / Containers
- **Corner Style:** square paper strips; 6px only on the outlined auth card.
- **Background:** paper on the slate-50 ground.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** a 1px slate-200 bottom rule closes each strip (exercise blocks, empty states, chart surfaces, list rows).
- **Internal Padding:** 8 to 16px in workout blocks; 16 to 24px in empty states; 20 to 32px in the auth card.

### Inputs / Fields
- **Style:** MUI outlined fields with a slate-400 outline and 6px radius; numeric set inputs are right-aligned and at least 44px tall, with numeric or decimal input modes.
- **Focus:** MUI's track-blue outline.
- **Error / Disabled:** error-red outline and helper text; MUI disabled defaults.

### Navigation
- **Desktop rail:** track-blue, product name at title-small, 48px items with outlined icons; hover is white at 10%, current page white at 17% with a 700 label.
- **Mobile:** track-blue top bar with product name and an account menu; white bottom navigation with labels always shown, a hairline top rule, and the active item in track blue.

### Results Table
The core pattern: MUI small tables on paper, 44px rows, 1px slate-200 row rules, uppercase 0.75rem slate-600 column heads, numeric columns right-aligned. The live set table reads Set / Target / kg / Reps / Done / Remove, with a checkbox to mark completed sets.

### Timing Board (signature)
The rest timer is a sticky board pinned above the bottom nav (or the viewport bottom on desktop): lane-yellow ground, results-ink text, 1px ink border, centered mm:ss at the timing-board size. While running it offers -15 s, +15 s, and Skip as ink-coloured outlined buttons. At zero it inverts to an ink ground with yellow figures, reads "REST DONE", and holds until "Got it" is pressed; it also vibrates once (unless reduced motion is set) and announces via snackbar. Ripple is disabled on its buttons.

### PB Mark
A small lane-yellow block with results-ink "PB" in 700 all-small-caps at 0.75rem, rendered as an abbreviation titled "Personal best". It marks record sets and only those.

## Do's and Don'ts

### Do:
- **Do** put every number in tabular lining figures and right-align numeric columns.
- **Do** separate rows and sections with 1px slate-200 hairlines on paper, results-sheet style.
- **Do** keep the frame track-blue: desktop rail, mobile top bar, primary buttons, chart series, focus ring.
- **Do** reserve lane yellow for the timing board and PB marks.
- **Do** colour muscle groups only through the small outlined tag in that group's ink.
- **Do** keep every target at least 44px and give the focus ring 2px track blue at 3px offset.
- **Do** use MUI standard controls with the theme overrides rather than custom widgets.

### Don't:
- **Don't** use a dark neon dashboard look: no glowing rings, gradients, or dark grounds.
- **Don't** add resting elevation or shadowed cards; shadows belong only to overlays.
- **Don't** use lane yellow for buttons, highlights, or chart series.
- **Don't** introduce neutrals outside the slate ramp or a second typeface.
- **Don't** uppercase buttons or navigation; uppercase is for column heads and data labels only.
- **Don't** fill chips or tint rows with muscle-group inks.
