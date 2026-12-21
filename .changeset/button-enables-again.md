---
'@djwirzz/components': patch
---

Fix `pb-button`, `pb-switch` and `pb-field` staying disabled after `disabled` goes back to false (seen in Chrome 156): the form-disabled flag cleared while the update was still pending, so the stale render was kept. They now check after each render that it matches and render again if not.
