---
component: amount-stepper
tag: pb-amount-stepper
status: prototype
---

# Amount stepper

An amount that goes up and down in the steps and between the limits a server sends.

## Seen in
- Crapless `web/src/amounts.ts`: for a bet spot the server sends `amount`, `step`, `low`, `high` and `removable`. `raised(spot, chip)` and `lowered(spot, chip)` are pure, tested and return the new total or `null`.
- Holdfast bid increments (spec §7, "bid-increment chips" as a fun candidate): the same shape.

## Consumed by
Crapless (the chips on the felt are SVG and stay; the stepper is for the HTML side of a bet), Holdfast's bid form. A first adopter in Crapless is not certain: its bet controls are drawn in the felt. The brief names Holdfast's bid form as the sure consumer, and Crapless's `amounts.ts` as the source of the tested rules.

## Behaviour
- Properties: `value`, `step`, `min`, `max`, `removable`, `chips` (a list of increments the app offers, for example 1, 5, 25), `label`, `disabled`.
- Rules, from `amounts.ts` and kept as exported pure functions in the package (`raise`, `lower`), with the same tests:
  - raising by a chip rounds up to the next step, then is clamped between `min` and `max`; it returns nothing if that is not above the current value;
  - lowering rounds down to a step; below `min` it goes to 0 when `removable`; when not, it stops at `min` (see the amendment below).
- Buttons for minus and plus, one per chip when `chips` is set. A button that would do nothing is disabled, with the reason as its description ("At the limit of 500").
- Fires `change` with `{ value, delta }` on a user action. The value shown is the app's: a refusal by the server leaves it where it was.
- The value is formatted by the app (`display`), not by the element.

## States
Within limits, at the minimum, at the maximum, zero and removable, zero and not removable, disabled, pending; chips and no chips; light and dark.

## Keyboard
Arrow Up and Down step by `step`; Page Up and Down by the largest chip; Home and End go to `min` and `max`. Tab reaches the buttons. Hold repeats are not provided (a press is one step).

## Accessibility
- A group labelled by `label` with the value exposed as the text of a `role="spinbutton"` (`aria-valuenow`, `aria-valuemin`, `aria-valuemax`).
- 44 by 44 px buttons.
- Each change is announced once with the new total.
- Settled at review (2026-12-20): disabled buttons stay focusable. A button that would do nothing is `aria-disabled="true"`, not `disabled`, and points at its reason with `aria-describedby`; a press on it does nothing. Native `disabled` removes a button from the tab order and hides the reason from a keyboard user, which is the thing the reason is for.

## Inside Crapless's SVG felt
No: chips, dice and the puck are drawn inside the felt's SVG, where a custom element does not render (spec §9). This is the HTML control only. A Lit chip for HTML use would be a second drawing, not a move, and is not briefed here.

## Won't do
- Draw a chip, a die or the felt.
- Know the game's rules for what a bet may be: the server sends step and limits.
- Accept typed amounts (a typed field is `pb-field`).
- Currency, locale or rounding rules beyond the step.

## Stories
`raise` and `lower` from `amounts.test.ts` as unit tests; within limits; at each end; removable and not; with chips; keyboard; refused change; announcer.

## Explored
Explored 2026-12-20 on a design canvas, in the holdfast light, holdfast dark and crapless tokens. Dan picked the recommended option.

**Chosen: A, minus and plus around the number.** Large − and + (44 px) step by `step`; when `chips` is set, a second row has the minus chips on the left (largest first, so the smallest sits next to the number's side) and the plus chips on the right. A button that would do nothing is dashed and muted, as a disabled `pb-button` is.

Not chosen: **B, one row of chip buttons** (six buttons and the number in one line wrap badly on a phone and bury the number); **C, a slider with detents** (quick for large jumps, but exact steps need the number beside it, a bet from 6 to 498 in sixes has eighty detents, and a thumb is a small target).

Built as A. Choices made in the build:
- `raise` and `lower` are exported from `amounts.ts`, ported from Crapless's `raised` and `lowered`, and `amounts.test.ts` is ported with the same cases (the settlement-text tests are Crapless's own and not ported). One addition: a step that is not a positive number answers null instead of dividing by 0.
- The element never changes its own `value`. A press fires `change` with `{ value, delta }`; the app sets `value` when it accepts, and a refusal leaves the number where it was. The rule for "would do nothing": the answer is null or equals the current value.
- The number is a `role="spinbutton"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-valuetext` (the app's `display`). It takes Arrow Up and Down by `step`, Page Up and Down by the largest chip (or the step), Home and End to `min` and `max`. Keys do nothing while `disabled` or `pending`.
- The buttons are the element's own, not `pb-button`: `pb-button` is native `disabled` only, and a description cannot reach into its shadow tree (an `aria-describedby` id does not cross a shadow boundary). They match its look. A chip equal to the step is left out of the chip row, since the main buttons already do it.
- A new total (from the app, whoever caused it) is said once, with the label, through the page's `pb-announcer` or a live region of its own. The first draw is not said.
- `pending` is the app waiting for the server: every button is blocked with the reason "Waiting for the table", and the group is `aria-busy`.
- `removable` is read as Crapless reads it: when false, nothing can be lowered at all, not only below the minimum.
- Not confirmed: Crapless's HTML bet controls (no consumer exists yet; the felt stays SVG); Holdfast's bid form; a real screen reader's reading of the spinbutton inside a group; the crapless theme.

## Amendment, 2026-12-26: a non-removable amount lowers to `min`
Found by rack-clock's menu adoption: a shot clock from 30 s to 5 min in 15 s steps, never 0. This replaces the build choice above that `removable` false means nothing can be lowered (as Crapless reads it); no app used that reading yet.
- `removable` false: lowering rounds down to a step and stops at `min` (a big chip is held at `min`), never 0. The minus is `aria-disabled` at `min` with "At the limit of {min}"; the plus is blocked at `max`. `removable` true is unchanged. Closed changes (no `min` or `max`) still lower nothing.
- New `display-min` and `display-max`, formatted by the app like `display`, used only in the hint ("Between 30 s and 5 min") and the limit reasons. Unset, the raw numbers show as before.
- Look: no change by design. Not removable amounts above `min` now show enabled minus buttons (a state, not a style), so the `WithChips` baselines change.
