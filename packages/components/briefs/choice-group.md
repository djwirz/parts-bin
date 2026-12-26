---
component: choice-group
tag: pb-choice-group
status: proposed
---

# Choice group

A short row or grid of buttons of which one is chosen, all visible at once.

## Seen in
- **rack-clock** (`src/ui/rc-match-setup.ts`): "Show who breaks" (four choices, two to a row) and "Who breaks the first rack" (two names); buttons with `aria-pressed` in a `role="group"`. `src/ui/rc-match.ts` marks the first breaker the same way.
- **rack-tournaments** (`src/ui/header.ts`): the "View as" toggle, Player or Director, with `aria-pressed`.

rack-clock's spec (slice 9) asks for it by this name.

## Consumed by
rack-clock, rack-tournaments.

## Behaviour
- The app gives a label, the choices (value and text) and the chosen value. A change fires one event with the new value.
- Exactly one is chosen, or none before the first choice.
- A button that does something at once (rack-clock's "Up, Circle, Left") is not a choice and stays a button.

## States
Nothing chosen, one chosen, disabled, long labels, two to four choices, 360 px, light and dark.

## Keyboard
Open: a radio group (one tab stop, arrows move and choose), or toggle buttons as both apps have today (each a tab stop).

## Accessibility
- The group has a name. The chosen one is exposed to assistive technology and marked by more than colour.
- 44 by 44 px targets; text contrast 4.5:1.

## Options
- Semantics: native radios inside, `role="radiogroup"`, or `aria-pressed` buttons.
- Layout: one joined row, separate buttons that wrap, or a fixed number per row.
- Form association, as `pb-switch` has, or not.

## Won't do
- Choose more than one.
- Be tabs or page navigation.
- Be a long list: that is a `<select>`.

## Stories
Each state; keyboard; long labels; 360 px.

## Explored
Not explored yet. The look is Dan's to pick from the options above.
