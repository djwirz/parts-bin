# ADR-0012: A `warn` colour and shared spacing, radius and type scales

- Status: accepted
- Date: 2026-12-16
- Extends ADR 0007, which said spacing and type scales would arrive as new tokens, and whose semantic colours did not include `warn` although spec §5 lists it.

## Context
The state pill's "caution" tone (provisional, needs attention) has no colour of its own among the ten in ADR 0007: using `bad` or `muted` would blur it with failure or with neutral. Components also need sizes, and hard-coding them would put the same numbers in every component.

## Options considered
1. **Add `warn` as an eleventh required colour, and shared scales for space, radius and font size and family:** names are permanent from the first release; the scales are small.
2. **Leave caution to glyph and label only:** no new names; the tone cannot be seen at a glance.
3. **Components define their own sizes:** nothing new to publish; every component repeats and drifts.

## Decision
Option 1.
- **`color.warn`** is required in every theme and mode (`--pb-color-warn`), with the same 4.5:1 text contrast against `bg` and `surface` as the others. Holdfast: `#8a5a00` light, `#f0c36a` dark.
- **Shared scales,** the same in every theme and mode, written once in `:root`: `--pb-space-1` to `-6` (4, 8, 12, 16, 24, 32 px), `--pb-radius-sm|md|pill` (4, 8, 999 px), `--pb-font-size-sm|md|lg` (13, 14, 16 px) and `--pb-font-family-sans`. They come from `src/shared.tokens.json`, outside any theme, because spec §5 says spacing is shared and colour and type are per app.
- A later theme can still override a scale variable in its own stylesheet.

## Why
Names on npm and in apps are the expensive part, so they are settled now, while few components depend on them. Numeric steps are not named after sizes, so adding a step in between never renames one.

## Consequences
- This is a minor version of `@djwirzz/tokens`: adding names breaks no one. A theme that omits `warn` now fails the tests, which matters only for themes written later.
- Removing or renaming any of these is a major version.
- Line height, font weight, a mono family and elevation are not in this version.
