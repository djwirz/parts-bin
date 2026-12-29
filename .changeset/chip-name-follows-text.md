---
'@djwirzz/components': patch
---

Fix `pb-chip` keeping a stale accessible name when its text was edited in place (a list rerendered into the same chips, so no `slotchange` fired). The chip now watches its text. `pb-button`'s icon-only look had the same flaw and is fixed too.
