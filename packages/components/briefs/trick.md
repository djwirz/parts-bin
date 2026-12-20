---
component: trick
tag: pb-trick
status: proposed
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
Options to be drawn: a cross (top, left, right, bottom) as at a table, an overlapped pile with names, a row ordered by play. Dan picks.
