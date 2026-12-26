---
component: sheet
tag: pb-sheet
status: prototype
---

# Sheet

A panel over the page for the things around a game that are not the game: who is at the table, how to play. Only its body scrolls, and the way back is always in reach.

## Seen in
Crapless `table/Panel.tsx` (the players sheet: `role="dialog"`, a scrolling body, a "Back to the table" button that stays put) and `HowToPlay.tsx` (the rules).

## Consumed by
Crapless (players, rules), then the Chicago euchre page (players, rules, and the last hand's result).

## Behaviour
- Properties: `open`, `label` (the dialog name and the title), `placement` (`auto`, the default: `bottom` under 640 px wide and `side` above; or force one: `bottom`, `side`, `center`, `top` or `orientation`), `heading-level` (default 2), `close-label` (default "Close") and `hide-close`.
- Placements added for rack-clock (2026-12-26): `center` is a centred panel (up to 35 rem) at every width. `orientation` is the bottom sheet upright and the centred panel on its side (by `@media (orientation)`, not width). `top` is for a sheet with a text field: docked to the top edge and at most half the height, so an on-screen keyboard does not cover it; upright it is the full width, on its side a centred panel just below the top edge. `auto`, `bottom` and `side` draw exactly as before.
- `hide-close` leaves the close button out of the header (the title stays) for a sheet whose body has its own Close or Cancel, so the name is not on the page twice. The sheet's promise that the way back is always in reach then belongs to the app: put a way back in the `footer` slot. Escape and the backdrop still fire `pb-close`.
- A sheet that must not be dismissed: the app calls `preventDefault` on every `pb-close` (button, Escape, backdrop). It stays open on repeated Escape. Use it with `hide-close` and one action in the footer.
- A header with the title and a close action, a scrolling body, and a `footer` slot that stays visible (Crapless puts "Back to the table" there). Only the body scrolls.
- Open fires `pb-open`. Close is by the close button, Escape, or a press on the backdrop; each fires a cancelable `pb-close` with `detail.reason` (`button`, `escape` or `backdrop`) and the app can stop the close by calling `preventDefault`. Setting `open` false from the app fires a `pb-close` with reason `app`, after the fact and not cancelable. The sheet never closes itself without that event, so an app that does not listen sees no change: it must set `open` false when it has not refused.
- Built on the native `<dialog>` with `showModal()`, so the page behind is inert and focus is trapped by the browser. Honours `env(safe-area-inset-*)` for notches.
- Slots only: the sheet puts no content of its own in the body.

## States
Closed, open, with a long body (scrolls), with a short body, with and without a footer, `bottom`, `side`, `center`, `top` and `orientation`; with and without the close button; one the app refuses to close; light and dark; in the holdfast and crapless themes.

## Keyboard
On open, focus goes to the first focusable thing in the body, or to the title when there is none (a rules page). Tab wraps inside. Escape closes. On close, focus returns to the element that opened it.

## Accessibility
- `role="dialog"`, `aria-modal`, named by `label`.
- The title is a heading at a level the app can set.
- Contrast 4.5:1; focus rings 3:1.
- Opening does not announce the whole body, only the name.
- Scroll chaining is stopped so the page behind does not move.

## Inside Crapless's SVG felt
No. It sits over the felt, and the felt is made inert while it is open.

## Proved here
Crapless's own sheet was read as markup, not tried, so what it does is still unknown. This sheet's focus and Escape behaviour is proved in stories and in `visual/sheet.spec.ts` (real key presses in Chromium):
- On open, focus goes to the first control in the body, or to the title when there is none; on close it returns to the element that had it.
- Tab never reaches the page behind. At the last control it leaves the page for the browser's own controls and comes back to the first control: that is how a native modal dialog wraps, so "Tab wraps inside" is true of the page, not of the dialog alone. Not tried in Safari or Firefox.
- Escape sends `cancel` to the dialog. The sheet always stops that and asks the app through `pb-close`, so a refused close stays open even on repeated Escape (Chromium would otherwise close a dialog on a second Escape).
- The page behind does not scroll: `overflow: hidden` on the root while open, `overscroll-behavior: contain` on the body.

- `center`, `top` and `orientation` are proved by real viewports in `visual/sheet.spec.ts` (390x844 upright, 844x390 on its side). A real on-screen keyboard was not tried: `top` keeps the panel to half the height so it should clear one, but that is a size rule, not a measurement of the keyboard (the sheet does not read it, on purpose).
- A refused close stays open for the close button, three Escapes and a press on the backdrop (`CannotBeDismissed`; stories and `visual/sheet.spec.ts`).

## Won't do
- Stack sheets, or open one from another.
- Be a menu, a tooltip or a popover.
- Resize by dragging, or snap to heights.
- Hold state for the app (what is selected, which tab).
- Animate beyond a short slide that stops under `prefers-reduced-motion`.

## Stories
Open and close by each route; `center`, `top`, hidden close and a sheet that cannot be dismissed; focus in and out; Escape; backdrop; long body scrolls and the footer stays; short body; `side` and `bottom`; reduced motion; prevented close; a sheet over a React app (events).

## Explored
Explored 2026-12-20 on a design canvas, in the holdfast light, holdfast dark and crapless tokens. Dan picked the recommended option.

**Chosen: A, a bottom sheet with a grab bar** on a phone, which becomes a side panel on a wide screen (`placement="auto"`). The grab bar is a mark only: there is no dragging. The panel is the `<dialog>` itself, so a press on the dialog element is a press on the backdrop.

Not chosen: **B, a full-height side panel** at every width (covers most of a phone); **C, a centred dialog** (wastes the width of a phone for a long list). Both are still reachable: `placement="side"` gives B's drawing on any width.

Built as A. Choices made in the build:
- The backdrop is the page colour at 70%, from `--pb-color-bg`, so no colour is hard-coded.
- A body that scrolls and holds nothing focusable gets a tab stop of its own, so a rules page can be scrolled by keyboard; one with controls needs none.
- A press that starts inside the panel and ends on the backdrop (a drag) does not close it.
- Not done: the story "a sheet over a React app (events)". Nothing here uses React; the events are plain `CustomEvent`s, and the stories drive them as an app would. Lit inside React 19 forms remains untested.
- Not confirmed: Safari and Firefox (only Chromium ran); a real screen reader's reading of the dialog; the layout on a phone with a notch (`env(safe-area-inset-*)` is in the styles, never seen on a device).

### Amended 2026-12-26 for rack-clock
Dan picked A for all three on a design canvas (holdfast dark, the others follow the tokens): **center A** (header rule, 12 px-style `--pb-radius-md` corners), **top upright A** (no grab mark, since nothing drags), **top on its side A** (centred, a small gap under the top edge). Not chosen: a softer borderless centre card, a grab mark on the top sheet, a top sheet flush with the edge on its side. Additive only: existing placements and their baselines are unchanged. Not confirmed: Safari and Firefox, a phone with a notch for `top`, a real on-screen keyboard.
