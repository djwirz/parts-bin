import { LitElement, css, html, type TemplateResult } from 'lit';
import '../button/index.ts';
import '../field/index.ts';
import { Speaker, spokenStyles } from '../speaker.ts';
import { NAME_MAX, isValidName, nameLength } from './name.ts';

/**
 * The first screen of a table game: a name, a button to sit down, and a short line saying what the
 * game is (briefs/join-form.md). Built from `pb-field` and `pb-button`. It fires `pb-join` with the
 * trimmed name and talks to no server; the app sets `loading` while it waits and `error` when the
 * server refuses.
 *
 * Slots: `heading`, the default slot for the line of text, and `secondary` for the app's own extra
 * action (such as "How to play").
 */
export class PbJoinForm extends LitElement {
  static override shadowRootOptions: ShadowRootInit = { mode: 'open', delegatesFocus: true };

  static override properties = {
    value: { type: String },
    label: { type: String },
    submitLabel: { type: String, attribute: 'submit-label' },
    loading: { type: Boolean, reflect: true },
    error: { type: String },
  };

  /** The name in the field. The app can set it to pre-fill a remembered name. */
  declare value: string;
  declare label: string;
  /** The button's words. The app chooses them ("Sit down"). */
  declare submitLabel: string;
  declare loading: boolean;
  /** The app's or server's refusal, shown under the field and said once. */
  declare error: string;

  readonly #speaker = new Speaker(this);

  constructor() {
    super();
    this.value = '';
    this.label = 'Your name';
    this.submitLabel = 'Sit down';
    this.loading = false;
    this.error = '';
  }

  static override styles = css`
    :host {
      display: block;
      font: var(--pb-font-size-md) / 1.4 var(--pb-font-family-sans);
      color: var(--pb-color-text);
    }
    form {
      display: flex;
      flex-direction: column;
      gap: var(--pb-space-4);
      max-width: 340px;
    }
    ::slotted([slot='heading']) {
      margin: 0;
      font-size: 22px;
    }
    .text {
      margin: 0;
      color: var(--pb-color-muted);
    }
    .actions {
      display: flex;
      flex-direction: column;
      gap: var(--pb-space-2);
      align-items: stretch;
    }
    .actions pb-button {
      display: block;
    }
    .secondary {
      display: flex;
      justify-content: center;
    }
    ${spokenStyles}
  `;

  override render(): TemplateResult {
    const trimmed = this.value.trim();
    const valid = isValidName(this.value);
    const hint =
      trimmed === ''
        ? 'Enter a name to sit down'
        : valid || nameLength(trimmed) > NAME_MAX
          ? `Up to ${String(NAME_MAX)} characters`
          : 'A name cannot contain control characters';
    return html`<form @submit=${this.#onSubmit} novalidate>
      <slot name="heading"></slot>
      <p class="text"><slot></slot></p>
      <pb-field
        name="name"
        label=${this.label}
        autocomplete="nickname"
        maxlength=${String(NAME_MAX)}
        hint=${hint}
        error=${this.error}
        .value=${this.value}
        @input=${this.#onInput}
      ></pb-field>
      <div class="actions">
        <pb-button type="submit" ?disabled=${!valid} ?loading=${this.loading}
          >${this.submitLabel}</pb-button
        >
        <div class="secondary"><slot name="secondary"></slot></div>
      </div>
      ${this.#speaker.region()}
    </form>`;
  }

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (changed.has('error') && this.error !== '') this.#speaker.say(this.error);
  }

  #onInput(event: Event): void {
    this.value = (event.target as HTMLElement & { value: string }).value;
  }

  #onSubmit(event: SubmitEvent): void {
    event.preventDefault();
    // Enter in the field submits the form even while the button is disabled. Do nothing, keep focus.
    if (this.loading || !isValidName(this.value)) return;
    this.dispatchEvent(
      new CustomEvent('pb-join', {
        detail: { name: this.value.trim() },
        bubbles: true,
        composed: true,
      }),
    );
  }
}

if (!customElements.get('pb-join-form')) customElements.define('pb-join-form', PbJoinForm);

declare global {
  interface HTMLElementTagNameMap {
    'pb-join-form': PbJoinForm;
  }
}
