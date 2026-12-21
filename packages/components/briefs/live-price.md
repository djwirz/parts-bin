---
component: live-price
tag: pb-live-price
status: proposed
---

# Live price

The current price of something that changes under the reader, saying when it may be out of date.

## Seen in
holdfast-web's auction page (`src/AuctionPage.tsx`): `<p class="amount" data-testid="current-price">`, 2.75 rem, tabular numerals, "No bids yet" with "Starting at $X" when there is none, and "Final price" once the auction has closed. Its end-to-end tests (`a11y`, `bid-war`, `proxy`) read it with `getByTestId('current-price')` and `toHaveText('$15.00')`. Its connection is a separate line today. The reducer in `src/live.ts` already writes the announcement ("New high bid $12.00 by Bidder 3").

## Consumed by
holdfast-web. Crapless's bankroll is a possible later use and is not counted.

## Behaviour
- Properties: `value` (cents, or null), `label`, `empty-text` (the app's words for no price yet), `state` (a connection state from the state pill), `outcome` (`open` or `final`), `announce` and `announcement`.
- The formatted price is the element's own light-DOM text (a slot), formatted by the app, as `pb-amount-stepper`'s `display` is. The element does not format money. This keeps the text findable by `toHaveText` and readable with scripts off; the build PR checks it against holdfast-web's three specs by hand.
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
Pending. Looks to draw, in the holdfast light, holdfast dark and crapless themes: **A** a large number with the label above and a line below for the app's text (recommended); **B** A with the last increment ("+$2.00"); **C** A with a short stack of the last bids. The change cue is asked separately: none, a brief highlight (recommended) or an odometer roll (drawn so it can be seen, built only if picked and then as its own later PR).
