---
component: switch
tag: pb-switch
status: proposed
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
- Fires `change` with the new state on a user toggle. It does not change by itself when the app refuses it: `checked` is the app's to set, so a server that answers "no" leaves the switch where it was. A `pending` attribute shows a busy state while the app waits and ignores presses.
- The state is always shown as words as well as a thumb position: "On" and "Off".

The question to settle at review: `role="switch"` with `aria-checked`, or a button with `aria-pressed` as today. A switch says "setting"; a pressed button says "mode toggle". This brief proposes `role="switch"`, because pedantic mode is a setting the player keeps, and says so in the stories.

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
Options to be drawn: track and thumb, a labelled text toggle ("On | Off"). Dan picks.
