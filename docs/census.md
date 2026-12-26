# Front-end census

What each front end builds locally that parts-bin could own, so adoption can be a queue of small slices. Read on 2026-12-26 from each app's public repo (default branch), from the source; nothing was run or looked at in a browser. All ten apps could be read.

**Suggested status**
- **adopt now:** an existing piece covers it with no change to parts-bin's components. The app may still need a theme (see below).
- **needs brief:** parts-bin has to design something first, either a new piece or a change to an existing one.
- **leave local:** app-specific, seen once, or plain HTML does the job.

A piece marked **stopped** is one where two apps disagree about what it should do. It stays local until Dan decides ([below](#disagreements)).

Pieces an app already takes from parts-bin are not listed. In "nearest", `pb-*` names a built component; `proposed` names a brief with no build.

**Themes.** Components read only theme variables. The themes are `holdfast`, `crapless` and `respiratory`. rack-clock, rack-tournaments, portfolio and the two demo pages have none, and a theme is a look decision. rack-clock's ADR 0013 asks for a dark-only `felt-night` theme with a parts-bin ADR; that is tokens work, outside this census.

| App | Piece | Nearest existing `pb-*` component (or none) | Gap | Suggested status |
|---|---|---|---|---|
| holdfast-web | Auction list row (link, status, price) | none (`pb-panel` proposed) | Already briefed in `panel.md` | needs brief |
| holdfast-web | Recent bids list | none (`pb-bid-history` proposed) | Already briefed in `bid-history.md` | needs brief |
| holdfast-web | "Sign in with GitHub" link drawn as a button | `pb-button` | No link form; styled link is enough | leave local |
| holdfast-web | "The server isn't answering" alert | `pb-status-banner` | Closed set has no such status; one app | leave local |
| holdfast-web | Card set-up box with Stripe's `CardElement` | none | Third-party iframe in the page's own DOM | leave local |
| holdfast-web | Header, sign-in row, result line, bid status line | none | Page layout and copy | leave local |
| crapless | Join screen | `pb-join-form` | None seen; secondary "How to play" goes in its slot | adopt now |
| crapless | Five connection banners | `pb-status-banner` | None seen; `slow` carries the wake-up line | adopt now |
| crapless | Invite button and link field in the players sheet | `pb-invite-link` | None for this app (see D3 for others) | adopt now |
| crapless | Player rows (swatch, name, flags, net, bankroll) | `pb-seat` | Net and bankroll go in its `trailing` slot | adopt now |
| crapless | How to play overlay | `pb-sheet` | None seen | adopt now |
| crapless | Native buttons (join, panel actions, banners) | `pb-button` | None seen; keep the felt's SVG buttons | adopt now |
| crapless | Hidden live list of settlements and per-banner `role="status"` | `pb-announcer` | None seen | adopt now |
| crapless | News that shows for a few seconds (**stopped**, D5) | `pb-announcer` (speech only) | No visible toast | leave local |
| crapless | Felt, chips, puck, dice, result marks, chip rail | none | SVG; custom elements do not render there | leave local |
| chicago-euchre | High bid, bid log, score line, waiting and game-over lines | none | One-line copy; bid log is not an auction history | leave local |
| chicago-euchre | Holding a finished trick on screen | `pb-trick` | Timing is the app's by that brief | leave local |
| rack-clock | Menu setting switches | `pb-switch` | Shows "On"/"Off" words, unlike today | adopt now |
| rack-clock | Shot-time and race-length steppers | `pb-amount-stepper` | None seen; `display` formats the time | adopt now |
| rack-clock | Menu and sheet buttons | `pb-button` | None seen at normal size | adopt now |
| rack-clock | Large table and choice buttons | `pb-button` | Needs a large size (its spec) | needs brief |
| rack-clock | Bottom and top sheets, one that cannot be dismissed | `pb-sheet` | No top placement or by-orientation choice; close button cannot be hidden | needs brief |
| rack-clock | Name fields | `pb-field` | Needs hidden label, autocapitalize, focus on open (its spec) | needs brief |
| rack-clock | Confirm steps with an explanation (**stopped**, D2) | `pb-confirm-button` | Two presses, no room for the explanation | leave local |
| rack-clock | Share sheet: QR, share, copy (**stopped**, D3) | `pb-invite-link` | No QR (stays local by its spec) | leave local |
| rack-clock | Segmented choices (break rule, first breaker) | none | [`choice-group.md`](../packages/components/briefs/choice-group.md) | needs brief |
| rack-clock | "Who won?" tick boxes | none | [`checkbox.md`](../packages/components/briefs/checkbox.md) | needs brief |
| rack-clock | Queue and sign-up chip strip | none | [`chip-strip.md`](../packages/components/briefs/chip-strip.md) | needs brief |
| rack-clock | Player ball | none | [`ball.md`](../packages/components/briefs/ball.md) | needs brief |
| rack-clock | Shot-clock ring | `pb-dial` | May not fit; spike first. [`ring.md`](../packages/components/briefs/ring.md) | needs brief |
| rack-clock | Table layout, game clock, match scores, audio, wake lock | `pb-score-board` (scores) | Its spec keeps these local | leave local |
| rack-clock | Recent-name buttons, "Tonight" record, streak badge | none | Seen once | leave local |
| rack-clock | Static guide pages: status tags, link cards | `pb-state-pill`, `pb-panel` (proposed) | Static pages; CSS is enough | leave local |
| rack-tournaments | Buttons | `pb-button` | None seen; "Text" link stays a link | adopt now |
| rack-tournaments | Text inputs (name, race length, phone, code) | `pb-field` | None seen | adopt now |
| rack-tournaments | Guest name form | `pb-field`, `pb-button` | `pb-join-form` does not fit (**stopped**, D4) | adopt now |
| rack-tournaments | Owner's on/off settings | `pb-switch` | None seen | adopt now |
| rack-tournaments | Invite and player status words | `pb-state-pill` | `info` with the app's label | adopt now |
| rack-tournaments | Form tick boxes | none | [`checkbox.md`](../packages/components/briefs/checkbox.md) | needs brief |
| rack-tournaments | Player or Director toggle | none | [`choice-group.md`](../packages/components/briefs/choice-group.md) | needs brief |
| rack-tournaments | Match box and match line | none | [`match.md`](../packages/components/briefs/match.md) | needs brief |
| rack-tournaments | Bracket layout by rounds (**stopped**, D1) | none | Stacked sections | leave local |
| rack-tournaments | "Start tournament" confirm step (**stopped**, D2) | `pb-confirm-button` | As D2 | leave local |
| rack-tournaments | Send buttons for invite and sign-in texts (**stopped**, D3) | `pb-invite-link` | Sends a message, not a bare link | leave local |
| rack-tournaments | "Saved", "Player added" notices (**stopped**, D5) | `pb-announcer` (speech only) | No visible notice | leave local |
| rack-tournaments | Tournament list | none (`pb-panel` proposed) | A plain list today | leave local |
| rack-tournaments | Tabs, header, rules list, select, textarea, Turnstile | none | Native or third-party; seen once | leave local |
| portfolio | Project card | none (`pb-panel` proposed) | Astro server rendering is open (spec §10) | needs brief |
| portfolio | Status badge | `pb-state-pill` | Static page; the pill needs script | leave local |
| portfolio | Link buttons, skill tags, project group, nav, prose | none | Plain Astro and Tailwind | leave local |
| portfolio | Colour variables in `global.css` | none (tokens, not a component) | No `portfolio` theme | leave local |
| bracket-engine demo | Match card with pressable seats | none | [`match.md`](../packages/components/briefs/match.md); no bundler | needs brief |
| bracket-engine demo | Bracket columns (**stopped**, D1) | none | Side-by-side columns | leave local |
| bracket-engine demo | Controls, standings table, withdraw toggles, champion line | none | Native controls on a library's demo | leave local |
| pool-match demo | Status badge | `pb-state-pill` | No bundler or theme | leave local |
| pool-match demo | Buttons, inputs, phone radios, score line, message log | `pb-button`, `pb-field` | No bundler or theme; plain HTML works | leave local |
| coverage-check | No web page of its own: a Grafana dashboard, a JSON API and a command-line report | none | Nothing to own | leave local |
| respiratory-view | Refresh and Summarise buttons | `pb-button` | None seen | adopt now |
| respiratory-view | "Updated since you last looked" live note | `pb-announcer` | The visible line stays | adopt now |
| respiratory-view | Last-sync lines | `pb-freshness` | `freshness.md` names this app, but the element words an age from now and the app words a date and its gap to the record's end. `age-text` may bridge it; not tried | leave local |
| respiratory-view | Day detail, data table, lung chart, summary sources | none (`pb-panel` proposed for the detail box) | App-specific; charts stay in apps | leave local |

## Disagreements

The census stops at these rows. Each needs Dan's answer before a slice.

- **D1, bracket layout.** bracket-engine's demo draws rounds as side-by-side columns that scroll sideways. rack-tournaments stacks them as sections down the page. No bracket brief was written; the single match is briefed without the layout.
- **D2, confirming something that can't be undone.** Crapless and chicago-euchre press the same button twice (`pb-confirm-button`). rack-clock and rack-tournaments show a sentence about what will happen, with separate yes and no buttons. rack-clock's spec lists `pb-confirm-button` for adoption, so this needs settling first. rack-tournaments also removes an invitation with no confirmation at all.
- **D3, sharing a link.** `pb-invite-link`, from Crapless's needs, has one button that shares or copies and then always shows the link. rack-clock has separate Share and Copy buttons and a QR code, and does not print the link. rack-tournaments sends a whole message with the link in it (Share, Copy, Text) and does not show the invite link on its own.
- **D4, how long a name is.** `pb-join-form` enforces 1 to 12 characters, the game servers' rule. rack-tournaments allows 40. rack-clock's spec says up to 20 and no `maxlength` on fields. The pool-match demo cuts to 3.
- **D5, visible notices.** Crapless's news goes by itself after about four seconds. rack-tournaments' notices stay until the next action. The briefs README lists a toast as not briefed; no brief was written.

## Suggested queue

One small slice each, in the app's repo unless it says otherwise. Each still needs an approved issue.

1. crapless: status banner, join form, invite link, then sheet, seat, buttons and announcer. Its theme and packages are already in place.
2. respiratory-view: buttons and announcer.
3. parts-bin: the `felt-night` theme and its ADR, which unblocks rack-clock.
4. rack-clock: switches, steppers and normal buttons.
5. parts-bin: briefs' exploration for choice group and checkbox (two or more apps), then the changes to sheet, field and button that rack-clock needs.
6. rack-tournaments: choose a theme first, then buttons, fields and pills.
