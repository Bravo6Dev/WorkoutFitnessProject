---
status: accepted
---

# Bundled, licensed exercise imagery without backend changes

Exercises gain a visual identity in the library, pickers, exercise detail and the live workout (not in history or statistics tables). We bundle everything in the frontend and change no API, schema or seed data: shared exercises are read-only and cannot be renamed, so a frontend map from shared exercise name to illustration, applied only when `isSystem` is true, is stable.

Two sources, in priority order:

1. **Everkinetic** line art (CC BY-SA 4.0) for shared exercises it depicts accurately. A drawing is accepted only when equipment, body position (standing/seated/lying) and number of working limbs match; minor grip or width differences are allowed. Near-matches that fail the rule (e.g. seated military press for a standing overhead press) are rejected rather than used to raise coverage. The drawings are recoloured for the dark theme, so the modified files are published under CC BY-SA 4.0 with attribution and a statement of the change.
2. **Muscle figure** for every other exercise, shared or personal: path data from MuscleMap (`@musclemap/assets`, MIT), copied into a local component rather than added as a dependency, with the target muscle group lit in the lime accent. Thumbnails show one view cropped to the lit region; detail shows front and back; Full Body lights every muscle on the uncropped front figure.

Initials appear only if a figure cannot be rendered. Credits for both sources live on the Account screen and in the README; MuscleMap's MIT notice also stays in the copied file's header.

## Considered Options

- **free-exercise-db photos** (40/40 coverage). Rejected: its README disclaims the images' copyright and they appear to be commercial stock.
- **Everkinetic plus wger fill-ins** (36/40). Rejected: mixes photos, cartoons, AI images and line art.
- **`react-body-highlighter` or similar npm packages.** Rejected: stale releases, cruder art or unthemeable colours, and a new runtime dependency.
- **body-muscles (Apache-2.0).** Runner-up; MuscleMap reads better at 44px and maps more directly to our twelve groups. MuscleMap's paths were traced over AI-generated references; accepted knowingly.
- **An `imageUrl` field from the API.** Deferred: requires schema, seed and contract changes for no user-visible gain today.

## Consequences

- Renaming a shared exercise in the seed would silently drop its illustration; the name map must be updated with it.
- Both visual styles share one tile (elevated surface, 12px radius); Everkinetic lines use a light grey (`#C9CED6`, between secondary and primary text) so that thin line art holds its own beside the solid muscle figures, and never lime, so lime stays the muscle-highlight signal. The colour and stroke widths are written into the SVG files, which cannot read theme tokens.
