# parts-bin: instructions for Claude

A shared design system for Dan's public projects: design tokens, web components, a component workshop and a visible path from a component brief to adoption in the apps. Deliberately over-engineered, to show front-end and design-system work. Use they/them for Dan. "parts-bin" is a working name.

## Status
Initialized 2026-12-13. Nothing built. The agreed direction is in `~/projects/build-plan/research/design-system-2026-12-13.md`; read it first. It separates what Dan decided from proposed defaults. It is queued after the portfolio go-live check and résumé evidence.

Next: PR #1 from this branch (`spec/initial-spec-and-adrs`): the kit's `artifact-spec.md` filled in, a draft `docs/spec.md` with slices and open questions, ADRs from 0001, this file, a README, a PR template, `.gitignore` and gitleaks. Ask Dan before creating the GitHub repo, pushing or opening the PR.

## Stripe
Holdfast's card field may not mount inside shadow DOM. Check it and record the finding. It does not block: Dan has had what they wanted from Stripe, so code around it or change direction if needed.

## How we work
- Pull requests only; never push to `main`. Merged PRs are the project's record.
- Spec first, then one thin end-to-end slice per PR. Start each slice in plan mode.
- Every decision that would be expensive to reverse gets an ADR in `docs/adr/`. ADRs are `Accepted` in the PR that adds them; supersede, never rewrite.
- When the spec and the code disagree, stop and ask.
- Built with Claude Code in the open; the case study says how AI was used and where it was wrong.

## Constraints
- Never employer code, data or names beyond what's public. Synthetic or own-account data only.
- Free tiers first. Secrets never in the repo, logs or PR text.
- Target depth: deployed, tests and CI, ADRs, observability.
- Numbers in docs: honest estimates in words, never false precision.
