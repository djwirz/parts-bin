---
component: field
tag: pb-field
status: adopted
---

# Field

A single-line text field with its label, hint and error.

## Seen in
Every app that has a form (spec §7); moonclock repeats a label, value and slider nine times.

## Behaviour
- Form-associated (`ElementInternals`): the value submits with its form, `name`, `required`, `disabled`, `readonly` and form reset work as for a native input.
- Attributes: `label` (required), `hint`, `error`, `type` (`text`, `email`, `number`, `search`, `password`, `tel`, `url`), `label-hidden`, `inputmode`, `autocomplete`, `autocapitalize` (`none`, `sentences`, `words`, `characters`), `enterkeyhint` (`enter`, `done`, `go`, `next`, `previous`, `search`, `send`), `value`, `placeholder` (as a hint only, never a label).
- The error comes from the app (`error`) or from constraint validation, shown after the field is first left or its form submitted, not while typing.
- Emits native `input` and `change` events.
- `focus()` on the element focuses the input (the shadow root delegates focus), so an app can focus a field when its sheet opens.
- Enter in the input submits the form, with validation, unless the keydown was handled.
- The field never sets `maxlength` of its own. An app that cuts length itself (rack-clock's `cleanName`, 20 visible characters) is not cut first by the field; `maxlength` stays an opt-in attribute.

## States
Empty, filled, focus, hover, disabled, read-only, required, hint, error; in light and dark.

## Keyboard
Tab focuses the input; clicking the label focuses it. Typing, selection and the browser's own shortcuts are untouched.

## Accessibility
- The label is always present and associated with the input (no floating or placeholder labels). It is visible, unless `label-hidden` hides it visually for a field whose purpose the control beside it makes clear (a name box in a sheet titled "Add player"); it is still the input's label and still names it. `label` is required either way: an empty one warns once in development.
- Hint, description and error are linked with `aria-describedby`; an invalid field sets `aria-invalid="true"`. An error is also text with an icon, not only a red border.
- The error is not announced by the field itself; the app can pass it to the announcer, and a submit with errors moves focus to the first invalid field.
- Target at least 44 pixels high; text and border contrast checked against the tokens.
- Known shadow DOM pitfalls (label click, form submission, autofill, password managers) are covered by interaction tests; browser autofill and password-manager behaviour is checked by hand once, in the PR that builds it, and recorded.

## Won't do
- Range, select, textarea, checkbox or radio (follow-ups: the range field is in the spec's list).
- Masks, formatting, currency or validation rules beyond the native ones.
- Floating labels, prefix and suffix adornments, a clear button.
- Hold third-party widgets: Stripe's card field is a slice 4 question.

## Stories
Every state; inside a form (submit includes the value, reset clears it, required blocks submit); label click focuses; error linked to the input.

## Explored
Explored 2026-12-16 on a design canvas, in the holdfast light and dark tokens. Dan picked the recommended option.

**Chosen: A, boxed.** The label above a bordered box; hint and error below the box, the error with a glyph; focus ring from the focus token; disabled dashed.

Built as A. The field wraps a native input inside its shadow root, with the label, hint and error in the same root so the `aria-describedby` links resolve.

Not chosen: **B, underlined** (a bottom rule only): lighter on the page, but the edit area is less obvious.

## Added after the first build (housekeeping, 2026-12-20)
- **`description` slot.** An id on the page cannot point into a shadow root, so an app cannot link its own text to the input with `aria-describedby`. The slot takes the app's words (for example a sentence with a link in it), shown under the box with the `hint` and linked to the input by the field itself. Chosen over a `describedby` property, which cannot work across the shadow boundary, and over only documenting the limit.
- **`action` slot.** A button beside a field with a hint sat low: in a flex row aligned to the end it lines up with the bottom of the whole field (measured 26 px below the box). A control in the `action` slot is on the same row as the box, so it stays level whatever the notes below. The default look is unchanged.
- Not confirmed: how a screen reader reads a description made of slotted nodes with links in them.

## Added for rack-clock (2026-12-26)
rack-clock's name box has an `aria-label` and no visible label, wants the phone keyboard in capitals with a Done key, and focuses the box when its sheet opens.

No canvas: a hidden label adds no look, since the box is the same and the label is the standard visually-hidden clip. Not put to Dan; the plan's recommendation.

- **`label-hidden`** instead of allowing an empty `label`, so the input always has a real `<label>` (it names the input, label click still works for anyone who finds it, and a missing label still warns).
- **`autocapitalize` and `enterkeyhint`** are passed to the input, and a value the browser does not know is dropped.
- **`focus()` and Enter-to-submit** were already true (`delegatesFocus`, the keydown handler); they are now stated here and have stories.
- Not confirmed: a real phone's keyboard with `autocapitalize="characters"` and `enterkeyhint="done"`, which the stories can only check as attributes.
