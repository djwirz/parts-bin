---
component: match
tag: pb-match
status: proposed
---

# Match

One match between two sides: who, how long, and how it stands.

## Seen in
- **bracket-engine** demo (`demo/main.ts`): a card with the match id and "first to N", two seats, the winner tinted and bold, the loser struck through, "Winner of …" for an empty seat, "Not needed" and "Win by forfeit". A seat is a button that records a win or takes it back.
- **rack-tournaments** (`src/ui/tournaments.ts`): the Bracket tab draws the two slots in a bordered box; the Matches tab writes "A vs B · round · first to N · status". Read-only today.

How rounds are laid out around the cards differs between the two and is not part of this brief (`docs/census.md`, D1).

## Consumed by
rack-tournaments; the bracket-engine demo if it gains a bundler or an import map.

## Behaviour
- The app gives two sides (name or placeholder words, winner or not), a caption and a status in words.
- Read-only unless the app asks for pressable sides; then a press fires an event with the side and the app decides what it means.
- It knows nothing about brackets, seeds or engines.

## States
Waiting on both sides, one side known, ready, won, forfeit, not needed, long names; light and dark.

## Keyboard
None when read-only. Pressable sides are buttons.

## Accessibility
- The winner is said in words or a glyph, not only tint or weight.
- Pressable sides say what a press will do.

## Options
- Pressable sides now, or read-only until an app needs more. rack-tournaments plans typed final scores, not tapping a winner.
- Scores per side, once an app reports them.
- Built on `pb-panel`, or its own box.

## Won't do
- Lay out a bracket or draw connector lines.
- Decide a winner or keep results.

## Stories
Each state, read-only and pressable.

## Explored
Not explored yet. The look is Dan's to pick from the options above.
