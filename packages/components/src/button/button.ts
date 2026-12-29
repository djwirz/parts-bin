import { LitElement, css, html, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

export type ButtonType = 'button' | 'submit' | 'reset';
export type ButtonVariant = 'primary' | 'secondary' | 'quiet';
export type ButtonSize = 'default' | 'large';

/**
 * A button that works inside a form: `type="submit"` submits it (with `name` and `value`, as a
 * native button does), `type="reset"` resets it. A real `<button>` sits inside, so the keyboard,
 * focus and accessible name are the browser's own (briefs/button.md).
 */
export class PbButton extends LitElement {
  static formAssociated = true;

  static override shadowRootOptions: ShadowRootInit = {
    mode: 'open',
    delegatesFocus: true,
  };

  static override properties = {
    type: { type: String, reflect: true },
    variant: { type: String, reflect: true },
    size: { type: String, reflect: true },
    label: { type: String },
    disabled: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    name: { type: String },
    value: { type: String },
  };

  declare type: string;
  declare variant: string;
  /**
   * `default` is 44 px, `large` 48 px. Taller ones (56, 72) are the app's call, through
   * `--pb-button-min-height` and `--pb-button-font-size`; the height never goes below 44 px.
   */
  declare size: string;
  /** The accessible name of an icon-only button. A button with text takes its name from the text. */
  declare label: string;
  declare disabled: boolean;
  /** Keeps its width, says it is busy, and ignores activation. */
  declare loading: boolean;
  declare name: string;
  declare value: string;

  readonly #internals = this.attachInternals();
  #warned = false;
  #iconOnly = false;
  #observer: MutationObserver | undefined;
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
    this.type = 'button';
    this.variant = 'primary';
    this.size = 'default';
    this.label = '';
    this.disabled = false;
    this.loading = false;
    this.name = '';
    this.value = '';
  }

  static override styles = css`
    :host {
      display: inline-block;
    }
    button {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--pb-space-2);
      box-sizing: border-box;
      /* The hooks are floored at 44 px, so no app can shrink the touch target. */
      --pb-button-height: max(44px, var(--pb-button-min-height, 44px));
      min-width: var(--pb-button-height);
      min-height: var(--pb-button-height);
      padding: 0 var(--pb-button-padding-x, var(--pb-space-5));
      /* A theme may set an action pair apart from its accent (felt-night, ADR 0015). */
      border: 2px solid var(--pb-color-action, var(--pb-color-accent));
      border-radius: var(--pb-radius-md);
      background: var(--pb-color-action, var(--pb-color-accent));
      color: var(--pb-color-action-text, var(--pb-color-accent-text));
      font: 600 var(--pb-button-font-size, var(--pb-font-size-lg)) / 1.2 var(--pb-font-family-sans);
      cursor: pointer;
    }
    :host([size='large']) button {
      --pb-button-height: max(44px, var(--pb-button-min-height, 48px));
    }
    /* No text, only an icon: a square at the button's height. */
    button[data-icon-only] {
      width: var(--pb-button-height);
      padding: 0;
    }
    :host([variant='secondary']) button {
      border-color: var(--pb-color-text);
      background: var(--pb-color-surface);
      color: var(--pb-color-text);
    }
    :host([variant='quiet']) button {
      border-color: transparent;
      background: transparent;
      color: var(--pb-color-accent);
      text-decoration: underline;
    }
    button:hover {
      filter: brightness(0.94);
    }
    button:active {
      filter: brightness(0.88);
    }
    button:focus-visible {
      outline: 3px solid var(--pb-color-focus);
      outline-offset: 2px;
    }
    /* :host raises the specificity above the variant rules, so every variant looks disabled alike. */
    :host button:disabled {
      border: 2px dashed var(--pb-color-muted);
      background: transparent;
      color: var(--pb-color-muted);
      text-decoration: none;
      cursor: not-allowed;
      filter: none;
    }
    :host([loading]) button {
      /* No dimming: it would lower the text contrast. The spinner says it is busy. */
      cursor: progress;
    }
    /* The spinner sits in the padding, so the button is exactly as wide as before. */
    .spinner {
      position: absolute;
      left: var(--pb-space-2);
      width: 12px;
      height: 12px;
    }
    @media (prefers-reduced-motion: no-preference) {
      .spinner {
        animation: spin 1.2s linear infinite;
      }
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
    @media (forced-colors: active) {
      :host button:disabled {
        border-color: GrayText;
        color: GrayText;
      }
    }
  `;

  override render(): TemplateResult {
    this.#renderedDisabled = this.disabled || this.#formDisabled;
    return html`<button
      part="button"
      type="button"
      ?disabled=${this.disabled || this.#formDisabled}
      aria-busy=${this.loading ? 'true' : 'false'}
      aria-label=${ifDefined(this.label || undefined)}
      ?data-icon-only=${this.#iconOnly}
      @click=${this.#onClick}
    >
      ${
        this.loading
          ? html`<svg class="spinner" viewBox="0 0 12 12" aria-hidden="true">
              <path
                d="M10 6A4 4 0 1 1 6 2"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
              />
            </svg>`
          : ''
      }
      <slot name="leading"></slot>
      <slot @slotchange=${this.#checkName}></slot>
    </button>`;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // `slotchange` does not fire when a text node's data is edited in place, so watch the text.
    this.#observer = new MutationObserver(() => {
      this.#checkName();
    });
    this.#observer.observe(this, { childList: true, characterData: true, subtree: true });
  }

  override disconnectedCallback(): void {
    this.#observer?.disconnect();
    this.#observer = undefined;
    super.disconnectedCallback();
  }

  override updated(): void {
    if (this.#renderedDisabled !== (this.disabled || this.#formDisabled)) this.requestUpdate();
  }

  #onClick(event: Event): void {
    if (this.disabled || this.#formDisabled || this.loading) {
      // The click goes no further, so a listener on the element never hears a refused press.
      event.stopPropagation();
      return;
    }
    const form = this.#internals.form;
    if (!form) return;
    if (this.type === 'submit') {
      // Like a native submit button, the pressed button's name and value go with the form.
      this.#internals.setFormValue(this.name ? this.value : null);
      form.requestSubmit();
      this.#internals.setFormValue(null);
    } else if (this.type === 'reset') {
      form.reset();
    }
  }

  formDisabledCallback(disabled: boolean): void {
    // A disabled fieldset disables the controls inside it.
    this.#formDisabled = disabled;
    this.requestUpdate();
  }

  /**
   * With no text, the button is icon-only: drawn square, and it needs `label`. A `label` is the
   * only name that reaches the inner `<button>`; an `aria-label` on the host does not, so it does
   * not count. A button with neither says so once while developing.
   */
  #checkName(): void {
    const iconOnly = this.textContent.trim() === '';
    if (iconOnly !== this.#iconOnly) {
      this.#iconOnly = iconOnly;
      this.requestUpdate();
    }
    if (this.#warned || !iconOnly || this.label !== '') return;
    this.#warned = true;
    console.warn('<pb-button> has no text and no label, so it has no accessible name.', this);
  }
}

if (!customElements.get('pb-button')) customElements.define('pb-button', PbButton);

declare global {
  interface HTMLElementTagNameMap {
    'pb-button': PbButton;
  }
}
