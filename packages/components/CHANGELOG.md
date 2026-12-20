# @djwirzz/components

## 0.3.0

### Minor Changes

- 606430f: Add `pb-sheet`: a modal panel over the page (a native dialog) with a title, a scrolling body and a footer slot that stays in view; a bottom sheet on a phone and a side panel on a wide screen. Close by button, Escape or backdrop through a cancelable `pb-close`.
- a2c650c: Add `pb-switch`: an on/off setting with a label and a description, `role="switch"`, form-associated, with a cancelable `change` event and a `pending` state.

## 0.2.0

### Minor Changes

- 4ec556e: Add `pb-confirm-button`: a button that needs a second press, built on `pb-button`, which gains `part="button"` on its inner button. It fires `pb-arm`, `pb-confirm` and `pb-disarm`, and says arming and disarming through the page's `pb-announcer`.

## 0.1.3

### Patch Changes

- Updated dependencies [9a789a1]
  - @djwirzz/tokens@0.3.0

## 0.1.2

### Patch Changes

- 31deddb: Fix: pressing Enter in a field now submits its form.

## 0.1.1

### Patch Changes

- 1213b72: Add a README with usage for each component.

## 0.1.0

### Minor Changes

- 57af5bc: First release: the state pill, announcer, button and field.
