# @djwirzz/components

Web components (Lit) for the apps in the parts-bin system, themed by [`@djwirzz/tokens`](https://www.npmjs.com/package/@djwirzz/tokens). Four components so far: the state pill, the announcer, the button and the field. They work in any framework, and in none. The workshop (every component in every state, with its status) is at https://djwirz.github.io/parts-bin/.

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

- **State pill:** thirteen states (`live`, `reconnecting`, `offline`, `open`, `settled`, `closed`, `confirmed`, `provisional`, `not-known`, `healthy`, `attention`, `failed`, `info`), each with its own glyph and its word. State is never carried by colour alone, and `not-known` is never drawn as zero. An unknown value is drawn as "Not known". Only `info` takes a `label`.
- **Announcer:** one polite live region, plus an assertive one for urgent messages: `announce(text, { force, assertive })`. The same text twice in a row is said once unless forced.
- **Button:** `type` (`button`, `submit`, `reset`), `variant` (`primary`, `secondary`, `quiet`), `disabled`, `loading`, and a `leading` slot. Works inside a form like a native button.
- **Field:** a single-line text field with a label, hint and error, form-associated, with native constraint validation (`required`, `pattern`, length and range) and an `error` the app can set.

## Status

All four are `prototype`: built and through the gates, not yet running in an app. Each component's brief (states, keyboard behaviour, accessibility, what it will not do) is in [briefs/](https://github.com/djwirz/parts-bin/tree/main/packages/components/briefs). Decisions: ADRs 0009 to 0012 in [docs/adr](https://github.com/djwirz/parts-bin/tree/main/docs/adr).

Not checked yet: browser autofill and password managers in the field, and what a screen reader says for the announcer. The workshop and how to run the checks: [docs/workshop.md](https://github.com/djwirz/parts-bin/blob/main/docs/workshop.md).
