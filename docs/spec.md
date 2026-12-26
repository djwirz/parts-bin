# parts-bin: spec

Status: Draft, revised after slice 3 and the game briefs · Date: 2026-12-20 · Owner: Dan

## 1. Problem

Dan's public projects each style themselves. Most already use similar colour variable names (`--bg`, `--muted`, `--accent`), many with light and dark values, but nothing is shared and the front-end work reads as light. parts-bin is one place for tokens and components, with a deliberately over-engineered path from component design to adoption in the apps.

## 2. The front ends today

As seen on 2026-12-15.

| Repo | Stack | Seen |
|---|---|---|
| holdfast-web | React 19, Vite, about 240 lines of CSS; one image served by Caddy in front of either API | Live at both demos: bare. A list of auctions, mostly settled with no bids; the auction page is text. Its end-to-end tests (bid war, accessibility, proxy) run against both APIs |
| holdfast, holdfast-ex | The two APIs behind one HTTP and SSE contract | No UI of their own now |
| crapless | React 19, an SVG felt table, about 600 lines of CSS, felt theme | Live join screen only; stretched full width on desktop |
| respiratory-view | React 19, a small stylesheet | Repo screenshot (not deployed): good day strips, default buttons |
| bid-storm | TypeScript and D3, no framework | Live: dense, plain cards; several charts |
| moonclock | Plain JavaScript, canvas, no build step | Live: good moon, plain form with many sliders |
| portfolio | Astro 7 and Tailwind 4 | Live home and Workbench: tidy, neutral, text only |
| token-keeper | One server-rendered template, no framework | A small status page |

All but one already define colour variables with light and dark values, but under different names (`--text` and `--fg`, `--surface` and `--bg`). Several use them for app-specific colours: crapless's felt and gold, moonclock's sunrise and sunset, Respiratory view's controller and rescue.

## 3. Decisions so far

| Decision | Record |
|---|---|
| Web components, not a React-only library and not tokens alone | [ADR 0002](adr/0002-web-components-with-lit.md) |
| One system, per-app themes, from DTCG tokens | [ADR 0003](adr/0003-one-system-with-per-app-themes.md) |
| Public npm, trusted publishing | [ADR 0004](adr/0004-publish-to-public-npm.md) |
| Storybook workshop, Playwright screenshots | [ADR 0005](adr/0005-storybook-and-playwright-screenshots.md) |
| Holdfast's page is one image, themed at run time (supersedes part of 0003) | [ADR 0006](adr/0006-holdfasts-page-is-one-image-themed-at-run-time.md) |
| Token naming and the `@djwirzz/tokens` package | [ADR 0007](adr/0007-token-naming-and-the-tokens-package.md) |
| Releases with Changesets and npm trusted publishing | [ADR 0008](adr/0008-releases-with-changesets-and-npm-trusted-publishing.md) |
| The components package name and `pb-` elements | [ADR 0009](adr/0009-components-package-name-and-element-prefix.md) |
| The workshop on GitHub Pages | [ADR 0010](adr/0010-workshop-on-github-pages.md) |
| The gates and screenshot baselines | [ADR 0011](adr/0011-gates-and-screenshot-baselines.md) |
| A `warn` colour and shared scales | [ADR 0012](adr/0012-warn-colour-and-shared-scales.md) |
| The Crapless theme, a seat palette and card tokens | [ADR 0013](adr/0013-crapless-theme-seat-palette-and-card-tokens.md) |
| The respiratory theme | [ADR 0014](adr/0014-respiratory-theme.md) |
| The felt-night theme and an optional action colour | [ADR 0015](adr/0015-felt-night-theme.md) |

## 4. Non-goals

- A React-only component library.
- One look for every app. crapless stays a felt table.
- Changing any app's HTTP or SSE contract.
- A library for outside users. The packages are public, but the audience is these apps.
- A required Figma step. Design canvases are enough.

## 5. Architecture

