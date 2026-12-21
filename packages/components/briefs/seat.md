---
component: seat
tag: pb-seat
status: prototype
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
Explored 2026-12-20 on a design canvas, in the holdfast light, holdfast dark and crapless tokens. Dan picked the recommended option.

**Chosen: A, a swatch circle with the initial** (as Crapless draws its dots), the name beside it and a line of facts under the name. A seat looks the same in the HTML sheet and on the felt.

Not chosen: **B, the initial in a ring** (eight colours are hard to tell apart as a thin line); **C, a card-back mini** (suits euchre, but reads as a card and not a person in Crapless).

Built as A. Choices made in the build:
- **The seat palette exists only in the crapless theme** (ADR 0013), so in holdfast the mark falls back to the muted colour, with the initial in the surface colour; the initial and name still say who. This is checked at render with the computed style. If holdfast apps will show seats they need the palette, or the palette needs to be in every theme: that would be an ADR, not decided here.
- The initial is drawn in `--pb-color-card-ink` (`#1c1b19` in every theme), the nearest token to "near-black". A dedicated `color.seat.ink` token is the clean fix and is not made here.
- Away is a dashed mark with the initial in the text colour, the name in muted text and the word "Away": no opacity, which would drop the text below 4.5:1.
- Acting is a 2 px accent outline around the seat and the words "Your turn" or "Their turn"; the accessible name says it too (the brief's order list had no turn, so it comes after the dealer).
- The seat is one `role="group"` with the whole accessible name in `aria-label`; the visible text is `aria-hidden` so nothing is read twice, and a long name is cut short on screen but whole in the label. The name is built by an exported `accessibleName` function with unit tests. The `trailing` slot sits inside the group and is read by itself.
- The stories read the palette from the crapless CSS (`?raw`), because the workshop loads only the holdfast theme.
- An unset `cards` hides the count, as the "not known is never zero" rule says. The euchre page passes none before the deal; before it did, it passed 0 and the seat showed "0 cards" (seen 2026-12-21). The count is shown only for a number.
- Not confirmed: colour-blind separation (ADR 0013 does not claim it); a real screen reader's reading of the group; the mark's contrast on the crapless felt in a story (the stories draw on the holdfast page colours).
