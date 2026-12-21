---
component: bid-picker
tag: pb-bid-picker
status: prototype
---

# Bid picker

Choose one of the bids the server says is legal, or pass. Nothing else.

## Seen in
Chicago euchre's phone page, which built this inside the page first (`web/src/table.ts` `bidding()` and `web/src/bidding.ts` in `djwirz/chicago-euchre`, its PR 7), from `legal` in `docs/protocol.md`. This brief records what the page does, read again on 2026-12-21 against the page and the engine, not a design made ahead of it. It was tried once at 360 px against the deployed server.

`legal` is an array of entries `{ kind, bid, card, count }`. A `bid` entry carries `bid: { tricks, trump, alone }`, where `trump` is `C`, `D`, `H` or `S`, or `null` for no-trump. A `pass` entry has no bid. The server sends `legal: []` when it is not your turn.

**The engine's rule for alone** (`_all_bids`, `_bid_ok` in `engine/.../game.py`): an alone bid exists only at the hand size (10), as its own entry per trump, and with the default setting `alone_outranks_ten` it beats a plain 10. So after a plain 10 has been bid, every legal bid at 10 is alone. The picker does not know this rule; it shows what is listed. It must not assume that a number which has legal bids also has a legal non-alone bid.

**What the page does not do, found on the reread.** The page's trump row is built from the non-alone bids at the chosen number only. After a plain 10, that row is empty although alone bids are legal, so the player can switch Alone on and still has no trump to choose. (Read in the code; not yet reproduced in the page. A unit test in the build will pin the legal sets.) This picker's selection is the pair (number, alone), so it does not have the problem.

## Consumed by
The Chicago euchre page. It was kept in the game while there was one bidding game; this brief is written because the page now has a working picker to read, not because a second game exists. Moving it here is a proposal, not a decision.

**The events are ours.** The page has no events: it wires `click` handlers on `pb-button`s and calls `client.send({ type: 'bid', bid })` and `client.send({ type: 'pass' })`. The names `pb-bid` and `pb-pass` below are a design that fits the package (`pb-play`, `pb-join`, `pb-confirm`) and map one to one onto those two protocol messages. They were not read from the page.

