---
'@djwirzz/components': minor
---

Add `pb-live-price`: the current price of something that changes under the reader. The formatted price is the app's own light-DOM text in the default slot, so tests and no-script pages read it as it is. "No bids yet" is the app's words, never `$0.00`; a missing price is "Not known"; a price that may be out of date goes muted and says "Last known, reconnecting". A change shows a brief highlight (a static outline under reduced motion) and is silent unless `announce` is set, when it is said once through `pb-announcer`, at most once a second.
