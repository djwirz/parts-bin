# ADR-0002: Web components, built with Lit

- Status: accepted
- Date: 2026-12-13

## Context
The apps that should share UI are not one stack: React 19, TypeScript with D3 and no framework, plain JavaScript with no build step, and Astro.

## Options considered
1. A React component library: the most React on show; only the React apps can use it.
2. Tokens alone: works everywhere; shares no behaviour, and shows little component work.
3. Web components with Lit: run in every app, small runtime; less React on show, and shadow DOM can get in the way of third-party widgets.
4. Web components with no library: no dependency; more hand-written rendering and reactivity code.

## Decision
Build web components with Lit.

## Why
Running in every app matters more than the React signal, which the React apps keep by consuming the components. Lit removes boilerplate without becoming a framework.

## Consequences
React 19 uses the elements directly. Server rendering in Astro, moonclock's lack of a build step and Stripe's card field inside shadow DOM each need checking (spec §9).
