# ADR-0004: Publish to public npm with trusted publishing

- Status: accepted
- Date: 2026-12-13

## Context
Apps in other repos, and their CI, need to install released versions. Secrets should be few, and the budget is nothing.

## Options considered
1. Public npm with trusted publishing: anyone can install; no stored publish token.
2. GitHub Packages: close to the repo; as far as known, installing needs a token.
3. Git or vendored dependencies: no registry; no real release path.

## Decision
Publish to public npm from CI using trusted publishing.

## Why
No token to store or leak, none needed to install, and a real release path is part of what the project is for.

## Consequences
Dan needs an npm account and a package scope. The first publish of a package may need a manual step (spec §8). Published versions are permanent.
