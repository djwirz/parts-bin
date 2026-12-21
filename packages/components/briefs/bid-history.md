---
component: bid-history
tag: pb-bid-history
status: proposed
---

# Bid history

The recent bids on an auction as a list, with a small staircase that shows the shape of the bidding. The list is the truth; the staircase is a second drawing of the same bids.

## Seen in
holdfast-web's auction page (`src/AuctionPage.tsx`, `src/live.ts`, `src/contract.ts`): `<ol class="bids" data-testid="recent-bids">`, one `<li>` per bid with two spans (the amount; the bidder, "(you)" for the reader's own). The data is `snapshot.recentBids`: newest first, **at most 20** (the reducer slices to 20), each `{ version, amount, bidder, at }`, with `you` the reader's alias. `e2e/bid-war.spec.ts` counts `getByTestId('recent-bids').locator('li')`. The reducer already writes the spoken sentence ("New high bid $12.00 by Bidder 3"). Spec §7 lists "a mini price staircase for holdfast-web's bid history" as a fun candidate.

## Consumed by
holdfast-web. bid-storm draws bid charts with D3 as SVG; nothing is shared with it.

## Behaviour
- Properties: `bids` (an array of `{ key, amount, amountText, bidder, at, atText?, you? }`, newest first), `view` (`list`, `staircase` or `both`), `empty-text` (the app's words, default "None yet."), `limit-note` (default "Showing the last 20 bids"), `winner` (a `key`, once the auction has closed).
- It does not format money or times: the app passes `amountText` and `atText`, as `pb-amount-stepper` takes `display`. It sorts nothing, fetches nothing and knows nothing about increments or rules.
- The list is a real `<ol>` with one `<li>` per bid, drawn in the shadow tree. holdfast-web's spec counts `li` through a test id on the page, which will not see in; the adoption PR changes it to a role query. The explore may weigh slotted light-DOM `<li>` with the staircase drawn around them.
- The staircase is one inline SVG in the shadow tree (a custom element may contain an SVG; it cannot be placed inside one): bid order along the bottom, amount up the side, a step line, a mark on the high bid, and the reader's own bids marked by shape as well as colour. It is `aria-hidden`; the list carries the meaning.
- **The x axis is bid order, not time**, so a bid war and a quiet hour look the same. The brief says so, and the limit note says it is the last 20, so a partial history is never read as the whole.
- A new bid on top is marked for about a second (a tint and outline, as `pb-live-price`).

## States
None yet (the app's words, never an empty chart and never `$0`); one bid (a list row and a dot, no step line); many; the limit of 20 with its note; the reader's bids ("you" in words, a shape in the chart); a new bid just arrived; closed with the winning bid marked in words; reconnecting (the app wraps it in `pb-freshness`); `list`, `staircase` and `both`; light, dark and the crapless theme.

## Keyboard
None. It is a read-out and takes no focus. The staircase has no focus stops: the list is the way through the bids.

## Accessibility
- An ordered list, newest first. Each row reads as one sentence, for example "Bid 3, $12.00, by Bidder 3f9a (you), 2 minutes ago".
- New bids are not announced here: the page's announcer says them once, from the reducer's sentence.
- Text 4.5:1, the step line 3:1 against the surface. Forced colours keep the line, the dots and the words.

## Reduced motion
A new bid appears with no easing, and the highlight is a static outline that clears after the same second.

## 360 px
The staircase scales to the width at a minimum height; amounts do not wrap; nothing scrolls sideways.

## Inside an SVG tree
Not relevant as a place to put it. The staircase is drawn by this component's own SVG, never assembled from `pb-` elements.

## Won't do
- Format money or times, or fetch history.
- Draw a full-history chart (the API sends 20), a time axis, zoom, hover tooltips or a legend.
- Replay or step through bids (spec §7's transport and stepper is a separate candidate).
- Decide who is winning, or say what a bid means.
- Announce bids.
- Bring a new colour or type size: it uses `--pb-color-*` and the shared scales.

## Stories
No bids; one bid; five; twenty with the note; your bids among others; a new bid; a closed auction with a winner; a long bidder alias; `list`, `staircase` and `both`; inside a `pb-freshness`; 360 px; reduced motion; light, dark and crapless.

## Explored
Pending. The explore step draws three looks in holdfast light, holdfast dark and crapless at 360 px:
- **A:** the list only, tidied (amount, bidder, age, the step from the bid before, "you").
- **B:** the staircase above the list. Recommended: the list stays the truth and the staircase earns its place by showing the shape of a bid war in about 80 px.
- **C:** the staircase as the main view, with the list under a "Show as a list" disclosure.
