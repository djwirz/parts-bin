# ADR-0010: The workshop is served from GitHub Pages

- Status: accepted
- Date: 2026-12-16
- Answers the first open question in spec §10.

## Context
Storybook (ADR 0005) needs a free static host, ideally with no new account or stored secret.

## Options considered
1. **GitHub Pages**, deployed by a workflow: free for a public repository; no account or secret (the deploy uses the workflow's own OIDC token); one site per repository; no per-PR preview URLs.
2. **Cloudflare Pages:** per-PR previews and a custom domain; needs a Cloudflare account and an API token stored as a GitHub secret.
3. **Netlify or Vercel:** similar to Cloudflare for this purpose.

## Decision
GitHub Pages, deployed by `.github/workflows/pages.yml` on every push to `main`. The site is `https://djwirz.github.io/parts-bin/`. The repository setting Pages > Source must be "GitHub Actions".

## Why
It adds no account and no secret, which fits the constraints, and the workshop lives beside the code. Missing per-PR previews are acceptable: a PR's review surface is its gates and screenshot diffs.

## Consequences
- The deploy job fails until Dan sets the Pages source, so that is done before the PR that adds the workflow is merged.
- Revisit if per-PR previews become worth an account and a token.
