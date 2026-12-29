---
component: chip
tag: pb-chip
status: prototype
---

# Chip and chip strip

Two pieces in one brief: `pb-chip`, a thumb-sized button that holds a short word, and `pb-chip-strip`, a labelled group that lays chips out and keeps a trailing add slot in reach. Both are built in `src/chip/`.

## Seen in
- **rack-clock** (`src/ui/rc-queue.ts`): the "who is next" strip. A label ("NEXT"), one chip per person, a circled chip (dashed outline) for someone marked, a round "+" to add a name, and "Nobody waiting" when the list is empty. One scrolling row in landscape; in portrait the label takes its own line, chips wrap and the strip scrolls inside itself.
- **rack-clock** (`src/ui/rc-name-sheet.ts`): a wrapping row of "recent initials" chips; a tap saves that name.

## Consumed by
rack-clock (slice 9). The pieces know nothing of games, queues or people: the app supplies the words and decides what a tap means. Chicago euchre could use them for a list of seats or names.

## Behaviour
**`pb-chip`**
- A real `<button type="button">` in its shadow root (focus delegated), so the keyboard and activation are the browser's. Not form-associated: a chip never submits or resets; `disabled` is its only state property.
- `look`: `filled` (default), `circled`, `add`.
- Default slot: the text. One line, ellipsis when long, with a maximum width; the full text stays in the accessible name.
- `circled`: a dashed outline. The accessible name is the text plus ", circled" (so "AV, circled"); `circled-text` lets the app change that word.
- `add`: a plus shape and no text. It needs `label` (its accessible name, such as "Add a name to the line"); without one it warns once in development, as `pb-button` does.
- `label` on any chip replaces the accessible name.
- The name follows the live text: a chip whose text is edited in place (a list rerendered into the same chips) updates its name without being replaced (fixed in 0.19.1; before that only adding or removing nodes did).
- It fires nothing of its own: a tap is a native `click`, which the app handles.

**`pb-chip-strip`**
- `label`: the visible words ("NEXT"), also the group's name unless the app sets `aria-label`.
- `empty-text`: shown when no chips are slotted ("Nobody waiting"); it sits in the reading order, so it is read as well as seen.
- `wrap`: `auto` (default: one row that scrolls along in landscape; label on its own line, chips wrap and the strip scrolls inside itself in portrait), `row`, `wrap`.
- `--pb-chip-strip-max`: the tallest the strip grows when it wraps (the app sets `30dvh`, or more on a first screen).
- Slots: the default slot holds the chips; the `add` slot is last, and stays in view at the end of a scrolling row.
- Honours the device's safe-area insets.
- It fires nothing: events from chips bubble as ordinary `click`s, and the app tells them apart. **Decided 2026-12-26: plain `click`, not named `chip-tap` / `chip-add` events.** The app tells chips apart by the element it put there (its own `data-id`, or the `add` slot), and named events would put a game's words into a generic component. rack-clock maps `click` to its own `chip-tap` and `chip-add` in its adoption.

## States
Chip: each look; hover, focus-visible, active, disabled; long text; one or two characters; light, dark and crapless. Strip: empty; one chip; many chips (scrolling along, and wrapping with an inner scroll); with and without the add slot; both orientations.

## Keyboard
Tab moves through the chips and the add chip in reading order. Enter and Space activate a chip. When the strip overflows its scroll area is reachable by keyboard (arrow keys scroll it), and a focused chip is scrolled into view. A visible focus ring uses `--pb-color-focus`.

## Accessibility
- Chips are buttons named from their text; "circled" is said in words, never by the outline alone, and the dashed outline is there so the state is not colour alone.
- The strip is `role="group"`, named by its label.
- Target at least 44 by 44 CSS pixels (48 to keep rack-clock's look).
- Text 4.5:1 and outlines 3:1 against the surface in every look, checked in tests; forced-colours mode and reduced motion are honoured (nothing animates).
- Changes to the list are the app's to announce through `pb-announcer`.

## Won't do
- Know people, queues, sign-up lists, turns or what "circled" means.
- Select, toggle, remove (no close button), reorder or drag chips; no chip input or tags field.
- Name its own events; the app listens for `click`.
- Sort, filter or limit the list.
- Show a count or "+3 more" overflow.
- Menus or popovers on a chip.

## Stories
Every look; long text and ellipsis; disabled; a strip empty, with one chip, with twelve; both orientations; the add slot; keyboard (Tab, Enter, Space, scrolling); light, dark and crapless.

## Explored
Explored 2026-12-26 on a design canvas, drawn in rack-clock's palette, each option as an upright wrapping strip, a landscape scrolling row and an empty strip. Dan chose option **A** (the recommended one).

**Chosen: A, today's look.** A filled pill (radius full, 48 px), a 3 px dashed outline for circled, a round outlined plus. rack-clock keeps its look, so adoption changes nothing a person sees.

Not chosen:
- **B, squarer with a labelled add chip:** a solid ring and a dot for circled, a "+ Add" chip. Stronger contrast, but a visible change from today.
- **C, compact tags:** a 36 px tag inside a 48 px target, a small ring mark for circled. Fits more per row; the mark is small on a phone.

Built as A. Choices made in the build:
- The chip draws only from tokens (`accent`, `accent-text`, `muted`, `focus`, `radius-pill`, spacing); the rack-clock look comes from its theme, not from the component. Filled uses the accent fill, circled the accent outline, so a theme must keep both at 3:1 against the strip's surface.
- `--pb-chip-max` (default 11em) and `--pb-chip-font-size` tune the chip; `--pb-chip-strip-bg` and `--pb-chip-strip-max` tune the strip. The add chip is sticky at the end of a scrolling row, over the chips going by, using the strip's background.
- The strip's scroll area takes focus (`tabindex=0`) only while its content overflows.
- A chip with no text and no `label` warns once, as `pb-button` does.
- The accessible-name rules are pure and tested (`chipName`, `showsEmpty`) in `test/chip.test.ts`. Scrolling, wrapping and the empty text are checked in the stories.
- Not confirmed: a real screen reader's reading of the group and the scroll area; iOS Safari's `dvh` and safe-area behaviour on a rail; the look inside the future rack-clock theme.
