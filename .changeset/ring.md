---
'@djwirzz/components': minor
---

Add `pb-ring`: a ring that shows how much of a span is left, for a shot clock laid over `pb-ball`'s `ring` slot. It fills its box and takes `remaining` (0 to 1, null is not running), `tone` (`auto`, `neutral`, `low`, `out`), `low-at`, `eased` (an eased sweep, off under reduced motion) and `summary` (its accessible name). Mint, amber when low and red with a red glow at zero, from the `accent`, `warn` and `bad` tokens. Exports the pure `clampRemaining`, `toneOf`, `dashOffset` and `LOW_AT`. `pb-dial` is unchanged.
