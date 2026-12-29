# @djwirzz/components

## 0.19.1

### Patch Changes

- 69ceac4: Fix `pb-chip` keeping a stale accessible name when its text was edited in place (a list rerendered into the same chips, so no `slotchange` fired). The chip now watches its text. `pb-button`'s icon-only look had the same flaw and is fixed too.

## 0.19.0

### Minor Changes

- 15e77d3: New `pb-match-table`: the scoring surface for one race between two sides, from rack-clock's match table. Props `sides`, `score`, `race-to`, `status` (`inProgress`, `provisional`, `confirmed`), `winner`, `breaker`, `canScore`, `can-undo`, `can-confirm`, `can-dispute`, `busy`, `layout`, `label`; events `pb-rack-won` (`{ side }`), `pb-undo`, `pb-confirm`, `pb-dispute`; slots `band` and `footer`. No rules inside. At least 56 px targets, a polite live region for the score, landscape and portrait. The band reads the new `--pb-color-mode-*` tokens, so it is the tournament header under `data-mode="tournament"`. The peer range for `@djwirzz/tokens` now admits 0.6.

### Patch Changes

- 53f32ae: The README now lists every component.
- Updated dependencies [c77b24f]
  - @djwirzz/tokens@0.6.0

## 0.18.0

### Minor Changes

- 0be7a0f: `pb-button`: add `size="large"` (48 px) and the `--pb-button-min-height`, `--pb-button-font-size` and `--pb-button-padding-x` hooks for taller buttons (the height never goes below 44 px). Add `label`, the accessible name of an icon-only button, set on the inner button; a button with no text is drawn square. The development warning no longer accepts a host `aria-label`, which never named the inner button.
- 6e63c4b: `pb-field`: add `label-hidden` (the label stays in the page and names the input, but is not drawn), and pass `autocapitalize` and `enterkeyhint` to the input. A field with an empty `label` now warns once in development. `focus()` and Enter-to-submit already worked and now have stories; the field still never sets `maxlength`.
- 8f11b86: Add `pb-ring`: a ring that shows how much of a span is left, for a shot clock laid over `pb-ball`'s `ring` slot. It fills its box and takes `remaining` (0 to 1, null is not running), `tone` (`auto`, `neutral`, `low`, `out`), `low-at`, `eased` (an eased sweep, off under reduced motion) and `summary` (its accessible name). Mint, amber when low and red with a red glow at zero, from the `accent`, `warn` and `bad` tokens. Exports the pure `clampRemaining`, `toneOf`, `dashOffset` and `LOW_AT`. `pb-dial` is unchanged.

## 0.17.0

### Minor Changes

- 93c5d66: Ship React 19 JSX types for every `pb-*` element at `@djwirzz/components/react` (types only; load with `import type {} from '@djwirzz/components/react';`). `@types/react` is an optional peer dependency. Delete any copy of the old README snippet.
- 90671e4: `pb-amount-stepper`: an amount that is not `removable` now lowers down to `min` and stops there (minus `aria-disabled` at `min`, never 0); before, it could not be lowered at all. `removable` behaves as before. New `display-min` and `display-max` format the limits in the hint and in "At the limit of ..." the way `display` formats the value. `lower()` follows the same rule.

## 0.16.0

### Minor Changes

- 8ddf7b2: Add `pb-ball`: a ball with a suit (`plain`, `solid` or `stripe`) and a `name` on a patch that shrinks to fit, counted by graphemes (`Intl.Segmenter`) so an emoji or an accent is one character. `role="img"` named "DJW, solid". It draws no ring and knows no game: an unnamed `ring` slot sits over the ball for a ring such as `pb-dial`. Colours come from `--pb-color-ball-*` tokens, falling back to tokens every theme has (the felt-night theme sets them). Exports the pure `graphemes`, `graphemeCount`, `fitName`, `displayName`, `suitOf` and `ballAccessibleName`.

## 0.15.0

### Minor Changes

- 907f099: Add `pb-choice-group` and `pb-choice`: one answer out of two to four short options, chosen by name. Radio-group semantics (one tab stop, arrows move and choose and wrap, Home and End, Space chooses), form associated, cancelable `change` with `detail.value`, 44 px cells in a joined bar with a tick on the chosen one. Exports the pure `targetIndex`, `tabStop` and `countIsOk`.

## 0.14.0

### Minor Changes

- f4ef3b8: Add `pb-checkbox`: a labelled tick for a form answer, distinct from `pb-switch` (a setting that acts at once). Form associated (submits `name` and `value` when ticked, nothing when not), cancelable `change` with `detail.checked`, Space toggles and Enter does not, a 44 px row with a 26 px box and a tick.
- 96dd922: `pb-sheet` gains the placements `center`, `top` and `orientation` (bottom sheet upright, centred panel on its side) and a `hide-close` property that leaves out the header close button. `auto`, `bottom` and `side` are unchanged. A sheet the app will not let go (refusing every `pb-close`) now has a story and tests.

## 0.13.0

### Minor Changes

