---
'@djwirzz/components': minor
---

Add `pb-countdown`: time left until something ends or starts, as text with a bar for the share of the span still to run. It ticks once a second without being read out (`role="timer"`, a coarse accessible name), says 5 minute, 1 minute and 10 second milestones once each through `pb-announcer`, and shows a missing or invalid target as "Not known", never `0s`. Exports the pure `formatRemaining`, `milestoneCrossed` and related rules, ported from holdfast-web.
