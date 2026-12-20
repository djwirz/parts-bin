---
component: status-banner
tag: pb-status-banner
status: proposed
---

# Status banner

A line that says what is wrong with the connection to a table, and offers the one thing to do about it. A fixed vocabulary, like the state pill.

## Seen in
Crapless `web/src/App.tsx` (`Play`): five banners, each a paragraph with `role="status"`. Chicago euchre's close codes in `docs/protocol.md` map onto the same set.

## Consumed by
Crapless (replaces five hand-written banners), then the Chicago euchre page.

## States
A closed set. The app sets `status`; the element supplies the words and the action's label, the app handles the action.

| Status | Words | Action (event) | Crapless | Euchre close code |
|---|---|---|---|---|
| `connecting` | "Connecting… a sleeping server can take about a minute to wake." | none | `connecting` | (not a close) |
| `elsewhere` | "This seat is open somewhere else." | "Play here" (`pb-action`) | `elsewhere` | 4001 |
| `outdated` | "The game has been updated." | "Reload" | `outdated` | 4000 |
| `full` | "That table is full." | "Open your own" (a link, `href` set by the app) | `full` | 4003 |
| `left` | "You left the table." | "Sit down again" | `left` | 4002 |

Proposed sixth, for Dan to approve or cut: `missing`, "No such table. It may have been lost in a restart." with "Open a new table", for euchre's close code 4004. Crapless does not have it.

A `label` override exists for the wording of the app, but cannot change what a status means (the state pill's rule). `connecting` shows the "sleeping server" wait only when the app says the server is a free-tier host (`slow` attribute), because not every deployment sleeps.

## Behaviour
- Built on the state pill's vocabulary: each status has a glyph, a tone and a label, never colour alone. `connecting` is `pending`; `elsewhere` and `left` are `neutral`; `outdated` is `caution`; `full` is `negative`.
- Announces itself once when the status changes, through the announcer (the element does not use `role="status"` itself, the same as the pill).
- The banner takes no space when there is no status.
- A transient notice (Crapless's `passing` and `announce` banners that fade) is not this component: a visible toast variant of the announcer is a separate, later brief.

## Keyboard
The action is a button or link: Tab, Enter and Space. On a status change focus does not move.

## Accessibility
- Text contrast 4.5:1 in light and dark in every status.
- The glyph is `aria-hidden`; the words are the accessible text.
- `connecting` animates its glyph, stopped under `prefers-reduced-motion`.
- Forced-colours mode keeps the outline and glyph.

## Inside Crapless's SVG felt
The banners are HTML over the felt, not inside the SVG, so this works in Crapless as it is.

## Won't do
- Reconnect, retry or count down: that is the table client's job.
- Show game notices, rejections or errors from a move. (`rejected` is a different message.)
- More than one status at once.
- Free-text or per-app statuses (a new one is a brief change and a minor version).

## Stories
One per status, in light and dark; the action fires its event; `full` as a link; `connecting` with and without the sleeping-server line; a status change is announced once; reduced motion; forced colours; no status renders nothing.

## Explored
Options to be drawn: banner across the top, banner over the table (as Crapless today), inline. Dan picks.
