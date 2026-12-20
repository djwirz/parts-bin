# ADR-0013: The Crapless theme, a seat palette and card tokens

- Status: accepted
- Date: 2026-12-20
- Extends ADR 0007 and ADR 0012.

## Context
Crapless and Chicago euchre are the two games the shared UI is for. Crapless is a felt table in one dark scheme, with its own colours (felt, gold, wood) and eight colours that tell seats apart. Euchre needs a playing card that works in any theme. Names on npm and in apps are the expensive-to-reverse part, so they are settled before any component uses them.

## Options considered
1. **Crapless theme dark only, app colours kept under their own names; a seat palette as categorical tokens; card colours required in every theme and mode.**
2. A light felt variant for Crapless, so every theme has both modes: invents a design Crapless does not have.
3. Card colours only in the themes of the games that use cards: nothing proves a card works in light mode until euchre has a theme, and a card brief would be written against one background.
4. Card colours as shared, mode-less tokens: a card face then cannot adapt its edge or back to the page.

## Decision
Option 1.
- **`crapless`** has a dark file only; by ADR 0007 it is that scheme always. It fills the eleven semantic colours: `bg` is the wood, `surface` the dark felt, `text` the cream, `accent` the gold and `accent-text` the dark felt. `muted`, `line`, `ok`, `bad`, `warn` and `focus` are not in Crapless's stylesheet, so they are new choices (muted `#cfc4a6`, line `#5a4430`; ok, bad, warn and focus as in Holdfast dark), checked by the same contrast tests. Its own colours stay as `color.felt`, `felt-dark`, `cream`, `gold` and `wood`, and `crapless.compat.css` maps `--felt`, `--felt-dark`, `--cream`, `--gold` and `--wood` onto them. Its serif type is not tokenised yet (the shared scale has only a sans family).
- **Seat palette:** `color.seat.1` to `color.seat.8` (`--pb-color-seat-1` and so on), in the order of Crapless's `COLORS` in `web/src/table/Dots.tsx`, because the server sends a colour index. They are marks, not text: each must reach 3:1 on `felt`, `felt-dark` and `bg`, and carry a near-black initial at 4.5:1. They are never the only sign of who a seat is; the initial and name stay. No two may be closer than 10 in CIEDE2000. Colour-blind separation is not tested and not claimed.
- **Card colours:** `color.card.surface`, `ink`, `suit-red`, `suit-black`, `edge` and `back`. A theme that defines any defines all of them, in each mode it has. Ink and both suit colours reach 4.5:1 on the card face, the edge reaches 3:1 on `bg`, and red and black stay visibly apart (CIEDE2000 of at least 30); suit shape, not colour, is what a card brief must rely on. A card face stays pale in dark mode, and `edge` lifts it off the page.
- **Card sizes** are shared scales, as in ADR 0012: `--pb-card-size-hand|trick|mini` (56, 44 and 28 px wide), `--pb-card-ratio` (0.714, which is 5:7) and `--pb-card-radius` (6 px). The widths come from the euchre hand at ten cards on a 360 px phone; the `card` and `hand` briefs argue them and may change them before release.

## Why
Proving the card in Holdfast's light and dark and in Crapless's felt gives one component, three backgrounds, before euchre has a theme. Keeping Crapless's names means its first adoption is an import change.

## Consequences
- This is a minor version of `@djwirzz/tokens`: names are added, none renamed. Holdfast gains card colours (its look does not change).
- A theme written later that defines some card colours and not all fails the tests.
- Removing or renaming any of these names is a major version. Card sizes are the likeliest to change, which is why they are not used by a released component yet.
- Spec §5 says each theme fills the semantic layer; the app-only and seat names are an addition for Crapless, not a rule for every theme.
