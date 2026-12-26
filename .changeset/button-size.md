---
'@djwirzz/components': minor
---

`pb-button`: add `size="large"` (48 px) and the `--pb-button-min-height`, `--pb-button-font-size` and `--pb-button-padding-x` hooks for taller buttons (the height never goes below 44 px). Add `label`, the accessible name of an icon-only button, set on the inner button; a button with no text is drawn square. The development warning no longer accepts a host `aria-label`, which never named the inner button.