## Behaviour
- Properties: `legal` (the array, as sent; `null` means not known), `busy` (a request is waiting for the server), `reason` (the server's refusal, shown near the picker), `disabled`.
- It never builds a bid the server did not list. The sent bid is always one of the `bid` entries in `legal`, found by matching `tricks`, `trump` and `alone`; if the choices match none, nothing can be sent.
- The choice is the triple number, alone, trump. A number (1 to 10) is enabled only if some legal bid has that `tricks`. Alone is available at a number only if an alone bid is legal there. A trump (the four suits and no-trump) is enabled only if a legal bid at the chosen number **and the current alone setting** has it. Before a number is chosen no trump is enabled.
- The alone control is shown only where an alone bid is legal at the chosen number, and is off by default. Where **every** legal bid at that number is alone, it is shown on and locked (it says so in words), not a switch the player has to find.
- A choice that stops being legal in a new `legal` is cleared, not kept: the number, then alone, then the trump.
- Sends exactly one event: `pb-bid` with `{ bid }` (the listed `{tricks, trump, alone}`), or `pb-pass` with nothing. Pass is its own button, enabled only if a `pass` entry is listed, and is never part of the number and trump choice. The picker sends nothing to the server; the page does, and sets `busy`.
- Choices are cleared at a new hand (the page decides when, by replacing `legal` or by a method).
- The picker does not say whose turn it is. The page's turn line and the announcer do.

## States
- **Not known** (`legal` is `null`: no view yet, or reconnecting): every control inert, one line "Waiting for the table". Never drawn as "no legal bids".
- **Not your turn** (`legal` is `[]`, or `disabled`): every control inert and no text of its own; the page decides whether to hide it. A read-only picker "so a player can see what is on offer" is not built.
- **Nothing chosen:** only legal numbers enabled; trumps inert; Bid inert; a line says "Choose a number and a trump."
- **Number chosen:** that number marked; legal trumps enabled; alone shown if legal there, locked on if the only kind.
- **Complete:** number and trump (and alone if on) chosen; Bid enabled and says what it will send ("Bid 7 hearts").
- **Waiting for the server (`busy`):** every control inert, Bid shows it is working. Nothing is cleared, so a refusal leaves the choice in place.
- **Refused:** `reason` shown near the picker, as an alert, once; controls enabled again with the choice kept.
- **Pass only:** a `legal` with only a `pass` entry: every number and trump inert, Pass enabled.
- Light and dark; the holdfast and crapless themes.

## Touch
- Every target is at least 44 px (the button brief).
- At 360 px (about 344 px after margins) two rows of five for 1 to 10, and one row of five trumps (four suits and NT), fit with a gap of 8 px at about 59 px each. Drawn on the canvas with its summary line, Bid and Pass, the grid is about 230 px at 360 px; the page's own picker was not measured.

## Keyboard
Each control is a button in this order: numbers, trumps, alone, Pass, Bid. Tab moves between buttons; Space and Enter press. **Changed on 2026-12-21:** a control that cannot be chosen is `aria-disabled="true"` and stays in the tab order, with `aria-describedby` pointing at its reason in words ("No bid at 4: the high bid is 6"), as `pb-amount-stepper` settled. The earlier text here said a disabled number was skipped, not focusable, because nothing explained it; with a reason there, the skip is no longer needed and a keyboard user is not left guessing. A press on one does nothing. Whether the reason is worth its words on ten numbers at once is open; if not, the group says it once ("Numbers up to 6 are taken"). Arrow-key roving across a row is not built and not asked for.

## Accessibility
- A group named "Your bid". Number and trump buttons are named in words ("7 tricks", "hearts", "no-trump"), not by the glyph alone. A suit is also told apart by its shape, not only red or black, since four-colour suits are not built.
- A choice is shown by more than colour: `aria-pressed` on the chosen number, trump and alone, and the summary line or the Bid button's label says the choice in words ("Bid 7 hearts alone"). The picker owns `aria-pressed`; the page no longer sets it from outside.
- `reason` is an alert, spoken once. Turn changes are spoken by the announcer, not by the picker.
- 3:1 focus rings; forced colours keep the pressed state visible without colour.

## Inside Crapless's SVG felt
Not relevant: euchre is HTML. It matters only if someone tried to put the picker on a table drawn as SVG, where a custom element does not render (spec §9); it is HTML only.

## Won't do
- Rules: which bids are legal, that alone is only at 10, that alone beats a plain 10, who bids next, or that a bid must beat the high bid. All of that is `legal`.
- Show the hand, the bid log or the high bid: the page's, or other pieces'.
- Say whose turn it is.
- Hold the `move` number, send requests or manage the connection.
- Trump suits as cards, or four-colour suits (needs tokens and an ADR).

## Stories
Nothing chosen; a number chosen; complete; alone legal and not legal; **alone is the only kind at 10 (after a plain 10)**; a `legal` with only pass; not your turn; not known; busy; refused with a reason; a `legal` that changes under a choice; 360 px and a wide width; keyboard; screen-reader names; light and dark; holdfast and crapless.

## Not confirmed
- **Height.** The whole bid screen was about 700 px tall at 360 px (seats, status, hand and picker together), so Pass and Bid fall below the fold on a 640 px phone. How much of it is the picker was not measured in the page. The three looks below differ mainly in this.
- A stepper over only the legal numbers, or one list of only the legal bids (at most a few dozen), against the ten-button grid: looks B and C below, not tried in the page.
- A real finger on a real phone; a screen reader's reading of pressed buttons and of `aria-disabled` buttons; forced colours.
- Whether this belongs in parts-bin at all: one consumer.

## Explored
Explored 2026-12-21 on a design canvas at 360 px, in the holdfast light, holdfast dark and crapless themes, in five situations: the opening with every bid legal; after 6 hearts; after a plain 10, where only alone bids are legal; pass only; and not your turn or not known. Dan picked **B, legal numbers only, as a stepper**. I leaned to A with the alone problem fixed, for being what a player has already used; Dan chose the shorter one.

**Chosen: B.** A stepper that moves over the legal numbers only (after a 6 it goes 7, 8, 9, 10), a trump row under it, the alone control where it applies, a line that says what Bid will send, then Pass and Bid. About 190 px as drawn.

Not chosen: **A, the grid as the page has it** (ten numbers in two rows of five; about 230 px, 280 px with the alone row; known and used, but it draws ten targets when often few are legal) and **C, a list of the legal bids** (rows of a number and its legal trumps; most explicit about "legal only" and about 120 to 140 px after a high bid, but about 310 px at the opening, with a scrolling list inside).

The cost of B, accepted: a number far from the start takes several presses, and the player cannot see which numbers are not on offer. The line under the number says what is open ("Open: 7 to 10") to make up for that.

Built as B. Choices made in the build:
- The number starts at the lowest open one and counts as chosen, since a stepper always shows a number; a trump is still needed before Bid is enabled. This replaces "nothing chosen: only legal numbers enabled" from the grid-shaped behaviour above. On a new `legal` the number moves to the lowest open one at or above it, and a trump or alone setting that is no longer listed is cleared. `reset()` goes back to the lowest number with nothing else chosen.
- The choice is (number, alone, trump), from `bids.ts` (`bidOptions`, `openNumbers`, `aloneAt`, `trumpsAt`, `findBid`), ported from the page's `bidding.ts` and tested, including the plain-10 case, where the trump row has all five trumps although no plain bid is listed. Alone is optional (a toggle, off by default), the only kind (shown on, locked and said in words: "Alone: on, the only kind at 10") or not shown.
- The number is a `role="spinbutton"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-valuetext` ("7 tricks"). Arrow Up, Right, Down and Left step over the open numbers; Home and End go to the ends. The minus and plus buttons are `aria-disabled` at the ends with a reason ("This is the lowest bid open").
- Every blocked control is `aria-disabled`, stays in the tab order and points at its reason in words: a trump ("No clubs bid at 7"), Bid ("Choose a trump first"), Pass ("Pass is not offered"), and for the whole picker "Waiting for the table" (not known or busy) or "Not available now" (`disabled`). A press on one does nothing. The reasons are one per control, not one for the group (the question left open in "Keyboard").
- `legal: null` shows "Waiting for the table"; `[]` shows no text, since it is not your turn; a `legal` with only pass shows "No bid is open to you."
- `pb-bid` carries a copy of the listed bid, `pb-pass` has no detail. The picker keeps the choice after sending, so a refusal leaves it in place. It has no announcer of its own: the number's value text is read by the spinbutton, and turn changes stay the announcer's.
- The suit glyphs are told apart by shape; hearts and diamonds also take the `bad` colour, which is not the only difference. A chosen button is filled with the accent and marked `aria-pressed`, and a locked one has a ring too. Forced colours use `Highlight`.
- Not confirmed: the crapless theme in the workshop (the stories run in light and dark; the canvas drew crapless); a real phone at 360 px; a screen reader's reading of `aria-disabled` buttons with reasons and of the spinbutton; the page's own use (adoption is a separate pull request in the euchre repo).
