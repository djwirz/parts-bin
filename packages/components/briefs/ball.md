---
component: ball
tag: pb-ball
status: prototype
---

# Ball

A ball with a suit and a name on a patch. The name shrinks to fit the patch. It knows nothing about the game it sits in.

## Seen in
- **rack-clock** (`src/ui/rc-ball.ts`, read for this brief and not copied): the 8-ball scoreboard shows each player as a ball, `solid`, `stripe` or `plain` (the suit says which group a player has, or none yet), with their name where the number would be on a white patch. The text size and patch width change with the length of the name, and past 12 characters the text is squeezed to fit. It also draws a shot-clock ring and a red glow; those are not part of this component (see "Won't do").

## Consumed by
rack-clock (slice 9, "Adoption 3, ball and ring"), which replaces `rc-ball`. Nothing else yet. Crapless and euchre have seats, not balls.

## Behaviour
- Properties: `name` (the text on the patch) and `suit` (`plain`, `solid` or `stripe`; anything else is `plain`).
- It fills the box its parent gives it and stays round: the host is `display: inline-block`, `aspect-ratio: 1`, `width: 100%`, so the app sets the size, as it does for `rc-ball`.
- It draws its own SVG inside its shadow root.
- **Fitting the name is its own job.** `graphemes(name)` counts what a reader sees as one character, with `Intl.Segmenter` (a family emoji or a letter with its accent is one, not four), and falls back to `Array.from` where `Intl.Segmenter` is missing. `fitName(count)` returns the font size, the patch width and whether to squeeze the text to the patch. Both are pure, exported and tested. Nothing is imported from an app; an app's own name rule (length, characters) stays in the app.
- The name is trimmed and runs of spaces are collapsed for drawing only. It is not cut off or ended with an ellipsis: a longer name gets a smaller size and then a squeeze, down to a floor that stays readable at 64 px.
- **A place for a ring, and no ring.** An unnamed `ring` slot sits over the ball in the same box, above it, ignores pointer events and is empty by default, so an app (and later `pb-dial`) can lay a ring over it. The disc leaves a margin for a ring of about 3 units at the edge of the 100-unit box, so a ring is not clipped. `part="ball"` is the disc and `part="patch"` the patch.
- It changes nothing itself and fires nothing.

## States
Each suit; a name of one, two, three, six, twelve and twenty-plus characters; an emoji and a letter with a combining accent; an empty name (no patch, only the suit); sizes from 24 to 160 px; light, dark and the crapless theme; forced colours; the `ring` slot filled with a plain ring.

## Keyboard
None. It is not interactive and takes no focus. An app that makes a ball a button wraps it.

## Accessibility
- `role="img"` with `aria-label` set to the name and the suit: "DJW, solid". The suit is said in words (`solid`, `stripe`, `plain`), because that is what the picture carries. An empty name reads "Ball, solid".
- The label keeps the name as the app gave it, not the trimmed text.
- Solid and stripe differ in shape, a filled disc against a band across a white disc, and plain is a darker disc with an outline, so no suit is told by colour alone.
- The patch and the ink on it reach 4.5:1; the ball against the surface reaches 3:1.
- A ring or glow an app puts in the `ring` slot is never the only carrier of what it shows (the app says the time left in words, as `pb-dial` requires).

## Reduced motion
There is no motion, so nothing for `prefers-reduced-motion` to switch off.

## Colours
All from tokens, none free. New tokens the felt-night theme is asked for (names only; this brief does not edit `@djwirzz/tokens`):

| Token | Used for |
| --- | --- |
| `color.ball.solid` | the lit end of the solid's shading |
| `color.ball.solid-shade` | the dark end of the solid's shading |
| `color.ball.stripe` | the stripe band |
| `color.ball.plain` | the plain disc |
| `color.ball.plain-line` | the plain disc's outline |
| `color.ball.patch` | the patch (and the stripe's white ground) |
| `color.ball.ink` | the name |

Until they exist, each falls back to a token every theme has: `ok` for the solid's lit end and the stripe band (the dark end is `ok` mixed 40% toward black), `text` mixed 14% into `surface` for the plain disc with `muted` as its outline, and the card tokens `card-surface` and `card-ink` for the patch and its ink. The holdfast and crapless themes draw a usable ball with no new token.

## Won't do
- Draw the shot-clock ring, a track, a low colour or a red glow, or take `ring` or `alarm` properties. The ring is `pb-dial`'s job, laid over the ball in the `ring` slot; whether the dial can do it is a separate spike.
- Know a game: whose turn it is, who has which group, which ball is on, a score. The app maps its state to `suit` and `name`.
- Show a number, a pocket, a rack or a table.
- Be pressed, dragged or focused.
- Check, shorten or clean a name; the app does that.
- Import code from an app, or draw outside its own box.

## Stories
Each suit; names of every length, with an emoji and a combining accent; empty; sizes; the `ring` slot with a plain ring; light, dark and crapless; forced colours.

## Explored
Explored 2026-12-26 on a design canvas, each look in a felt-night palette (rack-clock's own greens), holdfast light and crapless, with every suit, names of 1, 3, 5, 10 and 19 characters, sizes 28 to 96 px and a ring laid over the ball. Dan picked look **A**, the recommended one.

**Chosen: A, rack-clock as it is.** A radial-shaded solid, a flat band across a white disc for the stripe, an outlined plain disc and a pill patch. It keeps the look the scoreboard has now, so adopting it changes nothing the players see.

Not chosen:
- **B, flat with a highlight:** flat fills and a highlight arc. One token fewer (no second shade for the solid) and cheaper to theme, but a visible change to a look that works.
- **C, a larger patch:** a rounded-rectangle patch with bigger text. The most readable for long names, and the least like a ball.

Built as A. Choices made in the build:
- rack-clock's text rule is not steady: three characters get size 22, four get 29 and five get 23 (`70 / (n * 0.6)` with no cap). Here the size is 28 up to two characters, at most 22 from three, and it never grows with the name. A four-character name is drawn smaller than in rack-clock; adoption should expect that.
- The patch is 56 wide up to two characters, then 64, 72 and 88 from five on (rack-clock's grows by a formula that is not steady either, and reaches 92). Past twelve characters the text is squeezed to the patch.
- Graphemes are counted with `Intl.Segmenter` by `graphemeCount`; where it is missing, by code points.
- Not confirmed: a real screen reader's reading of the image label; the felt-night theme's `color.ball.*` tokens, which are not in `@djwirzz/tokens` yet; `pb-dial` laid over the ball (the ring spike), which the `ring` slot only makes room for. `pb-dial` draws its ring at radius 38 of its box, not at the edge, so laid straight over a ball it would sit on the patch: the spike has to decide how the two line up (a size or inset on the dial, or a ring of its own).
