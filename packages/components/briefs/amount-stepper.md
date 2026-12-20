---
component: amount-stepper
tag: pb-amount-stepper
status: proposed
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
  - lowering rounds down to a step; below `min` it goes to 0 only when `removable`, otherwise nothing.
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
- Disabled buttons stay focusable for their reason? Open question for review: native disabled removes them from the tab order, which hides the reason from a keyboard user.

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
Options to be drawn: minus and plus around a number, a row of chip buttons, a slider with detents. Dan picks.
