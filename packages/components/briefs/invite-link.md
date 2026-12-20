---
component: invite-link
tag: pb-invite-link
status: prototype
---

# Invite link

A button that gets a table's link to the people you want to play with, and a visible link as the way out when sharing is not allowed.

## Seen in
Crapless `table/Panel.tsx` (`invite`) and `main.tsx`. The table code is kept after `#`, so a server never sees it. Chicago euchre's `hello` takes the `table` code "from the link", and its view carries `table`.

## Consumed by
Crapless players sheet, then the Chicago euchre page's waiting room ("waiting for 3 more").

## Behaviour
- Properties: `url` (the full link, built by the app), `title` (the share title), `label` ("Invite").
- Press runs, in order: the native share sheet when `navigator.share` exists; otherwise copy to the clipboard; and in every case the link is then shown in a read-only input that selects its whole text on focus, so it can be copied by hand. Sharing and the clipboard exist only on HTTPS, so the visible link is the fallback by design, not an error.
- Cancelling the share sheet is not an error. After copying, the label of the status line reads "Link copied"; after sharing or on failure, "Invite link".
- Events: `pb-invite` with `{ method: 'share' | 'copy' | 'manual' }`, once, after the attempt.
- The link is never written to the announcer, a log or an attribute other than the input's value.

## States
Idle (button only), shared, copied, manual (link shown, nothing copied), share unavailable, clipboard denied.

## Keyboard
Tab to the button; Enter or Space presses. Focus moves to the input only when the user focuses it. The input is read-only and focusable; its text selects on focus.

## Accessibility
- The status line "Link copied" is spoken once through the announcer.
- The input has a visible label and is not the only way to learn the link was copied.
- 44 by 44 px button; text contrast per the button and field briefs.

## Inside Crapless's SVG felt
No. It sits in the sheet, which is HTML.

## Won't do
- Build the link or read the hash (the table client does that).
- Generate QR codes, send email or messages.
- Hide the link or require HTTPS.

## Stories
Share available, clipboard only, neither; cancelled share; copy denied; the link selects on focus; copied status is announced once.

## Explored
Explored 2026-12-20 on a design canvas, in the holdfast light, holdfast dark and crapless tokens. Dan picked the recommended option.

**Chosen: A, a button with the link below.** An "Invite" button; after a press, a labelled read-only box with the link under it. The label above the box is the status line: "Invite link", or a check mark and "Link copied" after copying.

Not chosen: **B, a field with an attached copy button** (the link is on screen all the time, which is noise before anyone wants it, and a joined button and field is a second control shape); **C, a button only, link hidden until needed** (nothing for a person to read out when sharing and copying both fail until after they fail).

Built as A. Choices made in the build:
- `pb-invite` fires once per press with `method`: `share` (the share sheet took it), `copy` (the clipboard took it), or `manual` (nothing was sent: neither exists, the clipboard refused, or the share sheet was closed).
- A closed share sheet (`AbortError`) is not an error and does not copy behind the person's back: it shows the link and reports `manual`. Any other share failure tries the clipboard.
- "Link copied" is said through the page's `pb-announcer`, else through a live region of its own (`src/speaker.ts`). When the link is only shown, it says "Invite link shown" so a screen reader user is not left with nothing after a press. The link itself is never spoken.
- `url` is a property of the app's own; the element does not write it anywhere but the box's value. With no `url` the button is disabled. A second press while one is running is ignored.
- Not confirmed: the native share sheet and clipboard themselves (the stories replace them), Safari's rules for when a press may copy, and a real screen reader.
