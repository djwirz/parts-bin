# ADR-0015: The felt-night theme and an optional action colour

- Status: accepted
- Date: 2026-12-26
- Extends ADR 0007, ADR 0013 and ADR 0014.

## Context
rack-clock, a phone-on-the-rail 8-ball scoreboard, moves most of its UI into `@djwirzz/components`. Its look is near-black green with a mint accent. Dan decided on a new dark-only theme, not an extension of `crapless` (wood and gold: changing a theme's values is a breaking change), and to keep rack-clock's current look. The name is for the look, not the app, because "rack-clock" is a working name.

One thing does not fit. `pb-button` primary and a checked `pb-switch` fill with `accent` and put `accent-text` on it, and `pb-dial` strokes with `accent`. The token tests require `accent` at 4.5:1 on `bg`. Today's primary button is `#1f5c3a` with `#e7efe9` text, and `#1f5c3a` is 2.37:1 on `#0c1310`. A switch track or dial in that colour would be nearly invisible.

## Options considered
1. **A. Mint accent, no component change** (`#6fe3a0` with `#0c1310`, 11.8:1 both ways). Everything passes; every primary button turns mint. Changes the look Dan wants kept.
2. **B. Mint accent plus an optional `action` pair** for the primary button.
3. **C. B plus a mint 2px button edge.** Needs a second component change to the button's border.
4. Make the dark-green `accent`: fails the accent test and the switch and dial 3:1.
5. Extend `crapless`: rejected above.

## Decision
Option B, picked by Dan on a design canvas.
- **`felt-night`** has a dark file only (ADR 0013's pattern). It fills the eleven semantic colours from rack-clock's `src/ui/styles.ts`: `bg #0c1310`, `surface #121c17`, `text #e7efe9`, `muted #a3bbab` (its `--dim`), `line #1a2a21`, `accent #6fe3a0` with `accent-text #0c1310`, and `focus #6fe3a0`, which is today's focus outline. `ok` is `#6fe3a0`; `bad #ff4d3d` and `warn #ffb347` are rack-clock's alarm and low-ring colours. So the ring needs no tokens of its own: it uses `accent`, `warn` and `bad`.
- **`color.action` and `color.action-text`** are optional, both or neither. `felt-night` sets `#1f5c3a` and `#e7efe9` (6.76:1). `pb-button` primary reads `var(--pb-color-action, var(--pb-color-accent))` for its fill and border and `var(--pb-color-action-text, var(--pb-color-accent-text))` for its label, so no other theme changes. The switch and dial keep `accent`.
- **Extras:** `color.green.900|800|700|500|300` (rack-clock's greens, so the compat file has targets) and `color.ball.solid|stripe|plain|patch|ink|edge`, from `rc-ball.ts`. All six ball colours are defined or none (as the card group). The ball name reads at 4.5:1 on the patch, and the solid, stripe, edge and patch each reach 3:1 on the page. The solid ball's gradient is `pb-ball`'s to derive from `solid`.
- **`felt-night.compat.css`** maps `--bg`, `--panel`, `--line`, `--text`, `--dim` and `--green-900|800|700|500|300`. `--font` is not tokenised and stays in the app.

## Consequences
- A minor version of `@djwirzz/tokens` (0.5.0); `@djwirzz/components` widens its peer range to `^0.5.0` and `pb-button` gets a small change, so it is a minor too. The `pb-button` screenshots in the existing themes must not change; baselines are updated in CI only if a diff appears.
- **Known limit of B:** the primary button's edge is its own fill, 2.37:1 on the page. The button reads by its fill and label (6.76:1), not by an outline. If that proves too faint on a rail, option C (a mint edge) is a later, additive change.
- The action pair is not required of other themes. A theme that defines one and not the other fails the tests.
- Renaming or removing these names is a major version.
