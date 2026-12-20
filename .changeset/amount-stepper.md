---
'@djwirzz/components': minor
---

Add `pb-amount-stepper`: an amount that goes up and down in the steps and between the limits a server sends. Exports the pure `raise` and `lower` rules, ported from Crapless with the same tests. A press fires `change` with `{ value, delta }` and the app sets `value`; buttons that would do nothing are `aria-disabled` and stay focusable, so a keyboard user can hear why.
