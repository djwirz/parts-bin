# Component briefs

One file per component, written before anything is built (spec §6, step 1). A brief says what the component is for, its states, its keyboard behaviour, its accessibility, and what it will not do. Briefs are reviewed and changed here, in pull requests.

Each brief starts with a `status` of `proposed`, `prototype`, `stable` or `adopted` (spec §6). The workshop will show it.

Briefs were approved and options explored on 2026-12-16; each brief records the choice under "Explored". The workshop, the gates and the builds have followed; the table under "Pieces for the games" lists the game pieces.

**Built:** the components are in `@djwirzz/components`. The status in each table is the `status` in the brief's own front matter: the state pill, announcer, button and field are `adopted`; bid history, match and panel are `proposed`; every other brief is `prototype`. None is `stable`.

| Component                           | Tag                 | Status                    |
| ----------------------------------- | ------------------- | ------------------------- |
| [State pill](state-pill.md)         | `pb-state-pill`     | adopted                   |
| [Announcer](announcer.md)           | `pb-announcer`      | adopted                   |
| [Button](button.md)                 | `pb-button`         | adopted                   |
| [Field](field.md)                   | `pb-field`          | adopted                   |
| [Confirm button](confirm-button.md) | `pb-confirm-button` | prototype (option chosen) |
| [Switch](switch.md)                 | `pb-switch`         | prototype (option chosen) |
| [Sheet](sheet.md)                   | `pb-sheet`          | prototype (option chosen) |
| [Join form](join-form.md)           | `pb-join-form`      | prototype (option chosen) |
| [Invite link](invite-link.md)       | `pb-invite-link`    | prototype (option chosen) |
| [Status banner](status-banner.md)   | `pb-status-banner`  | prototype (option chosen) |
| [Seat](seat.md)                     | `pb-seat`           | prototype (option chosen) |
| [Score row](score-row.md)           | `pb-score-row`      | prototype (option chosen) |
| [Amount stepper](amount-stepper.md) | `pb-amount-stepper` | prototype (option chosen) |
| [Card](card.md)                     | `pb-card`           | prototype (option chosen) |
| [Hand](hand.md)                     | `pb-hand`           | prototype (option chosen) |
| [Trick](trick.md)                   | `pb-trick`          | prototype (option chosen) |
| [Seat ring](seat-ring.md)           | `pb-seat-ring`      | prototype (option chosen) |
| [Score board](score-board.md)       | `pb-score-board`    | prototype (option chosen) |
| [Grid](grid.md)                     | `pb-grid`           | prototype (option chosen) |
| [Countdown](countdown.md)           | `pb-countdown`      | prototype (option chosen) |
| [Live price](live-price.md)         | `pb-live-price`     | prototype (option chosen) |
| [Dial](dial.md)                     | `pb-dial`           | prototype (option chosen) |
| [Bid picker](bid-picker.md)         | `pb-bid-picker`     | prototype (option chosen) |
| [Freshness](freshness.md)           | `pb-freshness`      | prototype (option chosen) |
| [Ball](ball.md)                     | `pb-ball`           | prototype (option chosen) |
| [Ring](ring.md)                     | `pb-ring`           | prototype (option chosen) |
| [Match table](match-table.md)       | `pb-match-table`    | prototype                 |

A brief's status changes when its own brief changes. Some `prototype` pieces already run in an app; the table below says where, from each app's own code. It does not change their status.

| Component                           | Runs in                                              |
| ----------------------------------- | ---------------------------------------------------- |
| State pill, announcer, button, field | holdfast-web (these four are the `adopted` ones)    |
| Countdown, live price               | holdfast-web (still `prototype`)                     |
| Confirm button, switch, sheet       | Crapless, in the players panel (still `prototype`)   |
| Grid                                | respiratory-view, for the day strips (still `prototype`; ADR 0018 in that repo) |
| Not listed here                     | rack-clock (adopting; see its own repo)              |

