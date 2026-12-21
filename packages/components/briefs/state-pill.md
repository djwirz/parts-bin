---
component: state-pill
tag: pb-state-pill
status: prototype
---

# State pill

The system's signature piece: one shared vocabulary of states, drawn the same way in every app.

## Seen in
holdfast-web (open, settled; live, reconnecting), respiratory-view (confirmed, provisional, unknown), token-keeper (healthy, needs re-auth), bid-storm (passed, failed), portfolio (a project's status).

## States
A closed set, grouped by what the state means rather than by colour. Each has a **tone** (`neutral`, `positive`, `caution`, `negative`, `pending`).

| Group | State | Label | Tone |
|---|---|---|---|
| Connection | `connecting` | Connecting | pending |
| | `live` | Live | positive |
| | `reconnecting` | Reconnecting | pending |
| | `offline` | Offline | negative |
| Lifecycle | `scheduled` | Scheduled | pending |
| | `open` | Open | positive |
| | `settled` | Settled | neutral |
| | `closed` | Closed | neutral |
| Confidence | `confirmed` | Confirmed | positive |
| | `provisional` | Provisional | caution |
| | `not-known` | Not known | neutral |
| Health | `healthy` | Healthy | positive |
| | `attention` | Needs attention | caution |
| | `failed` | Failed | negative |
| Neutral | `info` | (set by the app) | neutral |

`connecting` and `scheduled` were added after the first build, when an app had a state that was neither live nor reconnecting (a first connection) and one that was not yet open (a game or round that starts later). Both are `pending`. `connecting` is a dashed ring that turns slowly, so it differs from `reconnecting` (an open arc turning fast) without colour; it stops under reduced motion and the word still says it. `scheduled` is a ring with clock hands. Neither carries a time: when it starts is the app's text beside the pill.

## Rules
- **State is never carried by colour alone.** Every state has its own glyph shape and a text label. No two states share a glyph, so the set still reads in greyscale.
- **"Not known" is never drawn as zero.** It has a dashed outline, an en dash and the words "Not known". The pill has no numeric prop, so it cannot show 0.
- The label always shows. A short `label` override exists for `info` and for app wording, but it cannot replace the label of a state with fixed meaning.
- Colour comes only from tokens (`--pb-color-*`), with no hard-coded values. Needs `warn`, which tokens do not have yet.

## Keyboard
None: a pill is not interactive and takes no focus.

## Accessibility
- Text contrast of 4.5:1 against the pill's own background in light and dark, checked in tests like the tokens'.
- Exposed as plain text (`role="status"` is not used: announcing is the announcer's job). The glyph is `aria-hidden`; the label is the accessible text.
- `connecting` and `reconnecting` animate their glyph, which stops under `prefers-reduced-motion`.
- Forced-colours mode keeps the outline and glyph.

## Won't do
- A free colour prop, or per-app extra states (a new state is a brief change and a minor version).
- Numbers or counts.
- Click, dismiss or hover behaviour.
- An external icon set: glyphs are drawn inside the component.
- Announce changes itself (see the announcer).
- Freshness ("as of"), the dial or the card: separate components later.

## Stories
One per state, in light and dark; `not-known` beside `info`; a long-label case; reduced motion; forced colours.

## Explored
Explored 2026-12-16 on a design canvas, in the holdfast light and dark tokens. Dan picked the recommended option.

**Chosen: A, outlined.** A tone-coloured outline and a glyph on the surface, with the label in ordinary text colour. "Not known" is a dashed outline with an en dash.

Not chosen:
- **B, tinted:** a soft tone fill. Easier to spot in a list but leans more on colour.
- **C, marker:** no container, a tone underline. Fits inside a sentence; weak as a standalone badge.
- **D, solid tag:** a solid fill with inverse text. Loudest; shouts when most rows are "settled".

Settled in the build: the glyphs are drawn as SVG in `src/state-pill/states.ts` (one shape per state, checked by a test), and `warn` is `#8a5a00` light and `#f0c36a` dark (ADR 0012). The vocabulary table above was approved unchanged with this brief.
