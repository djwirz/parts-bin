---
component: sheet
tag: pb-sheet
status: proposed
---

# Sheet

A panel over the page for the things around a game that are not the game: who is at the table, how to play. Only its body scrolls, and the way back is always in reach.

## Seen in
Crapless `table/Panel.tsx` (the players sheet: `role="dialog"`, a scrolling body, a "Back to the table" button that stays put) and `HowToPlay.tsx` (the rules).

## Consumed by
Crapless (players, rules), then the Chicago euchre page (players, rules, and the last hand's result).

## Behaviour
- Properties: `open`, `label` (the dialog name), `placement` (`bottom` on a phone, `side` on a wide screen).
- A header with the title and a close action, a scrolling body, and a `footer` slot that stays visible (Crapless puts "Back to the table" there). Only the body scrolls.
- Open and close fire `pb-open` and `pb-close`. Close is by the close button, Escape, or a press on the backdrop; the app can stop the close by calling `preventDefault` on `pb-close`.
- Built on the native `<dialog>` with `showModal()`, so the page behind is inert and focus is trapped by the browser. Honours `env(safe-area-inset-*)` for notches.
- Slots only: the sheet puts no content of its own in the body.

## States
Closed, open, with a long body (scrolls), with a short body, with and without a footer, `bottom` and `side`; light and dark; in the holdfast and crapless themes.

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

## Not confirmed
Crapless's own sheet was read as markup, not tried: whether it traps focus or restores it is unknown. This brief asks for both, and a story proves them here.

## Won't do
- Stack sheets, or open one from another.
- Be a menu, a tooltip or a popover.
- Resize by dragging, or snap to heights.
- Hold state for the app (what is selected, which tab).
- Animate beyond a short slide that stops under `prefers-reduced-motion`.

## Stories
Open and close by each route; focus in and out; Escape; backdrop; long body scrolls and the footer stays; short body; `side` and `bottom`; reduced motion; prevented close; a sheet over a React app (events).

## Explored
Options to be drawn: bottom sheet with a grab bar, full-height panel, centred dialog. Dan picks.
