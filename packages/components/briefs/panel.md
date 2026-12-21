---
component: panel
tag: pb-panel
status: proposed
---

# Panel

A bordered box with a heading, a slot for a status, a body and a footer. The status is the point: one place, one vocabulary.

The name is `pb-panel` because `pb-card` is the playing card (`card.md`).

## Seen in
- **holdfast-web** (`src/main.tsx`): the auction list is `<ul class="auction-list"><li>` with a link, a `pb-state-pill` and "no bids" or the price. It is a row today; spec §7 calls it a tile.
- **portfolio** (`src/components/ProjectCard.astro`): an `<article>` with a heading link, a hand-made status badge ("live", or not), a one-liner, "Backs", skills, up to three evidence bullets and a footer of links. The heading level is a prop (2 or 3).
- **token-keeper** (`receiver/templates/status.html`): a card with a full-width banner carrying the status ("Connected", "Needs re-auth"), a body, and an attached form as a footer. The repo is archived.

## Consumed by
holdfast-web (the auction row or tile), portfolio (the project card, slice 7, which waits on whether Astro can server-render components, spec §10), token-keeper (the account card; archived, so in stories only).

## Behaviour
- Slots: `heading` (the app's own heading element and link, at the level the app chooses), `status` (a `pb-state-pill` or the app's own), the default slot (the body), `footer` (links or a form).
- Properties: `status-placement` (`inline`, with the heading on one row, or `banner`, a full-width band above the body) and `tone` (`none`, `caution`, `negative`), which tints the edge only when the slotted status also says it in words or a glyph.
- It owns the border, radius, padding, the status placement, the footer rule and the wrapping at 360 px. It knows nothing about auctions, projects or accounts, and does not know which statuses exist.
- The host is just a box: an app can make it the content of its own `<li>` or `<article>`, so a list stays a list.

## States
Heading with each pill state in the slot; no status; `inline` and `banner`; a long title at 360 px; many footer links; a form in the footer; an empty body; inside or around a `pb-freshness` (a stale body); light, dark and the crapless theme.

## Keyboard
The panel is not focusable. The app's heading link and footer links are the tab stops, in reading order.

## Accessibility
- The heading stays in the page's heading order. The app picks the level.
- State is the pill's words, never the panel's colour.
- Border 3:1 on the page, text 4.5:1; forced colours keep the border.

## Reduced motion
Nothing animates.

## Inside an SVG tree
No. A custom element does not render inside an SVG tree (spec §9).

## Won't do
- Be clickable as a whole. A hit area over a slotted link is fragile across a shadow boundary; the app's CSS can stretch its own link.
- Carry images or avatars, make a grid or masonry, expand or collapse, or draw an elevation shadow (the tokens have none).
- Decide which statuses exist, or colour itself by state.
- Bring a new colour or token.

## Honest note
This is the thinnest of the three new pieces: the three apps share a border, a heading row, a status place and a footer. It earns its place only if the one status slot is the point. If, after the first two builds, Dan thinks it is only CSS, it is cut and each app keeps the pill in its own card.

## Stories
Each pill state in the slot; none; `inline` and `banner`; long title; many links; a footer form; empty body; around a stale body; in a list; 360 px; light, dark and crapless.

## Explored
Pending. The explore step draws three looks in holdfast light, holdfast dark and crapless at 360 px:
- **A:** heading and status on one row, a border, a footer rule. Recommended.
- **B:** the status as a full-width banner band above the body (token-keeper's). Also kept as `status-placement="banner"`.
- **C:** a quiet panel with the status as a corner tab.
