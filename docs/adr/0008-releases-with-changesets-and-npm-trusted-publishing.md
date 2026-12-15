# ADR-0008: Releases with Changesets and npm trusted publishing

- Status: accepted
- Date: 2026-12-15

## Context
Slice 2 needs a release path, so that a change to a token becomes a published version and then a pull request in each app that uses it (spec §6). ADR 0004 chose public npm with trusted publishing, which means no stored token. npm's documentation (read 2026-12-15) says trusted publishing needs npm 11.5.1 or later; is configured in a package's settings on npmjs.com, so the package has to exist first; checks the repository and workflow file name; and expires a new configuration that has no successful publish within two days.

## Options considered
1. **Changesets:** each PR adds a note, a bot opens a "Version packages" PR, merging it publishes. A visible release step with a changelog; one more concept.
2. **Publish on a version tag pushed by hand:** less machinery; releases have no review step and no changelog.
3. **Staged publishing** (`npm stage publish`, which needs a maintainer's 2FA approval before a version is public): the strongest posture; Changesets doesn't publish that way, so it would need a custom step.

## Decision
Changesets, with a release workflow (`.github/workflows/release.yml`) that uses trusted publishing and direct `npm publish`. The first version is published by hand once, because trusted publishing can't be configured before the package exists. After that every release comes from CI. App update PRs are Dependabot's, grouped for `@djwirzz/*` (slice 2c).

## Why
The funnel in the spec has "release" as a step, so it should be a visible one. Trusted publishing keeps tokens out of GitHub, and CI publishing gives each version a provenance attestation.

## Consequences
- The release workflow's file name is part of the npm registration. Renaming it breaks publishing until the registration is redone, and an existing registration can't be edited, only deleted and re-created.
- The PR that Changesets opens is made with the default GitHub token, so no checks run on it. The repository must allow Actions to create pull requests.
- `changeset publish` runs through pnpm, and whether pnpm hands the publish to npm in a way that uses the OIDC credential is only known once a CI release has run. If it doesn't, the fallback is calling `npm publish` directly in the release script.
- The package's `repository.url` must match the GitHub repository exactly, or npm refuses the publish.
- Revisit staged publishing if a second maintainer ever joins.
