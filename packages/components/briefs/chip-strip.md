---
component: chip-strip
tag: pb-chip-strip
status: proposed
---

# Chip strip

A labelled strip of name chips, in order, with a button to add one.

## Seen in
**rack-clock** (`src/ui/rc-queue.ts`): "Sign up" before the first game and "Next" after it. A chip opens that person for editing; a circled person has a dashed outline and "circled" in the accessible name; "+" adds a name. It scrolls sideways in landscape and wraps in portrait. rack-clock's spec (slice 9) asks for "`pb-chip` with a chip strip".

Not this: Crapless's betting chips (drawn in SVG), and the bracket-engine demo's "Withdraw a player" chips, which are toggles.

## Consumed by
rack-clock.

## Behaviour
- The app gives the label, the people (key, name, a mark such as "circled" with its words) and the text for an empty strip.
- Pressing a chip fires an event with its key; "+" fires another.
- It keeps the order it is given. It does not move, add or remove anyone itself.

## States
Empty, one, many, a marked chip, a long name (cut short), wrapped, scrolled; light and dark.

## Keyboard
Open: every chip a tab stop (as today), or one tab stop with arrow keys.

## Accessibility
- A named group. A mark is in the accessible name and drawn by shape, not only colour.
- Chips and "+" at least 44 px.

## Options
- One component (`pb-chip-strip`), or a `pb-chip` that a strip lays out.
- Overflow: scroll, wrap, or by orientation as rack-clock does.

## Won't do
- Queue rules.
- Drag to reorder.
- Draw a betting chip.

## Stories
Each state; portrait and landscape widths.

## Explored
Not explored yet. rack-clock's spec says to keep its look; which variant that means here is Dan's to pick.
