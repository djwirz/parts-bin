# parts-bin: instructions for Claude

A shared design system for Dan's public projects: design tokens, web components, a component workshop and a visible path from a component brief to adoption in the apps. Deliberately over-engineered, to show front-end and design-system work. Use they/them for Dan. "parts-bin" is a working name.

## Status
Spec and ADRs 0001 to 0013 are in `docs/`. Slice 2 is done: `@djwirzz/tokens` is published from CI (`docs/release.md`) and holdfast-web runs it. Read the spec first.

Slice 3 is done and the component work after it has landed: `@djwirzz/components` (version in `packages/components/package.json`) has every piece in `packages/components/briefs/README.md`: the state pill, announcer, button and field (all `adopted` in holdfast-web), the table-game and euchre pieces, and the slice 4 and 5 pieces (countdown, live price, dial and grid), all `prototype` with looks chosen on a design canvas and recorded in each brief. The Chicago euchre page (its own repo) is live through bidding and play and uses the components; the `crapless` theme and card tokens are in `@djwirzz/tokens` (ADR 0013). Our own `@djwirzz/*` packages are exempt from pnpm's release-age policy (`docs/release.md`), so a release is usable at once.

Next, none started: the bid picker has a brief (`proposed`) and no build; adoption of the grid in respiratory-view (needs a `respiratory` theme and a short ADR; its own session in that repo, plan mode); adoption of the countdown, live price and dial in the holdfast-web redesign, with the auction card and bid history still to brief, and the holdfast-ex theme; token-keeper's status page (slice 6, with the freshness wrapper); then slices 7 and 8 in `docs/spec.md`. Not built, on purpose: four-colour suits (needs tokens and an ADR), the odometer (only if asked), and a top-band seat ring for phones. Releases go through the Version packages PR (`docs/release.md`).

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
