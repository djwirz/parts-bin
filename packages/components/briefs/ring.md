---
component: ring
tag: pb-ring
status: proposed
---

# Ring

A circle that empties as a short time runs out, around whatever the app puts inside it.

## Seen in
**rack-clock** (`src/ui/rc-ball.ts`): the shot clock. A fraction of time left from 1 to 0, a warning colour near the end, a red glow at zero; no motion under reduced motion. Its spec (slice 9) says to put it on `pb-dial` after a spike, with a new `pb-ring` if it does not fit.

## Consumed by
rack-clock.

## Behaviour
- The app gives the fraction left, or nothing for no ring. The app keeps the time, sounds the beep and decides when it is nearly out.
- Content goes inside in a slot.

## States
No ring, full, part, nearly out, out; reduced motion; light and dark.

## Keyboard
None.

## Accessibility
- Time running out is not carried by colour alone.
- Whether the time left is exposed in words, and whether zero is announced, is open. Today neither happens.

## Options
- A mode of `pb-dial` (the spike rack-clock's spec names first), or this element.
- How "out" is shown besides colour.

## Won't do
- Count time (see `countdown.md` for a countdown to a date).
- Make a sound.

## Stories
Each state.

## Explored
Not explored yet, and the `pb-dial` spike has not been run. The look is Dan's.
