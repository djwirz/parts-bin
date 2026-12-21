# Releasing the packages

`@djwirzz/tokens` and `@djwirzz/components`.

Decisions: [ADR 0008](adr/0008-releases-with-changesets-and-npm-trusted-publishing.md). No npm token is stored anywhere.

## Every release (after the first)
1. A PR that changes the package adds a note: `pnpm changeset`, pick the package and patch, minor or major, and write one line.
2. Merging it to `main` opens or updates a "Version packages" PR.
3. Merging that publishes to npm from CI, with provenance.
4. Dependabot opens an update PR in each app that uses the package.

## A new package's first publish, once (done by hand)
Used for `@djwirzz/components`. The package must exist on npm before a trusted publisher can be set for it, so its first version goes up from a laptop. This needs the npm account's second factor, which only Dan enters.

1. Merge the PR that removes `private` and adds the first changeset. The Release workflow opens a "Version packages" PR that sets the version (`0.1.0`). Do not merge that PR yet.
2. From that PR's branch, build and publish once:

   ```bash
   gh pr checkout <number> && pnpm install --frozen-lockfile && pnpm build && cd packages/<name> && npm publish --access public
   ```

   npm prints a link for the second factor. This first version has no provenance.
3. On npmjs.com, open the package > Settings > Trusted publishing > GitHub Actions: user `djwirz`, repository `parts-bin`, workflow file `release.yml`, allow `npm publish`. **The configuration expires after two days without a successful CI publish**, so do step 4 soon after.
4. Merge the "Version packages" PR (it publishes nothing, because that version exists), then merge a small real change with a patch changeset. The Release workflow opens another "Version packages" PR; merging it publishes from CI with provenance, which proves the registration.
5. Optional: on the package's Settings page, set publishing access to "Require two-factor authentication and disallow tokens".

Before step 2, check what would ship with `npm pack --dry-run` in the package folder: `dist`, the LICENSE and the README, and nothing else.

## What the first publish was like (tokens, 2026-12-15)
npm can only set up trusted publishing for a package that already exists, so `0.1.0` went up from a laptop, and everything after came from CI.

- The package must exist first. The manual `npm publish` opened a browser step for the second factor (a passkey or key); the terminal prints a link to open.
- npm now stages a first publish. The registry showed only a placeholder, `0.0.0-stage` (still listed), for a few minutes before `0.1.0` appeared. Reviewing it was not needed here.
- The trusted-publisher registration (user `djwirz`, repository `parts-bin`, workflow `release.yml`, allow `npm publish`) is saved on the package's Settings page. It expired after two days without a successful CI publish, so `0.1.1` was released within minutes of saving it.
- `0.1.1` was published by CI, with a provenance attestation. `changeset publish` runs through pnpm, and pnpm did use the OIDC credential. The log warns about a missing `NODE_AUTH_TOKEN`; that is expected, because no token is stored.
- Optional hardening, still open: on the package's Settings page, set publishing access to "Require two-factor authentication and disallow tokens".

## Our own packages
Dan's decision, 2026-12-21: `@djwirzz/*` is exempt from the release-age policy in every repo that installs it. Blocking Dan for a day from using their own release protects nothing: the packages are published from this repo's CI with provenance, and nobody else can publish to the scope.

In each consuming repo:
- `pnpm-workspace.yaml` has `minimumReleaseAgeExclude: ['@djwirzz/*']`. The pattern covers transitive installs too (`@djwirzz/components` brings `@djwirzz/tokens`). Checked with pnpm 12.23 by forcing `minimumReleaseAge: 1440`: without the entry the install fails, with it the install passes.
- A Dockerfile that runs `pnpm install` copies `pnpm-workspace.yaml` next to `package.json` and the lockfile, or the image build ignores the exemption and fails where CI passed.
- The age policy for everything else stays on.

Nothing here is a reason to stop, wait, or pin an older release of our own packages, and a session should not raise it.

## Stacked pull requests: retarget before merging
A stack (PR 2 based on PR 1's branch) is merged from the bottom, and **each PR must be retargeted to `main` before it is merged**. GitHub does this only when the branch below is deleted on merge; if it is not, the next PR merges into the old branch and never reaches `main`. This happened on 2026-12-20: `pb-switch` and `pb-sheet` (PRs 32 and 33) were merged into the stale branch `slice-c/confirm-button` and had to be landed again. After merging a stacked PR, check that `git log origin/main` has its commits, or merge the stack as one PR. Setting "Automatically delete head branches" on the repository makes GitHub retarget by itself.

## A component package's CI publish must be proven (2026-12-20)
Every CI publish of `@djwirzz/components` has failed with `ERR_PNPM_FAILED_TO_PUBLISH` (status 404) since `0.1.0`, which went up by hand: the "Version packages" runs for 0.1.1, 0.1.2, 0.1.3 and 0.2.0 all failed the same way, while `@djwirzz/tokens` published from the same workflow in the same runs. So the workflow and its OIDC permission work; the 404 is the package's own trusted-publisher registration on npmjs.com, which is missing or has lapsed (it expires after two days without a successful CI publish). This was not noticed because a failed Release run does not block anything and the "Version packages" PR looks merged. After a "Version packages" merge, check the Release run and `npm view <package> version`.

## Things to know on every release
- **A published version is permanent,** and its tarball can't be edited. `0.1.0` shipped without the LICENSE file (`pnpm pack` and `npm publish` differ); the fix was `0.1.1`. Check with `npm pack --dry-run` in the package folder.
- **pnpm's release-age policy does not apply to our own packages.** Every repo that installs `@djwirzz/*` exempts them (see "Our own packages" below), so a release is usable the minute it is published.
- **The "Version packages" PR runs no checks,** because the bot opens it with the default token.

## A dependency is too new (release-age policy)
The policy stays on. When the version you want is under about a day old, keep working; do not stop and wait. In order:
1. **Pin the newest version that is old enough.** Check publish times (`npm view <package> time --json`) and pin that version. This is the default. The next bump follows when it is old enough.
2. **If the new version is actually needed** (a fix, a security patch), add a narrow, version-specific entry to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, like the existing `typescript-eslint` ones, with a comment saying why. Remove it once the version is old enough.
3. **Never** loosen the age setting itself or exempt a package by name without a version, unless Dan decides to.

Our own packages are the exception: see the next section.

## Stacked pull requests
When a pull request is based on another branch instead of `main`, merging it lands the work on that branch, not on `main`. This happened with the switch and sheet PRs (2026-12-20): both merged into the stale `slice-c/confirm-button` and never reached `main`. Either retarget the base to `main` before merging the PR below it, or merge from the top down. After merging, check that the files are on `main`.

## If a CI publish fails with a 404
`ERR_PNPM_FAILED_TO_PUBLISH ... 404 Not Found` on a package that exists means the npm trusted-publisher registration for it has lapsed. Dan re-registers it on the package's Settings page on npmjs.com (same repository, same workflow file name), then re-runs the Release workflow. Don't publish by hand.

## If a CI publish fails with ENEEDAUTH
Check, in order: the workflow file name matches the registration exactly (including `.yml`), the job has `id-token: write`, the runner is GitHub-hosted, npm is 11.5.1 or later, and `repository.url` in `packages/tokens/package.json` matches the repository.
