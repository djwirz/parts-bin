---
'@djwirzz/components': minor
---

Add `pb-trick`: the cards played so far in one trick, each at its seat's place round the middle (a cross at four seats, spread round the same table at six), you at the bottom. A seat that has not played shows a dashed slot; the server's `winner` and `lead` are marked in words and a glyph. A list in the order played is there for a screen reader, and a completed trick is said once.

`pb-card` exposes its face as `::part(card)`, so a parent can mute a card without muting its "Winner" or "Lead" words.
