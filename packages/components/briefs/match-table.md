---
component: match-table
tag: pb-match-table
status: prototype
---

# Match table

The live scoring surface for one race between two sides: a big half per side with the score and a button to give that side the rack, the race, who breaks, and what happens next once someone has won. One table shared by two hosts: rack-clock (alone, on the rail) and rack-tournaments (an async match in a tournament). Pure presentation: the hosts compute the score, the winner and the break with `@djwirzz/pool-match`, and this draws what they give it and says what the player pressed.

Not [match](match.md): that is a read-only card for a bracket slot ("who plays whom, how it stands"). This is the table you score on. They may share nothing.

## Seen in
- **rack-clock** (`src/ui/rc-match.ts` and `rc-ball.ts`, read for this brief and not copied): a three-column table in landscape (player, middle, player) and two halves over a middle strip in portrait. Each half is a ball with the name on its patch, the rack count as the biggest number on the screen, and a 56 px button "<name> won the rack". The middle says "Race to N", "Rack k", "<name> breaks", and, when someone has won, "Provisional: <name> wins 7–3" and a note that the other player confirms in the tournament app. A menu holds undo, first break, back and end match; the clock owns those.
- **rack-tournaments** (`src/ui/match.ts`): today draws its own table for the same job. ADR 0011 there decides one look and one table, fed by two hosts.

## Consumed by
rack-clock (slice 9f, replacing `rc-match`) and rack-tournaments (replacing `src/ui/match.ts`), after the release. Neither adopts in this change.

## Behaviour
**Properties** (a host sets them as properties; the booleans and numbers also work as attributes):

| Property | Attribute | Type | Meaning |
| --- | --- | --- | --- |
| `sides` | none | `[{ id: string; name: string }, { id: string; name: string }]` | The two sides, left then right (top then bottom in portrait). Ids are the host's; names are shown as given. |
| `score` | none | `[number, number]` | Racks won by each side, in `sides` order. |
| `raceTo` | `race-to` | number | The race length, shown as "Race to N". |
| `status` | `status` | `inProgress` \| `provisional` \| `confirmed` | `inProgress`: racks may be given. `provisional`: someone has won, not yet agreed. `confirmed`: final. Anything else reads as `inProgress`. |
| `winner` | `winner` | side id \| null | The winning side once there is one. Ignored unless status is `provisional` or `confirmed`. |
| `breaker` | `breaker` | side id \| null | Who breaks the next rack; shown while `inProgress`. Absent: nothing shown. |
| `canScore` | none | array of side ids | Which sides' buttons are live. Empty: the table is read-only (a spectator, the other player's phone). The clock passes both ids; a tournament page passes the sides this person may score for. |
| `canUndo` | `can-undo` | boolean | Show "Undo last rack" while `inProgress` or `provisional`. |
| `canConfirm` | `can-confirm` | boolean | Show "Confirm result" while `provisional`. |
| `canDispute` | `can-dispute` | boolean | Show "Dispute" while `provisional`. |
| `busy` | `busy` | boolean | The host is working: every button is disabled and says it is busy. |
| `layout` | `layout` | `auto` \| `landscape` \| `portrait` | `auto` (default) follows the screen orientation. |
| `label` | `label` | string | The table's accessible name. Default "Match". |

**Events** (all `bubbles` and `composed`, nothing else is sent):

| Event | `detail` | When |
| --- | --- | --- |
| `pb-rack-won` | `{ side: string }` (the side id) | A live "won the rack" button was pressed. |
| `pb-undo` | none | "Undo last rack" was pressed. |
| `pb-confirm` | none | "Confirm result" was pressed. |
| `pb-dispute` | none | "Dispute" was pressed. |

A disabled, busy or hidden button sends nothing. The component never changes its own `score`, `status` or `winner`: the host hears the event, does the sum, and sets the new props.

**Slots:**
- `band`: a header across the top for the host (round, opponent, race length). Drawn only when something is in it; styled by the `--pb-color-mode-band*` tokens, so under `data-mode="tournament"` (ADR 0017) it is the navy band with an accent edge, and with no mode it is a plain surface strip.
- `footer`: below the table, for the host's own tools (a director's controls, a note). Nothing is drawn around it.

**Parts:** `table`, `half` (each side), `ball`, `score`, `won` (the button), `middle`, `result`, `actions`, `band`, `footer`.

**Layout.** Landscape: three columns, side, middle, side, filling its box (the clock gives it the screen). Portrait: the two halves side by side over the middle. The host gives the height; the sizes follow the box with `clamp()`, as `rc-match` does. The ball is a `pb-ball` (suit plain) with the name on its patch; the full name is also written as text under it, so a name too long for the patch is still readable.

**The middle** says: "Race to N"; while `inProgress`, "Rack k" (the racks played so far plus one, a count, not a rule) and "<name> breaks"; once there is a winner, "Provisional: <name> wins 7–3" or "Final: <name> wins 7–3", with a glyph (a check) as well as the words. The score is shown "winner–loser".

