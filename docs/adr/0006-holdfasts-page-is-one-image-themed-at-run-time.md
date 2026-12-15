# ADR-0006: Holdfast's page is one image, themed at run time

- Status: accepted
- Date: 2026-12-15
- Supersedes the part of ADR 0003 that says a build setting gives the Elixir deployment its own accent and label. The rest of ADR 0003 stands.

## Context
ADR 0003 assumed Holdfast's page was built from a pinned commit by each deployment, so a build setting could theme it. That changed on 2026-12-14: the page moved to its own repo, [holdfast-web](https://github.com/djwirz/holdfast-web), and ships as one image served by Caddy in front of either API (holdfast-web ADR 0002). holdfast-ex no longer builds it. Neither API's HTTP or SSE contract may change for theming.

## Options considered
1. **Two images, one per API, with the theme set at build time:** matches ADR 0003, but doubles what is built, tested and released, for a colour and a label.
2. **One image, theme chosen at run time by the deployment** (environment settings at container start): one thing to test and release; a theme is data, not a build.
3. **The API reports its theme in `/api/config`:** needs no deployment setting, but changes both APIs' contract.

## Decision
Option 2. The page is one image and each deployment picks its theme when it starts. The mechanism (likely a stylesheet Caddy serves, written from the environment at start) is settled in the slice that adds the second theme.

## Why
A theme is a handful of token values and a label. Running the same tested image in both places keeps the end-to-end tests meaningful for both, and leaves the contract alone.

## Consequences
- The themed page must work with no build-time knowledge of which API it fronts.
- Theme tokens are values a deployment can set, which fits ADR 0003's per-app themes.
- holdfast-web's end-to-end tests run against both APIs, so each parts-bin update PR there tests both themes' API.
- Revisit if the two deployments ever need different markup, not just different values.
