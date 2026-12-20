---
component: score-board
tag: pb-score-board
status: prototype
---

# Score board

Scores for two or more sides, toward a target, with how the last hand ended.

## Seen in
Chicago euchre `view`: `scores` (per team: 0 is seats 0 and 2), `target` (the winning score, 40), `last_hand` (a throw-in, or the contract, tricks taken per team, whether it was made, and the score change) and `winner`. Crapless has a bankroll and a net, not a score. Holdfast's price has a related shape.

## Consumed by
The Chicago euchre page. Crapless may adopt it for its table's nets if that reads well; not planned.

## Behaviour
- Properties: `rows` (a list of `{ label, value, change? }`), `target`, `you` (the row to highlight), `winner` (a row index or none), `last-hand` (the app's summary text; the element formats nothing about euchre).
- Built from `pb-score-row`, one per team, in the order given. It never sorts.
- A team's label is the app's ("Your team", "Them", or the names). The board does not decide teams.
- Scores can be below zero (rules: "Scores can drop below zero") and the change can be negative (a lost bid of 20).
- When a hand ends the change is shown beside each value until the next hand, and spoken once.
- `winner` marks the row with the word "Winner" and a glyph, not colour alone.
- The `last-hand` text sits under the rows in a slot (`summary`), so the app writes "Bid six hearts, made with eight tricks".

## States
Mid-game, hand just ended, negative score, tied, game over with a winner, a throw-in (no change), unknown (before the game starts), two rows and three rows; light and dark.

## Keyboard
None; not interactive.

## Accessibility
- A list of rows with a heading ("Scores"); each row reads "label, value of target".
- The progress to the target is decorative.
- Contrast 4.5:1, signs as text, forced colours keep glyphs.
- Changes are announced once through the announcer, in one sentence for the whole hand rather than one per row.

## Inside Crapless's SVG felt
No.

## Won't do
- Compute scores, check the "can't walk out" rule or decide the winner. The server sends `winner`.
- Show a history of hands (a `last_hand` only).
- Chart scores over time.

## Stories
Each state; target of 40; scores below zero; a make, a bump, an alone make (+20) and an alone miss (−20); a throw-in; game over; a column at 360 px.

## Explored
Explored 2026-12-20 on a design canvas, in the holdfast light, holdfast dark and crapless tokens. Dan picked **A, stacked rows**, which was the recommended option.

**Chosen: A.** A small heading ("Scores", with "First to 40" beside it), then one `pb-score-row` per side in the order given, each with the thin bar toward the target, then the `last-hand` text under the rows.

Not chosen: **B, two big numbers side by side** (readable at a glance but wraps badly with three sides) and **C, a track with a marker toward the target** (shows the race, but two markers close together crowd, and exact scores need their own labels).

Built as A. Choices made in the build:
- `rows` is an array property (`label`, `value`, optional `change` and `target`); anything in it that is not a row is left out, and a number that is missing or not a number is not known, never 0. `target` on the board is the default for every row. `you` and `winner` are row indexes; an index that points at no row means none.
- `last-hand` is the app's text; the `summary` slot replaces it for anything richer. The element formats nothing about euchre.
- **One sentence per hand.** A change in the rows or the winner after the first draw is said once, through the page's `pb-announcer` or a live region of its own: "Your team, 30, plus 6. Them, 20, plus 2." plus "Your team won." when the server names a winner. To keep the rows from each speaking too, `pb-score-row` gained a `quiet` attribute (it never speaks); the board sets it on its rows.
- The winner is shown with a star glyph and the word "Winner" under its row, not colour alone. The person's own row has a bar down its edge and says "Your side" to a screen reader.
- Rows share one value width, set from the longest value text plus " of 40", so the numbers end at one edge; a story checks it.
- Rows are a list under a heading, so a screen reader announces "Scores, list, 2 items".
- Not confirmed: more than three sides; a real screen reader's reading of the list; forced-colours (written, not looked at); the crapless theme (the story set shows holdfast only).
