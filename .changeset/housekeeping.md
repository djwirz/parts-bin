---
'@djwirzz/components': minor
---

`pb-state-pill` gains two states, `connecting` (a dashed ring that turns slowly) and `scheduled` (a ring with clock hands), both `pending`.

`pb-field` gains a `description` slot, linked to the input like the hint, since an id on the page cannot point into a shadow root, and an `action` slot that puts a control level with the box (a button beside a field with a hint no longer sits low).
