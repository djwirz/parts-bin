---
component: ball
tag: pb-ball
status: proposed
---

# Ball

A pool ball with a player's name where the number would be.

## Seen in
**rack-clock** (`src/ui/rc-ball.ts`), on the casual table and in match mode: `solid`, `stripe` or `plain`, a name shrunk to fit, and optionally the shot-clock ring with a red glow at zero. rack-clock's spec (slice 9) asks for it.

## Consumed by
rack-clock only. This is one app, so it is briefed because that app's spec asks, not because two apps share the need.

## Behaviour
- Properties: the name and the kind (solid, stripe, plain).
- It draws. Pressing it is the app's button around it.
- The ring is a separate question (`ring.md`).

## States
Each kind; names from one to many characters, including wide ones; small and large.

## Keyboard
None. The app's button takes focus.

## Accessibility
- An image named with the name and the kind. Solid and stripe differ by shape.
- The name keeps 4.5:1 on its patch.

## Options
- Colours from new tokens in rack-clock's theme, or custom properties on the element.
- Ring inside the ball, or around it as its own element.

## Won't do
- Draw numbered balls or a pool table.
- Keep time or score.

## Stories
Each state; with and without a ring around it.

## Explored
Not explored yet. rack-clock's spec says to keep its look; anything beyond that is Dan's to pick.