- 4642789: Add `pb-chip` and `pb-chip-strip` (prototype): a thumb-sized button chip with `filled`, `circled` (dashed outline; its accessible name ends ", circled") and `add` looks, 48 px target, ellipsis for long text; and a labelled group that scrolls along in landscape, wraps and scrolls inside itself upright, shows `empty-text`, and keeps a trailing `add` slot. A tap is a plain `click`; the pieces know nothing of games. Exports the pure `chipName`, `lookOf`, `wrapOf` and `showsEmpty`.
- 5c3996f: Widen the `@djwirzz/tokens` peer range to `^0.5.0`, for the `felt-night` theme. `pb-button` primary now reads `--pb-color-action` and `-action-text` when a theme defines them, and the accent pair when it does not, so no existing theme changes.

### Patch Changes

- Updated dependencies [5c3996f]
  - @djwirzz/tokens@0.5.0

## 0.12.0

### Minor Changes

- 5a977f1: Add `pb-freshness`: wraps a region that has no stale caption of its own (a history, a result, a last-sync line) and says how old it is. The content keeps its full contrast inside a dashed outline with a caption bar above ("Last known, as of 3 days ago"). Set `state` (`fresh`, `stale`, `reconnecting`, `offline`, `connecting`), or `as-of` with `stale-after` and it turns stale by itself; `age-text` takes the app's own words; `show-age` adds a quiet "As of …" while fresh. No age is "not known", never "0 seconds ago". A change of state is said once through `pb-announcer`. Exports the pure `formatAge`, `effectiveState`, `freshnessCaption` and `announcement`.

## 0.11.0

### Minor Changes

- 37996a7: Add `pb-bid-picker`: choose one of the bids the server listed, or pass. A stepper over the legal numbers, a trump row and an alone control, all enabled from `legal` alone; alone shows as on and locked where every legal bid at a number is alone (after a plain 10). Fires `pb-bid` with `{ bid }` or `pb-pass`; the page sends the request and sets `busy` and `reason`. `legal: null` is not known, `[]` is not your turn. Exports the pure `bidOptions`, `openNumbers`, `aloneAt`, `trumpsAt` and `findBid`.

## 0.10.0

### Minor Changes

- ff8efe4: Widen the `@djwirzz/tokens` peer range to `^0.4.0`, for the `respiratory` theme.

### Patch Changes

- Updated dependencies [ff8efe4]
  - @djwirzz/tokens@0.4.0

## 0.9.0

### Minor Changes

- 45b6c1e: Add `pb-dial`: one ring that shows where we are in a cycle (a day, an auction, the time since the last sync). A thin ring with an arc, a hand and marks told apart by shape (triangle, square, diamond). Not known is a dashed ring with no hand; under a minute is heavier and dashed in the warning tone. `summary` is its accessible name, and it is drawn as SVG inside its own shadow root. Exports the pure `angleOf`, `dialGeometry` and related rules, ported from moonclock with the same cases.
- d77358f: Add `pb-live-price`: the current price of something that changes under the reader. The formatted price is the app's own light-DOM text in the default slot, so tests and no-script pages read it as it is. "No bids yet" is the app's words, never `$0.00`; a missing price is "Not known"; a price that may be out of date goes muted and says "Last known, reconnecting". A change shows a brief highlight (a static outline under reduced motion) and is silent unless `announce` is set, when it is said once through `pb-announcer`, at most once a second.

## 0.8.0

### Minor Changes

- 49e5713: Add `pb-grid` (prototype): a grid of confirmed, provisional and not-known cells with roving focus, arrow keys and one selected cell, drawn as weeks across or, when narrow, weeks down. From respiratory-view's day strip.
- 9136fd1: Add `pb-countdown`: time left until something ends or starts, as text with a bar for the share of the span still to run. It ticks once a second without being read out (`role="timer"`, a coarse accessible name), says 5 minute, 1 minute and 10 second milestones once each through `pb-announcer`, and shows a missing or invalid target as "Not known", never `0s`. Exports the pure `formatRemaining`, `milestoneCrossed` and related rules, ported from holdfast-web.

## 0.7.1

### Patch Changes

- d323f84: Fix `pb-button`, `pb-switch` and `pb-field` staying disabled after `disabled` goes back to false (seen in Chrome 156): the form-disabled flag cleared while the update was still pending, so the stale render was kept. They now check after each render that it matches and render again if not.

## 0.7.0

### Minor Changes

- 5d51d48: Add `pb-hand`: a player's own cards in one overlapped row, built from `pb-card`. In `play` mode a press on a card the server's `legal` allows fires `pb-play` with `{ card }`; in `choose` mode presses select up to N cards and fire `pb-select`. One tab stop with arrow, Home, End and Escape keys; where the overlap leaves under 44 px to press, a finger lifts the card first and plays on the second press. Never decides what is legal and never sends anything.
- 411500d: `pb-state-pill` gains two states, `connecting` (a dashed ring that turns slowly) and `scheduled` (a ring with clock hands), both `pending`.
  
  `pb-field` gains a `description` slot, linked to the input like the hint, since an id on the page cannot point into a shadow root, and an `action` slot that puts a control level with the box (a button beside a field with a hint no longer sits low).
