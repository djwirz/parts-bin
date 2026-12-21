---
component: dial
tag: pb-dial
status: prototype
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
The hand and arc move in steps, with no transition and no easing, always. There is nothing animated, so nothing for `prefers-reduced-motion` to switch off.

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
Explored 2026-12-21 on a design canvas, in the holdfast light, holdfast dark and crapless themes, each as a 24-hour face, an auction's remaining arc, under a minute, the time since the last sync, and not known. Dan picked look **A** with an **empty centre**; both were the recommended options.

**Chosen: A, a thin ring with an arc and a hand.** moonclock's face, so its angle rules port as they are. It draws every case (a full day, a span, a cycle) and reads at 64 px. The middle stays open.

Not chosen:
- **B, an open 270-degree gauge:** reads as a quantity, not a cycle. A day cannot start and end at the same point, so midnight falls in the gap at the foot and noon is not opposite midnight; it cannot take moonclock's rules unchanged.
- **C, a filled wedge:** the strongest read of a share of a span, but a hand has nothing to point at, a day is only a daylight wedge, and marks hide on a filled face.

**Centre empty, not short text.** The text already sits beside the dial, in the app, and a second copy inside would be one more thing to keep in step with it.

Built as A. Choices made in the build:
- Marks differ by shape and not only colour: a triangle (sunrise), a square (sunset) and a diamond (next due), each outlined against the face, with a tone from the semantic set.
- Under a minute (`tone="caution"`) the arc is heavier and dashed in the warning tone. Stale is muted, not faded; the app's `summary` says so in words.
- Not known (`value` null) is a dashed ring with a dash in the middle: no hand, arc or marks, since any of them would suggest a position.
- `angleOf`, `valueOfAngle`, `spanOf`, `arcPath` and `dialGeometry` are exported and tested in `test/dial.test.ts`, with moonclock's orientation, marks, shift-together, polar and tick cases re-cast for any cycle (a 24-hour face is `cycle` 86400 and `origin` 0.5). moonclock itself is not touched.
- Numerals (`labels`, given by the app) are drawn only from 96 px up. Ticks and numerals are the app's to place; the dial knows no time zones.
- A dial with no `summary` logs a warning once and falls back to the label "Dial" (or "Not known"); the story for it checks the fallback.
- Not confirmed: a real screen reader's reading of the image label; token-keeper's status page (slice 6) and holdfast-web, neither of which has adopted it; the crapless theme beyond the canvas.
