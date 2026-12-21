---
component: countdown
tag: pb-countdown
status: prototype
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
Explored 2026-12-21 on a design canvas, in the holdfast light, holdfast dark and crapless themes. Dan picked look **C**, which is not the recommended look (A).

**Chosen: C, text with a thin bar.** The time is large tabular text under a small caption ("Ends in", "Ending soon"), with a thin bar under it for the share of the span still to run. Dan's reason was not recorded with the pick. What C gives over A, and what it costs: the share left can be read without reading the digits, which suits a phone glance, and it costs a second moving thing that has to be kept quiet and kept apart from the dial.

Not chosen: **A, large text with a small caption** (recommended: fewest parts, nothing to keep in step); **B, segmented minutes and seconds boxes** (wrap badly on a phone, bury the words).

Rules that follow from C:
- **The bar is a picture of the text, nothing more.** It is `aria-hidden`, has no label and no role, and adds nothing to the accessible name, which comes from the timer's own coarse reading ("Ends in about 4 minutes"). A screen reader hears the same with the bar or without it.
- **It stops animating under `prefers-reduced-motion`.** Normally the fill eases down over each second; under reduced motion it steps with no transition. Under a minute the bar also turns heavier and dashed, and the caption says "Ending soon" with a warning mark, so the change is never colour alone.
- **It stays distinct from the dial.** The bar is a linear share of one span that ends (an auction), drawn inside this element and only when the app gives `from`, the moment the span began; without `from` there is no bar, and it is never guessed. The dial (`pb-dial`) is a ring for position in a cycle, with marks, and is its own element: the angle rules from moonclock, and for token-keeper the time since the last sync. The countdown does not embed a dial. Recommended and kept: the app puts a dial beside it where it wants one, so the two PRs do not depend on each other.
- **No bar for "not known" values.** Not known draws a dashed empty track, never a full or empty bar that reads as a share.

Built as C. Choices made in the build:
- `formatRemaining` is ported from holdfast-web's `formatDuration`; `milestoneCrossed`, `milestoneText`, `coarseRemaining`, `remainingShare` and `parseInstant` are new, exported and tested in `test/countdown.test.ts`.
- A milestone is said once per target and never after a gap of more than 5 seconds between two looks (a hidden tab, sleep, a clock change): the news would be old. When two are passed at once only the smallest is said.
- While the tab is hidden the element stops ticking and, on return, looks again from scratch without saying anything.
- `now` is an injected clock; set, the element does not tick, so a story or test moves time by setting it.
- The price is a separate PR; the size of the time is the component-private `--pb-countdown-size` (default 1.75 rem), not a token.
- Not confirmed: holdfast-web's page with it (no adoption yet); a real screen reader's reading of the timer and the milestones (a manual VoiceOver check is still to do); the crapless theme beyond the canvas.
