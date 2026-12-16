# ADR-0009: The components package is `@djwirzz/components`, and elements are `pb-`

- Status: accepted
- Date: 2026-12-16

## Context
The components package will be published, so its name and the tag names of its elements stop being free to change: both are written into every app that adopts them. "parts-bin" is a working name (spec §10).

## Options considered
1. **`@djwirzz/components`**, elements `pb-*`: mirrors `@djwirzz/tokens` (ADR 0007) and the `--pb-` variables; no working name in the package.
2. **`@djwirzz/ui`:** shorter; says less.
3. **`@djwirzz/parts-bin-components`:** matches the repository today; stuck if it is renamed.

## Decision
The package is `@djwirzz/components`. Custom elements are `pb-<name>` (`<pb-state-pill>`, `<pb-button>`, `<pb-field>`, `<pb-announcer>`). `@djwirzz/tokens` is a peer dependency: the app loads a theme's CSS, and components read only `var(--pb-…)` with no hard-coded colours. Output is ESM only, with one entry per component (`@djwirzz/components/state-pill`) plus an index, and Lit as a dependency. An element registers itself when its entry is imported.

## Why
The package name avoids the working name, as the tokens package does. The `pb-` prefix keeps elements from clashing with an app's own and matches the variables they read. If "parts-bin" is renamed, only the `pb-` prefix is stuck with the old name; that is accepted, because renaming every tag in every app costs more than an odd prefix.

## Consequences
- Adding a state or an attribute is a minor version. Renaming or removing an element, attribute or state is a major one.
- The package is `private` until its first release (a later PR), so nothing is published by accident.
