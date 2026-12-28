# @djwirzz/tokens

Design tokens for parts-bin: a semantic colour layer and one theme per app, built from [DTCG](https://www.designtokens.org/) JSON with Style Dictionary into CSS variables.

```css
@import '@djwirzz/tokens/holdfast.css';
```

Each theme file defines eleven `--pb-color-*` variables (including `warn`) for light and dark: the system setting by default, or `data-theme="light"` / `data-theme="dark"` on the root element. A theme can also ship a `<theme>.compat.css` that maps an app's older variable names onto the tokens, so its stylesheet doesn't have to change at once.

Source is in `src/themes/<theme>/`. Decisions: [ADR 0007](../../docs/adr/0007-token-naming-and-the-tokens-package.md).

Spacing, radius and font size steps (`--pb-space-1` to `-6`, `--pb-radius-*`, `--pb-font-size-*`, `--pb-font-family-sans`) are shared by every theme, from `src/shared.tokens.json`: [ADR 0012](../../docs/adr/0012-warn-colour-and-shared-scales.md).

## Themes

- `holdfast`: light and dark.
- `respiratory`: light and dark, for respiratory-view. Its extras are `--pb-color-controller` and `-rescue`; `respiratory.compat.css` keeps `--bg`, `--fg`, `--muted` and `--line`. [ADR 0014](../../docs/adr/0014-respiratory-theme.md).
- `crapless`: dark only, as the game is. Its own colours are `--pb-color-felt`, `-felt-dark`, `-cream`, `-gold` and `-wood`, and `crapless.compat.css` keeps its `--felt` and the rest. It also has eight seat colours, `--pb-color-seat-1` to `-8`, in the order the game server numbers its seats. They are marks, never text on felt.
- `felt-night`: dark only, for rack-clock's near-black green look. Extras: `--pb-color-green-900` to `-300`, `--pb-color-ball-solid|stripe|plain|patch|ink|edge`, and `--pb-color-action` with `-action-text`, which `pb-button` primary prefers over `accent` (the dark-green button on a mint accent). `felt-night.compat.css` keeps `--bg`, `--panel`, `--line`, `--text`, `--dim` and `--green-*`. [ADR 0015](../../docs/adr/0015-felt-night-theme.md).
  - **Tournament mode:** set `data-mode="tournament"` on the root and `--pb-color-mode-accent`, `-accent-text`, `-band`, `-band-text` and `-band-edge` change from the mint and the surface to a periwinkle accent and a navy header band. Without the attribute they are the mint and the surface. Focus and the state colours never change. [ADR 0017](../../docs/adr/0017-tournament-mode-on-felt-night.md).

Holdfast and Crapless have card colours, `--pb-color-card-surface`, `-ink`, `-suit-red`, `-suit-black`, `-edge` and `-back`, and the sizes `--pb-card-size-hand|trick|mini`, `--pb-card-ratio` and `--pb-card-radius` are shared: [ADR 0013](../../docs/adr/0013-crapless-theme-seat-palette-and-card-tokens.md).
