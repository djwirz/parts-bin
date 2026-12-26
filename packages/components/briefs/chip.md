---
component: chip
tag: pb-chip
status: proposed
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
- Form-associated button, like `pb-button` (`ElementInternals`; `disabled`, `type`, `name`, `value`).
- `look`: `filled` (default), `circled`, `add`.
- Default slot: the text. One line, ellipsis when long, with a maximum width; the full text stays in the accessible name.
- `circled`: a dashed outline. The accessible name is the text plus ", circled" (so "AV, circled"); `circled-text` lets the app change that word.
- `add`: a plus shape and no text. It needs `label` (its accessible name, such as "Add a name to the line"); without one it warns once in development, as `pb-button` does.
- `label` on any chip replaces the accessible name.
- It fires nothing of its own: a tap is a native `click`, which the app handles.

**`pb-chip-strip`**
- `label`: the visible words ("NEXT"), also the group's name unless the app sets `aria-label`.
- `empty-text`: shown when no chips are slotted ("Nobody waiting"); it sits in the reading order, so it is read as well as seen.
- `wrap`: `auto` (default: one row that scrolls along in landscape; label on its own line, chips wrap and the strip scrolls inside itself in portrait), `row`, `wrap`.
- `--pb-chip-strip-max`: the tallest the strip grows when it wraps (the app sets `30dvh`, or more on a first screen).
- Slots: the default slot holds the chips; the `add` slot is last, and stays in view at the end of a scrolling row.
- Honours the device's safe-area insets.
- It fires nothing: events from chips bubble as ordinary `click`s, and the app tells them apart.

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
Not yet explored. The canvas (rack-clock's current look as option A, plus two alternatives) is next; Dan picks.
