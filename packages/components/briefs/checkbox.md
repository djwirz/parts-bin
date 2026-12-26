---
component: checkbox
tag: pb-checkbox
status: prototype
---

# Checkbox

A labelled tick for a form answer: a box you tick or untick, then submit.

## Seen in
rack-clock `src/ui/rc-app.ts` (read only): "Loser is back in line" and "Winner leaves" when a match is finished. A native checkbox 26 px square with the accent colour, in a 48 px row, an 18 px label. This is the look to keep.

## Consumed by
rack-clock (the two finish-match answers), later any form with a yes or no answer.

## Behaviour
- Form-associated (`ElementInternals`): `name` and `value` submit when ticked, nothing when not. Reset goes back to the markup's state; form restore works.
- Properties: `checked`, `disabled`, `name`, `value` (default `on`); the label is the default slot.
- Fires a cancelable `change` with `detail.checked` on a user toggle. It takes the new state unless the app calls `preventDefault()`.
- A real `<button role="checkbox">` inside, like `pb-switch`, so focus and Space are the browser's own.

## How it differs from the switch
A switch is a setting that takes effect at once and carries words "On" and "Off". A checkbox is an answer on a form that takes effect when the form is sent, and the tick is its state. Use the switch for "Pedantic mode", the checkbox for "Winner leaves".

## States
Unticked, ticked, disabled (both), focus-visible, long label that wraps; light and dark.

## Keyboard
Tab focuses. Space toggles, on key up. Enter does not toggle.

## Accessibility
- Name from the label.
- The row is 44 px high at least; the box is 26 px at least inside it, and the whole row is the target.
- Ticked is shown by a tick mark in the box, not colour alone; 3:1 for the box outline, 4.5:1 for text.
- Forced-colours mode keeps the outline and the tick.

## Inside Crapless's SVG felt
No.

## Won't do
- A mixed (indeterminate) state.
- Group several (a `fieldset` does that).
- Act at once on toggle (that is `pb-switch`).
- Persist the answer.

## Stories
Unticked, ticked, disabled, long label, keyboard, in a form (submits only when ticked, resets), refused by the app, a disabled fieldset.

## Explored
Explored 2026-12-26 on a design canvas, in the holdfast light, holdfast dark and crapless tokens and rack-clock's own palette. Dan took the recommended option.

**Chosen: A, rack-clock's own look.** A 26 px box with a 2 px outline and a tick, filled with the accent colour when ticked, in a row 44 px high at least with the label beside it. Disabled is dashed and muted, as the button's and switch's are; forced-colours mode keeps the outline and fills with the system highlight.

Not chosen: **B, a bordered row card with a round tick box** (the whole row shows the answer, but it takes more width and looks like a radio); **C, a plain outline square** (quietest, but the ticked state is a heavier outline and a tick only).

Built as A. Choices made in the build:
- The label is the default slot; the button is named by it (`aria-labelledby`).
- The box is `aria-hidden`; `aria-checked` carries the state.
- Not confirmed: a real screen reader's reading, and the forced-colours drawing (written to the spec, not looked at in a forced-colours browser).
