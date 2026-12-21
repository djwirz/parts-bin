---
component: seat-ring
tag: pb-seat-ring
status: prototype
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
Explored 2026-12-20 on a design canvas at 360 px, four seats in holdfast light and on the crapless felt, plus the going-alone swap. Dan picked **A, a ring round the trick**. I leaned to B.

**Chosen: A.** Each seat tag sits on its side of the table, next to where its card lands. The grid is three columns by three rows: the seat across on top, the side seats left and right of the middle, you at the bottom; at six seats two on each side.

Not chosen: **B, a top band** (keeps the middle at full size, but a tag's place only loosely matches its card) and **C, a list with a marker for you** (most room for names, but about 470 px tall).

Built as A. Choices made in the build:
- Because the ring is not a band, the brief's "becomes a top band at 360 px" is dropped: the ring is the same shape at every width, and the middle is made narrower so the side tags fit. The ring sets `--pb-trick-cards` on a slotted `pb-trick` (3.8 card widths at four seats, 4.4 at six, against 5.9 alone; `test/trick.test.ts` checks the cards still do not collide at those widths).
- The `pb-trick` in the middle takes a new `hide-names` attribute, since the tags carry the names. Its list for a screen reader still names everyone.
- Partner is derived once, here: a seat an even number of places from you, never you. Across at four, alternating at six.
- Seats are an ordered list starting at you, then clockwise, so a screen reader does not depend on position. Each seat's own name is `pb-seat`'s.
- `players` is the protocol's array (`name`, `away`, `cards`, `sitting_out`, `dealer`); null or a missing entry is an empty seat; `sitting_out` is shown as sitting out, never empty. `acting` is a list of seats (two during the swap). `dealer` is also taken as a seat number if the players do not say.
- The seat colour is the seat number plus one, so a seat keeps its colour wherever you sit.
- Turn changes are not said by the ring.
- Not confirmed: at 360 px the side tags are about 95 px (four seats) or 80 px (six), so a status line wraps to several lines and a long name is cut short with an ellipsis. It is legible but plain; a six-seat page may want the band after all. There is no euchre page to say how much height the ring may take, and the six-seat arrangement was only checked in a story.

First real use, the euchre phone page at 360 px with four seats and no trick (2026-12-21): the ring is about 160 px tall, and the left and right seats cut names to one letter and an ellipsis (for example "B..."). That is too short to tell who is who by name. The phone top band, left unbuilt on purpose until a real page asked, is now needed. Not yet tried: six seats, or a trick in the middle, on the real page.
