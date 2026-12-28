---
'@djwirzz/components': minor
---

New `pb-match-table`: the scoring surface for one race between two sides, from rack-clock's match table. Props `sides`, `score`, `race-to`, `status` (`inProgress`, `provisional`, `confirmed`), `winner`, `breaker`, `canScore`, `can-undo`, `can-confirm`, `can-dispute`, `busy`, `layout`, `label`; events `pb-rack-won` (`{ side }`), `pb-undo`, `pb-confirm`, `pb-dispute`; slots `band` and `footer`. No rules inside. At least 56 px targets, a polite live region for the score, landscape and portrait. The band reads the new `--pb-color-mode-*` tokens, so it is the tournament header under `data-mode="tournament"`. The peer range for `@djwirzz/tokens` now admits 0.6.
