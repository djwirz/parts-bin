---
component: seat
tag: pb-seat
status: proposed
---

# Seat

One person at a table: a coloured mark with an initial, a name, and a short line of what they are doing.

## Seen in
- Crapless `table/Panel.tsx` and `table/Dots.tsx`: a swatch with the initial, the name, "(you)", a status line ("has the dice", "pedantic", "away").
- Chicago euchre `players` in `docs/protocol.md`: per seat `name` (`null` when empty), `away`, `cards` (a count), `sitting_out`, `dealer`.

## Consumed by
Crapless players sheet (replaces the list row), the Chicago euchre seat ring and trick (`pb-seat-ring`, `pb-trick`).

## Behaviour
- Properties: `name` (text or none), `you`, `colour` (a seat index 1 to 8, which picks `--pb-color-seat-n` from the tokens; none means no swatch), `away`, `sitting-out`, `dealer`, `acting` (whose turn), `partner`, `cards` (a number or none) and `status` (extra text, as in "has the dice"). The app derives `partner` from the seat numbers (opposite), the element does not know the game.
- An empty seat (`name` none) says "Empty" in muted text; it is not drawn as a name.
- Slot `trailing`: for what the app puts at the end of the row, such as `pb-score-row` content in Crapless (net, bankroll).
- Two layouts: `row` (a list row, for a panel) and `compact` (a name tag, for the seat ring). The same states, different size.
- The swatch holds the initial in near-black. Colour is the swatch only; identity is always the initial and the name.

## States
Occupied, you, away (dimmed with a dashed outline and the word "Away", not dimming alone), empty, acting, dealer (a "D" chip with the word in its name), partner, sitting out, with a card count. Combinations in light and dark, in the holdfast and crapless themes.

## Keyboard
None: a seat is not interactive and takes no focus. An app that makes a seat tappable wraps it in its own button.

## Accessibility
- One accessible name built in order: name, "you", "partner", "dealer", "away", "sitting out", count ("5 cards"), status. For example "Sam, partner, dealer, 4 cards".
- The swatch is `aria-hidden`; the initial is repeated in the name.
- Text 4.5:1; the swatch needs 3:1 against the surface (the seat palette test checks this on the felt tones).
- "Away" is not announced on every render; the announcer speaks changes, not the seat.

## Inside Crapless's SVG felt
No. The dots on the felt stay SVG, drawn by Crapless with `--pb-color-seat-n`. Only the sheet's list, which is HTML, can use this.

## Won't do
- Turn order, partners or seat arithmetic.
- Show cards (that is `pb-card`), money or scores beyond what `trailing` carries.
- Edit the name.
- Render a hand count that is not known as 0: an unknown count is hidden (the "not known is never zero" rule).

## Stories
Each state alone and in the combinations above; a long name that truncates with the full name in its accessible name; an empty seat; all eight colours; `row` and `compact`; a six-seat set.

## Explored
Options to be drawn: swatch circle (as Crapless), initial in a ring, a card-back mini. Dan picks.
