---
component: dial
tag: pb-dial
status: proposed
---

# Dial

One ring that shows where we are in a cycle: a day, an auction, the time since the last sync.

## Seen in
- moonclock's 24-hour dial (`site/dial.js`, `site/draw.js`): one revolution a day, noon at the top, one hand and two rim marks (sunrise and sunset). It is drawn on a canvas, lit by the moon's glow, with no build step. Its angle maths (`angleOfHour`, `dialGeometry`) is pure and tested.
- holdfast-web's countdown, as an optional ring beside it.
- token-keeper's status page, for the age of the last sync against the sync interval of about six hours. The page never receives a token expiry (its spec §6.3), so the spec's "key lifetime" is read as freshness (decided 2026-12-21).

## Consumed by
holdfast-web (optional) and token-keeper's status page (slice 6). moonclock is the source of the angle rules, ported with its tests as `amounts.ts` was from Crapless, and is not a consumer: a custom element does not draw on a canvas, and moonclock has no build step (spec §10, settled for this slice).

## Behaviour
- Properties: `cycle` (the seconds the whole ring stands for), `value` (the position in seconds, or null), `origin` (the fraction of the cycle at the top: 0.5 puts noon at the top of a 24-hour face), `arc-from` and `arc-to` (an elapsed or remaining span), `marks` (`[{ at, tone, label }]`), `ticks` and `labels` (every so many seconds), `tone`, `summary`, `size`.
- Pure rules, exported and tested with moonclock's cases: `angleOf(value, cycle, origin)` and `dialGeometry(...)`. A mark with no position (polar day or night) is left out, not drawn at zero.
- It draws its own SVG inside its shadow root.
- It changes nothing itself and fires nothing.

## States
Value within the cycle; at either end; **null, not known** (a dashed ring, no hand, the words "Not known"; never a hand at zero); a `caution` tone near the end (the arc also takes a heavier dash, so tone is not the only sign); stale (dimmed, and the app's `summary` says so); a 24-hour face with two marks; an auction's remaining arc; a sync-age arc; sizes; light and dark; the holdfast and crapless themes.

## Keyboard
None. It is not interactive and takes no focus.

## Accessibility
- `role="img"` with `aria-label` set to `summary`, the app's own sentence ("Ends in 4 minutes", "Last sync 5 minutes ago, due every 6 hours").
- The dial is never the only carrier: the text it stands for sits beside it, in the app. A dial with no `summary` is a lint failure in the story, not a silent empty label.
- Mark colour comes from tones (`accent`, `warn`, `ok`, `bad`, `muted`), each with a distinct shape, so the marks are told apart without colour. No mark colour is free.
- Marks and arc reach 3:1 against the surface.

## Reduced motion
The hand and arc move in steps, with no transition and no easing.

## Inside Crapless's SVG felt
It cannot go inside anyone else's SVG tree, since a custom element does not render there (spec §9), and it cannot draw on a canvas. A future price staircase would be its own drawing, not an assembly of `pb-` elements.

## Won't do
- Draw the moon, a glow, or light from anything.
- Know time zones, sunrise or sunset, or auction rules.
- A free colour per mark. moonclock's sunrise and sunset colours are app-only colours that arrive with a moonclock theme (slice 8), not here.
- Be dragged or turned by the reader (moonclock's time-of-day control is a range field).
- Output to a canvas.

## Stories
A 24-hour face with sunrise and sunset; polar day and night; an auction's remaining arc; a sync-age arc with a due mark; not known; caution; stale; sizes; reduced motion; light, dark and crapless.

## Explored
Pending. Looks to draw, in the holdfast light, holdfast dark and crapless themes, each as a 24-hour face, an auction's remaining arc and a sync-age arc: **A** a thin ring with an arc and a hand, like moonclock's face (recommended; reads at 64 px); **B** an open 270-degree gauge; **C** a filled wedge, like a kitchen timer. Whether the countdown embeds a dial or the app puts one beside it is also asked (recommended: beside it). Dan picks; this section then records the pick.