The consumers pin their own versions of the packages and are not always on the latest.

## Pieces for the games

Fourteen briefs written on 2026-12-20 from a read of Crapless (`web/src`) and Chicago euchre (`docs/protocol.md`, `docs/rules.md`). All are built as prototypes, each with its explored look recorded under "Explored". Each says which app consumes it and whether it could work inside Crapless's SVG felt (custom elements do not render inside an SVG tree, spec §9).

| Component                           | Tag                 | Consumed by                    | Status                    |
| ----------------------------------- | ------------------- | ------------------------------ | ------------------------- |
| [Join form](join-form.md)           | `pb-join-form`      | Crapless, euchre               | prototype                 |
| [Status banner](status-banner.md)   | `pb-status-banner`  | Crapless, euchre               | prototype                 |
| [Seat](seat.md)                     | `pb-seat`           | Crapless, euchre               | prototype                 |
| [Score row](score-row.md)           | `pb-score-row`      | Crapless, score board          | prototype                 |
| [Invite link](invite-link.md)       | `pb-invite-link`    | Crapless, euchre               | prototype                 |
| [Confirm button](confirm-button.md) | `pb-confirm-button` | Crapless, euchre               | prototype                 |
| [Sheet](sheet.md)                   | `pb-sheet`          | Crapless, euchre               | prototype                 |
| [Switch](switch.md)                 | `pb-switch`         | Crapless                       | prototype                 |
| [Amount stepper](amount-stepper.md) | `pb-amount-stepper` | Holdfast, Crapless (uncertain) | prototype                 |
| [Score board](score-board.md)       | `pb-score-board`    | euchre                         | prototype                 |
| [Card](card.md)                     | `pb-card`           | euchre                         | prototype                 |
| [Hand](hand.md)                     | `pb-hand`           | euchre                         | prototype                 |
| [Trick](trick.md)                   | `pb-trick`          | euchre                         | prototype                 |
| [Seat ring](seat-ring.md)           | `pb-seat-ring`      | euchre                         | prototype                 |
| [Bid picker](bid-picker.md)         | `pb-bid-picker`     | euchre                         | prototype (option chosen) |

The [bid picker](bid-picker.md) was added on 2026-12-21, after the euchre page built one: a brief written from a real use, reread against the page and the engine, explored on a design canvas (Dan picked B, a stepper over the legal numbers) and built as a prototype the same day. The page's adoption of it is a separate pull request in that repo.

## Pieces for the apps

| Component       | Tag       | Consumed by      | Status                    |
| --------------- | --------- | ---------------- | ------------------------- |
| [Grid](grid.md) | `pb-grid` | respiratory-view | prototype (option chosen) |

The [grid](grid.md) was briefed on 2026-12-21 for slice 5, from respiratory-view's day strip, explored the same day (Dan picked B, the calendar) and built as a prototype. bid-storm's heatmap is drawn as SVG and does not fit.

## From the front-end census

Briefs written on 2026-12-26 from the [census](../../../docs/census.md) of the front ends. The choice group, checkbox, chip strip, ball and ring from it were built the same week and are listed in other tables here. The one left, match, is `proposed`: not explored or built, its brief lists options only.

| Component | Tag | Consumed by | Status |
| --- | --- | --- | --- |
| [Match](match.md) | `pb-match` | rack-tournaments, bracket-engine demo | proposed |

Suggested build order for the game pieces, the small parts with a real consumer first: confirm button, switch, sheet, join form, status banner, invite link, seat and score row, amount stepper; then, built from the protocol before the euchre page exists, card, hand, trick, seat ring and score board.

## Live pieces for holdfast-web

Three briefs written on 2026-12-21 for spec §7's "Live price, countdown, dial" row (slice 4), from a read of holdfast-web's auction page, token-keeper's status page and moonclock's dial. The countdown (look C), the live price (look A with a brief highlight) and the dial (look A, empty centre) are built, all picked 2026-12-21. Each is its own component; price and countdown share only the connection vocabulary of the state pill.