**It does not decide:** whether a rack may be given, who won, who breaks, whether the race is over or what a dispute does. The host gives `status`, `winner` and `canScore`, and the component draws and reports.

## States
In progress at 0–0, mid-match, hammer-hill (one rack from the race); breaker shown and absent; each side the only live one; read-only; busy; provisional with confirm and dispute; provisional read-only; confirmed; undo shown and hidden; long and emoji names; empty band, filled band, tournament-mode band; landscape and portrait; narrow phone (320 px) and wide; felt-night in default and tournament mode, and the other themes in light and dark; forced colours; reduced motion (there is none).

## Keyboard
- Every action is a `pb-button`: Tab goes through them in reading order (left side, right side, undo, confirm, dispute), Enter and Space press, focus is the theme's ring. Nothing is a gesture; nothing needs a long press or a swipe.
- A disabled button leaves the tab order (as a native disabled button does); the score stays readable.

## Accessibility
- **Targets:** every button is at least 56 px tall and 56 px wide (`--pb-button-min-height: 56px`; the buttons in the middle too), with the space between them at least 8 px.
- **Live region:** a visually hidden `role="status"` region (always in the DOM, so the first change is read) says the score when it changes: "DJW 3, Sam 2. Race to 7." and, at the end, "Provisional result: DJW wins 7 to 3." It speaks on change only, not on load, and says the whole line each time (it does not say which button was pressed; the host's own `pb-announcer` can).
- **Names:** the table is a `role="group"` named by `label`; each half is a group named "<name>, <score> racks"; the buttons say "<name> won the rack" in full. The big digits are `aria-hidden` because the group name and the live region already carry the number.
- The winner is said in words and a glyph, not only by a tint. The breaker is said in words ("Sam breaks"), not by a mark.
- Text on the table meets 4.5:1 (`text`, `muted` on `bg`/`surface`); the accent text on the surface and the band meet 4.5:1 in both modes (ADR 0017 tests it).
- Forced colours: borders and the winner's glyph stay; nothing is carried by background alone.
- Reduced motion: nothing moves.

## Won't do
- **Rules.** No race, break rule, win, undo or dispute logic; the hosts use `@djwirzz/pool-match`.
- **Storage, networking, a clock or a ring.** No shot clock, queue or timer; the ball here is plain and has no ring.
- **Menus.** The clock's menu (first break, end match, back) and a tournament director's tools are the host's, in the `footer` slot or its own sheet.
- **Names.** It does not check, shorten or clean names; the app does.
- **A tournament.** It knows nothing of rounds, opponents, brackets or who the viewer is. The band is a slot, and the mode is a token layer, not a prop.
- **Draw a second palette.** Tournament mode changes the accent and the band only.
- **Apply an event.** It never updates its own props.

## Stories
Each state above; landscape and portrait; the band filled (default mode and tournament mode); the footer filled; long and emoji names; hammer-hill; read-only; busy; provisional (with and without confirm); confirmed; felt-night, holdfast and crapless; the live region's text asserted in a play function; events asserted for each button, and nothing for a disabled one.

## Explored
**Decided here, not on a design canvas:** the look is rack-clock's `rc-match` as it is (Dan's decision of 2026-12-28 in rack-tournaments ADR 0011: one look, felt-night everywhere), so there are no rival looks to choose between. What was decided and is open to change:

- **One element, or `pb-match-half` plus a layout? One.** The two halves share the score line, the live region, the race, the breaker, the status and the winner, and both hosts hand the same object to both. Splitting would put those four things in a parent anyway and make every host assemble it; the clock's table and the tournament's page differ only in layout, which the one element switches on orientation (and on `layout`). The cost is a larger single element, kept in check by the size budget and by `part`s for the app that needs to restyle a half. A `pb-match-half` can be pulled out later without a break if a third host needs a different arrangement.
- **The break and result text are in the middle,** as in `rc-match`, so both hosts say the same words. The clock's note ("the other player confirms in the tournament app") is the host's, in the `footer` slot.
- **Buttons are `pb-button`,** not a table-only button: one set of focus, disabled and busy rules, sized up to 56 px through its hook. The primary "won the rack" uses `action` where the theme has it (felt-night: the dark green), exactly as the clock looks today.
- **The tournament accent and band:** [ADR 0017](../../../docs/adr/0017-tournament-mode-on-felt-night.md) (periwinkle `#9fb8ff`, a navy band with an accent edge), picked from contrast numbers; Dan has not seen them on a canvas. Confirm or swap.
- **Not confirmed:** a real screen reader's reading of the live region on iOS and Android; the table on a real phone in a bar; the clock's name patches at 12+ characters inside this layout (the same `pb-ball` fit rules apply).
