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
- `size`: `default` (44 px) or `large` (48 px). Taller buttons are the app's call: `--pb-button-min-height`, `--pb-button-font-size` and `--pb-button-padding-x` tune one button, and the height is floored at 44 px so the touch-target rule cannot be weakened. rack-clock sets 56 and 72 px that way.
- `label`: the accessible name of an icon-only button, set as `aria-label` on the inner button. A button with no text is drawn square at its height.
- `disabled`: not focusable, not clickable, drawn dimmed with a pattern that is not colour alone (for example a dashed outline).
- `loading`: keeps its width, sets `aria-busy="true"`, ignores activation, and keeps the same label (the app announces progress through the announcer).
- Slots: the label (text), and an optional leading slot for an icon the app supplies.

## States
Default, hover, focus-visible, active, disabled, loading; for each variant, in light and dark.

## Keyboard
Tab focuses. Enter and Space activate (Space on key up, as native). A visible focus ring uses `--pb-color-focus`, 3:1 against the page.

## Accessibility
- Role button, name from its text, or from `label` for an icon-only button; an icon-only button with no `label` warns in development. A host `aria-label` does not count: it does not reach the inner `<button>`.
- Target at least 44 by 44 CSS pixels at every size, including a height set through the hooks.
- Text contrast 4.5:1 in every state and variant, checked in tests.
- Honours forced-colours mode and `prefers-reduced-motion`.

## Won't do
- Render a link: use an `<a>`.
- Toggle or menu buttons, button groups, split buttons.
- Icon-only buttons without an accessible name.
- A named size beyond `large` (56 and 72 px come from the hooks, not more values).
- Confirm dialogs, async handling or a spinner of its own beyond the `loading` state.
- A compact size (a follow-up if an app needs one).

## Stories
Every variant and state; the sizes (44, 48, and 56 and 72 through the hooks); icon-only named by `label`; inside a form (submit, reset); keyboard activation; disabled does not submit; loading keeps width.

## Explored
Explored 2026-12-16 on a design canvas, in the holdfast light and dark tokens. Dan picked the recommended option.

**Chosen: A, soft.** Radius 8, a 2px border; primary filled, secondary outlined, quiet underlined; disabled dashed; loading keeps its width.

Built as A. Spinner sits in the padding so a loading button keeps its width; dimming was dropped because it lowered text contrast (axe caught it).

Not chosen: **B, crisp** (radius 2, a 3px border): more technical, but the thick border makes the focus ring less distinct.

## Added for rack-clock (2026-12-26)
rack-clock's menu and sheets need 48 px buttons, a 56 px "won the rack" button, 72 px name buttons and an icon-only Menu button, so the single size and the "no icon-only" line were not enough.

Explored 2026-12-26 on a design canvas, in the felt-night tokens. Dan picked **A, the same soft look scaled**: radius stays 8, the 2px border stays, type grows with the button (16, 16, 18, 24 px for 44, 48, 56 and 72) and the padding a little (24, 24, 28, 32 px), and an icon-only button is a square at its height. Not chosen: **B, radius grows with the button** (8, 8, 10, 14).

Not put to Dan, so these follow the plan's recommendations: one `large` size plus the `--pb-button-*` hooks rather than named sizes for 56 and 72 (a short list of values and no way to go below 44 px), and `label` rather than `name` for the icon-only name (`name` is the form name; `pb-chip` already uses `label`).

Found while building: a host `aria-label` never named the inner button, yet the development warning accepted it, so an icon-only `pb-button` could pass the warning and be unnamed to a screen reader. The warning now looks for `label`.
