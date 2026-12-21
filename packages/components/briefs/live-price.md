---
component: live-price
tag: pb-live-price
status: prototype
---

# Live price

The current price of something that changes under the reader, saying when it may be out of date.

## Seen in
holdfast-web's auction page (`src/AuctionPage.tsx`): `<p class="amount" data-testid="current-price">`, 2.75 rem, tabular numerals, "No bids yet" with "Starting at $X" when there is none, and "Final price" once the auction has closed. Its end-to-end tests (`a11y`, `bid-war`, `proxy`) read it with `getByTestId('current-price')` and `toHaveText('$15.00')`. Its connection is a separate line today. The reducer in `src/live.ts` already writes the announcement ("New high bid $12.00 by Bidder 3").

## Consumed by
holdfast-web. Crapless's bankroll is a possible later use and is not counted.

## Behaviour
- Properties: `value` (cents, or null), `empty` (known, and there is nothing yet), `label`, `empty-text` (the app's words for no price yet, default "No bids yet"), `state` (a connection state from the state pill), `outcome` (`open` or `final`), `announce` and `announcement`. A `detail` slot takes the app's line below the price ("by Bidder 3f9a").
- The formatted price is the element's own light-DOM text (a slot), formatted by the app, as `pb-amount-stepper`'s `display` is. The element does not format money. This keeps the text findable by `toHaveText` and readable with scripts off. Put `data-testid` on the slotted element, not on the host: the host's own text would also include the label and caption drawn in its shadow tree, and a `toHaveText('$15.00')` would then not match. Not run against holdfast-web's three specs here: that is the adoption PR's check.
- A new `value` marks a change (the cue is chosen in the explore step).
- Silent by default. With `announce`, a change is spoken once through the page's `pb-announcer`: `announcement` if set, otherwise the label and the price. A run of changes is coalesced to at most one message a second, the latest winning. The first draw and a reconnect's replay are never spoken.

## States
Has a price; **no bids yet** (known and empty, the app's words, never `$0.00`); **not known** (before the first snapshot: an en dash and "Not known"); live; connecting; `reconnecting` or `offline` (dimmed and captioned "Last known, reconnecting"); final ("Final price", no live cue); a price that has just changed; light and dark; the holdfast and crapless themes.

## Keyboard
None. It takes no focus.

## Accessibility
- The caption for a stale price is inside the element and named as its description, so it is read with the number (an id does not cross a shadow boundary, so the link is made inside the shadow tree).
- Dimming is never the only sign: the caption says it.
- Never `0` for unknown or for no bids.
- 4.5:1 text contrast in light and dark, including the dimmed state.

## Reduced motion
No animation: the number changes at once, and the change cue is a static outline that clears after a second.

## Inside Crapless's SVG felt
Not relevant. A custom element does not render inside an SVG tree (spec §9).

## Won't do
- Format money or choose a currency.
- Decide who is winning, hold bids or know the rules.
- Draw a chart or a staircase of bids.
- A price odometer in this component's first build (an optional extra, its own later PR).
- Bring a new colour or type size: it uses `--pb-color-*` and a component-private `--pb-live-price-size` (default 2.75 rem), not a new token.

## Stories
A price; no bids yet; not known; live, connecting, reconnecting and offline; final; just changed; announcing, and a bid war coalesced; reduced motion; a long price; light, dark and crapless.

## Explored
Explored 2026-12-21 on a design canvas, in the holdfast light, holdfast dark and crapless themes. Dan picked look **A** with the **brief highlight** cue; both were the recommended options.

**Chosen: A, the number with the label above and a line below.** Today's layout, tidied: a small muted label, the price large and tabular, then the app's own line. The price is the only large thing.

Not chosen:
- **B, A plus the last increment** ("+$2.00"): one more number to keep right, and the bid history already says it.
- **C, A plus a short stack of the last bids:** shows momentum, but repeats the bid history and is the tallest, which pushes the bid form down a phone.

**Chosen cue: a brief highlight.** A tinted ground and an outline for about a second, then it clears. Under `prefers-reduced-motion` there is no fade: the highlight is a static outline that clears after the same second.

Not chosen: **none** (the number changes at once; nothing marks that it changed for a sighted reader) and **an odometer roll** (the fun candidate; not built here, and it can be its own later PR with its own reduced-motion rule).

Built as A with the highlight. Choices made in the build:
- A price that may be out of date is **muted, not faded**: opacity would drop its contrast below 4.5:1. The caption says "Last known, reconnecting" (or "offline"), and is the group's description inside the shadow tree.
- `empty` and `value` are separate: a number is a price, `empty` with no number is the app's words, and neither is "Not known" (a dash, never 0).
- Nothing is said while `state` is not `live` or once `outcome` is `final`: a snapshot that arrives after a reconnect is not news, and the app says the final result in its own sentence.
- Spoken changes are held to one a second; a change inside that second waits, and only the latest is said.
- The fallback sentence reads the default slot only, not the `detail` line.
- The size is the component-private `--pb-live-price-size` (default 2.75 rem), not a token.
- Not confirmed: holdfast-web's e2e (`a11y`, `bid-war`, `proxy`) against the built element; a real screen reader's reading; the crapless theme beyond the canvas.
