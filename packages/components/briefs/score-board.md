---
component: score-board
tag: pb-score-board
status: proposed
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
Options to be drawn: stacked rows, two big numbers side by side, a track with a marker toward the target. Dan picks.
