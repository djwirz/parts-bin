---
'@djwirzz/components': minor
---

`pb-field`: add `label-hidden` (the label stays in the page and names the input, but is not drawn), and pass `autocapitalize` and `enterkeyhint` to the input. A field with an empty `label` now warns once in development. `focus()` and Enter-to-submit already worked and now have stories; the field still never sets `maxlength`.
