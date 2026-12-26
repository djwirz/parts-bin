---
component: choice-group
tag: pb-choice-group
status: prototype
---

# Choice group

One answer out of two to four short options, chosen by name, with every option in view.

## Seen in
rack-clock `src/ui/rc-match-setup.ts` (read only): "Show who breaks" (Not shown, Alternate, Winner breaks, Loser breaks) and "Who breaks the first rack" (the two players' names). Both are `aria-pressed` buttons in a two-column grid, so a screen reader hears four unrelated toggles, not one question, and the arrow keys do nothing.

## Consumed by
rack-clock (break rule, first breaker), later any form with a small fixed answer.

## Behaviour
- `pb-choice-group` holds `pb-choice` children. A `pb-choice` has a `value` and its label as the default slot. The group's `legend` is a slot (the question).
- Properties on the group: `value` (the chosen choice's value, or empty for none), `name`, `disabled`. A `pb-choice` may also be `disabled`.
- Form-associated (`ElementInternals`): submits `name` and the chosen `value`, nothing when none is chosen. Reset goes back to the markup's choice.
- Fires a cancelable `change` with `detail.value` on a user choice. It takes the new value unless the app calls `preventDefault()`.
- Two to four options. More is a `select`, not this; the group warns in development and does nothing special beyond four.
- Options sit in a row when they fit and wrap to a grid of equal cells when they do not (rack-clock's four long labels are two by two).

## States
No choice, one chosen, disabled (group or single choice), focus-visible, with a long label, two options and four; light and dark.

## Keyboard
Radio-group rules. One tab stop: the chosen choice, or the first when none is chosen. Arrow keys (left/up previous, right/down next) move focus and choose, wrapping at the ends, skipping disabled choices. Home and End go to the first and last. Space chooses the focused choice. Enter does not.

## Accessibility
- `role="radiogroup"` named by the legend; each choice `role="radio"` with `aria-checked`, roving `tabindex`.
- 44 px high at least, and 44 px wide.
- The chosen choice is shown by a mark (a tick) and a heavier weight, not colour alone; 4.5:1 for text, 3:1 for the outline.
- Forced-colours mode keeps the outline and the mark.

## Inside Crapless's SVG felt
No.

## Won't do
- Multiple choice (that is a row of `pb-checkbox`).
- Be a tab bar or navigation.
- More than four options.
- Persist the answer, or know what the options mean.

## Stories
No choice, chosen, disabled, long labels (wrapping), keyboard (arrows, wrap, skip disabled), in a form (submits the value, resets), refused by the app.

## Explored
Explored 2026-12-26 on a design canvas, in the holdfast light, holdfast dark and crapless tokens and rack-clock's own palette. Dan took the recommended option.

**Chosen: A, a joined bar with a tick.** Equal cells on a hairline inside one outlined bar, each 44 px high at least; the chosen cell is filled with the accent colour, bold, and carries a tick. Cells wrap into rows of equal width when they do not fit (rack-clock's four labels sit two by two). Disabled cells are muted; forced-colours mode keeps the outline and uses the system highlight for the chosen cell.

Not chosen: **B, separate pills** (reads as a filter row, and the chosen pill is a fill alone); **C, stacked radio rows** (the clearest as a form, but four rows of height).

Built as A. Choices made in the build:
- **Children, not an `options` property.** The options are `pb-choice` children of the group, so a label can be any inline content and the app's template stays the source of truth; the group reads them and sets their state. The cost is one more tag, `pb-choice`, which is exported too.
- The host of each `pb-choice` is the radio (`role="radio"` through `ElementInternals`), and the group is the radiogroup, named by the `legend` slot. The roving tab stop is the group's job.
- Arrows choose as they move, as native radios do; an app that refuses the change with `preventDefault()` keeps the value and the focus where they were.
- The cells' background is `--pb-color-bg`; on a surface of another colour, set it on the group's page background.
- Not confirmed: a real screen reader's reading, and the forced-colours drawing.
