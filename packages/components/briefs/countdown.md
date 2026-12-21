---
component: countdown
tag: pb-countdown
status: proposed
---

# Countdown

Time left until something ends or starts, shown once a second and never spoken once a second.

## Seen in
holdfast-web's auction page (`src/AuctionPage.tsx`, `useNow()` in `src/hooks.ts`): a sentence rebuilt every second ("Ends in about 4m 12s", "Opens <date>", "Ending now…") with the note that the server's clock decides the exact moment. The snapshot carries `endsAt` and no server time, so the client clock is all there is.

## Consumed by
holdfast-web. No other app has one.

## Behaviour
- Properties: `target` (an ISO string or milliseconds), `mode` (`ends` or `starts`, which picks the words), `state` (a connection state from the state pill: `connecting`, `live`, `reconnecting`, `offline`), `ended`, `announce-at` (milestones, in seconds), and `now` (an injected clock, for stories and tests; unset, it reads the real one).
- Rules, kept as exported pure functions and tested: `formatRemaining(ms)`, ported from holdfast-web's `formatDuration`, and `milestoneCrossed(previous, current, milestones)`.
- Ticks once a second from the page's clock. While the tab is hidden it stops, and recomputes when the tab returns.
- Fires nothing. The app decides what happens at zero: past the target and not yet closed, the element says "Ending now…" and waits for the app to set `ended`.

## States
Counting to an end; counting to a start; under a minute (a `caution` tone plus the words "Ending soon", never colour alone); past the target, not closed; ended; **not known** (no `target`: an en dash and "Not known", never `0s`); `connecting`; `reconnecting` or `offline` (keeps counting from the client clock and says "Time may be off: reconnecting"); light and dark; the holdfast and crapless themes.

## Keyboard
None. It takes no focus.

## Accessibility
- `role="timer"`, which is not live: the visible text changes every second and nothing speaks it.
- Milestones (default 5 minutes, 1 minute and 10 seconds left) are said once each through the page's `pb-announcer`. A milestone is not repeated by a reconnect, a re-render or a clock jump; one already passed when the element first draws is not said.
- The caveat that the server's clock decides is the app's text, in a slot, and is always present.
- Text contrast of 4.5:1 in light and dark; forced colours keep the words.

## Reduced motion
The digits need none. Any bar or ring the explore step adds moves in whole-second steps, with no easing, and a tone change is a change of words as well.

## Inside Crapless's SVG felt
Not relevant. Where it would matter: a custom element does not render inside an SVG tree (spec §9), so a countdown cannot be placed inside any app's SVG drawing.

## Won't do
- Format dates ("Opens <date>" is the app's text).
- Run an auction, know the server's time, or correct for clock skew.
- Draw a ring (the dial does; the app puts one beside it).
- Announce every second, or accept `0` as "unknown".
- Hold or fetch the target.

## Stories
Counting to an end and to a start; under a minute; past the target; ended; not known; connecting, reconnecting and offline; a long duration (hours and minutes); a fixed `now` for the screenshots; milestones with the announcer; a clock jump; reduced motion; light, dark and crapless.

## Explored
Pending. Looks to draw on the design canvas, in the holdfast light, holdfast dark and crapless themes: **A** large tabular text ("4m 12s") with a small "Ends in" caption (recommended); **B** segmented minutes and seconds boxes; **C** text with a thin bar of the time remaining. Dan picks; this section then records the pick and why the others were not chosen.