- f97eee3: Add `pb-seat-ring`: four or six `pb-seat` tags round a table, you at the bottom and the rest clockwise, with the middle left to the app (a `pb-trick`). It works out partners from the seat numbers, marks the acting seats (more than one during the swap) and the dealer, and shows a seat that is sitting out as sitting out. The seats are an ordered list starting at you.
  
  `pb-trick` gains a `hide-names` attribute and a `--pb-trick-cards` property for the table's width, which the ring uses to fit the side tags.
- 605c381: Add `pb-trick`: the cards played so far in one trick, each at its seat's place round the middle (a cross at four seats, spread round the same table at six), you at the bottom. A seat that has not played shows a dashed slot; the server's `winner` and `lead` are marked in words and a glyph. A list in the order played is there for a screen reader, and a completed trick is said once.
  
  `pb-card` exposes its face as `::part(card)`, so a parent can mute a card without muting its "Winner" or "Lead" words.

## 0.6.0

### Minor Changes

- 78b4b9a: Add `pb-score-board`: the scores of two or more sides toward a target, one `pb-score-row` each in the order given, with the server's `winner` marked in words and a glyph and the app's `last-hand` text underneath. A changed board is said once as one sentence for the whole hand. `pb-score-row` gains a `quiet` attribute, so a row never speaks on its own inside a board.

## 0.5.0

### Minor Changes

- 4e0002e: Add `pb-card`: one playing card from the protocol's own `{rank, suit}` (rank 7 to 14), face up or down, in three sizes (`hand`, `trick`, `mini`), with selected, not playable, winner and lead states shown in shape and words. Drawn in one SVG, a large suit mark and a small rank; it knows nothing of trump or what is legal. Exports the pure `cardName`, `rankLabel` and `suitWord`.

## 0.4.1

### Patch Changes

- 5b8f69c: `pb-confirm-button`: Escape on an armed button now only disarms it. Inside a `pb-sheet` it also closed the sheet, because the browser's own `cancel` for a modal dialog still fired.

## 0.4.0

### Minor Changes

- 7d08b09: Add `pb-amount-stepper`: an amount that goes up and down in the steps and between the limits a server sends. Exports the pure `raise` and `lower` rules, ported from Crapless with the same tests. A press fires `change` with `{ value, delta }` and the app sets `value`; buttons that would do nothing are `aria-disabled` and stay focusable, so a keyboard user can hear why.
- a8b4ae3: Add `pb-invite-link`: a button that shares a table's link with the native share sheet, else copies it, and then shows the link in a read-only box that selects on focus. It fires `pb-invite` with the method used and says "Link copied" once through the page's `pb-announcer`.
- 0df9544: Add `pb-join-form`: a name field and a button to sit down, built on `pb-field` and `pb-button`. It fires `pb-join` with the trimmed name and exports `isValidName` (1 to 12 characters after trimming, no control characters), the rule both game servers share.
- 50584c2: Add `pb-score-row`: a label, a value and a signed change, with a thin bar when there is a target. An unknown value is an en dash and "Not known", never 0; the sign is a real minus with an arrow; a later change of the numbers is said once through the page's `pb-announcer`.
- adc4dc5: Add `pb-seat`: one person at a table, as a coloured mark with an initial, a name and a short line of what they are doing, in a `row` or a `compact` layout. The mark takes its colour from `--pb-color-seat-1` to `--pb-color-seat-8` and falls back to the muted colour in a theme without them. A card count that is not known is never drawn as 0. Exports `accessibleName`.
- 91d9cbd: Add `pb-status-banner`: a bar that says what is wrong with the connection to a table, with a closed set of six statuses (`connecting`, `elsewhere`, `outdated`, `full`, `left`, `missing`) and the one action for each, fired as `pb-action` or set as a link with `href`. A change is said once through the page's `pb-announcer`.

## 0.3.0

### Minor Changes

- 606430f: Add `pb-sheet`: a modal panel over the page (a native dialog) with a title, a scrolling body and a footer slot that stays in view; a bottom sheet on a phone and a side panel on a wide screen. Close by button, Escape or backdrop through a cancelable `pb-close`.
- a2c650c: Add `pb-switch`: an on/off setting with a label and a description, `role="switch"`, form-associated, with a cancelable `change` event and a `pending` state.

## 0.2.0

### Minor Changes

- 4ec556e: Add `pb-confirm-button`: a button that needs a second press, built on `pb-button`, which gains `part="button"` on its inner button. It fires `pb-arm`, `pb-confirm` and `pb-disarm`, and says arming and disarming through the page's `pb-announcer`.

## 0.1.3

### Patch Changes

- Updated dependencies [9a789a1]
  - @djwirzz/tokens@0.3.0

## 0.1.2

### Patch Changes

- 31deddb: Fix: pressing Enter in a field now submits its form.

## 0.1.1

### Patch Changes

- 1213b72: Add a README with usage for each component.

## 0.1.0

### Minor Changes

- 57af5bc: First release: the state pill, announcer, button and field.
