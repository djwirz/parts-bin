# ADR-0016: A types-only subpath for React JSX

- Status: accepted
- Date: 2026-12-26
- Extends ADR 0009.

## Context
The elements work in React 19 as they are, but TSX does not know their tags: the sources declare only `HTMLElementTagNameMap`. The README had a snippet to copy into each app, which covered a few elements and drifted from the source. Under ADR 0009 the package has one entry per component plus an index, so shipping the types needs a new kind of entry. Dan approved `@djwirzz/components/react` for this (2026-12-26).

## Options considered
1. **A types-only subpath, `@djwirzz/components/react`:** an app opts in with one line; nothing else loads React's types.
2. **Declare the types in the index or in each component:** no new entry, but every consumer, React or not, would need React's types to check.
3. **A separate package:** another name to publish and keep in step, for one file of types.
4. **Keep the snippet:** every app copies it and it goes stale.

## Decision
Option 1. The `exports` map gains `./react` with a `types` condition and nothing else. `src/react.ts` augments React's `JSX.IntrinsicElements` with every `pb-*` element, picking prop types from the element classes. The index does not export it. `@types/react` (19) is an optional peer dependency, and `react` is not a dependency.

## Why
React's types stay out of apps that do not use React, and picking from the classes keeps a prop's type in one place.

## Consequences
- Apps load it with `import type {} from '@djwirzz/components/react';`. There is no JavaScript behind it, so a plain `import '@djwirzz/components/react'` does not resolve in a bundler.
- A new element, or a new public prop, is added to `src/react.ts` too. The type test fails for a missing element; a missing prop is not caught.
- Removing or narrowing a type can break an app's type check, so it is treated as removing an attribute is (ADR 0009): a major version.
- Only React 19 is covered: it sets properties on custom elements, which the types assume.
