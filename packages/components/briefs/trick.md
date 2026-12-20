---
component: trick
tag: pb-trick
status: prototype
---

# Trick

The cards played so far in one trick, each placed by who played it, you at the bottom.

## Seen in

Chicago euchre `docs/protocol.md`: `trick` (cards played face up this trick), `last_trick` and `last_trick_winner` (the last completed one), `you`, `dealer`, `acting`, `contract`. The winning bidder leads the first trick and the winner of a trick leads the next (`docs/rules.md`).

## Consumed by

The Chicago euchre page, inside `pb-seat-ring`.

## Behaviour

- Properties: `plays` (a list of `{ seat, card }` in the order played), `you` (a seat), `seats` (4 or 6), `lead` (a seat), `winner` (a seat or none), `names` (optional, seat to name), `last` (shows the last completed trick, smaller, under a heading "Last trick").
- Each card is placed at its seat's position around the centre, relative to you: you at the bottom, then clockwise. The positions are computed from `seat`, `you` and `seats`, so four and six seats share the code.
- Cards use `pb-card` at `trick` size, and `mini` for `last`.
- The `lead` card has the lead mark; the `winner` card the winner mark, and the others are muted a little when there is a winner. A mark is a glyph and a word, not colour alone.
- A seat that has not played shows an empty slot with the seat's name, not a gap, so that where a card will land is visible.
- A trick that has just been completed stays shown until the app replaces `plays`. How long (the "hold the table back until it lands" pattern in Crapless's `useThrow`) is the table client's job, not this element's.

## States

Empty (before the first lead), one to four played, complete with a winner, six seats, `last`; you leading; light and dark.

## Keyboard

None; not interactive. (The cards in it are not focusable.)

## Accessibility

- A list in the order played: "Sam played the jack of hearts, led. You played ... Pat won the trick."
- Position on screen is not the only way to learn who played what: each card has a name tag from `names`, and the accessible text names the seat.
- A completed trick is announced once, in one sentence, through the announcer.
- Contrast 4.5:1 on names; forced colours keep the marks.

## Inside Crapless's SVG felt

Not relevant.

## Won't do

- Decide the winner or whose turn it is (`winner` and `acting` come from the server).
- Animate cards flying in. A short fade is allowed and stops under `prefers-reduced-motion`.
- Show cards a seat has not played, or counts (that is `pb-seat`).
- Hold a history of tricks.

## Stories

Zero to four plays; six seats; each seat as `you`; a winner; `last`; the same card twice (a double deck); long names; light and dark; reduced motion.

## Explored

Explored 2026-12-20 on a design canvas, with four seats in holdfast light and on the crapless felt, waiting for you and complete with a winner. Dan picked **A, a cross as at a table**, which was the recommended option.

**Chosen: A.** Each card sits where its seat sits: you at the bottom, then clockwise. A table about 260 px square at `trick` size.

Not chosen: **B, an overlapped pile with a list** (compact, but who played what is carried by the list, not position) and **C, a row in the order played** (shortest, but the table position is lost).

Built as A. Choices made in the build:

- Slot positions are one function for four and six seats (`slotPosition` in `layout.ts`, with tests): fractions of the table round one ellipse. Four seats make the cross; six spread round the same table, and a test checks that six cards do not overlap at `trick` size. The six-seat arrangement is drawn in a story but not seen with a real euchre page.
- `plays` is `[{ seat, card: { rank, suit } }]` in the order played. A play with a bad seat, a bad card or a seat already played is left out. The same card from two seats is allowed (a double deck).
- A seat with no play shows a dashed slot under its name. A seat without a name is "You" for your own seat, else "Seat 2". Names are cut short with an ellipsis, not wrapped.
- `lead` and `winner` are seat numbers from the server. The winning card has the "Winner" mark (glyph and word, from `pb-card`), a lead card that has not won has "Lead", and when there is a winner the other cards are muted. Nothing here decides who won.
- The drawn table is hidden from a screen reader. A list in the order played says it instead: "Sam played the jack of hearts, led." "Pat played the ace of hearts, won the trick."
- A trick that completes after the first draw is said once: "Pat won the trick with the ace of hearts." The first draw says nothing, and `last` (the last completed trick) never speaks.
- `last` draws mini cards under a "Last trick" heading.
- How long a completed trick stays on screen before the app replaces `plays` is the table client's business, as the brief says.
- Not confirmed: a real screen reader's reading of the list; forced colours (the card handles them, the table was not looked at); the six-seat arrangement on a real page; whether 260 px square fits the euchre page's height on a phone, which has no page to check against.
