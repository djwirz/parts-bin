---
'@djwirzz/components': minor
---

`pb-amount-stepper`: an amount that is not `removable` now lowers down to `min` and stops there (minus `aria-disabled` at `min`, never 0); before, it could not be lowered at all. `removable` behaves as before. New `display-min` and `display-max` format the limits in the hint and in "At the limit of ..." the way `display` formats the value. `lower()` follows the same rule.
