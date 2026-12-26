import { LitElement, css, html, type PropertyValues, type TemplateResult } from 'lit';

/**
 * A labelled tick for a form answer (briefs/checkbox.md). `role="checkbox"` on a real button, so
 * focus and Space are the browser's own. Form associated: submits `name` and `value` when ticked
 * and nothing when not. A user toggle fires a cancelable `change` with `detail.checked`; unless the
 * app calls `preventDefault()` the box takes the new state. Not a setting that acts at once: that
 * is `pb-switch`.
 */
export class PbCheckbox extends LitElement {
  static formAssociated = true;

  static override shadowRootOptions: ShadowRootInit = { mode: 'open', delegatesFocus: true };

  static override properties = {
    checked: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    name: { type: String },
    value: { type: String },
  };

  declare checked: boolean;
  declare disabled: boolean;
  declare name: string;
  /** What is submitted when ticked. */
  declare value: string;

  readonly #internals = this.attachInternals();
  #formDisabled = false;
  /** What the last render showed; see the same field in `pb-switch`. */
  #renderedDisabled = false;
  #defaultChecked = false;

  constructor() {
    super();
    this.checked = false;
    this.disabled = false;
    this.name = '';
    this.value = 'on';
  }

  static override styles = css`
    :host {
      display: block;
      color: var(--pb-color-text);
      font: var(--pb-font-size-lg) / 1.3 var(--pb-font-family-sans);
    }
    button {
      display: flex;
      align-items: center;
      gap: var(--pb-space-3);
      box-sizing: border-box;
      width: 100%;
      min-height: 44px;
      padding: var(--pb-space-2) 0;
      border: 0;
      background: transparent;
      color: inherit;
      font: inherit;
      text-align: start;
      cursor: pointer;
    }
    button:focus-visible {
      outline: 3px solid var(--pb-color-focus);
      outline-offset: 2px;
      border-radius: var(--pb-radius-sm);
    }
    .box {
      display: grid;
      flex: none;
      place-items: center;
      box-sizing: border-box;
      width: 26px;
      height: 26px;
      border: 2px solid var(--pb-color-text);
      border-radius: var(--pb-radius-sm);
      background: transparent;
      color: var(--pb-color-accent-text);
    }
    svg {
      display: none;
      width: 18px;
      height: 18px;
    }
    :host([checked]) .box {
      border-color: var(--pb-color-accent);
      background: var(--pb-color-accent);
    }
    :host([checked]) svg {
      display: block;
    }
    .label {
      min-width: 0;
    }
    /* Disabled follows the button and switch: a dashed outline and muted text, not dimming alone. */
    button:disabled {
      color: var(--pb-color-muted);
      cursor: not-allowed;
    }
    button:disabled .box,
    :host([checked]) button:disabled .box {
      border-style: dashed;
      border-color: var(--pb-color-muted);
      background: transparent;
      color: var(--pb-color-muted);
    }
    @media (forced-colors: active) {
      .box {
        border-color: CanvasText;
      }
      :host([checked]) .box {
        border-color: Highlight;
        background: Highlight;
        color: HighlightText;
      }
      button:disabled .box {
        border-color: GrayText;
        color: GrayText;
      }
    }
  `;

  override render(): TemplateResult {
    this.#renderedDisabled = this.disabled || this.#formDisabled;
    return html`<button
      type="button"
      role="checkbox"
      aria-checked=${this.checked ? 'true' : 'false'}
      aria-labelledby="label"
      ?disabled=${this.disabled || this.#formDisabled}
      @click=${this.#onClick}
      @keydown=${this.#onKeyDown}
    >
      <span class="box" aria-hidden="true">
        <svg viewBox="0 0 12 12">
          <path
            d="M2.5 6.5 5 9l4.5-5.5"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </span>
      <span class="label" id="label"><slot></slot></span>
    </button>`;
  }

  protected override firstUpdated(): void {
    // What a form reset goes back to: the state the markup started with.
    this.#defaultChecked = this.checked;
  }

  protected override updated(changed: PropertyValues): void {
    if (this.#renderedDisabled !== (this.disabled || this.#formDisabled)) this.requestUpdate();
    if (changed.has('checked') || changed.has('value')) {
      this.#internals.setFormValue(this.checked ? this.value : null);
    }
  }

  #onClick(event: Event): void {
    event.stopPropagation();
    if (this.disabled || this.#formDisabled) return;
    const next = !this.checked;
    const accepted = this.dispatchEvent(
      new CustomEvent('change', {
        detail: { checked: next },
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    if (accepted) this.checked = next;
  }

  #onKeyDown(event: KeyboardEvent): void {
    // Space toggles, on key up, as a native button does; Enter does not tick a checkbox.
    if (event.key === 'Enter') event.preventDefault();
  }

  formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    this.requestUpdate();
  }

  formResetCallback(): void {
    this.checked = this.#defaultChecked;
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    this.checked = state !== null;
  }
}

if (!customElements.get('pb-checkbox')) customElements.define('pb-checkbox', PbCheckbox);

declare global {
  interface HTMLElementTagNameMap {
    'pb-checkbox': PbCheckbox;
  }
}
