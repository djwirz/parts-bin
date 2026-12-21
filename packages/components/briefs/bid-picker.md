---
component: bid-picker
tag: pb-bid-picker
status: proposed
---

# Bid picker

Choose one of the bids the server says is legal, or pass. Nothing else.

## Seen in
Chicago euchre's phone page, which built this inside the page first (`web/src/bidding.ts` and `web/src/table.ts` in `djwirz/chicago-euchre`), from `legal` in `docs/protocol.md`. This brief records what the page does, not a design made ahead of it. It was tried once at 360 px against the deployed server.

`legal` is an array of entries `{ kind, bid, card, count }`. A `bid` entry carries `bid: { tricks, trump, alone }`, where `trump` is `C`, `D`, `H` or `S`, or `null` for no-trump. A `pass` entry has no bid. The engine allows an alone bid only at 10, but the picker does not know that: it shows what is listed.

## Consumed by
The Chicago euchre page. It was kept in the game while there was one bidding game; this brief is written because the page now has a working picker to read, not because a second game exists. Moving it here is a proposal, not a decision.

## Behaviour
- Properties: `legal` (the array, as sent), `busy` (a request is waiting for the server), `reason` (the server's refusal, shown near the picker), `disabled`.
- It never builds a bid the server did not list. The sent bid is always one of the `bid` entries in `legal`, found by matching `tricks`, `trump` and `alone`; if the choices match none, nothing can be sent.
- A number (1 to 10) is enabled only if some legal bid has that `tricks`. A trump (the four suits and no-trump) is enabled only if a legal bid at the chosen number has it. Before a number is chosen no trump is enabled.
- The alone switch is shown only where an alone bid is legal at the chosen number, and is off by default. In practice that is at 10.
- A choice that stops being legal in a new `legal` is cleared, not kept: the number, then the trump, then alone.
- Sends exactly one event: `pb-bid` with `{ bid }` (the listed `{tricks, trump, alone}`), or `pb-pass` with nothing. Pass is enabled only if a `pass` entry is listed. The picker sends nothing to the server; the page does, and sets `busy`.
- Choices are cleared at a new hand (the page decides when, by replacing `legal` or by a method).
- The picker does not say whose turn it is. Not your turn is the page's call: it hides the picker or sets `disabled`.

## States
- **Not your turn:** hidden, or read-only with every control disabled (open question, below).
- **Nothing chosen:** only legal numbers enabled; trumps disabled; Bid disabled; a line says "Choose a number and a trump."
- **Number chosen:** that number marked; legal trumps enabled; alone shown if legal there.
- **Complete:** number and trump (and alone if on) chosen; Bid enabled and says what it will send ("Bid 7 hearts").
- **Waiting for the server (`busy`):** every control disabled, Bid shows it is working. Nothing is cleared, so a refusal leaves the choice in place.
- **Refused:** `reason` shown near the picker, as an alert, once; controls enabled again with the choice kept.
- Light and dark; the holdfast and crapless themes.

## Touch
- Every target is at least 44 px (the button brief).
- At 360 px (about 344 px after margins) two rows of five for 1 to 10, and one row of five trumps (four suits and NT), fit with a gap of 8 px at about 59 px each.

## Keyboard
Each control is a button in the page's order: numbers, trumps, alone, Pass, Bid. Tab moves between buttons; Space and Enter press. A disabled number or trump is skipped, not focusable, since nothing explains it (it is not on the hand's `aria-disabled` pattern, where the reason is the rules). Arrow-key roving across a row is not built and not asked for.

## Accessibility
- A group named "Your bid". Number and trump buttons are named in words ("7 tricks", "hearts", "no-trump"), not by the glyph alone.
- A choice is shown by more than colour: `aria-pressed` on the chosen number, trump and alone, and the summary line or the Bid button's label says the choice in words ("Bid 7 hearts alone").
- `reason` is an alert, spoken once. Turn changes are spoken by the announcer, not by the picker.
- 3:1 focus rings; disabled controls keep 4.5:1 text only where they carry information not given elsewhere (the summary line carries it).

## Inside Crapless's SVG felt
Not relevant.

## Won't do
- Rules: which bids are legal, that alone is only at 10, who bids next, or that a bid must beat the high bid. All of that is `legal`.
- Show the hand, the bid log or the high bid: the page's, or other pieces'.
- Hold the `move` number, send requests or manage the connection.
- Trump suits as cards, or four-colour suits (needs tokens and an ADR).

## Stories
Nothing chosen; a number chosen; complete; with alone legal and not legal; a `legal` with only pass; busy; refused with a reason; a `legal` that changes under a choice; 360 px and a wide width; keyboard; screen-reader names; light and dark.

## Not confirmed
- **Height.** The whole bid screen was about 700 px tall at 360 px (seats, status, hand and picker together), so Pass and Bid fall below the fold on a 640 px phone. Whether the picker is the cost or only part of it is not measured.
- **A stepper or a single list.** Whether a number stepper (`pb-amount-stepper`-like) with a trump row, or one list of only the legal bids (at most a few dozen), would be shorter or easier is open. The ten-button grid shows ten options when often few are legal; a list would show only those. Not tried.
- **Not your turn:** hidden is what the page does. A read-only picker (so a player can see what is on offer) is only a thought.
- A real finger on a real phone; a screen reader's reading of the pressed buttons; forced colours.
- Whether this belongs in parts-bin at all: one consumer.

## Explored
Not explored. No looks were tried on a design canvas, and none is chosen. What exists is the euchre page's own picker: ten number buttons in two rows of five, five trump buttons, an alone button, Bid and Pass, all `pb-button`s, with the chosen ones in the primary look. Whether to build this, and in what shape (see "Not confirmed"), is for Dan to decide before it moves past `proposed`.
