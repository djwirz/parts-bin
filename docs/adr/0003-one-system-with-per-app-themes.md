# ADR-0003: One system with per-app themes, from DTCG tokens

- Status: accepted
- Date: 2026-12-13

## Context
The apps have their own characters (crapless is a felt table) but repeat the same parts. holdfast-ex serves Holdfast's page from a pinned commit (its ADR 0011), so the two look identical.

## Options considered
1. One look everywhere: simplest; flattens apps that should feel different.
2. Shared components and spacing, per-app colour and type: a little more token structure.
3. A separate design per app: nothing really shared.

For the source format: Design Tokens Community Group JSON (stable 2025.10) built by Style Dictionary, or hand-written CSS variables (less tooling, but one output only).

## Decision
Components and spacing are shared and each app themes colour and type; tokens are written in the DTCG format and built by Style Dictionary into CSS variables and a Tailwind theme. Holdfast and holdfast-ex are one page with two themes: a build setting gives the Elixir deployment its own accent and label.

## Why
It shares what is tedious to repeat and keeps what makes each app itself. A standard format lets one source feed both plain CSS and Tailwind.

## Consequences
Every component is checked in more than one theme and in light and dark. The Holdfast theme setting changes no HTTP or SSE contract.
