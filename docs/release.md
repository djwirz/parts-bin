# Releasing @djwirzz/tokens

Decisions: [ADR 0008](adr/0008-releases-with-changesets-and-npm-trusted-publishing.md). No npm token is stored anywhere.

## Every release (after the first)
1. A PR that changes the package adds a note: `pnpm changeset`, pick the package and patch, minor or major, and write one line.
2. Merging it to `main` opens or updates a "Version packages" PR.
3. Merging that publishes to npm from CI, with provenance.
4. Dependabot opens an update PR in each app that uses the package.

## The first publish, once (done by hand)
npm can only set up trusted publishing for a package that already exists, so the first version goes up from a laptop. This needs the npm account's two-factor code.

1. Merge the PR that adds the release workflow and the first changeset. The Release workflow opens a "Version packages" PR that sets the version to `0.1.0`.
2. From that PR's branch, build and publish once:

   ```bash
   gh pr checkout <number> && pnpm install --frozen-lockfile && pnpm build && cd packages/tokens && npm publish --access public
   ```

   npm asks for a one-time code. This first version has no provenance.
3. On npmjs.com, open the package → Settings → Trusted publishing → GitHub Actions: user `djwirz`, repository `parts-bin`, workflow file `release.yml`, and allow `npm publish`. npm doesn't check these when saved, and **the configuration expires after two days without a successful CI publish**, so do step 4 right away.
4. Merge the "Version packages" PR, then release a small change the normal way. That CI publish validates the registration.
5. On the package's settings page, set publishing access to "Require two-factor authentication and disallow tokens".

## If a CI publish fails with ENEEDAUTH
Check, in order: the workflow file name matches the registration exactly (including `.yml`), the job has `id-token: write`, the runner is GitHub-hosted, npm is 11.5.1 or later, and `repository.url` in `packages/tokens/package.json` matches the repository.
