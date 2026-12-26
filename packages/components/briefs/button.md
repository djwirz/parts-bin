---
component: button
tag: pb-button
status: adopted
---

# Button

## Seen in
Every app (spec §7).

## Behaviour
- Form-associated (`ElementInternals`), so `type="submit"` and `type="reset"` work inside a `<form>`, and `name`/`value` submit as a native button's do.
- `type`: `button` (default), `submit`, `reset`.
- `variant`: `primary`, `secondary`, `quiet`. Primary uses `action` and `action-text` where a theme defines them (felt-night, ADR 0015), else `accent` and `accent-text`.
- `disabled`: not focusable, not clickable, drawn dimmed with a pattern that is not colour alone (for example a dashed outline).
- `loading`: keeps its width, sets `aria-busy="true"`, ignores activation, and keeps the same label (the app announces progress through the announcer).
- Slots: the label (text), and an optional leading slot for an icon the app supplies.

## States
Default, hover, focus-visible, active, disabled, loading; for each variant, in light and dark.

## Keyboard
Tab focuses. Enter and Space activate (Space on key up, as native). A visible focus ring uses `--pb-color-focus`, 3:1 against the page.

## Accessibility
- Role button, name from its text; a missing name (icon only) warns in development.
- Target at least 44 by 44 CSS pixels.
- Text contrast 4.5:1 in every state and variant, checked in tests.
- Honours forced-colours mode and `prefers-reduced-motion`.

## Won't do
- Render a link: use an `<a>`.
- Toggle or menu buttons, button groups, split buttons.
- Icon-only buttons without an accessible name.
- Confirm dialogs, async handling or a spinner of its own beyond the `loading` state.
- Sizes beyond one default (a compact size is a follow-up if an app needs one).

## Stories
Every variant and state; inside a form (submit, reset); keyboard activation; disabled does not submit; loading keeps width.

## Explored
Explored 2026-12-16 on a design canvas, in the holdfast light and dark tokens. Dan picked the recommended option.

**Chosen: A, soft.** Radius 8, a 2px border; primary filled, secondary outlined, quiet underlined; disabled dashed; loading keeps its width.

Built as A. Spinner sits in the padding so a loading button keeps its width; dimming was dropped because it lowered text contrast (axe caught it).

Not chosen: **B, crisp** (radius 2, a 3px border): more technical, but the thick border makes the focus ring less distinct.
