# @djwirzz/components

Web components (Lit) for the apps in the parts-bin system, themed by [`@djwirzz/tokens`](https://www.npmjs.com/package/@djwirzz/tokens). Twenty-five components so far: the state pill, announcer, button, field, confirm button, switch, sheet, the countdown, the live price, the dial, the grid, the bid picker, the freshness wrapper, the ball, the ring, and the table-game pieces (join form, invite link, status banner, seat, score row, amount stepper, and the euchre card, hand, trick, seat ring and score board). They work in any framework, and in none. The workshop (every component in every state, with its status) is at https://djwirz.github.io/parts-bin/.

## Use

```bash
npm install @djwirzz/components @djwirzz/tokens
```

`@djwirzz/tokens` is a peer dependency: load a theme's stylesheet once, and the components read only its `--pb-*` variables (they hard-code no colours).

```js
import '@djwirzz/tokens/holdfast.css';
import '@djwirzz/components'; // or one at a time, below
```

Importing a component registers its element. Import only what you use to keep the page light:

```js
import '@djwirzz/components/state-pill';
import '@djwirzz/components/announcer';
import '@djwirzz/components/button';
import '@djwirzz/components/field';
import '@djwirzz/components/confirm-button';
import '@djwirzz/components/switch';
import '@djwirzz/components/sheet';
// also: choice-group, checkbox, join-form, invite-link, status-banner, seat, score-row, amount-stepper, countdown, live-price, grid, dial, bid-picker, freshness, ball, ring
```

Light and dark follow the system setting; set `data-theme="light"` or `"dark"` on the root element to choose.

## The components

```html
<pb-state-pill state="live"></pb-state-pill>
<pb-state-pill state="info" label="Under review"></pb-state-pill>

<pb-announcer></pb-announcer>
<!-- once per page, then: document.querySelector('pb-announcer').announce('Bid placed') -->

<form>
  <pb-field label="Bid amount" name="bid" required hint="Whole dollars"></pb-field>
  <pb-button type="submit" name="action" value="bid">Place bid</pb-button>
</form>
```

- **State pill:** fifteen states (`connecting`, `live`, `reconnecting`, `offline`, `scheduled`, `open`, `settled`, `closed`, `confirmed`, `provisional`, `not-known`, `healthy`, `attention`, `failed`, `info`), each with its own glyph and its word. State is never carried by colour alone, and `not-known` is never drawn as zero. An unknown value is drawn as "Not known". Only `info` takes a `label`.
- **Announcer:** one polite live region, plus an assertive one for urgent messages: `announce(text, { force, assertive })`. The same text twice in a row is said once unless forced.
- **Button:** `type` (`button`, `submit`, `reset`), `variant` (`primary`, `secondary`, `quiet`), `disabled`, `loading`, and a `leading` slot. Works inside a form like a native button.
- **Field:** a single-line text field with a label, hint and error, form-associated, with native constraint validation (`required`, `pattern`, length and range) and an `error` the app can set.
- **Confirm button:** a button that needs a second press, with no dialog. Fires `pb-arm`, then `pb-confirm`; blur, Escape, a time-out or becoming disabled fire `pb-disarm` with a `reason`. Escape on an armed button only disarms it, so it is safe inside a sheet.
- **Switch:** an on/off setting, form-associated, with a `pending` state for while the app waits for an answer. Fires `change` with `detail.checked`.
- **Sheet:** a panel over the page, a native modal dialog. Set `open`; it fires `pb-open` and `pb-close` (`detail.reason`: `button`, `escape`, `backdrop`, `app`). Call `preventDefault()` on `pb-close` to refuse it.
- The table-game pieces (join form, invite link, status banner, seat, score row, amount stepper) are described in their briefs. The euchre pieces (card, hand, trick, seat ring, score board) and the bid picker are built too; their briefs are in [briefs/](https://github.com/djwirz/parts-bin/tree/main/packages/components/briefs).

## Using it from React

React 19 sets properties on custom elements and listens for their events, so the elements work as they are. Two things need a note.

**Types.** The sources declare only `HTMLElementTagNameMap`, which does not make `<pb-switch />` type-check in TSX. Copy this into your app as `parts.d.ts` and keep only the elements you use (Crapless does the same). Props are properties, except `confirm-label` and `cancel-label`, which are attributes:

```ts
import 'react';

type Part<Props> = import('react').DetailedHTMLProps<
  import('react').HTMLAttributes<HTMLElement>,
  HTMLElement
> &
  Props;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'pb-button': Part<{
        type?: 'button' | 'submit' | 'reset';
        variant?: 'primary' | 'secondary' | 'quiet';
        disabled?: boolean;
        loading?: boolean;
        name?: string;
        value?: string;
      }>;
      'pb-confirm-button': Part<{
        variant?: 'primary' | 'secondary' | 'quiet';
        disabled?: boolean;
        loading?: boolean;
        'confirm-label'?: string;
        'cancel-label'?: string;
        timeout?: number;
      }>;
      'pb-checkbox': Part<{
        checked?: boolean;
        disabled?: boolean;
        name?: string;
        value?: string;
      }>;
      'pb-choice-group': Part<{
        value?: string;
        disabled?: boolean;
        name?: string;
      }>;
      'pb-choice': Part<{ value?: string; disabled?: boolean }>;
      'pb-switch': Part<{
        checked?: boolean;
        pending?: boolean;
        disabled?: boolean;
        name?: string;
        value?: string;
      }>;
      'pb-sheet': Part<{ open?: boolean; label?: string; placement?: 'auto' | 'bottom' | 'side' }>;
    }
  }
}
```

**Events.** Both ways below were tried with React 19.3.1 in Chromium and work:

- _Props._ For events with a hyphen, the prop is `on` plus the exact event name: `<pb-sheet onpb-close={(e: CustomEvent<{ reason: string }>) => …}>`, `onpb-confirm`, `onpb-arm`, `onpb-disarm`. TypeScript accepts any hyphenated attribute, so these need no typings. For `change` (the switch) use `onChange`: React passes its own synthetic event, so the value is on `event.nativeEvent`: `(e.nativeEvent as CustomEvent<{ checked: boolean }>).detail.checked`. `e.detail` is `undefined`.
- _A ref and `addEventListener`_ (what Crapless does, in a small `useEvent` hook) gets the raw `CustomEvent` for every event, `change` included, so it is the more uniform choice.

Not tried: `preventDefault()` on `pb-close` through a React prop (the sheet's refuse-the-close contract), server rendering, and React versions before 19.

## Status

Four are `adopted` (state pill, announcer, button, field: they run in holdfast-web) and the rest are `prototype`: built and through the gates. Some prototypes already run in an app (countdown and live price in holdfast-web; confirm button, switch and sheet in Crapless; grid in respiratory-view). None is `stable`. The briefs index lists each status and where it runs. Each component's brief (states, keyboard behaviour, accessibility, what it will not do) is in [briefs/](https://github.com/djwirz/parts-bin/tree/main/packages/components/briefs). Decisions: the ADRs in [docs/adr](https://github.com/djwirz/parts-bin/tree/main/docs/adr).

Not checked yet: browser autofill and password managers in the field, and what a screen reader says for the announcer. The workshop and how to run the checks: [docs/workshop.md](https://github.com/djwirz/parts-bin/blob/main/docs/workshop.md).
