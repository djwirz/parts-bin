---
component: confirm-button
tag: pb-confirm-button
status: prototype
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

Settled at review (2026-12-20): its own element, built on `pb-button`, not a variant. A variant would keep one tag and one form story, but the button's "won't do" list (no confirm dialogs, no async handling) and its freedom from timers would go. The one change to `pb-button` is `part="button"` on its inner button, so the armed outline can be drawn from outside without a second set of variant styles.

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
Explored 2026-12-20 on a design canvas, in the holdfast light, holdfast dark and crapless tokens. Dan picked the recommended option.

**Chosen: A, label swap (as Crapless).** The label becomes `confirm-label` with a warning triangle, drawn as a double line (the border plus an inner ring) in the warn colour on the surface colour. Both labels share one grid cell, so the button keeps the width of the longer and does not jump; the hidden one is `visibility: hidden`, so it is not in the accessibility tree.

Not chosen: **B, a fill that drains** during the time-out (more motion to keep calm under `prefers-reduced-motion`, and a second thing to read); **C, an inline "Sure?"** beside the button (the layout shifts, and the note can sit far from the thumb).

Built as A. Choices made in the build:
- Clicks are not passed on: an app listens for `pb-confirm`, so a `click` listener never mistakes the arming press for a confirm.
- Escape is stopped and its default prevented while armed (it cancels the arming only, so it does not also close a sheet; the browser's own `cancel` for a modal dialog needs the default prevented) and goes on when idle.
- Arming and disarming are said through the page's `pb-announcer` when there is one; with none, through a live region of its own, so the change is never silent and never said twice.
- Becoming `disabled` or `loading` disarms it (reason `disabled`). A confirm resets it without a `pb-disarm`.
- The `armed` state is an attribute set by the element and a read-only property; setting the attribute from outside does nothing.
- Not confirmed: a screen reader's own reading of the swap (the stories test the announcer text and the accessibility tree, not a real screen reader). Safari does not focus a button on click, so there arming ends by time-out or Escape rather than by blur.
