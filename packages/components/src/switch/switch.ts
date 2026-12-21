import { LitElement, css, html, type PropertyValues, type TemplateResult } from 'lit';

/**
 * A setting that is on or off, with a name and a line saying what it does (briefs/switch.md).
 * `role="switch"` with `aria-checked`: a setting the player keeps, not a mode toggle. Form
 * associated, so it submits `name` and `value` when on and nothing when off, like a checkbox.
 *
 * A user toggle fires a cancelable `change` with `detail.checked`. Unless the app calls
 * `preventDefault()`, the switch takes the new state; if it does, `checked` stays where it was and
 * is the app's to set (after a server has answered, say), with `pending` showing the wait. The
 * state is always shown as words ("On", "Off") as well as the thumb's place and mark.
 */
export class PbSwitch extends LitElement {
  static formAssociated = true;

  static override shadowRootOptions: ShadowRootInit = { mode: 'open', delegatesFocus: true };

  static override properties = {
    checked: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    pending: { type: Boolean, reflect: true },
    name: { type: String },
    value: { type: String },
  };

  declare checked: boolean;
  declare disabled: boolean;
  /** Busy while the app waits for an answer: presses are ignored. */
  declare pending: boolean;
  declare name: string;
  /** What is submitted when on. */
  declare value: string;

  readonly #internals = this.attachInternals();
  #formDisabled = false;
  /**
   * What the last render showed. Reflecting `disabled` back to false removes the host attribute
   * inside Lit's update, so the browser calls `formDisabledCallback(false)` while the update is
   * still pending and the `requestUpdate()` there is dropped. `updated()` compares and renders
   * again, so the inner control never keeps a stale state.
   */
  #renderedDisabled = false;
  #defaultChecked = false;

  constructor() {
    super();
    this.checked = false;
    this.disabled = false;
    this.pending = false;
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
    .track {
      position: relative;
      flex: none;
      box-sizing: border-box;
      width: 48px;
      height: 28px;
      border: 2px solid var(--pb-color-text);
      border-radius: var(--pb-radius-pill);
      background: transparent;
    }
    .thumb {
      position: absolute;
      top: 3px;
      left: 3px;
      display: grid;
      place-items: center;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: var(--pb-color-text);
      color: var(--pb-color-bg);
    }
    .thumb svg {
      width: 12px;
      height: 12px;
    }
    .on-mark,
    .spinner {
      display: none;
    }
    :host([checked]) .track {
      border-color: var(--pb-color-accent);
      background: var(--pb-color-accent);
    }
    :host([checked]) .thumb {
      left: 23px;
      background: var(--pb-color-accent-text);
      color: var(--pb-color-accent);
    }
    :host([checked]) .on-mark {
      display: block;
    }
    :host([checked]) .off-mark {
      display: none;
    }
    :host([pending]) .on-mark,
    :host([pending]) .off-mark {
      display: none;
    }
    :host([pending]) .spinner {
      display: block;
    }
    :host([pending]) button {
      cursor: progress;
    }
    @media (prefers-reduced-motion: no-preference) {
      .thumb {
        transition: left 0.12s ease-out;
      }
      :host([pending]) .spinner {
        animation: spin 1.2s linear infinite;
      }
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
    .text {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-width: 0;
    }
    .label {
      font-weight: 600;
    }
    .description {
      color: var(--pb-color-muted);
      font-size: var(--pb-font-size-md);
    }
    .state {
      flex: none;
      min-width: 3ch;
      font-weight: 700;
    }
    /* Disabled follows the button: a dashed outline and muted text, not dimming alone. */
    button:disabled {
      color: var(--pb-color-muted);
      cursor: not-allowed;
    }
    button:disabled .track,
    :host([checked]) button:disabled .track {
      border-style: dashed;
      border-color: var(--pb-color-muted);
      background: transparent;
    }
    button:disabled .thumb,
    :host([checked]) button:disabled .thumb {
      background: var(--pb-color-muted);
      color: var(--pb-color-bg);
    }
    :host([checked]) button:disabled .thumb {
      left: 23px;
    }
    @media (forced-colors: active) {
      .track {
        border-color: CanvasText;
      }
      .thumb {
        background: CanvasText;
        color: Canvas;
      }
      :host([checked]) .track {
        border-color: Highlight;
        background: Highlight;
      }
      :host([checked]) .thumb {
        background: HighlightText;
        color: Highlight;
      }
      button:disabled .track {
        border-color: GrayText;
      }
      button:disabled .thumb {
        background: GrayText;
      }
    }
  `;

  override render(): TemplateResult {
    this.#renderedDisabled = this.disabled || this.#formDisabled;
    return html`<button
      type="button"
      role="switch"
      aria-checked=${this.checked ? 'true' : 'false'}
      aria-busy=${this.pending ? 'true' : 'false'}
      aria-labelledby="label"
      aria-describedby="description"
      ?disabled=${this.disabled || this.#formDisabled}
      @click=${this.#onClick}
      @keydown=${this.#onKeyDown}
    >
      <span class="track" aria-hidden="true">
        <span class="thumb">
          <svg class="on-mark" viewBox="0 0 12 12">
            <path
              d="M2.5 6.5 5 9l4.5-5.5"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <svg class="off-mark" viewBox="0 0 12 12">
            <path
              d="M3 6h6"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
          <svg class="spinner" viewBox="0 0 12 12">
            <path
              d="M10 6A4 4 0 1 1 6 2"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
        </span>
      </span>
      <span class="text">
        <span class="label" id="label"><slot></slot></span>
        <span class="description" id="description"><slot name="description"></slot></span>
      </span>
      <span class="state" aria-hidden="true">${this.checked ? 'On' : 'Off'}</span>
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
    if (this.disabled || this.#formDisabled || this.pending) return;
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
    // Space toggles, on key up, as a native button does; Enter does not toggle a switch.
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

if (!customElements.get('pb-switch')) customElements.define('pb-switch', PbSwitch);

declare global {
  interface HTMLElementTagNameMap {
    'pb-switch': PbSwitch;
  }
}
