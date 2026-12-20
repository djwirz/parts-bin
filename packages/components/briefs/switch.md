---
component: switch
tag: pb-switch
status: prototype
---

# Switch

A setting that is on or off, with a name and a line saying what it does.

## Seen in
Crapless `table/Panel.tsx`: "Pedantic mode: on" is a button with `aria-pressed` and a small description under the label.

## Consumed by
Crapless (pedantic mode), later any app that gets a settings screen.

## Behaviour
- Form-associated (`ElementInternals`): `name` and `value` submit when on, nothing when off, like a checkbox.
- Properties: `checked`, `disabled`, `label` (a slot), `description` (a slot, in Crapless: "Place 2, 3, 11, 12 from 5, with the 1 chip").
- Fires a cancelable `change` with `detail.checked` (the new state) on a user toggle. It takes the new state unless the app calls `preventDefault()`; then it stays where it was, `checked` is the app's to set, and a server that answers "no" leaves the switch alone. A `pending` attribute shows a busy state while the app waits and ignores presses.
- The state is always shown as words as well as a thumb position: "On" and "Off".

Settled at review (2026-12-20): `role="switch"` with `aria-checked`, not a button with `aria-pressed` as Crapless has today. A switch says "setting"; a pressed button says "mode toggle", and pedantic mode is a setting the player keeps. It is a real `<button role="switch">` inside, so focus and Space on key up are the browser's own; Enter is stopped, because a switch is not toggled by Enter.

## States
Off, on, disabled, pending, focus-visible; in light and dark; with and without description.

## Keyboard
Tab focuses. Space toggles (on key up, as native). Enter does not toggle.

## Accessibility
- Name from the label, description via `aria-describedby`.
- 44 by 44 px target for the whole row.
- State is not colour alone: the words, and a thumb position with an on and off mark.
- Contrast 4.5:1 for text, 3:1 for the track and thumb against the page.
- Forced-colours mode keeps the track outline and thumb.

## Inside Crapless's SVG felt
No. It sits in the sheet.

## Won't do
- Be a three-state or mixed switch.
- Confirm (see `pb-confirm-button`).
- Persist the setting.
- A tri-pane segmented control: a separate brief if wanted.

## Stories
Off, on, disabled, pending; keyboard; in a form (submits only when on); refused by the app; with a long description.

## Explored
Explored 2026-12-20 on a design canvas, in the holdfast light, holdfast dark and crapless tokens. Dan picked the recommended option.

**Chosen: A, track and thumb with words.** A 48 by 28 track with a thumb that carries a mark (a tick when on, a dash when off, a spinner while pending), and "On" or "Off" in words at the end of the row. The whole row is the button, 44 px high at least. On fills the track with the accent colour; disabled is dashed, as the button's is, and keeps its on or off place; forced-colours mode keeps the track outline and the thumb.

Not chosen: **B, a text toggle (On | Off)** (clear as words, but it reads as a mode picker, not a setting); **C, a checkbox-style row** (a box with a tick looks like a form field to tick, not a thing that takes effect at once).

Built as A. Choices made in the build:
- The label is the default slot and the description the `description` slot; the button is named by the label (`aria-labelledby`) and described by the description. The words "On" and "Off" are `aria-hidden`, since `aria-checked` says it.
- A switch that the app refuses (`preventDefault()` on `change`) stays put; the stories cover refusal, an answer that comes later, a form (submits only when on, resets to its markup state) and a disabled fieldset.
- Not confirmed: a real screen reader's reading of the name and description (the stories check the wiring, and axe passes); the forced-colours drawing was written to the spec and not looked at in a forced-colours browser.
