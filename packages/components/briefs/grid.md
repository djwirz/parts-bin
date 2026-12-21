---
component: grid
tag: pb-grid
status: prototype
---

# Grid

A two-dimensional set of cells, each in one of three states, with one tab stop, arrow keys and one selected cell. Respiratory-view's day strip, made generic.

## Seen in

- **respiratory-view**, `app/src/Strip.tsx` and `grid.ts`: seven weekday rows by N week columns, Monday first, one strip per inhaler (controller, rescue). Each day is a button in a `role="group"` with one tab stop, `aria-pressed` for the selected day, arrows (left and right move a week, up and down a day), Home and End for the first and last day, and selection that follows focus. A day is confirmed (solid border, a number), provisional (dashed border, hatching, "at least") or not known (dotted border, dots, a question mark), by its ADR 0004. Shade, 0 to 4, is extra and only on confirmed days. A `changed` day (amended after confirming) has a double border; an `updated` day (changed since the reader last looked) has a corner dot. It has its own legend, and scrolls sideways at 360 px (13 weeks is about 530 px).
- **bid-storm**, `site/src/latency.ts`: a latency heatmap. It does **not fit**; see "Inside an SVG tree".

## Consumed by

respiratory-view (two strips). One consumer, with a real page and tests to adopt it back into. bid-storm's heatmap is not a consumer.

## Behaviour

