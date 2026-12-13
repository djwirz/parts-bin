# ADR-0001: Record decisions as ADRs

- Status: accepted
- Date: 2026-12-13

## Context
The repo is partly a portfolio piece, built across many sessions with Claude Code. Why something was chosen has to outlive the session that chose it.

## Options considered
1. ADRs in `docs/adr/`: versioned with the code and reviewed in PRs; a little writing per decision.
2. Notes in the spec only: less to write, but history is lost when the spec is edited.
3. PR descriptions only: free, but hard to find later.

## Decision
Every decision that would be expensive to reverse gets an ADR in `docs/adr/`, numbered from 0001, using the kit's template.

## Why
The cost is small and the record is what a reader, or a later session, needs.

## Consequences
ADRs are accepted in the PR that adds them. They are superseded by a new ADR, never rewritten.
