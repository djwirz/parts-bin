# parts-bin: instructions for Claude

A shared design system for Dan's public projects: design tokens, web components, a component workshop and a visible path from a component brief to adoption in the apps. Deliberately over-engineered, to show front-end and design-system work. Use they/them for Dan. "parts-bin" is a working name.

## Status
Spec and ADRs 0001 to 0011 are in `docs/`. Slice 2 is done: `@djwirzz/tokens` is published from CI (`docs/release.md`) and holdfast-web runs it. Read the spec first.

Slice 3 is under way (Storybook, the gates, and the first components: state pill, announcer, button, field). Briefs are approved and options chosen (`packages/components/briefs/`). The workshop and gates skeleton is the first PR; then the full pill (with a tokens release for `warn` and a scale), then the rest, then the first release of `@djwirzz/components`. Watch Dependabot's first weekly run in holdfast-web for the token release.

## Stripe
Holdfast's card field (now in the holdfast-web repo) may not mount inside shadow DOM. Check it and record the finding. It does not block: Dan has had what they wanted from Stripe, so code around it or change direction if needed.

## How we work
- Pull requests only; never push to `main`. Merged PRs are the project's record.
- Spec first, then one thin end-to-end slice per PR. Start each slice in plan mode.
- Every decision that would be expensive to reverse gets an ADR in `docs/adr/`. ADRs are `Accepted` in the PR that adds them; supersede, never rewrite.
- When the spec and the code disagree, stop and ask.
- A dependency too new for pnpm's release-age policy is never a reason to stop: pin the newest old-enough version, or add a version-specific exclusion (`docs/release.md`). Don't propose schedules or waiting.
- Built with Claude Code in the open; the case study says how AI was used and where it was wrong.

## Constraints
- Never employer code, data or names beyond what's public. Synthetic or own-account data only.
- Free tiers first. Secrets never in the repo, logs or PR text.
- Target depth: deployed, tests and CI, ADRs, observability.
- Numbers in docs: honest estimates in words, never false precision.
