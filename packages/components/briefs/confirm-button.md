---
component: confirm-button
tag: pb-confirm-button
status: proposed
---

# Confirm button

A button that needs a second press to do something hard to undo, with no dialog.

## Seen in
Crapless `table/Panel.tsx`: "Leave" becomes "Tap again to leave" and the second tap sends `leave`. Chicago euchre has `leave` too (it gives up the seat; the server closes with 4002).

## Consumed by
Crapless players sheet, then the Chicago euchre page.

## Behaviour
- Wraps `pb-button` with the same `variant`, `disabled` and `loading`; it adds `confirm-label` ("Tap again to leave").
- First press: arms. The label changes to `confirm-label`, and the armed state is shown with a glyph and a changed outline, not colour alone.
- Second press while armed: fires `pb-confirm`. Nothing else fires an action.
- It disarms on blur, on Escape, and after a time-out (default 5 seconds, `timeout` attribute; 0 means never), and fires `pb-disarm` with a reason.
- The first press fires `pb-arm`, so an app can show a hint.
- Disarming never fires `pb-confirm`.
- It stays armed across a re-render of the label; the app cannot arm it from outside.

The question to settle at review: a variant of `pb-button` (`confirm` attribute) or its own element. A variant keeps one tag and one form story; its own element keeps `pb-button` free of timers. This brief proposes its own element, built on the button, so the button's "won't do" list (no confirm dialogs, no async handling) still holds.

## States
Idle, armed, disabled, loading; for each variant in light and dark.

## Keyboard
Enter and Space press, as a button. Escape disarms. Focus stays on the button on arm and disarm.

## Accessibility
- Arming and disarming are announced once through the announcer ("Tap again to leave", "Cancelled"), because a screen-reader user may not see the label change.
- The label change keeps the button's width (reserve the longer text), so layout does not jump.
- A time-out moves nothing and steals no focus.
- Under `prefers-reduced-motion` there is no animation on the time-out.

## Inside Crapless's SVG felt
No. It sits in the sheet.

## Won't do
- Open a dialog, a popover or an undo bar.
- Confirm by typing.
- Confirm for the app: it only reports `pb-confirm`.
- More than two steps.

## Stories
Arm then confirm; arm then wait; arm then blur; arm then Escape; disabled; loading; keyboard only; announcer text.

## Explored
Options to be drawn: label swap (as Crapless), a fill that drains during the time-out, an inline "Sure?" next to the button. Dan picks.
