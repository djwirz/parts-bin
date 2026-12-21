---
'@djwirzz/components': minor
---

Add `pb-dial`: one ring that shows where we are in a cycle (a day, an auction, the time since the last sync). A thin ring with an arc, a hand and marks told apart by shape (triangle, square, diamond). Not known is a dashed ring with no hand; under a minute is heavier and dashed in the warning tone. `summary` is its accessible name, and it is drawn as SVG inside its own shadow root. Exports the pure `angleOf`, `dialGeometry` and related rules, ported from moonclock with the same cases.
