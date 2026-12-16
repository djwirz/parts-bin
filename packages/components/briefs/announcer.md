---
component: announcer
tag: pb-announcer
status: proposed
---

# Announcer

One polite live region per page, which speaks each change once.

## Seen in
holdfast-web (new bids, price changes), respiratory-view, bid-storm, crapless (dice results).

## Behaviour
- `announce(text)` sets the message in a `role="status"` region (`aria-live="polite"`, `aria-atomic="true"`).
- Repeated identical text is not spoken twice in a row unless the caller passes `{ force: true }`: the region is cleared, then set on the next frame, so a screen reader sees a change.
- Each message is spoken once and then cleared after a short delay, so it does not linger for people who read the region by browsing.
- An `assertive` option exists for the rare urgent message; the default is polite.
- The region is present in the page from the start (live regions added with their text are often not read).
- One per page is the intended use. A second one logs a warning in development.

## States
Empty; message set; a repeat suppressed; a repeat forced. It has no visual surface by default; a `visible` attribute shows the current message, for the workshop and for debugging.

## Keyboard
None: it takes no focus.

## Accessibility
- Visually hidden with the standard clip technique, never `display: none` or `hidden` (those are not announced).
- Tests check the accessibility tree and the region's text over time. We cannot test what a screen reader says, and the brief says so: a manual check with VoiceOver goes in the PR that builds it.

## Won't do
- Queues, toasts, timed banners or any visible notification.
- Decide what is worth announcing: the app does.
- Speak on every state change of other components (the state pill does not announce).
- Translate or format messages.

## Stories
Workshop controls to send, repeat and force a message with `visible` on; no screenshot gate (no visual surface), interaction tests only.

## Explored
_Not yet. Options (for example whether `visible` shows a log or only the last message) are recorded here after the explore step._