```
 tokens (DTCG JSON: semantic layer, one palette per app, chart series)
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
- **Tokens in three layers:** a semantic layer every component uses (surface, text, muted, line, accent, ok, warn, bad, focus); an app palette that fills it in (and adds app-only colours); and categorical series colours for charts, checked for contrast. An alias map covers the names apps use today.
- **Consumers:** the React apps use the custom elements directly (React 19). Apps that can't take components can still take tokens.

## 6. The component funnel

1. **Brief:** a short file per component: states, keyboard behaviour, accessibility, what it won't do.
2. **Explore:** options on a design canvas; Dan picks.
3. **Build:** tokens first, then a story for every state.
4. **Gates:** interaction tests, accessibility checks, screenshot diffs in both colour modes, a size budget.
5. **Release:** versioned; an update PR opens in each app that uses it.
6. **Adopt:** the app's own tests and screenshots pass, Dan merges.
7. **Track:** an adoption page showing which app runs which version of what.

Every component has a visible status: **proposed** (has a brief), **prototype** (builds, not through every gate), **stable** (released through the gates), **adopted** (running in at least one app). The state of each is in `packages/components/briefs/README.md`; the candidates below are proposed unless that says otherwise.

## 7. Component candidates

Chosen where the same need shows up in more than one app. The order is in §8.

| Component | Seen in | Notes |
|---|---|---|
| **State pill** | holdfast-web (open, settled; live, reconnecting), respiratory-view (confirmed, provisional, unknown), token-keeper (healthy, needs re-auth), bid-storm (passed, failed), portfolio (status) | One shared vocabulary. State is never carried by colour alone, and "not known" is never drawn as zero |
| **Announcer** | holdfast-web, respiratory-view, bid-storm, crapless | One polite live region that speaks each change once |
| **Button, field, range field** | every app; moonclock repeats a label, value and slider nine times | Form-associated, with a keyboard story |
| **Live price, countdown, dial** | holdfast-web price and countdown; token-keeper's time since the last sync (it is never sent a key expiry); moonclock's 24-hour dial | Three components, briefs written 2026-12-21. The dial serves holdfast-web and token-keeper; moonclock is canvas with no build step, so it is the source of the angle rules and not a consumer |
| **Card with a status slot** | holdfast-web auction list row (a row today), portfolio project card, token-keeper account card | Briefed 2026-12-21 as `pb-panel`: `pb-card` is the playing card. Thin; may be cut |
| **Bid history** | holdfast-web's recent bids (the last 20) | Briefed 2026-12-21: one component, the list with an optional mini price staircase (bid order, not time) |
| **Grid (the day strip, generalised)** | respiratory-view day strip, bid-storm heatmap | Roving focus, arrow keys; three day states |
| **Transport and stepper** | moonclock time travel, bid-storm next and previous bid; replay of a finished Holdfast auction | |
| **Freshness wrapper** | token-keeper's "as of", respiratory-view's last-sync line, holdfast-web's reconnecting | Says how old what is inside it is, and marks it old without failing contrast. Respiratory-view's provisional days are cells of `pb-grid`, not this. Briefed 2026-12-21 |
| **Chart pieces** | bid-storm, respiratory-view | Legend, tooltip, linked controls; the charts stay in their apps |
| **Game pieces** | crapless, chicago-euchre | join form, status banner, seat, score row, invite link, confirm button, sheet, switch, amount stepper, score board, card, hand, trick, seat ring: one brief each in `packages/components/briefs/` |

Fun candidates, worth doing for their own sake and none blocking:
- A theme toggle drawn as a moon phase (from moonclock's moon); no app has a toggle today.
- A price odometer (from crapless's tumbling dice), also for crapless's bankroll.
- Bid-increment chips for Holdfast, using crapless's chip values.
- A mini price staircase for holdfast-web's bid history (now part of the bid history brief).

## 8. Slices

One thin end-to-end slice per PR, each a fair place to stop. A slice may take more than one PR where another repo is involved.

| # | Slice | Done when |
|---|---|---|
| 1 | Artifact spec, this spec, first ADRs | PR #1 is merged (done) |
| 2 | Tokens built, published, and used by holdfast-web | **Done 2026-12-16.** `@djwirzz/tokens` 0.1.1 was released from CI with provenance and holdfast-web runs it with no visual change (its PR 13). Only the Holdfast theme exists; other apps' themes are written when each adopts (ADR 0007). Still to watch: Dependabot's first weekly run, to see a token release arrive as its own PR |
| 3 | Storybook and the gates, with the state pill, announcer, button and field | **Done.** The workshop is live, the gates run on every PR, and the four components are released in `@djwirzz/components` |
| 4 | holdfast-web redesign: live price, countdown and dial, bid form, history, auction card, connection state; and a second theme for the holdfast-ex deployment (ADR 0006) | Both deployments run the new page in their own theme, the end-to-end tests pass, the demo GIF and portfolio visuals are refreshed **Part done 2026-12-21:** holdfast-web runs the state pill, announcer, button and field from `@djwirzz/components` (its PRs 15 to 17), and the countdown, live price and dial are built and released here (briefs `prototype`). Still to do: adopt those three in holdfast-web, the history, the auction card, and the second theme |
| 5 | The grid, from respiratory-view's day strip | **Built 2026-12-21:** `pb-grid` (look B, the calendar) is released from here. Still to do: adoption in respiratory-view, with a `respiratory` theme and a short ADR; bid-storm's heatmap does not fit (it is drawn as SVG rects, and custom elements do not render inside SVG) |
| 6 | token-keeper's status page: tokens, the pill, a stepper and a dial for the age of the last sync | The first adopter with no framework |
| 7 | portfolio on tokens and a Tailwind theme; crapless's theme and the parts that aren't in its SVG felt | Both run released tokens. The Crapless theme itself is written (ADR 0013) and the game pieces have briefs; adoption in Crapless is the open part |
| 8 | Tokens in bid-storm and moonclock; transport and stepper; automated update PRs; the adoption page | The adoption page matches what each app runs |

The fun candidates slot in after the component they build on. Recorded bid-storm results come from earlier pinned commits and don't change.

## 9. Risks

- **Less React on show.** Web components show less React than a React library would. holdfast-web, crapless and Respiratory view stay React apps consuming them.
- **Shadow DOM and third-party widgets.** Stripe's card field may not mount inside it (§10). It doesn't block: code around it or change how Holdfast takes cards.
- **Custom elements in SVG.** They don't render inside an SVG tree, so crapless's felt can't use them. Shared drawing there would be plain functions, if at all.
- **Heavy update PRs.** Each parts-bin release opens a PR in holdfast-web whose end-to-end run needs Docker and both APIs. Watch its cost and time.
- **Token format support.** Style Dictionary 5.8 reads the stable 2025.10 colour format as written. Other token types (spacing, type, shadows) are untried.
- **Release-age wait.** pnpm refuses a package younger than about a day, so each token release reaches an app's CI a day after it is published, and Dependabot's PRs appear after that. The apps keep the policy; our own packages are not exempted.
- **Size.** Lit, the release path and several adopters are new at once. The slices are ordered so stopping early still leaves something working.

## 10. Open questions

| Question | Settle by |
|---|---|
| ~~Which free static host serves the workshop~~ GitHub Pages, [ADR 0010](adr/0010-workshop-on-github-pages.md) | Settled |
| Does Stripe's `CardElement` (in holdfast-web's `src/CardSetup.tsx`) mount inside shadow DOM? If not, keep it in the page's own DOM and slot it, or replace it. Record what was found and chosen | Slice 4 |
| How is the run-time theme delivered (ADR 0006)? Likely a stylesheet Caddy serves from the environment | Slice 4 |
| Can Astro server-render these components, and does that fit portfolio's "keep the tooling small" ADR 0007? Otherwise tokens only | Slice 7 |
| moonclock has no build step: a prebuilt bundle, or tokens only? | Slice 8 |
| Does "parts-bin" stay as the name? | Before the first publish |
