---
component: seat-ring
tag: pb-seat-ring
status: proposed
---

# Seat ring

N seats around a table, you at the bottom, with the trick in the middle.

## Seen in
Chicago euchre: four seats now and six later (`docs/rules.md`, `docs/spec.md`), numbered 0 to 3 or 0 to 5, `you` the player's seat, partners opposite (seats 0 and 2 against 1 and 3 with four). `players` per seat has `name`, `away`, `cards`, `sitting_out` and `dealer`; `acting` names whose turn it is.

## Consumed by
The Chicago euchre page. Crapless does not use a ring, so this has a single consumer, and only exists because six seats are planned. If six seats is dropped, this brief may be cut.

## Behaviour
- Properties: `seats` (4 or 6), `you` (a seat), `players` (the protocol's array), `acting` (a list of seats), `dealer` (a seat).
- Places one `pb-seat` (`compact`) per seat around a centre slot, you at the bottom and the rest clockwise in seat order. The centre slot holds a `pb-trick` or the app's own content. With four seats the partner is across; with six, seats alternate by team.
- Derives which seat is your partner and which are opponents from seat numbers (even and odd) and passes `partner` to each `pb-seat`. This is the one place that knows the layout of a four or six seat table, so the logic lives here once.
- The acting seat or seats have the acting mark (more than one can act during the swap).
- A seat that is `sitting_out` is shown as sitting out, not as empty.
- Adapts to a phone: at 360 px the ring becomes a top band for the seats across and to the sides, so the middle and the hand below keep their size. A fixed design size scaled to the screen (the `stage` idea in the research note) is not used here, so text stays readable.

## States
Four seats and six; each seat as `you`; waiting for players (some seats empty); one seat away; a seat sitting out; the dealer on each seat; more than one acting; light and dark.

## Keyboard
None; not interactive. Anything pressable is in the centre slot, by the app.

## Accessibility
- A list in seat order starting at you: "You. Pat, partner, acting. Sam. Lee, dealer."
- The ring's position is not the only way to know who sits where: the list order and the names carry it.
- Contrast and forced colours as in `pb-seat`.
- Changes of whose turn it is are announced once through the announcer, not by the ring.

## Inside Crapless's SVG felt
Not relevant.

## Won't do
- Choose where cards go or draw a table, felt or chairs.
- More than six seats, or seats that are not the same size.
- Rotate with animation.
- Know the game's turn order: `acting` is data.

## Stories
Four and six seats; each seat as `you`; empty and partly filled; away; sitting out; dealer; two seats acting; 360 px and a wide width; light and dark.

## Not confirmed
The six-seat arrangement is described, not drawn, and there is no euchre page to say how much height the ring may take.

## Explored
Options to be drawn: a ring around the trick, a top band, a list with a seat marker for you. Dan picks.
