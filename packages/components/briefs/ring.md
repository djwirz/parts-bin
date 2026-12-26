---
component: ring
tag: pb-ring
status: prototype
---

# Ring

A ring that shows how much of a span is left: the shot clock around a ball, an auction's last minutes beside a countdown. It fills its box and has an empty middle.

## Seen in
- **rack-clock** (`src/ui/rc-ball.ts`, read for this brief and not copied): the shot-clock ring around the player's ball. A thin track and an arc that starts at the top and runs clockwise, its leading end retreating; mint, amber under 17% and red at zero with a red glow; eased over a second on a once-a-second feed.
- holdfast-web's countdown, as an optional ring beside it (a later adoption).

## Consumed by
rack-clock (slice 9, "Adoption 3, ball and ring"), laid over `pb-ball` in its `ring` slot.

## Why not `pb-dial`
Spiked 2026-12-26. `pb-dial` shows where we are in a cycle: it draws a hand and hub across the middle, takes a fixed pixel `size`, sits at radius 38, moves in steps with no easing, has no red tone and no glow, and its brief rules out a glow. Used as a shot-clock ring it needs each of those turned off or reversed, and most of what it has (cycle, origin, marks, ticks, labels) goes unused. This is a second, simpler piece; `pb-dial` and its brief are unchanged.

## Behaviour
- Properties: `remaining` (the share left, 0 to 1; null is not running), `tone` (`auto`, `neutral`, `low`, `out`; default `auto`), `low-at` (default 0.17), `eased` (boolean) and `summary`.
- `auto` is neutral above `low-at`, low under it and out at zero. An explicit `tone` wins.
- It draws its own SVG in its shadow root, in a 100-unit box at radius 48.5, just outside a ball's disc (radius 46). The host is `display: block`, `width: 100%`, `aspect-ratio: 1`, so it takes the size of the slot it is put in.
- The arc starts at the top and runs clockwise for `remaining` of a turn. At zero the arc has no length (a round cap leaves a dot at the top, as rack-clock's does) and the tone is out.
- `eased` eases the arc with a 1 s linear transition, for an app that feeds it once a second. Under `prefers-reduced-motion: reduce` there is no transition and the arc moves in steps.
- Pure rules, exported and tested: `clampRemaining`, `toneOf`, `dashOffset`, `LOW_AT`.
- It changes nothing itself, fires nothing and takes no pointer events.

## States
Full; part way; low (under 17%); out at zero with the glow; not running (nothing drawn); eased and not; sizes from 48 to 160 px; over a ball in each suit; felt-night, holdfast light and dark, crapless; forced colours; no `summary`.

## Keyboard
None. It is not interactive and takes no focus.

## Accessibility
- `role="img"` with `aria-label` set to `summary`, the app's own sentence ("Shot clock, 12 seconds left"). It is a label, not a live region: nothing is read out as it counts down.
- The ring is never the only carrier: the time left sits beside it in words, in the app. A ring with no `summary` logs a warning once and falls back to the label "Time left".
- Low and out differ from neutral by colour and, at zero, by the glow. Colour is not the only carrier of the meaning because the app's own text says the time left; the ring is a picture of it.
- The arc reaches 3:1 against the surface in felt-night. The track is a quiet guide, not a carrier of meaning.
- Forced colours: track `GrayText`, arc `Highlight`, no glow.

## Reduced motion
`eased` only takes effect where `prefers-reduced-motion: no-preference`.

## Colours
All from tokens, none free: `accent` (the arc), `warn` (low), `bad` (out and its glow), and the track is `accent` mixed 25% into `surface`. felt-night's `warn #ffb347` and `bad #ff4d3d` are rack-clock's low-ring and alarm colours, so it needs no tokens of its own (ADR 0015).

## Won't do
- Draw a hand, ticks, marks, numerals or a cycle: that is `pb-dial`.
- Know a game, a shot clock's length or when to beep: the app turns its clock into `remaining` and `summary`.
- Put text or a number in the middle.
- Be pressed, dragged or focused.

## Stories
Running; full; low; out with the glow; not running; eased; sizes laid over a ball; no summary.

## Explored
Explored 2026-12-26 on a design canvas over rack-clock's ball in the felt-night palette: **A**, as today (thin 3-unit ring, solid mint, amber, red with a red glow at zero, eased); **B**, steps and shapes (heavier dashed amber, full red ring at zero); **C**, today plus weight (thicker low and out rings). Dan picked look **A**, the recommended one: adopting it changes nothing the players see.

Not chosen:
- **B, steps and shapes:** the strongest without colour, but a visible change and a ticking look.
- **C, today plus weight:** a middle path; the stages differ by weight, not shape.

Not confirmed: a real screen reader's reading of the label; the glow's rendering in iOS Safari; the ring laid over the built `pb-ball` in the felt-night theme in a real app (checked in a story only).
