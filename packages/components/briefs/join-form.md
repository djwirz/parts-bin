---
component: join-form
tag: pb-join-form
status: proposed
---

# Join form

The first screen of a table game: a name, a button to sit down, and a short line saying what the game is.

## Seen in
Crapless (`web/src/App.tsx`, `Join`). Chicago euchre will need the same screen, and its `hello` carries the same `name` (1 to 12 characters).

## Consumed by
Crapless (first adopter, replaces `Join`), then the Chicago euchre page. Holdfast has no equivalent.

## Behaviour
- Built from `pb-field` and `pb-button`; it adds only the rules below.
- One text input, label "Your name", `autocomplete="nickname"`, `maxlength` 12. The value is trimmed on submit.
- The submit button is disabled while the trimmed name is empty. The button label is set by the app ("Sit down").
- Name rule: 1 to 12 characters after trimming, no control characters. Both servers' `Name` type enforces the same rule, so the element carries it as one exported function, `isValidName`, which the future table protocol package can replace.
- Fires `pb-join` with `{ name }` (trimmed). It does not talk to a server.
- Slots: a heading, a line of text (Crapless: "Play money only. Nothing is sold and nothing can be won."), and an optional secondary action (Crapless: "How to play", a `quiet` button the app handles).
- `value` is settable, so the app can pre-fill the name it remembered.

## States
Empty (submit disabled), filled, at the 12-character limit, submitting (the app sets `loading`, which passes to the button), error (the app sets `error` text, shown under the field).

## Keyboard
Tab through name, then the buttons. Enter in the field submits when valid (the field brief already makes Enter submit its form). Enter on an empty name does nothing and keeps focus.

## Accessibility
- The input has a real label, not only a placeholder.
- A disabled submit is still explained: when the name is empty, the field's description says "Enter a name to sit down" (a disabled button cannot be read by a keyboard user on its own).
- An error is associated with the field and spoken once through the announcer.
- 44 by 44 px targets; contrast as in the button and field briefs.

## Inside Crapless's SVG felt
Not relevant: the join screen is plain HTML, outside the felt.

## Won't do
- Pick the table or the seat, take a table code, or sign in. There are no accounts in either game.
- Validate against a server (a taken name, say). The server decides.
- Remember the name: the app reads and writes its own storage.
- Show rules or open a dialog: the secondary action is the app's.

## Stories
Empty, filled, at the limit; a 13th typed character is not accepted; surrounding spaces trimmed on submit; Enter submits; disabled submit does not fire; pre-filled; error; loading; inside a `<form>`.

## Explored
Options to be drawn on a design canvas in the crapless and holdfast tokens (spec §6 step 2). Dan picks.
