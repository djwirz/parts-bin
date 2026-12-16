# ADR-0011: The gates, and where screenshot baselines come from

- Status: accepted
- Date: 2026-12-16
- Fills in the gates in spec §6 step 4 and the consequence in ADR 0005.

## Context
ADR 0005 chose Storybook with Playwright screenshots in CI and noted that screenshots differ between operating systems. `@storybook/test-runner` supports only Storybook 10 and older, and the workshop uses Storybook 11.

## Decision
Four gates run on every pull request (`.github/workflows/ci.yml`):
1. **Interaction tests:** each story's `play` function, run by `@storybook/addon-vitest` in Chromium through Vitest browser mode, once in light mode and once in dark.
2. **Accessibility:** `@storybook/addon-a11y` runs axe inside those runs, and `parameters.a11y.test = 'error'` makes a violation fail them.
3. **Screenshots:** a Playwright test per story and colour mode compares the story's frame with a baseline in `packages/components/screenshots/`.
4. **Size budget:** `scripts/size.ts` builds each entry (Lit left out) and fails if its gzip size is over `size-budget.json`. Lit is budgeted once, as a shared base. Budgets are set from a real build with headroom, and changing one is a reviewed change.

Interaction and screenshot jobs run in the Playwright container image, pinned by digest. **Baselines are recorded only in CI**, in that same image: adding the `update-screenshots` label to a pull request runs `.github/workflows/update-screenshots.yml`, which records them and commits them to the branch. Recording locally is refused. Comparing locally works but will differ from CI on another operating system.

## Why
One image for recording and comparing removes operating-system and font differences. A visible label step puts a baseline change in the diff of the PR, where a reviewer sees the new images, rather than hidden in a job.

## Consequences
- Updating the image digest or the Playwright version means re-recording every baseline.
- A commit pushed by the workflow starts no checks by itself, so the workflow dispatches CI on the branch.
- Stories with no visual surface (the announcer) take the tag `no-visual` and are covered by interaction tests only.
- The root `pnpm test` stays browser-free so the release does not depend on Playwright.
