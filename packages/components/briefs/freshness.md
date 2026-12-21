---
component: freshness
tag: pb-freshness
status: prototype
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

Explored 2026-12-21 on a design canvas, in the holdfast light, holdfast dark and crapless themes at 360 px, each in fresh, aging and stale. Dan picked look **B**, the recommended one.

**Chosen: B, a dashed outline with a caption bar.** The content stays at full contrast inside a dashed outline, with a bar above it: "Last known, as of 3 days ago". Aging (`show-age`) is a solid thin outline and a quiet "As of 4 minutes ago". Fresh draws nothing. It cannot fail text contrast because it never touches the content's colour. Measured on the canvas, token-keeper's `opacity: .5` gives 3.31:1 in holdfast light and 3.87:1 in crapless (it passes, at 4.58:1, in holdfast dark).

Not chosen:

- **A, a caption under muted content:** contrast-safe by recolouring slotted content to the muted token, but the wrapper would have to recolour content it does not own, and the change from fresh to stale is quiet.
- **C, a corner chip with the content muted by inheritance:** the smallest footprint, but it floats over the content's heading and staleness is uneven (anything with its own colour stays bright).

Rules that follow from B:

- **The wrapper never sets the content's colour or opacity.** A story checks that the content's computed colour is the same fresh and stale.
- **Old is more than colour.** The words, a clock mark and the dashed outline, which forced-colours mode keeps as a `CanvasText` border. The bar is the text colour on the `line` token, so there is no new tone.
- **`fresh` makes no claim.** No bar, no outline. `show-age` asks for the quiet "As of" form. `connecting` is a quiet bar saying "Connecting…".
- **No age is "not known".** With neither `as-of` nor `age-text`, a stale caption says "Last known, age not known" and a fresh one asked to show its age says "Not known when this was last updated". Never "0 seconds ago".
- **Wrap only regions with no caption of their own.** A story draws the nested case over `pb-live-price` so the double caption can be seen; it is a rule for the app, not something the element detects.
- **A change of state is said once**, as "This may be out of date", "Reconnecting: this may be out of date", "Offline: this may be out of date" and "Up to date"; not on the first look, not for a first connection (`connecting` to anything), and not for a repeat of the same state. The age is looked at again about once a minute and is never spoken.
- **The app's own caption** in the `caption` slot replaces the generated words and still sits in the bar.

Built as B. Choices made in the build:

- `formatAge`, `effectiveState`, `ageWords`, `freshnessCaption`, `isOld`, `announcement` are exported (reading an instant is the countdown's `parseInstant`) and tested in `test/freshness.test.ts`.
- `now` is an injected clock; set, the element does not tick, so a story or test moves time by setting it.
- No animation exists, so reduced motion needs nothing: a change of state is applied at once.
- Not confirmed: adoption in any app (none yet); a real screen reader's reading of the group and its description (a manual VoiceOver check is still to do); the crapless theme beyond the canvas (the workshop draws light and dark).