- Properties: `cells`, `rows`, `columns`, `selected`, `wrap`, `label` (the grid's accessible name), `layout` (`auto`, `across` or `down`), `hide-key` and `keyWords` (the words in the key).
  - `cells`: an array of `{ key, row, column, state, mark?, level?, label, amended?, updated? }`. `row` and `column` are zero-based places in the grid as the app means it (weekday, week). `key` is the app's own id (a date); `label` is the whole accessible description of the cell, written by the app.
  - `rows` and `columns`: optional axis labels (weekday names, week starts). Shown, not interactive.
  - `selected`: a `key`, or none.
- It knows nothing about dates, inhalers or doses. The app builds keys, labels, marks and levels; respiratory-view's `grid.ts`, `describe` and `level` keep doing that.
- Draws the layout with weeks across when the container is wide and **weeks down when it is narrow** (measured, not a media query: the grid is `across` when every column fits at 40 px with a 40 px label, else `down`), so it never scrolls sideways at 360 px. The rows in the document are the rows drawn, so a screen reader's table keys match the picture. Arrow keys follow what is drawn.
- Event: `pb-select` with `{ key }`, when the person presses Enter or Space on a cell, or clicks it. Focus alone does not select (see Keyboard).
- A built-in key (legend) draws the three states with the real cell look, with overridable words, because an app cannot reproduce a shadow-DOM drawing.
- Colour: `--pb-grid-tone` sets the shade colour and defaults to `--pb-color-accent`; `--pb-grid-tone-text` is the mark's colour on the darkest shade (default `--pb-color-accent-text`). An app with two series (controller, rescue) sets both per grid.

## States

Per cell:

| State | Look | Mark |
|---|---|---|
| `confirmed` | solid border, optional shade 0 to 4 | the app's `mark`, zero included |
| `provisional` | dashed border, hatch | the app's `mark` (for example "≥2"), or "…" |
| `not-known` | dotted border, dot pattern | always "?" |

The words are the state pill's Confidence group (`confirmed`, `provisional`, `not-known`), so one vocabulary everywhere. Respiratory-view says `unknown`; its adoption maps it.

Also: amended (double border), updated (corner dot), selected, focused, an absent cell (padding: no border, no focus), a whole week not known, light and dark.

## Rules

- **Not known is never zero.** A `not-known` cell draws "?" and ignores `mark` and `level`. The grid has no numeric property. A date inside the record with no data is the app's to pass as `not-known`; the grid fills no gaps. A confirmed cell may show "0".
- **State is never carried by colour alone.** Border style, pattern and mark each differ per state, and the state word is in the cell's accessible name. Shade is extra and applies only to `confirmed`. Forced-colours mode keeps border styles and marks.
- The mark text reaches 4.5:1 on every shade level in every theme, and the state border (`muted`) 3:1 on the cell and the page, checked in `test/grid.test.ts` for Holdfast light and dark and Crapless. The state border is drawn in `muted`, not `line`: Holdfast's `line` is about 1.3:1 on the page. The darkest shade first failed in Holdfast light at 80% (4.0:1), so it is 90%.

## Keyboard

APG's date-grid pattern, with one deliberate change from respiratory-view today.

- One tab stop for the whole grid (roving focus): the selected cell, else the first cell.
- Arrows move to the neighbouring cell in the drawn direction. An absent cell is skipped, never focused. At an edge focus stays.
- Home and End: first and last cell of the row. Ctrl+Home and Ctrl+End: first and last cell of the grid.
- Enter or Space selects the focused cell; a click does too. **Arrows move focus without selecting**, so a screen reader hears one cell at a time and the app's detail panel does not change on every key. (Respiratory-view today selects on arrow, and its day-detail panel updates with it; that changes to Enter. Its e2e already uses Enter.)
- `wrap`, off by default: down from the last row goes to the top of the next column, so a day-by-day order works as respiratory-view's does today.
- When the layout switches between wide and narrow, the focused cell stays focused.

## Accessibility

- **`role="grid"`** with `row` and `gridcell` children, `aria-rowindex` and `aria-colindex`, and `aria-selected` on the selected cell. Why: the content is two-dimensional and screen readers announce a gridcell's row and column, which here is real information ("Tuesday, week 4"). A `listbox` has no second dimension, so the week and weekday structure would be lost. A `toolbar` is for a few commands with one axis of arrows; a cell here is data, not a command. Respiratory-view's group of buttons with `aria-pressed` tells a screen reader nothing about position.
- Costs: a grid puts NVDA and JAWS into focus mode on entry, which is what arrow keys need; the DOM must be real rows of gridcells (the CSS layout is by row, and the narrow layout reorders by CSS grid placement, not by moving nodes); and each cell's name must carry the whole description, since a screen reader reads the name, not the mark.
- The tab order and the reading order are the same whichever layout is drawn.
- Selecting speaks nothing by itself. The page decides: it fires the announcer once when its detail panel changes.
- Contrast and forced colours as under Rules. No motion except a focus ring, with no transition under `prefers-reduced-motion`.

## Inside an SVG tree

Custom elements do not render inside an SVG tree (spec §9). **bid-storm's heatmap is drawn as SVG `<rect>` elements by D3, sparse (only non-empty cells exist), with intensity and no states, and "nearest non-empty cell" arrow keys.** `pb-grid` cannot replace those rects, and it solves a different problem: a full or padded rectangle of cells in three states. It does not fit, and is not built for it. What carries over is the keyboard idea; bid-storm already has it. Revisit only if bid-storm draws its map in HTML.

## Won't do

- Compute states, levels or marks, or know about dates, doses or puffs.
- Sort, fill gaps or interpolate.
- Select a range, or more than one cell.
- Sparse maps, SVG drawing or the bid-storm heatmap.
- Tooltips or hover detail; the app has a detail panel.
- Freshness ("as of"): its own component, with the freshness wrapper.
- The "show as a table" fallback: stays in the app.
- A free colour property beyond `--pb-grid-tone`.

## Stories

Each state; amended and updated; selected and focused; a week all not known; a zero confirmed beside a not-known day; two tones (controller and rescue); weeks across and weeks down; 360 px and 900 px; keyboard moves, edges, Home, End, Ctrl+Home, Ctrl+End, Enter, `wrap`; light, dark and the crapless theme.

## Not confirmed

A real screen reader's reading of the grid (VoiceOver, NVDA). Forced colours (written, not looked at). Use in a real page.

## Explored
Explored 2026-12-21 on a design canvas at 360 px, in holdfast light, holdfast dark and crapless, on the shape of respiratory-view's fixture (91 days: 55 confirmed, 1 provisional, 35 not known). Dan picked **B, the calendar**, which was the recommended option.

**Chosen: B.** Bordered tiles that become a calendar when narrow: weeks across when every column fits, weeks down (seven columns) at 360 px, with no sideways scroll.

Not chosen:
- **A, tiles with weeks across:** respiratory-view's look made generic. At 360 px the oldest weeks sit behind a sideways scroll.
- **C, dense squares:** all 13 weeks fit across, but at 22 px they are under the usual touch size and no number can be read without selecting.

Dan's other three calls were not asked separately; they are the leans, built as written unless Dan overrides them: Home and End as row ends with Ctrl for the corners, Enter or Space selects (arrows only move focus) with `wrap` off, and the key inside the component.

Built as B. Choices made in the build:
- `layout` is `auto` by default: the grid measures its own width (a `ResizeObserver`, and once before the first draw) and goes `across` only when every column fits. It is not a media query, because the document must hold the rows that are drawn. Focus stays on its cell when the layout turns.
- `cells` is cleaned: an unknown state becomes `not-known`, never `confirmed`; a not-known cell says "?" whatever `mark` and `level` say; `level` is clamped to 0 to 4 and ignored unless confirmed; the first cell at a place wins.
- The accessible name is the app's `label`, with the state said ("not known", "provisional") if the app left it out.
- `selected` is set by the grid when a cell is chosen, as well as announced with `pb-select`, so an app that ignores the event still has a working selection.
- State borders are `muted`, not `line`. Shade levels are 0, 10, 20, 32 and 90 percent of the tone mixed into the surface; the darkest takes the tone's text colour.
- The key is three rows drawn with the real cell look. Not confirmed: reading in a real screen reader (VoiceOver, NVDA); forced colours (written, not looked at); the crapless theme beyond the contrast test (the stories show holdfast only); a real use in respiratory-view.
