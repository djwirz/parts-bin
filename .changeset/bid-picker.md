---
'@djwirzz/components': minor
---

Add `pb-bid-picker`: choose one of the bids the server listed, or pass. A stepper over the legal numbers, a trump row and an alone control, all enabled from `legal` alone; alone shows as on and locked where every legal bid at a number is alone (after a plain 10). Fires `pb-bid` with `{ bid }` or `pb-pass`; the page sends the request and sets `busy` and `reason`. `legal: null` is not known, `[]` is not your turn. Exports the pure `bidOptions`, `openNumbers`, `aloneAt`, `trumpsAt` and `findBid`.
