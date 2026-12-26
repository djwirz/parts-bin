import { LitElement, css, html, nothing, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

const types: readonly string[] = ['text', 'email', 'number', 'search', 'password', 'tel', 'url'];
const capitalizes: readonly string[] = ['none', 'sentences', 'words', 'characters'];
const enterKeys: readonly string[] = ['enter', 'done', 'go', 'next', 'previous', 'search', 'send'];

/**
 * A single-line text field with its label, hint and error (briefs/field.md). It is form-associated:
 * its value goes with the form, and its validity (required, pattern, or the app's own `error`)
 * blocks a submit like a native input's. The label is always visible and tied to the input, and
 * the hint and error are linked with `aria-describedby`. The error shows after the field is first
 * left or its form is submitted, not while typing, unless the app sets `error` itself.
 *
 * Two slots, because an id on the page cannot point into a shadow root (briefs/field.md):
 * `description` holds more words for the hint, linked to the input like the `hint` text;
 * `action` puts a control on the same row as the box, level with it however tall the notes below.
 */
export class PbField extends LitElement {
  static formAssociated = true;

  static override shadowRootOptions: ShadowRootInit = { mode: 'open', delegatesFocus: true };

  static override properties = {
    label: { type: String },
    labelHidden: { type: Boolean, attribute: 'label-hidden', reflect: true },
    hint: { type: String },
    error: { type: String },
    type: { type: String },
    name: { type: String },
    value: { type: String },
    placeholder: { type: String },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    inputmode: { type: String },
    autocomplete: { type: String },
    autocapitalize: { type: String },
    enterkeyhint: { type: String },
    pattern: { type: String },
    minlength: { type: String },
    maxlength: { type: String },
    min: { type: String },
    max: { type: String },
    step: { type: String },
  };

  declare label: string;
  /** Hides the label visually. It stays in the page, tied to the input, and still names it. */
  declare labelHidden: boolean;
  declare hint: string;
  /** The app's own error. Shown at once, and it blocks the form until it is cleared. */
  declare error: string;
  declare type: string;
  declare name: string;
  declare value: string;
  /** A hint of the expected shape. It never replaces the label. */
  declare placeholder: string;
  declare required: boolean;
  declare disabled: boolean;
  declare readonly: boolean;
  declare inputmode: string;
  declare autocomplete: string;
  /** What the phone keyboard capitalises: `none`, `sentences`, `words` or `characters`. */
  declare autocapitalize: string;
  /** The label of the keyboard's Enter key: `enter`, `done`, `go`, `next`, `previous`, `search` or `send`. */
  declare enterkeyhint: string;
  declare pattern: string;
  declare minlength: string;
  declare maxlength: string;
  declare min: string;
  declare max: string;
  declare step: string;

  readonly #internals = this.attachInternals();
  #touched = false;
  #described = false;
  #formDisabled = false;
  /**
   * What the last render showed. Reflecting `disabled` back to false removes the host attribute
   * inside Lit's update, so the browser calls `formDisabledCallback(false)` while the update is
   * still pending and the `requestUpdate()` there is dropped. `updated()` compares and renders
   * again, so the inner control never keeps a stale state.
   */
  #renderedDisabled = false;

  constructor() {
    super();
    this.label = '';
    this.labelHidden = false;
    this.hint = '';
    this.error = '';
    this.type = 'text';
    this.name = '';
    this.value = '';
    this.placeholder = '';
    this.required = false;
    this.disabled = false;
    this.readonly = false;
    this.inputmode = '';
    this.autocomplete = '';
    this.autocapitalize = '';
    this.enterkeyhint = '';
    this.pattern = '';
    this.minlength = '';
    this.maxlength = '';
    this.min = '';
    this.max = '';
    this.step = '';
    // A submit that finds this field invalid fires `invalid` here: show why.
    this.addEventListener('invalid', () => {
      this.#touched = true;
      this.requestUpdate();
    });
  }

  static override styles = css`
    :host {
      display: block;
      font: var(--pb-font-size-md) / 1.4 var(--pb-font-family-sans);
      color: var(--pb-color-text);
    }
    .field {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: var(--pb-space-2);
    }
    label {
      font-weight: 600;
      font-size: var(--pb-font-size-md);
    }
    /* Out of sight, not out of the page: still the input's label, so it still names it. */
    label[data-hidden] {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    .line {
      display: flex;
      align-items: flex-start;
      gap: var(--pb-space-3);
    }
    .line .box {
      flex: 1;
      min-width: 0;
    }
    .box {
      display: flex;
      align-items: center;
      box-sizing: border-box;
      min-height: 44px;
      padding: 0 var(--pb-space-3);
      border: 1.5px solid var(--pb-color-muted);
      border-radius: var(--pb-radius-md);
      background: var(--pb-color-surface);
    }
    .box:focus-within {
      outline: 3px solid var(--pb-color-focus);
      outline-offset: 2px;
    }
    .box[data-invalid] {
      border-color: var(--pb-color-bad);
    }
    .box[data-disabled] {
      border-style: dashed;
      background: transparent;
    }
    input {
      flex: 1;
      min-width: 0;
      border: 0;
      outline: 0;
      padding: 0;
      background: transparent;
      color: var(--pb-color-text);
      font: inherit;
      font-size: var(--pb-font-size-lg);
    }
    input::placeholder {
      color: var(--pb-color-muted);
    }
    input:disabled {
      color: var(--pb-color-muted);
      cursor: not-allowed;
    }
    .note {
      font-size: var(--pb-font-size-sm);
    }
    .hint {
      color: var(--pb-color-muted);
    }
    .hint[hidden] {
      display: none;
    }
    .error {
      display: flex;
      gap: var(--pb-space-2);
      align-items: flex-start;
      color: var(--pb-color-bad);
    }
    .error svg {
      width: 12px;
      height: 12px;
      flex: none;
      margin-top: 3px;
    }
    @media (forced-colors: active) {
      .box[data-invalid] {
        border-width: 3px;
      }
    }
  `;

  get #input(): HTMLInputElement | null {
    return this.renderRoot.querySelector('input');
  }

  override render(): TemplateResult {
    this.#renderedDisabled = this.disabled || this.#formDisabled;
    const message = this.error !== '' ? this.error : this.#touched ? this.#nativeMessage() : '';
    const invalid = message !== '';
    const describedBy = [this.hint !== '' || this.#described ? 'hint' : '', invalid ? 'error' : '']
      .filter(Boolean)
      .join(' ');
    return html`<div class="field">
      <label for="input" ?data-hidden=${this.labelHidden}
        >${this.label}${this.required ? html`<span aria-hidden="true"> *</span>` : nothing}</label
      >
      <div class="line">
        <div
          class="box"
          ?data-invalid=${invalid}
          ?data-disabled=${this.disabled || this.#formDisabled}
        >
          <input
            id="input"
            type=${types.includes(this.type) ? this.type : 'text'}
            .value=${this.value}
            placeholder=${ifDefined(this.placeholder || undefined)}
            ?required=${this.required}
            ?disabled=${this.disabled || this.#formDisabled}
            ?readonly=${this.readonly}
            inputmode=${ifDefined(this.inputmode || undefined)}
            autocomplete=${ifDefined(this.autocomplete || undefined)}
            autocapitalize=${ifDefined(
              capitalizes.includes(this.autocapitalize) ? this.autocapitalize : undefined,
            )}
            enterkeyhint=${ifDefined(
              enterKeys.includes(this.enterkeyhint) ? this.enterkeyhint : undefined,
            )}
            pattern=${ifDefined(this.pattern || undefined)}
            minlength=${ifDefined(this.minlength || undefined)}
            maxlength=${ifDefined(this.maxlength || undefined)}
            min=${ifDefined(this.min || undefined)}
            max=${ifDefined(this.max || undefined)}
            step=${ifDefined(this.step || undefined)}
            aria-invalid=${invalid ? 'true' : 'false'}
            aria-describedby=${ifDefined(describedBy || undefined)}
            @input=${this.#onInput}
            @change=${this.#onChange}
            @keydown=${this.#onKeydown}
            @blur=${this.#onBlur}
          />
        </div>
        <slot name="action"></slot>
      </div>
      <div id="hint" class="note hint" ?hidden=${this.hint === '' && !this.#described}>
        ${this.hint}<slot name="description" @slotchange=${this.#onDescription}></slot>
      </div>
      ${
        invalid
          ? html`<div id="error" class="note error">
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path
                  d="M6 1.5 11 10.5H1Z M6 4.75v2.5"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <circle cx="6" cy="8.75" r=".75" fill="currentColor" />
              </svg>
              <span>${message}</span>
            </div>`
          : nothing
      }
    </div>`;
  }

  #onDescription(event: Event): void {
    const has = (event.target as HTMLSlotElement).assignedNodes().length > 0;
    if (has !== this.#described) {
      this.#described = has;
      this.requestUpdate();
    }
  }

  #nativeMessage(): string {
    const input = this.#input;
    return input && !input.validity.valid ? input.validationMessage : '';
  }

  #warned = false;

  override updated(): void {
    if (this.label.trim() === '' && !this.#warned) {
      this.#warned = true;
      console.warn('<pb-field> has no label, so its input has no accessible name.', this);
    }
    if (this.#renderedDisabled !== (this.disabled || this.#formDisabled)) this.requestUpdate();
    const input = this.#input;
    if (!input) return;
    // The app's error is a custom validity, so it blocks the form like any other.
    input.setCustomValidity(this.error);
    const v = input.validity;
    if (v.valid) {
      this.#internals.setValidity({});
    } else {
      this.#internals.setValidity(
        {
          valueMissing: v.valueMissing,
          typeMismatch: v.typeMismatch,
          patternMismatch: v.patternMismatch,
          tooLong: v.tooLong,
          tooShort: v.tooShort,
          rangeUnderflow: v.rangeUnderflow,
          rangeOverflow: v.rangeOverflow,
          stepMismatch: v.stepMismatch,
          badInput: v.badInput,
          customError: v.customError,
        },
        input.validationMessage,
        input,
      );
    }
    this.#internals.setFormValue(this.disabled || this.#formDisabled ? null : this.value);
  }

  #onInput(event: Event): void {
    this.value = (event.target as HTMLInputElement).value;
  }

  // A native input submits its form on Enter, but this one is not the form's own control, so
  // the browser does not. Do what it would: submit, with validation, unless Enter was handled.
  #onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Enter' || event.isComposing || event.defaultPrevented) return;
    this.#internals.form?.requestSubmit();
  }

  // `change` does not cross the shadow boundary, so say it again from the element.
  #onChange(): void {
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }

  #onBlur(): void {
    this.#touched = true;
    this.requestUpdate();
  }

  formResetCallback(): void {
    this.value = this.getAttribute('value') ?? '';
    this.#touched = false;
  }

  formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    this.requestUpdate();
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string') this.value = state;
  }
}

if (!customElements.get('pb-field')) customElements.define('pb-field', PbField);

declare global {
  interface HTMLElementTagNameMap {
    'pb-field': PbField;
  }
}
