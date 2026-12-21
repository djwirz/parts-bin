# parts-bin: instructions for Claude

A shared design system for Dan's public projects: design tokens, web components, a component workshop and a visible path from a component brief to adoption in the apps. Deliberately over-engineered, to show front-end and design-system work. Use they/them for Dan. "parts-bin" is a working name.

## Status
Spec and ADRs 0001 to 0013 are in `docs/`. Slice 2 is done: `@djwirzz/tokens` is published from CI (`docs/release.md`) and holdfast-web runs it. Read the spec first.

Slice 3 is done and the component work after it has landed: `@djwirzz/components` (version in `packages/components/package.json`) has the state pill, announcer, button, field, confirm button, switch, sheet, and the table-game pieces (join form, invite link, status banner, seat, score row, amount stepper) and the euchre pieces (card, hand, trick, seat ring, score board), all `prototype`: looks chosen on a design canvas and recorded in each brief, none yet used by a euchre page, which does not exist. The `crapless` theme and card tokens are in `@djwirzz/tokens` (ADR 0013). Not built, on purpose: four-colour suits (needs tokens and an ADR) and a top-band seat ring for phones (wait for a real page). holdfast-web has adopted the pill, announcer, button and field (their briefs are `adopted`). Crapless adopts the components; its first adoption found the gaps fixed in the React note in the components README. Releases go through the Version packages PR (`docs/release.md`).

## Stripe
Holdfast's card field (now in the holdfast-web repo) may not mount inside shadow DOM. Check it and record the finding. It does not block: Dan has had what they wanted from Stripe, so code around it or change direction if needed.

## How we work
- Pull requests only; never push to `main`. Merged PRs are the project's record.
- Spec first, then one thin end-to-end slice per PR. Start each slice in plan mode.
- Every decision that would be expensive to reverse gets an ADR in `docs/adr/`. ADRs are `Accepted` in the PR that adds them; supersede, never rewrite.
- When the spec and the code disagree, stop and ask.
- Our own `@djwirzz/*` packages are exempt from pnpm's release-age policy in every repo that installs them (`docs/release.md`, "Our own packages"): never wait on, pin around or raise it.
- A dependency too new for pnpm's release-age policy is never a reason to stop: pin the newest old-enough version, or add a version-specific exclusion (`docs/release.md`). Don't propose schedules or waiting.
- Built with Claude Code in the open; the case study says how AI was used and where it was wrong.

## Constraints
- Never employer code, data or names beyond what's public. Synthetic or own-account data only.
- Free tiers first. Secrets never in the repo, logs or PR text.
- Target depth: deployed, tests and CI, ADRs, observability.
- Numbers in docs: honest estimates in words, never false precision.
