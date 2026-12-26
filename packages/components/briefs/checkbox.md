---
component: checkbox
tag: pb-checkbox
status: proposed
---

# Checkbox

A tick box with its label: an answer that counts when the form or question is sent.

## Seen in
- **rack-clock** (`src/ui/rc-app.ts`, the "Who won?" sheet): "Loser is back in line" and "Winner leaves".
- **rack-tournaments** (`src/ui/create.ts`, `src/ui/settings.ts`): "Play a third-place match", "Hide my number from other players".
- **bracket-engine** demo: "Third-place match", "Grand-final reset".

rack-clock's spec (slice 9) asks for it. A setting that takes effect at once is `pb-switch`, not this.

## Consumed by
rack-clock, rack-tournaments. The demo page has no bundler and is not a sure consumer.

## Behaviour
- Form-associated like a native checkbox: `name`, `value`, `checked`, `disabled`, `required`, form reset.
- The label is slotted. Pressing anywhere on the row toggles it.
- Emits `change`.

## States
Unticked, ticked, disabled, focus-visible, with a description, a long label; light and dark.

## Keyboard
Tab focuses; Space toggles.

## Accessibility
- A native checkbox role, named by the label and described by any description.
- The row is at least 44 px high. Ticked is a shape, not only a colour.

## Options
- A native `<input type="checkbox">` inside, or a drawn box over one.
- No element at all: the apps' native inputs with a shared stylesheet or tokens. `field.md` leaves checkbox as a follow-up, so this is still open.

## Won't do
- A mixed (indeterminate) state.
- A group with "select all".
- Be a switch.

## Stories
Each state; in a form; in a fieldset.

## Explored
Not explored yet. The look is Dan's to pick from the options above.
