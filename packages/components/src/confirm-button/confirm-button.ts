import { LitElement, css, html, type TemplateResult } from 'lit';
import '../button/index.ts';

export type DisarmReason = 'blur' | 'escape' | 'timeout' | 'disabled';

/**
 * A button that needs a second press to do something hard to undo, with no dialog
 * (briefs/confirm-button.md). The first press arms it: the label becomes `confirm-label`, shown with
 * a warning glyph and a changed outline. The second press fires `pb-confirm`, and nothing else
 * fires an action. Blur, Escape, a time-out, or becoming disabled disarm it (`pb-disarm`, with the
 * reason). It is built on `pb-button`, which stays free of timers.
 *
 * Listen for `pb-confirm`. Clicks are not passed on, so a `click` listener never hears the arming
 * press by mistake.
 */
export class PbConfirmButton extends LitElement {
  static override shadowRootOptions: ShadowRootInit = { mode: 'open', delegatesFocus: true };

  static override properties = {
    variant: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    confirmLabel: { type: String, attribute: 'confirm-label' },
    cancelLabel: { type: String, attribute: 'cancel-label' },
    timeout: { type: Number },
    _spoken: { state: true },
  };

  declare variant: string;
  declare disabled: boolean;
  declare loading: boolean;
  /** What the button says while armed. It is also what a screen reader hears on arming. */
  declare confirmLabel: string;
  /** What a screen reader hears when an armed button is disarmed. */
  declare cancelLabel: string;
  /** Milliseconds before an armed button disarms itself. 0 means never. */
  declare timeout: number;
  declare _spoken: string;

  #armed = false;
  #timer: number | undefined;
  #spokenTimer: number | undefined;

  constructor() {
    super();
    this.variant = 'primary';
    this.disabled = false;
    this.loading = false;
    this.confirmLabel = 'Tap again to confirm';
    this.cancelLabel = 'Cancelled';
    this.timeout = 5000;
    this._spoken = '';
  }

  /** Whether the next press confirms. Read only: the app cannot arm the button from outside. */
  get armed(): boolean {
    return this.#armed;
  }

  static override styles = css`
    :host {
      display: inline-block;
    }
    /* The idle and armed labels share one cell, so the button is as wide as the longer of the two
       and does not jump when it arms. The one not shown is hidden from everyone, not just the eye. */
    .stack {
      display: inline-grid;
      justify-items: center;
    }
    .stack > * {
      grid-area: 1 / 1;
      display: inline-flex;
      align-items: center;
      gap: var(--pb-space-2);
    }
    :host(:not([armed])) .armed-label,
    :host([armed]) .idle-label {
      visibility: hidden;
    }
    /* Armed: a double line (border plus an inner ring) in the warn colour, on the surface colour,
       so the change is not colour alone and the button keeps its size. */
    :host([armed]) pb-button::part(button) {
      border-color: var(--pb-color-warn);
      background: var(--pb-color-surface);
      color: var(--pb-color-text);
      text-decoration: none;
      box-shadow:
        inset 0 0 0 2px var(--pb-color-surface),
        inset 0 0 0 4px var(--pb-color-warn);
    }
    .glyph {
      flex: none;
      width: 14px;
      height: 14px;
    }
    .spoken {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    @media (forced-colors: active) {
      :host([armed]) pb-button::part(button) {
        border-color: Highlight;
        box-shadow:
          inset 0 0 0 2px Canvas,
          inset 0 0 0 4px Highlight;
      }
    }
  `;

  override render(): TemplateResult {
    return html`<pb-button
        variant=${this.variant}
        ?disabled=${this.disabled}
        ?loading=${this.loading}
        @click=${this.#onClick}
        @focusout=${this.#onFocusOut}
        @keydown=${this.#onKeyDown}
      >
        <span class="stack">
          <span class="idle-label"><slot></slot></span>
          <span class="armed-label">
            <svg class="glyph" viewBox="0 0 14 14" aria-hidden="true">
              <path
                d="M7 1.5 13 12.5H1Z M7 5.5v3.5 M7 10.5v.5"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linejoin="round"
                stroke-linecap="round"
              />
            </svg>
            ${this.confirmLabel}
          </span>
        </span>
      </pb-button>
      <span class="spoken" role="status" aria-live="polite">${this._spoken}</span>`;
  }

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
    // A button that can no longer be pressed is not waiting for a second press.
    if ((changed.has('disabled') || changed.has('loading')) && (this.disabled || this.loading)) {
      this.#disarm('disabled');
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.clearTimeout(this.#timer);
    window.clearTimeout(this.#spokenTimer);
    this.#timer = undefined;
    this.#armed = false;
    this.toggleAttribute('armed', false);
  }

  #onClick(event: Event): void {
    // A refused press (disabled, loading) was already stopped inside pb-button and never gets here.
    event.stopPropagation();
    if (this.disabled || this.loading) return;
    if (!this.#armed) {
      this.#arm();
    } else {
      this.#reset();
      this.dispatchEvent(new CustomEvent('pb-confirm', { bubbles: true, composed: true }));
    }
  }

  #onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.#armed) {
      // Escape cancels the arming only; it must not also close a sheet the button sits in. Stopping
      // propagation is not enough: a modal dialog's own `cancel` is the browser's default action
      // for this key press, so that is prevented too.
      event.stopPropagation();
      event.preventDefault();
      this.#disarm('escape');
    }
  }

  #onFocusOut(): void {
    this.#disarm('blur');
  }

  #arm(): void {
    this.#armed = true;
    this.toggleAttribute('armed', true);
    window.clearTimeout(this.#timer);
    if (this.timeout > 0) {
      this.#timer = window.setTimeout(() => {
        this.#disarm('timeout');
      }, this.timeout);
    }
    this.#say(this.confirmLabel);
    this.dispatchEvent(new CustomEvent('pb-arm', { bubbles: true, composed: true }));
  }

  #reset(): void {
    window.clearTimeout(this.#timer);
    this.#timer = undefined;
    this.#armed = false;
    this.toggleAttribute('armed', false);
  }

  #disarm(reason: DisarmReason): void {
    if (!this.#armed) return;
    this.#reset();
    this.#say(this.cancelLabel);
    this.dispatchEvent(
      new CustomEvent('pb-disarm', { detail: { reason }, bubbles: true, composed: true }),
    );
  }

  /**
   * Say it once through the page's `pb-announcer`; with none on the page, through a live region of
   * its own, so the change is never silent. A time-out moves nothing and steals no focus.
   */
  #say(text: string): void {
    const announcer = document.querySelector('pb-announcer');
    if (typeof announcer?.announce === 'function') {
      void announcer.announce(text, { force: true });
      return;
    }
    window.clearTimeout(this.#spokenTimer);
    this._spoken = '';
    void this.updateComplete.then(() => {
      this._spoken = text;
      this.#spokenTimer = window.setTimeout(() => {
        this._spoken = '';
      }, 5000);
    });
  }
}

if (!customElements.get('pb-confirm-button')) {
  customElements.define('pb-confirm-button', PbConfirmButton);
}

declare global {
  interface HTMLElementTagNameMap {
    'pb-confirm-button': PbConfirmButton;
  }
}