| Component                   | Tag             | Consumed by                                             | Status                    |
| --------------------------- | --------------- | ------------------------------------------------------- | ------------------------- |
| [Countdown](countdown.md)   | `pb-countdown`  | holdfast-web                                            | prototype (option chosen) |
| [Live price](live-price.md) | `pb-live-price` | holdfast-web                                            | prototype (option chosen) |
| [Dial](dial.md)             | `pb-dial`       | holdfast-web (optional), token-keeper; moonclock: rules | prototype (option chosen) |

Build order: countdown, then live price, then dial. Each is one pull request.

## More pieces for the apps

Three briefs written on 2026-12-21 for spec §7's card, bid history and freshness rows, from a read of holdfast-web (auction list, auction page, bid reducer), portfolio's project card, token-keeper's status page and respiratory-view's last-sync lines. Freshness is built (look B, picked 2026-12-21); the other two are `proposed`: explore and build follow, one component per pull request. They are separate components; they compose (a panel can hold a freshness region, and the history can sit inside one).

| Component                     | Tag              | Consumed by                                             | Status                    |
| ----------------------------- | ---------------- | ------------------------------------------------------- | ------------------------- |
| [Freshness](freshness.md)     | `pb-freshness`   | respiratory-view, holdfast-web, token-keeper (archived) | prototype (option chosen) |
| [Bid history](bid-history.md) | `pb-bid-history` | holdfast-web                                            | proposed                  |
| [Panel](panel.md)             | `pb-panel`       | holdfast-web, portfolio, token-keeper (archived)        | proposed                  |

Build order: freshness, then bid history, then panel. Freshness first because three apps need it, the other two stories use it, and it settles how to show "old" without failing text contrast. The panel is the thinnest and may be cut after the first two. `pb-card` is the playing card, so the status-slot card is `pb-panel`.

### Not briefed, on purpose

- **Chip, die, puck:** drawn inside Crapless's SVG felt, where custom elements do not render. A Lit chip for HTML use (Holdfast's bid-increment chips) would be a second drawing, not a move; it can have a brief if Holdfast needs it. A chip for rack-clock is briefed in [chip.md](chip.md).
- **Toast** (a visible notice that fades), **stage** (a design size scaled to the screen) and the **reveal-gate and pause hooks:** named in the research, not asked for yet.
- **Table client and runtime:** not components; later steps.

## Chips for rack-clock

Briefed on 2026-12-26 for rack-clock's slice 9, from its queue strip and recent-initials chips. One brief holds two components, built together in `src/chip/`. Dan picked look A (today's look) on a design canvas the same day, and both are built as prototypes.

| Component                   | Tag                         | Consumed by | Status   |
| --------------------------- | --------------------------- | ----------- | -------- |
| [Chip and strip](chip.md)   | `pb-chip`, `pb-chip-strip`  | rack-clock  | prototype (option chosen) |

## Pieces for rack-clock

| Component | Tag | Consumed by | Status |
| --- | --- | --- | --- |
| [Checkbox](checkbox.md) | `pb-checkbox` | rack-clock | prototype (option chosen) |
| [Choice group](choice-group.md) | `pb-choice-group` | rack-clock | prototype (option chosen) |

## Pieces for the one-look match table

Briefed and built on 2026-12-28 for rack-clock and rack-tournaments, which decided to share one look and one table (rack-tournaments ADR 0011).

| Component | Tag | Consumed by | Status |
| --- | --- | --- | --- |
| [Match table](match-table.md) | `pb-match-table` | rack-clock (slice 9f), rack-tournaments | prototype |

It is not [match](match.md), the read-only bracket card. Its look is rack-clock's own (no canvas: there was nothing to choose between), and the tournament accent and band are tokens (ADR 0017), still for Dan to confirm.
