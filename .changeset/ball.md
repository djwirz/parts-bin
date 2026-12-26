---
'@djwirzz/components': minor
---

Add `pb-ball`: a ball with a suit (`plain`, `solid` or `stripe`) and a `name` on a patch that shrinks to fit, counted by graphemes (`Intl.Segmenter`) so an emoji or an accent is one character. `role="img"` named "DJW, solid". It draws no ring and knows no game: an unnamed `ring` slot sits over the ball for a ring such as `pb-dial`. Colours come from `--pb-color-ball-*` tokens, falling back to tokens every theme has (the felt-night theme sets them). Exports the pure `graphemes`, `graphemeCount`, `fitName`, `displayName`, `suitOf` and `ballAccessibleName`.
