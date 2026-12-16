# The workshop

Storybook for `@djwirzz/components`, at `https://djwirz.github.io/parts-bin/` once Pages is set up (ADR 0010). Each story is a component in one state. The "Workshop / Status" page lists every component with its status, read from its brief's front matter.

## Run the checks
Everything below is from the repository root. The workshop is built, not served: there is no local server to start.

```bash
pnpm install && pnpm build
pnpm --filter @djwirzz/components test                # briefs and other unit tests, no browser
pnpm --filter @djwirzz/components test:interaction    # play functions and axe, needs Chromium
pnpm --filter @djwirzz/components size                # size budget
pnpm --filter @djwirzz/components storybook:build     # builds the static workshop
```

`test:interaction` needs Chromium once: `pnpm --filter @djwirzz/components exec playwright install chromium`.

## Screenshots
Baselines are recorded in CI only (ADR 0011). To change them on a pull request, add the `update-screenshots` label. The workflow records new images in the Playwright container, commits them to the branch and removes the label; review the images in the PR's diff. Running `test:visual` on a laptop compares against those baselines and will usually differ on another operating system.

## Proving the gates fail
A deliberate change must fail CI:
- **Visual:** change one value in a component's styles (for example the pill's padding) on a branch. The Screenshots job fails and uploads `screenshot-diffs` with expected, actual and diff images. Reverting the change makes it pass.
- **Accessibility:** give a component too little contrast (the pill's background set to `--pb-color-muted`). The Interaction job fails naming `color-contrast` and the measured ratio.
- **Size:** lower a budget in `size-budget.json` below the current size. The Size job fails.

Slice 3's evidence for the visual gate is a draft pull request, closed without merging, linked from the slice's pull request.

## Adding a component
1. A brief in `packages/components/briefs/<name>.md` with front matter (`component`, `tag`, `status`) and an explored choice (spec §6).
2. The element in `src/<name>/`, a story per state in `stories/`, and a size budget entry.
3. Add the `update-screenshots` label to record baselines, then review the images.
