# Artifact spec: parts-bin

Filled from the kit's `templates/artifact-spec.md` before anything is built. Draft for PR #1, 2026-12-13. "parts-bin" is a working name.

## One line
One design system for a handful of public apps: shared tokens and web components, with a visible path from a component's brief to each app that runs it.

## What it exercises
**Design tokens, web components (Lit), TypeScript, accessibility, Storybook, visual regression testing, package releases and CI.**
This list is a result of the design, not a target for it. No skills score gates any slice, and a tool is never added just to show it off. The project is deliberately over-engineered for its size, to show front-end and design-system work; that is the stated purpose, not an accident.

## Problem and users
- **Who has the problem:** Dan, whose public projects each carry their own small stylesheet, and whoever looks at those projects to judge front-end work.
- **What they do today:** hand-write CSS per app. Colour variable names are similar across apps, but nothing is shared, and several front ends look bare.
- **Why it matters:** the front-end work in the public projects reads as light. A shared system makes it tighter, and the path from design to adoption is something to show.

## Scope
- **Must have:**
  - Tokens in one source, built into each app's styles, with light and dark values.
  - Web components that run in every app that adopts them, each with a theme per app.
  - A deployed workshop with a story for every component state.
  - Gates on every PR: interaction tests, accessibility checks, screenshot diffs, a size budget.
  - Versioned releases, and an update PR in each app that uses them.
  - Holdfast's page (the holdfast-web repo) adopted end to end.
- **Nice to have:**
  - Adoption in every other front end.
  - Automated update PRs.
  - An adoption page showing which app runs which version of what.
- **Non-goals (on purpose):**
  - A React-only component library.
  - One look for every app.
  - A general-purpose library for strangers.
  - A required Figma step.
  - Changing any app's HTTP or SSE contract.

## Success metric
- holdfast-web's redesigned page is built from released components, and its own end-to-end tests pass against both Holdfast APIs.
- A token or component change reaches an adopting app through a release and a reviewed PR, with no hand-copied code.
- A visitor can open the workshop and see every state of every stable component.

## Constraints
- **Time:** several days of sessions, a guess. More than a usual project here, because Lit, the release path and several adopters are new.
- **Budget:** free tiers only: public repo and CI, public npm, static hosting.
- **Data:** synthetic or own-account data only. Never employer code, data or names beyond what's public.
- **Secrets:** never in the repo, logs or PR text.

## Quality plan
- **Tests:** unit tests for component logic and the token build; interaction tests per story; screenshot diffs in both colour modes; each adopting app's own tests.
- **Evals:** none; there's no AI feature.
- **Observability:** there is no server. What can be watched is CI results, release history, bundle size per component and which app runs which version.
- **Accessibility and performance:** every component works with a keyboard and a screen reader and passes automated checks; each has a size budget.
- **Security basics:** no stored publish token (npm trusted publishing), gitleaks in CI, actions pinned by commit.
- **CI/CD:** every PR runs the gates that exist so far; merges release packages and deploy the workshop once those slices land.

## Depth target
Current rung: 0 · Target rung: 3 (engineered): deployed, tests and CI, ADRs, observability.

## Build stack (in order)
1. Design tokens in the Design Tokens Community Group format, built by Style Dictionary (ADR 0003).
2. Lit components in TypeScript (ADR 0002).
3. Storybook for web components, Playwright screenshots (ADR 0005).
4. Public npm with trusted publishing (ADR 0004).
