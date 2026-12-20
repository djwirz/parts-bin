---
component: score-row
tag: pb-score-row
status: proposed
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
Options to be drawn: plain text columns, with a small bar, with the change as a chip. Dan picks.
