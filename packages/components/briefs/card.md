---
component: card
tag: pb-card
status: proposed
---

# Card

One playing card: face up, face down, and the states a hand needs.

## Seen in
Chicago euchre `docs/protocol.md`: a card is `{rank, suit}`, rank 7 to 14 (11 jack, 12 queen, 13 king, 14 ace), suit `C`, `D`, `H` or `S`. The 40-card deck runs 10 to ace; the 60-card deck for six adds 9, 8 and 7 (`docs/rules.md`). No euchre page exists yet.

## Consumed by
`pb-hand`, `pb-trick`, and the Chicago euchre page. Crapless has no cards.

## Behaviour
- Properties: `rank` (7 to 14), `suit` (`C`, `D`, `H`, `S`), `face` (`up` or `down`), `size` (`hand`, `trick`, `mini`), `selected`, `disabled`, `state` (`none`, `winner`, `lead`), `four-colour` (off by default).
- The element takes the protocol's own values, so the page passes a card through without converting it. It does not know trump, bowers or what is legal: the server's `legal` says that (see `pb-hand`).
- Face up: rank and suit in two corners and one large suit mark, drawn in the element (SVG inside the shadow DOM). 7 to 10 are shown as the numeral; J, Q, K, A as letters. A 10 uses two characters and must not clip at `mini`.
- Face down: a back from `--pb-color-card-back`, with a pattern that is not colour alone.
- `size` sets the width from `--pb-card-size-hand`, `-trick` or `-mini` and the height from `--pb-card-ratio` (5:7). Corner radius from `--pb-card-radius`. At `mini` the corner index drops to the rank and the suit mark only.
- Colours from `--pb-color-card-*` (tokens ADR 0013): the face stays pale in dark mode, with the edge lifting it off the page. Red is for hearts and diamonds, black for spades and clubs.
- Suit never rests on colour: each suit has its own shape (heart, diamond, spade, club), and each suit is also written in the accessible name. The `four-colour` option gives each suit its own hue for people who prefer it; its colours are not tokens yet and need a decision at review.

## States
Face up (each suit, each rank), face down, selected (raised and outlined, with a check glyph), disabled (illegal: hatched edge and lowered, not only dimmed), winner (a "Winner" mark), lead (the card that led the trick); `hand`, `trick`, `mini`; in light and dark; in the holdfast and crapless themes.

## Keyboard
A card on its own is not focusable. A card inside a `pb-hand` is focused through the hand's roving focus, and a card the app makes pressable is wrapped by the app in its own button. When it is pressable, Enter and Space press it.

## Accessibility
- Accessible name "Jack of hearts", "Ace of spades", "10 of clubs", "Card, face down". State is added in words: "selected", "not playable", "won the trick".
- The corner marks and large suit mark are `aria-hidden`; the name is the text.
- 4.5:1 for rank and suit marks on the face (checked by the tokens' tests), 3:1 for the edge.
- Forced-colours mode keeps the edge and the shape of the suit.
- No animation except a short raise on select, which stops under `prefers-reduced-motion`.

## Inside Crapless's SVG felt
Not relevant: Crapless has no cards.

## Won't do
- Know the rules: no trump, no bowers, no sorting, no legal check.
- Flip, deal or fly across the table. A deal animation is the app's job, and a card must stay the same element across a move.
- Draw jokers, tarot or a custom deck. The back and face are one design.
- An external image or icon font. The shapes are drawn inside the component.
- Names or avatars: a card played by a seat is placed by `pb-trick`.

## Stories
All 4 suits × all 8 ranks in a grid (the 60-card deck's ranks included), light and dark; face down; each state; `hand`, `trick`, `mini`; a 10 at `mini`; reduced motion; forced colours; accessible names checked in a test; four-colour.

## Explored
Options to be drawn: a classic index-corner face, a large-suit minimal face (best at `mini`), and a courts-as-letters face. The size scale in the tokens (hand 56, trick 44, mini 28 px wide) is provisional and checked against `pb-hand`'s layout; Dan picks.
