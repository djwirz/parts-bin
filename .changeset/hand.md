---
'@djwirzz/components': minor
---

Add `pb-hand`: a player's own cards in one overlapped row, built from `pb-card`. In `play` mode a press on a card the server's `legal` allows fires `pb-play` with `{ card }`; in `choose` mode presses select up to N cards and fire `pb-select`. One tab stop with arrow, Home, End and Escape keys; where the overlap leaves under 44 px to press, a finger lifts the card first and plays on the second press. Never decides what is legal and never sends anything.
