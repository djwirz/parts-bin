# ADR-0017: Tournament mode on felt-night

- Status: accepted
- Date: 2026-12-28
- Extends ADR 0015.

## Context
rack-clock (the phone pool scoreboard) and rack-tournaments (async tournaments) share one look and one match table (rack-tournaments ADR 0011; parts-bin owns the component, `briefs/match-table.md`). The clock must stay usable alone. When a tournament drives a match, the same screen has to say so: an accent that is not the green the clock already uses for "you", "ok" and focus, and a header band for the round and opponent. Not a second palette. rack-clock's notes numbered the felt-night ADR 0015; that is this repo's number for it, and this is the next free one.

## Options considered
1. **A. A `data-mode="tournament"` layer of five new tokens** (`color.mode.*`), defaulted in the theme and overridden under the attribute. Components read `--pb-color-mode-*`, so they know no mode.
2. **B. Override `accent` itself under the attribute.** One selector, nothing new. But `accent` is also focus, the switch, the dial and the primary text, and tests require it to be the mint; a mode that silently recolours focus and ok states is the second palette we said we would not make.
3. **C. A second theme, `felt-night-tournament`.** A whole palette to keep in step, and an app would have to swap stylesheets at run time.

## Decision
Option A.
- **Five tokens**, defined in `felt-night/dark.tokens.json` as the defaults (the mint accent and the surface, so a component looks the same with no mode set): `color.mode.accent`, `accent-text`, `band`, `band-text`, `band-edge`. All five or none.
- **`felt-night/tournament.tokens.json`** overrides the same five, and the build writes them after the theme block as `:root[data-mode='tournament'] { … }` in `felt-night.css`. The app sets the attribute on the root (or on any ancestor of the components; custom properties inherit, but the override is written for `:root` so set it there). Other themes may add the same file later; none has.
- **Values (tournament):** accent `#9fb8ff` (periwinkle), accent-text `#0c1310`, band `#1b2744`, band-text `#e7efe9`, band-edge `#9fb8ff`. The hue is far from the mint (ΔE 2000 about 42), the warning amber (48) and the alarm red.
- **Contrast**, checked in `packages/tokens/test/tokens.test.ts`: the accent on `bg` 9.65:1 and on `surface` 8.95:1 (needs 4.5); `accent-text` on the accent 9.65:1; `band-text` on the band 12.6:1; the accent on the band 7.6:1; the band edge on `bg` 9.65:1 (needs 3). The band is a lighter navy, 1.27:1 on the page, so it is told apart by its edge, not its fill.
- **Not changed:** `accent`, `focus`, `ok`, `action`. Focus stays mint in both modes, so the ring never moves. A mode never recolours state: the accent marks "this is a tournament match", never a win, a warning or an error.
- The look (periwinkle, a navy band with a 3 px accent edge) was chosen in this change from the contrast numbers, not on a design canvas. Dan may swap the values; a value change is a patch to the theme, a rename is a major (as ADR 0015).

## Consequences
- A minor version of `@djwirzz/tokens` (0.6.0). Existing consumers of `felt-night.css` see no change until they set `data-mode`.
- `@djwirzz/components` peer range must admit 0.6 (`^0.5.0 || ^0.6.0`), because a caret on 0.x does not.
- rack-clock sets nothing; rack-tournaments sets `data-mode="tournament"` on its root. The clock embedded in a tournament match is told by the host, not by anything in the clock.
- If a second theme wants a tournament mode it adds its own file; the five names are the contract.
