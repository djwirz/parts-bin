# ADR-0007: Token naming and the tokens package

- Status: accepted
- Date: 2026-12-15

## Context
Slice 2 publishes the first package, so names stop being free to change: the npm package name and every CSS variable an app uses. The apps today name colours differently (`--text` and `--fg`, `--surface` and `--bg`, `--good` and `--err`), and some lack what others have: crapless is dark only, and moonclock has an error colour but no success one.

## Options considered
1. **Package `@djwirzz/tokens`**, no mention of the working name "parts-bin": stays valid if the repo is renamed.
2. **Package `@djwirzz/parts-bin-tokens`:** matches the repo today; the name would be stuck if it changes.
3. **Unprefixed variables (`--bg`, `--text`):** nothing to change in apps that already use them; clashes with an app's own variables and says nothing about where a variable comes from.
4. **Prefixed variables (`--pb-color-bg`), with an optional compat file mapping an app's old names onto them.**

## Decision
The package is `@djwirzz/tokens`, built from DTCG JSON by Style Dictionary. Variables are `--pb-<group>-<name>` (for example `--pb-color-bg`). Every theme defines all ten semantic colours, in each mode it has: `bg`, `surface`, `text`, `muted`, `line`, `accent`, `accent-text`, `ok`, `bad`, `focus`. A theme can ship a compat file that maps its app's older names to these, so adopting changes no stylesheet at once. Themes are `light` and `dark` files; a theme with only one is that scheme always. Output follows the system setting, and `data-theme="light"` or `"dark"` on the root element overrides it, so a toggle later needs no change to what is published.

## Why
Names on npm and in apps' stylesheets are the expensive-to-reverse part, so they avoid the working name and carry a prefix. The compat file makes the first adoption a change to imports only, provable by comparing values.

## Consequences
- Only `holdfast` ships now. Other apps' themes are written when they adopt, because filling the ten names for them takes design choices the apps haven't made (crapless has no light mode or `muted`; moonclock has no `ok`).
- Tests require every shipped theme to define all ten names and keep text pairs at WCAG 4.5:1 (3:1 for the focus ring).
- Chart series colours, spacing and type scales are not in this version. They are added as new tokens, which don't break the names above.
- A rename of a variable is a major version.
