# ADR-0005: Storybook as the workshop, Playwright screenshots as the visual gate

- Status: accepted
- Date: 2026-12-13

## Context
Components need a place to be seen in every state, something to link to, and a check that catches visual changes.

## Options considered
1. Storybook for web components with Playwright screenshots in CI: free and self-hosted; baselines to maintain.
2. Storybook with Chromatic: review UI for diffs; a hosted service with a monthly snapshot limit.
3. A hand-built demo page: small; rebuilds what Storybook already does.

## Decision
Storybook for web components, deployed to a free static host, with Playwright screenshot tests in CI.

## Why
It costs nothing, keeps the whole gate in the repo, and Playwright is already used in these projects.

## Consequences
Screenshots differ between operating systems, so baselines come from the CI environment. Chromatic remains the alternative if reviewing diffs becomes a chore.
