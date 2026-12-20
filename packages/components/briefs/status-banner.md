---
component: status-banner
tag: pb-status-banner
status: prototype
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
| `connecting` | "Connecting…" | none | `connecting` | (not a close) |
| `elsewhere` | "This seat is open somewhere else." | "Play here" | `elsewhere` | 4001 |
| `outdated` | "The game has been updated." | "Reload" | `outdated` | 4000 |
| `full` | "That table is full." | "Open your own" | `full` | 4003 |
| `left` | "You left the table." | "Sit down again" | `left` | 4002 |
| `missing` | "No such table. It may have been lost in a restart." | "Open a new table" | (none) | 4004 |

Every action fires `pb-action` with `{ status }`, or, when the app sets `href`, is a link to it (Crapless's `full`: "Open your own"). The app handles it.

Settled at review (2026-12-20): the sixth status `missing` is in, for euchre's close code 4004 ("No such table (it may have been lost in a restart)", offer a new table, in `chicago-euchre/docs/protocol.md`). Crapless does not have it and never sets it. It is the author's call for Dan to veto in the pull request; cutting it is one row and one status.

A `label` override exists for the wording of the app, but cannot change what a status means (the state pill's rule). `connecting` adds the line "A sleeping server can take about a minute to wake." only when the app says the server is a free-tier host (`slow` attribute), because not every deployment sleeps.

## Behaviour
- Built on the state pill's vocabulary: each status has a glyph, a tone and a label, never colour alone. `connecting` is `pending`; `elsewhere` and `left` are `neutral`; `outdated` is `caution`; `full` and `missing` are `negative`. A value that is not one of the six is drawn as "Connection status not known." in the neutral tone, never hidden and never invented (the pill's rule).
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
Explored 2026-12-20 on a design canvas, in the holdfast light, holdfast dark and crapless tokens. Dan picked the recommended option, and the sixth status stayed in.

**Chosen: A, a bar.** A full-width bar on the surface colour with a thick tone line under it, the glyph, the words, and the action as a real button (44 px) at the end. The app places it, usually at the top of the page.

Not chosen: **B, a floating card over the table** (as Crapless draws it today: it can cover seats on a small phone, and a shadow is the only thing that sets it apart); **C, inline text** (the lightest, but the action becomes a small underlined word and a miss-tap on a phone).

Built as A. Choices made in the build:
- The six statuses are plain data in `statuses.ts`, each borrowing a state pill glyph (`reconnecting`, `info`, `attention`, `offline`, `closed`, `failed`) so no two read alike without colour. A test checks the table above against the data.
- The change is said once through the page's `pb-announcer`, else through a live region of its own (`src/speaker.ts`); the element itself has no `role="status"`. A status set at the start is said too, the same as a banner that appears later.
- `label` replaces the words only. With no `status` it draws nothing.
- Euchre's close codes are in the data (`closeCode`) so the table client can map them; the element does not read close codes.
- Not confirmed: contrast of the warn and bad tones on the crapless theme (axe checks holdfast light and dark only, the workshop loads no other theme); forced-colours rendering (written, not looked at); a real screen reader.
