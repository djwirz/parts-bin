---
component: freshness
tag: pb-freshness
status: proposed
---

# Freshness

A wrapper that says how old what is inside it is, and marks it as old when it is, without making it unreadable.

## Seen in
- **token-keeper** (`receiver/templates/status.html`, `receiver/handler.py`): when an account needs re-auth, the body of the card is `opacity: .5` with the line "Last known data, as of 5 minutes ago". The age is written on the server (`_ago`). The repo is archived.
- **respiratory-view** (`app/src/lastSync.ts`, `App.tsx`): a sentence per inhaler, "Last sync: 2026-12-10 (3 days before the record ends)…", or "Last sync not reported." Its provisional days are not this component's: they are cells of the strip and `pb-grid` draws them.
- **holdfast-web** (`src/hooks.ts`, `src/pill.ts`): the stream is `connecting`, `live`, `reconnecting` or `gone`. The page shows it as a pill only. The price and countdown caption themselves when stale; the bid history and the result do not.

## Consumed by
respiratory-view (the last-sync line and its region), holdfast-web (the history and the result while reconnecting), token-keeper (the stale snapshot; archived, so shown in stories only).

## Behaviour
- Properties: `as-of` (an ISO string or milliseconds, or none), `state` (`fresh`, `stale`, `reconnecting`, `offline`), `stale-after` (seconds: once older than this the element is `stale` by itself), `label` (the app's words, default "Last known"), `age-text` (an age the app already wrote, such as token-keeper's "5 minutes ago", used as given with no client clock), `now` (an injected clock for stories and tests, as in `pb-countdown`).
- Slots: the default slot holds the content; a `caption` slot holds the app's own words and stays in the page without script.
- The age comes from one exported, tested pure function, `formatAge(ms)`: coarse words (minutes, hours, days), recomputed about once a minute, never a second count.
- A change of state is said once through the page's `pb-announcer`, never on the first draw and never when a reconnect replays. Ticks are never spoken.
- It does not fetch, refresh or decide what counts as stale for an app: the app sets `stale-after`.

## States
Fresh (no claim, or a quiet "as of" when asked); stale; reconnecting; offline; **not known** (no `as-of`: "Not known when this was last updated", never "0 seconds ago", and the content is shown without a claim); connecting; the same wrapped around a list, a sentence and a panel body; wrapped around something that already captions itself (the nested case); 360 px; light, dark and the crapless theme.

## Keyboard
None. It takes no focus, and what is inside keeps its own tab stops. Content that is stale is still reachable and still works unless the app disables it.

## Accessibility
- The caption is real text and is the region's description, so it is read with the content (inside the shadow tree, as `pb-live-price` does).
- Dimming is never the only sign: the words say it.
- Text contrast of 4.5:1 **including in the stale state**. This is the open question: `opacity: .5`, as token-keeper does today, drops text below 4.5:1, and slotted content is the app's, so the wrapper cannot recolour it. The explore step settles how to show "old" without fading the text.
- Forced colours keep the outline and the words.

## Reduced motion
No fade between fresh and stale: the change is applied at once.

## 360 px
The caption wraps under the content and nothing has a fixed width.

## Inside an SVG tree
A custom element does not render inside an SVG tree (spec §9), so it cannot sit inside a drawing. It wraps the HTML around a chart.

## Won't do
- Fetch, refresh or retry data.
- Decide an app's thresholds, or hide or replace the content.
- Format absolute dates (the app's own `<time>`).
- Announce per tick.
- Hide the captions of the pieces inside it. Rule: wrap regions that have no stale caption of their own (a history, a result, a panel body). `pb-live-price` and `pb-countdown` already say it; wrapping them says it twice.
- Bring a new colour or tone. Expected: none; if the explore picks a look that needs one, it is an ADR and a tokens release first.

## Stories
Each state; not known; `age-text` from the server; a clock that moves a fresh region to stale; nested over a self-captioned piece; around a list, a sentence and a panel body; 360 px; reduced motion; light, dark and crapless.

## Explored
Pending. The explore step draws three looks in holdfast light, holdfast dark and crapless at 360 px, within existing tokens:
- **A:** a caption line under dimmed content (token-keeper's, made contrast-safe).
- **B:** content kept at full contrast inside a dashed outline, with a caption bar above ("Last known, as of 5 minutes ago"). Recommended: it cannot fail contrast.
- **C:** a small "as of" chip at the corner, with the content muted only by inheritance.
