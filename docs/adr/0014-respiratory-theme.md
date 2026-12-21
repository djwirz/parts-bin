# ADR-0014: The respiratory theme

- Status: accepted
- Date: 2026-12-21
- Extends ADR 0007 and ADR 0013.

## Context
respiratory-view, a SMART on FHIR inhaler-use app on synthetic data, adopts `pb-grid` (its own ADR 0018). The grid reads `bg`, `surface`, `text`, `muted` and `accent`, so the app needs a theme in `@djwirzz/tokens`.

## Decision
- **`respiratory`** has light and dark files and fills the eleven semantic colours from the app's stylesheet: `bg` and `surface` are the same, `accent` is the controller blue, `accent-text` is white (light) or the page colour (dark) and reaches 4.5:1 on the grid's darkest shade. `focus` is the text colour, which is well over 3:1.
- **Extras:** `color.controller` and `color.rescue`, as Crapless has its own colours (ADR 0013). Both reach 4.5:1 on the page. `controller` equals `accent`.
- **`ok`, `bad` and `warn`** take Holdfast's values and are unused by the app. The app shows no verdict colours, on purpose (its patent line); they exist because ADR 0007 requires every name in every mode.
- **`respiratory.compat.css`** maps `--bg`, `--fg` (from `text`), `--muted` and `--line`. The app's `--controller` and `--rescue` are RGB triplets used inside `rgb()`, so they stay in the app.

## Consequences
- A minor version of `@djwirzz/tokens` (0.4.0); `@djwirzz/components` widens its peer range to `^0.4.0`.
- The grid contrast test runs for both modes of this theme.
- Renaming or removing these names is a major version.
