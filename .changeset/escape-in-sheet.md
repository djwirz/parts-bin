---
'@djwirzz/components': patch
---

`pb-confirm-button`: Escape on an armed button now only disarms it. Inside a `pb-sheet` it also closed the sheet, because the browser's own `cancel` for a modal dialog still fired.
