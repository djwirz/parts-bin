# Releasing @djwirzz/tokens

Decisions: [ADR 0008](adr/0008-releases-with-changesets-and-npm-trusted-publishing.md). No npm token is stored anywhere.

## Every release (after the first)
1. A PR that changes the package adds a note: `pnpm changeset`, pick the package and patch, minor or major, and write one line.
2. Merging it to `main` opens or updates a "Version packages" PR.
3. Merging that publishes to npm from CI, with provenance.
4. Dependabot opens an update PR in each app that uses the package.

## What the first publish was like (2026-12-15)
npm can only set up trusted publishing for a package that already exists, so `0.1.0` went up from a laptop, and everything after came from CI.

- The package must exist first. The manual `npm publish` opened a browser step for the second factor (a passkey or key); the terminal prints a link to open.
- npm now stages a first publish. The registry showed only a placeholder, `0.0.0-stage` (still listed), for a few minutes before `0.1.0` appeared. Reviewing it was not needed here.
- The trusted-publisher registration (user `djwirz`, repository `parts-bin`, workflow `release.yml`, allow `npm publish`) is saved on the package's Settings page. It expired after two days without a successful CI publish, so `0.1.1` was released within minutes of saving it.
- `0.1.1` was published by CI, with a provenance attestation. `changeset publish` runs through pnpm, and pnpm did use the OIDC credential. The log warns about a missing `NODE_AUTH_TOKEN`; that is expected, because no token is stored.
- Optional hardening, still open: on the package's Settings page, set publishing access to "Require two-factor authentication and disallow tokens".

## Things to know on every release
- **A published version is permanent,** and its tarball can't be edited. `0.1.0` shipped without the LICENSE file (`pnpm pack` and `npm publish` differ); the fix was `0.1.1`. Check with `npm pack --dry-run` in the package folder.
- **pnpm's release-age policy** rejects a package under about a day old, so a new release reaches an app's CI the next day. The apps keep the policy.
- **The "Version packages" PR runs no checks,** because the bot opens it with the default token.

## If a CI publish fails with ENEEDAUTH
Check, in order: the workflow file name matches the registration exactly (including `.yml`), the job has `id-token: write`, the runner is GitHub-hosted, npm is 11.5.1 or later, and `repository.url` in `packages/tokens/package.json` matches the repository.
