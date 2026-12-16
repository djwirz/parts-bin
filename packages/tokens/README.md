# @djwirzz/tokens

Design tokens for parts-bin: a semantic colour layer and one theme per app, built from [DTCG](https://www.designtokens.org/) JSON with Style Dictionary into CSS variables.

```css
@import '@djwirzz/tokens/holdfast.css';
```

Each theme file defines eleven `--pb-color-*` variables (including `warn`) for light and dark: the system setting by default, or `data-theme="light"` / `data-theme="dark"` on the root element. A theme can also ship a `<theme>.compat.css` that maps an app's older variable names onto the tokens, so its stylesheet doesn't have to change at once.

Source is in `src/themes/<theme>/`. Decisions: [ADR 0007](../../docs/adr/0007-token-naming-and-the-tokens-package.md).

Spacing, radius and font size steps (`--pb-space-1` to `-6`, `--pb-radius-*`, `--pb-font-size-*`, `--pb-font-family-sans`) are shared by every theme, from `src/shared.tokens.json`: [ADR 0012](../../docs/adr/0012-warn-colour-and-shared-scales.md).
