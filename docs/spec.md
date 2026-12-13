# parts-bin: spec

Status: Draft for PR #1 · Date: 2026-12-13 · Owner: Dan

## 1. Problem

Dan's public projects each style themselves. Most already use similar colour variable names (`--bg`, `--muted`, `--accent`), many with light and dark values, but nothing is shared and the front-end work reads as light. parts-bin is one place for tokens and components, with a deliberately over-engineered path from component design to adoption in the apps.

## 2. The front ends today

As seen on 2026-12-13.

| Repo | Stack | Seen |
|---|---|---|
| holdfast | React 19, a small stylesheet | Live: bare. The home list is mostly settled auctions with no bids; the auction page is text |
| holdfast-ex | Holdfast's page, built from a pinned commit (its ADR 0011) | Not opened; the same UI by construction |
| crapless | React 19, felt theme | Live join screen only; stretched full width on desktop |
| respiratory-view | React 19, a small stylesheet | Repo screenshot (not deployed): good day strips, default buttons |
| bid-storm | TypeScript and D3, no framework | Live: dense, plain cards |
| moonclock | Plain JavaScript, no build step | Live: good moon, plain form |
| portfolio | Astro 7 and Tailwind 4 | Live home and Workbench: tidy, neutral, text only |

## 3. Decisions so far

| Decision | Record |
|---|---|
| Web components, not a React-only library and not tokens alone | [ADR 0002](adr/0002-web-components-with-lit.md) |
| One system, per-app themes; Holdfast and holdfast-ex are one page with two themes | [ADR 0003](adr/0003-one-system-with-per-app-themes.md) |
| Public npm, trusted publishing | [ADR 0004](adr/0004-publish-to-public-npm.md) |
| Storybook workshop, Playwright screenshots | [ADR 0005](adr/0005-storybook-and-playwright-screenshots.md) |

**Queue.** The agreed order put this after the portfolio go-live check and résumé evidence, and before the triage agent. Dan started the spec on 2026-12-13.

## 4. Non-goals

- A React-only component library.
- One look for every app. crapless stays a felt table.
- Changing any app's HTTP or SSE contract.
- A library for outside users. The packages are public, but the audience is these apps.
- A required Figma step. Design canvases are enough.

## 5. Architecture

```
 tokens (DTCG JSON: base + one theme per app)
    │ Style Dictionary
    ▼
 CSS variables, Tailwind theme ──▶ components (Lit) ──▶ workshop (Storybook, static host)
                                        │ CI gates
                                        ▼
                                  versioned release (public npm)
                                        │ update PR
                                        ▼
                                  each app: its own tests and screenshots ──▶ adoption page
```

- **Shared:** components and spacing. **Per app:** colour and type.
- **Consumers:** the React apps use the custom elements directly (React 19). Apps that can't take components can still take tokens.

## 6. The component funnel

1. **Brief:** a short file per component: states, keyboard behaviour, accessibility, what it won't do.
2. **Explore:** options on a design canvas; Dan picks.
3. **Build:** tokens first, then a story for every state.
4. **Gates:** interaction tests, accessibility checks, screenshot diffs in both colour modes, a size budget.
5. **Release:** versioned; an update PR opens in each app that uses it.
6. **Adopt:** the app's own tests and screenshots pass, Dan merges.
7. **Track:** an adoption page showing which app runs which version of what.

Every component has a visible status: **proposed** (has a brief), **prototype** (builds, not through every gate), **stable** (released through the gates), **adopted** (running in at least one app).

## 7. Slices

One thin end-to-end slice per PR, each a fair place to stop. A slice may take more than one PR where another repo is involved.

| # | Slice | Done when |
|---|---|---|
| 1 | Artifact spec, this spec, first ADRs | PR #1 is merged |
| 2 | Tokens built, published and used by Holdfast | A token change reaches Holdfast through a release and a PR |
| 3 | Storybook and the gates, with button, field and status badge | The workshop is live and a deliberate visual change fails CI |
| 4 | Holdfast redesign: auction list (open ones first), price, bid form, bid history, connection state; then the themed holdfast-ex build and its pin bump | Both deployments run the new page in their own theme, end-to-end tests pass, the demo GIF and portfolio visuals are refreshed |
| 5 | Respiratory view's day strip: a keyboard-navigable grid with three day states | It is released from here and adopted back there |
| 6 | crapless theme and pieces; portfolio cards and Workbench | Both run released tokens or components |
| 7 | Tokens in bid-storm and moonclock; automated update PRs; the adoption page | The adoption page matches what each app runs |

Recorded bid-storm results come from earlier pinned commits and don't change.

## 8. Risks

- **Less React on show.** Web components show less React than a React library would. Holdfast, crapless and Respiratory view stay React apps consuming them.
- **Shadow DOM and third-party widgets.** Stripe's card field may not mount inside it (§9). It doesn't block: code around it or change how Holdfast takes cards.
- **Token format support.** Style Dictionary may not yet handle every part of the stable format. Check in slice 2.
- **First publish.** npm may need each package to exist before a trusted publisher can be set for it. Check in slice 2.
- **Size.** Lit, the release path and several adopters are new at once. The slices are ordered so stopping early still leaves something working.

## 9. Open questions

| Question | Settle by |
|---|---|
| npm account and package scope (Dan creates the account) | Before slice 2 |
| Which free static host serves the workshop | Slice 3 |
| Does Stripe's `CardElement` (Holdfast's `web/src/CardSetup.tsx`) mount inside shadow DOM? If not, keep it in the page's own DOM and slot it, or replace it. Record what was found and chosen | Slice 4 |
| Can Astro server-render these components, and does that fit portfolio's "keep the tooling small" ADR 0007? | Slice 6 |
| moonclock has no build step: a prebuilt bundle, or tokens only? | Slice 7 |
| Does "parts-bin" stay as the name? | Before the first publish |
