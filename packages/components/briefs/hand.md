---
component: hand
tag: pb-hand
status: prototype
---

# Hand

A player's own cards, in one place, with the cards they may play marked and a way to choose exactly N.

## Seen in

Chicago euchre `docs/protocol.md` and `docs/rules.md`:

- `hand` is "your cards, and only yours". `legal` is "what you may do now": `play` entries carry the exact card; `give` and `discard` carry a `count` ("choose exactly that many cards from `hand`"); empty when it is not your turn. `acting` says whose turn it is, and during the swap it can name more than one seat.
- Every player is dealt **10 cards** (four seats and six seats). Going alone, a four-seat bidder receives 3 cards and holds 13 while choosing 3 to discard; a six-seat bidder receives 4 and holds 14 while choosing 4. So the hand must work at **10, 13 and 14 cards**, not only 10.
- `rejected` (`stale`, `illegal`, `not_started`) comes with a `reason` meant for the player.

## Consumed by

The Chicago euchre page. Nothing else uses it yet, and the page does not exist, so this is built from the protocol alone (not from a page).

## Behaviour

- Properties: `cards` (the `hand` array, as sent), `legal` (the `legal` array, as sent), `mode`, `choose`, `disabled`, `layout`. `mode` is `play` (a press plays that card), or `choose` (a press selects up to `choose` cards).
- The hand does not decide what is legal. In `play` mode a card is playable only if it appears in `legal` as a `play` entry; every other card is `disabled` and stays in the hand, in its place. In `choose` mode every card in `hand` may be chosen (the server's `count` is `choose`).
- **Play:** pressing a playable card fires `pb-play` with `{ card }`, the protocol's `{rank, suit}`. The hand does not remove the card or move: the page sends `play`, and the next `view` replaces `cards`. If the server refuses (`rejected`), nothing moved, and the page may set `reason` to show it near the hand.
- **Choose exactly N:** pressing a card toggles it. A count line shows "2 of 3 chosen". The pressed cards are `selected`. When the chosen count reaches N, the other cards are not pressable (they say why: "3 of 3 chosen") until one is released. `pb-select` fires on every change with `{ cards }`. The hand never sends: a separate button (the app's) sends `give` or `discard` once the count equals N, so a choice is never submitted by accident.
- The hand keeps the order it was given. Sorting by suit and rank, and which suit is trump, are the app's business, not the hand's.
- Duplicates are real: this is a double deck, so two identical cards can sit in one hand. A card is identified by its index in `cards` for selection and focus, and `pb-play` sends the `{rank, suit}`, as the protocol says.
- When `legal` is empty (not your turn) every card is `disabled` and a line says whose turn it is (the app supplies the text).

## Layout on a phone

The hard part, taken from the real numbers. A 360 px phone has about 344 px of width after margins; a card in a hand is `--pb-card-size-hand` (56 px) wide.

| Cards    | One overlapped row                                                           | Two rows                                             |
| -------- | ---------------------------------------------------------------------------- | ---------------------------------------------------- |
| 10       | step of (344 − 56) / 9 = 32 px: under the 44 px target the button brief sets | 5 and 5, no overlap, at least 56 px each             |
| 13 or 14 | 22 to 24 px: not usable                                                      | 7 and 6 or 7 and 7, a step of (344 − 56) / 6 = 48 px |

Options for Dan to pick (spec §6 step 2), with a recommendation:

- **A, one row, overlapped.** Closest to a real hand. Fails the 44 px target for the part of a card that shows, at 10 and worse at 13 and 14. Only usable with a "lift the card first, then press" step, or a wider screen.
- **B, two rows (recommended).** 5 and 5 at ten cards, 7 and 7 at fourteen, one row on a wide screen. Every card has a 44 px or wider target. Costs height: two rows at 56 × 78 px plus a gap is about 170 px of a phone screen that also has to show the trick and the seats.
- **C, a scrolling row.** Cards at full size in a row that scrolls sideways. Meets the target; hides cards, which is wrong for a game where seeing the whole hand is the point.

`layout` takes `auto` (B on a narrow width, A beyond), `row` and `grid`. The cards stay in one order whatever the layout, so reading order is the same as the order given.

## States

Your turn, not your turn, `play` with some cards playable, `choose` with 0, some and N chosen, a refused play (reason shown), 10, 13 and 14 cards, a card pair that is identical, an empty hand (between hands); light and dark; in the holdfast and crapless themes.

## Keyboard

**Roving focus** (the same pattern the grid slice needs, spec §8 row 5): the hand is one tab stop. Arrow Left and Right move focus along the order given; Up and Down move between rows in the two-row layout; Home and End go to the first and last card. Space or Enter presses the focused card (plays it, or toggles it). Focus lands on the first playable card when the hand becomes active, not on a card that cannot be played, and stays on the same position when `cards` is replaced by a new `view`. An illegal card is focusable but not pressable, so its reason can be read (`aria-disabled`, not removed from the order). Escape in `choose` mode clears the selection.

## Accessibility

- Role `group` named "Your hand, 10 cards", or `listbox` with `aria-multiselectable` in `choose` mode; each card has the name from `pb-card` ("Jack of hearts") plus its state ("not playable", "selected").
- In `choose` mode the count line is a live status ("2 of 3 chosen"), spoken once per change, through the announcer.
- A refused play's `reason` is spoken once.
- 44 px targets as above; 3:1 focus rings against the felt or the page.
- Reduced motion: selection raises without animating.

## Inside Crapless's SVG felt

Not relevant: Crapless has no hand.

## Won't do

- Trump, bowers, following suit or any rule of the game: that is `legal`, from the server.
- Bidding: the bid picker stays in the euchre page until a second bidding game exists.
- Send requests, hold the `move` number or manage the connection.
- Sort, fan, deal or animate cards in from the deck.
- Show another seat's cards (the view never has them; a count is a seat's `cards`, shown by `pb-seat`).
- Drag and drop.

## Stories

10 cards, 13 cards, 14 cards, in each layout at 360 px and at a wide width; a `legal` with three playable cards; not your turn; `choose` with `count` 3 and with `count` 4; the choose count reached; identical cards; a refused play; arrow, Home, End and Up and Down; focus staying put on a new `view`; screen-reader names; reduced motion; light and dark.

## Not confirmed

No euchre page exists to say what space the hand really gets, so the 170 px figure and the size scale are estimates. A six-seat hand is 10 cards like four seats, but the six-seat discard of 4 is only from `docs/rules.md`, not from the protocol (which says `count`).

Seen on the euchre phone page at 360 px (2026-12-21), bidding, 10 cards:

- `layout=auto` gave one overlapped row about 80 px tall, not two rows. (There is no `layout` property as built, see "Explored"; the page's `auto` is the one overlapped row.)
- The two-press touch step is still unverified: the page has no play slice yet, so no card has been pressed on a phone.
- With an empty `legal` (not your turn) every card is drawn hatched like an illegal card. Bidding and sitting out both have `legal` empty, so a view-only look (cards shown plainly, none pressable) is wanted, and is not built.

## Explored

Explored 2026-12-20 on a design canvas, at 360 px on the crapless felt with ten- and fourteen-card hands. Dan picked **A, one overlapped row**, not the recommended option (B, two rows).

**Chosen: A.** One row; the cards overlap to fit the width, a step of about 32 px at ten cards and 22 px at fourteen on a 360 px phone, and sit side by side with a 4 px gap when there is room.

Not chosen: **B, two rows** (the recommended one: every card keeps a target of 44 px or more, but it costs about 190 px of a phone screen) and **C, a scrolling row** (full-size cards, but cards off the edge are hidden).

The cost of A, named in the brief and accepted: the part of a card a finger can press is under the 44 px target. So that a card is never pressed by accident, **where the step is under 44 px a pointer press takes two presses**: the first lifts the card so all of it shows, the second plays it (or toggles it in `choose` mode). Pressing another card moves the lift; leaving the hand drops it. A keyboard needs no second press: the focused card is lifted already, and Enter or Space acts at once. On a screen wide enough for the cards not to overlap there is one press.

Built as A. Choices made in the build:

- There is no `layout` property: only the overlapped row is built (B and C were not chosen).
- The server's `legal` entries are `{ kind, card, count, bid }` (read from the euchre server's `LegalMove`, not spelled out in `protocol.md`). A card is playable if a `kind: "play"` entry carries the same `{rank, suit}`; `count` on a `give` or `discard` entry is how many to choose, and the app's `choose` overrides it. Anything that is not a card or an entry is left out.
- `pb-play` sends `{ card: {rank, suit} }`; `pb-select` sends `{ cards, indexes }` on every change, including an empty one on Escape. The hand sends nothing to the server, and the app's own button sends `give` or `discard`.
- A card is its position. Two identical cards (a double deck) are two positions and both playable. A new `view` with the same cards in the same order keeps the choice; different cards clear it.
- Cards are buttons holding a `pb-card`, so each is named "Jack of hearts", "not playable" or "selected" by the card. An unplayable card is `aria-disabled` and stays in the order, so a screen reader reaches it. The hand is a `group` in `play` mode and a multi-select `listbox` in `choose` mode. Once N are chosen the rest say "N of N chosen" (`aria-describedby`).
- One tab stop. Arrows move along the order given (Up and Down as Left and Right, since there is one row), Home and End go to the ends, Escape clears a choice. Focus lands on the first playable card when the hand becomes active and keeps its position when `cards` is replaced.
- The count ("2 of 3 chosen"), and a refused play's `reason`, are said once through the announcer. `turn` is the app's words for whose turn it is, shown when nothing can be played.
- A chosen card is raised and outlined, and `aria-selected`; its check mark can be hidden under the next card in the overlap, so the raise and outline carry the choice, not the mark.
- Not confirmed: a real phone with a real finger (the two-press step is tested with click events, not touch); a real screen reader's reading of the listbox of buttons; forced colours; six-seat discard of 4 (from `docs/rules.md`, not the protocol).
