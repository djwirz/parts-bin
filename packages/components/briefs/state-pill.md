---
component: state-pill
tag: pb-state-pill
status: proposed
---

# State pill

The system's signature piece: one shared vocabulary of states, drawn the same way in every app.

## Seen in
holdfast-web (open, settled; live, reconnecting), respiratory-view (confirmed, provisional, unknown), token-keeper (healthy, needs re-auth), bid-storm (passed, failed), portfolio (a project's status).

## States
A closed set, grouped by what the state means rather than by colour. Each has a **tone** (`neutral`, `positive`, `caution`, `negative`, `pending`).

| Group | State | Label | Tone |
|---|---|---|---|
| Connection | `live` | Live | positive |
| | `reconnecting` | Reconnecting | pending |
| | `offline` | Offline | negative |
| Lifecycle | `open` | Open | positive |
| | `settled` | Settled | neutral |
| | `closed` | Closed | neutral |
| Confidence | `confirmed` | Confirmed | positive |
| | `provisional` | Provisional | caution |
| | `not-known` | Not known | neutral |
| Health | `healthy` | Healthy | positive |
| | `attention` | Needs attention | caution |
| | `failed` | Failed | negative |
| Neutral | `info` | (set by the app) | neutral |

For Dan to decide at review: is each of `offline`, `closed` and `failed` needed now, and is anything missing?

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
- `reconnecting` animates its glyph, which stops under `prefers-reduced-motion`.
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
_Not yet: options and Dan's choice are recorded here after the explore step._
