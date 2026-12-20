---
component: score-row
tag: pb-score-row
status: prototype
---

# Score row

A label, a value and a signed change: one line of a table of numbers.

## Seen in
Crapless `table/Panel.tsx`: each player's net (plus or minus) and bankroll. Chicago euchre's team scores per hand come in `pb-score-board`, which is built from these rows.

## Consumed by
Crapless players sheet (the `trailing` slot of `pb-seat`, or alone), and `pb-score-board`.

## Behaviour
- Properties: `label`, `value` (number or none), `change` (signed number or none), `target` (optional number: the score that wins).
- `value` none is drawn as an en dash and the words "Not known", never 0 (state-pill rule). `change` none draws nothing, and 0 draws "±0".
- The sign is a real minus sign (U+2212) and a plus, not colour alone: negative and positive changes also get an arrow glyph.
- Numbers use tabular figures so a column lines up. The value can be negative (euchre scores can drop below zero).
- `target` adds "of 40" after the value, and a thin progress mark that is decorative.
- When `value` or `change` changes the new text is announced once through the announcer, politely, with the label ("Team 1, 24, plus 6").

## States
Value only, with change positive, negative, zero, none; unknown value; with target; negative value; long label; in light and dark.

## Keyboard
None. Not interactive.

## Accessibility
- Reads as "label, value, change". The progress mark is `aria-hidden`.
- Contrast 4.5:1; change tones use `ok` and `bad` from the tokens, with the sign and glyph carrying meaning too.
- Under forced colours the glyphs stay.

## Inside Crapless's SVG felt
No: the felt shows no scores. Only the panel's HTML.

## Won't do
- Animate or tumble the number (the "price odometer" is a fun candidate of its own).
- Format money or currency: the app passes a string for `value` when it needs one (an optional `display` property overrides the number's text).
- Sort rows or rank them (`pb-score-board` orders).
- Convert chips or compute change.

## Stories
Each state above; announce on change; a column of rows lines up; negative scores; `target`; unknown.

## Explored
Explored 2026-12-20 on a design canvas, in the holdfast light, holdfast dark and crapless tokens. Dan picked **B, with a small bar**, not the recommended option (A, plain columns).

**Chosen: B.** Label, value and signed change on one line, as in the plain columns, with a thin decorative bar under any row that has a `target`. The bar is the share of the way to the target, held between 0 and 100 per cent; a row with no target, or an unknown value, has no bar and keeps its height.

Not chosen: **A, plain columns** (the recommended one: smallest, and every row the same height); **C, the change as a chip** (heavier, and rows line up less cleanly).

Built as B, with the brief's rules kept. Choices made in the build:
- The text rules are plain functions in `format.ts` with unit tests: a real minus (U+2212), "±0", an en dash and "Not known" for an unknown value, and the spoken line "Team 1, 24, plus 6". The change has an arrow and a sign, so colour (`ok`, `bad`, muted for zero) is never the only sign.
- A screen reader gets words ("plus 6", "minus 4", "24 of 40"); the drawn glyphs and the bar are `aria-hidden`.
- An empty or missing `value`, `change` or `target` attribute means none, not 0.
- A later change of `value`, `change` or `display` is said once, through the page's `pb-announcer` or a live region of its own (`src/speaker.ts`). The first draw is not said. A board of many rows that all change at once will say each one; whether to batch them is for `pb-score-board`.
- Rows line up by setting `--pb-score-value-width` and `--pb-score-change-width` on a container (a story checks the right edges match). Rows are separate elements, so they cannot share a grid by themselves.
- `display` replaces the number's text; the bar is not drawn for a displayed value, because the number behind it may not be the one shown.
- Not confirmed: the `ok` and `bad` tones on the crapless theme; forced-colours rendering (written, not looked at); a real screen reader.
- Added with the score board: a `quiet` attribute, so a row inside `pb-score-board` never speaks and the board says one sentence for all rows.
