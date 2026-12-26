import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from 'lit';

export type CloseReason = 'button' | 'escape' | 'backdrop' | 'app';

const focusable = [
  'a[href]',
  'button',
  'input:not([type="hidden"])',
  'select',
  'textarea',
  'summary',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(',');

/** The element with focus, looking into shadow roots. */
const deepActive = (): HTMLElement | null => {
  let active: Element | null = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active instanceof HTMLElement ? active : null;
};

/** The first thing in `root` a person can focus: a native control, or an element that delegates focus. */
const firstFocusable = (root: Element): HTMLElement | null => {
  for (const el of [root, ...root.querySelectorAll('*')]) {
    if (!(el instanceof HTMLElement)) continue;
    if (el.matches(':disabled') || el.hasAttribute('disabled') || el.hidden) continue;
    if (el.matches(focusable) || el.shadowRoot?.delegatesFocus === true) return el;
  }
  return null;
};

let locks = 0;
let savedOverflow = '';

/**
 * A panel over the page for the things around a game that are not the game (briefs/sheet.md).
 * A native `<dialog>` opened with `showModal()`, so the page behind is inert and the browser keeps
 * focus inside. A header (the title and a close button), a body that scrolls, and a `footer` slot
 * that stays in view. Close is by the button, Escape or the backdrop; the app can stop it by
 * calling `preventDefault()` on `pb-close`. The sheet puts no content of its own in the body and
 * keeps no state for the app.
 */
export class PbSheet extends LitElement {
  static override properties = {
    open: { type: Boolean, reflect: true },
    label: { type: String },
    placement: { type: String, reflect: true },
    headingLevel: { type: Number, attribute: 'heading-level' },
    closeLabel: { type: String, attribute: 'close-label' },
    hideClose: { type: Boolean, attribute: 'hide-close' },
    _hasFooter: { state: true },
    _scrolls: { state: true },
  };

  declare open: boolean;
  /** The dialog's name, shown as its title. */
  declare label: string;
  /**
   * `auto` (the default): a bottom sheet on a phone, a side panel on a wide screen. Or force one:
   * `bottom`, `side`, `center` (a centred panel), `top` (docked to the top, clear of the keyboard)
   * or `orientation` (the bottom sheet upright, a centred panel on its side).
   */
  declare placement: string;
  /** The level of the title as a heading, for the app to set. */
  declare headingLevel: number;
  /** The close button's name. */
  declare closeLabel: string;
  /** Leaves out the header's close button, for a sheet whose body has its own way back. */
  declare hideClose: boolean;
  declare _hasFooter: boolean;
  declare _scrolls: boolean;

  #opener: HTMLElement | null = null;
  #announcedClose = false;
  #pointerDownOnBackdrop = false;
  #locked = false;

  constructor() {
    super();
    this.open = false;
    this.label = '';
    this.placement = 'auto';
    this.headingLevel = 2;
    this.closeLabel = 'Close';
    this.hideClose = false;
    this._hasFooter = false;
    this._scrolls = false;
  }

  static override styles = css`
    :host {
      display: contents;
    }
    dialog {
      /* The dialog is the panel: its content fills it, so a press on the dialog itself is a press on
         the backdrop. */
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      border: 1px solid var(--pb-color-line);
      background: var(--pb-color-surface);
      color: var(--pb-color-text);
      font: var(--pb-font-size-lg) / 1.4 var(--pb-font-family-sans);
      overflow: hidden;
      overscroll-behavior: contain;
      /* Bottom sheet: the full width, up to most of the height, above the home bar. */
      inset: auto 0 0 0;
      width: 100%;
      max-width: none;
      height: auto;
      max-height: 85dvh;
      border-radius: var(--pb-radius-md) var(--pb-radius-md) 0 0;
      border-bottom: 0;
    }
    dialog:not([open]) {
      display: none;
    }
    dialog[open] {
      display: flex;
      flex-direction: column;
    }
    dialog::backdrop {
      background: color-mix(in srgb, var(--pb-color-bg) 70%, transparent);
    }
    :host([placement='side']) dialog {
      inset: 0 0 0 auto;
      width: min(26rem, 100%);
      max-height: none;
      height: 100dvh;
      border-radius: var(--pb-radius-md) 0 0 var(--pb-radius-md);
      border-bottom: 1px solid var(--pb-color-line);
      border-right: 0;
    }
    @media (min-width: 640px) {
      :host(
          :not(
            [placement='bottom'],
            [placement='center'],
            [placement='top'],
            [placement='orientation']
          )
        )
        dialog {
        inset: 0 0 0 auto;
        width: min(26rem, 100%);
        max-height: none;
        height: 100dvh;
        border-radius: var(--pb-radius-md) 0 0 var(--pb-radius-md);
        border-bottom: 1px solid var(--pb-color-line);
        border-right: 0;
      }
      :host(
          :not(
            [placement='bottom'],
            [placement='center'],
            [placement='top'],
            [placement='orientation']
          )
        )
        .grab {
        display: none;
      }
    }
    :host([placement='side']) .grab {
      display: none;
    }
    /* Centred: a panel in the middle at every width. */
    :host([placement='center']) dialog {
      inset: 0;
      margin: auto;
      width: min(35rem, 94vw);
      height: fit-content;
      max-height: min(92dvh, 40rem);
      border-radius: var(--pb-radius-md);
      border-bottom: 1px solid var(--pb-color-line);
    }
    :host([placement='center']) .grab {
      display: none;
    }
    /* Top: docked to the top edge, short enough to stay clear of an on-screen keyboard. Upright, it
       is the full width; on its side, a centred panel just below the top edge. */
    :host([placement='top']) dialog {
      inset: 0 0 auto 0;
      width: 100%;
      max-height: 50dvh;
      border-radius: 0 0 var(--pb-radius-md) var(--pb-radius-md);
      border-top: 0;
      padding-top: env(safe-area-inset-top);
    }
    :host([placement='top']) .grab {
      display: none;
    }
    @media (orientation: landscape) {
      :host([placement='top']) dialog {
        inset: var(--pb-space-3) 0 auto 0;
        margin: 0 auto;
        width: min(35rem, 94vw);
        max-height: calc(50dvh - var(--pb-space-3));
        border-radius: var(--pb-radius-md);
        border-top: 1px solid var(--pb-color-line);
        padding-top: 0;
      }
      /* Orientation: the bottom sheet upright (the base rules), the centred panel on its side. */
      :host([placement='orientation']) dialog {
        inset: 0;
        margin: auto;
        width: min(35rem, 94vw);
        height: fit-content;
        max-height: min(92dvh, 40rem);
        border-radius: var(--pb-radius-md);
        border-bottom: 1px solid var(--pb-color-line);
      }
      :host([placement='orientation']) .grab {
        display: none;
      }
    }
    :host(:is([placement='center'], [placement='top'])) footer:not(.empty) {
      padding-bottom: var(--pb-space-3);
    }
    :host(:is([placement='center'], [placement='top'])) .body:last-child {
      padding-bottom: var(--pb-space-4);
    }
    .grab {
      flex: none;
      width: 36px;
      height: 4px;
      margin: var(--pb-space-2) auto 0;
      border-radius: 2px;
      background: var(--pb-color-muted);
    }
    header {
      display: flex;
      flex: none;
      align-items: center;
      justify-content: space-between;
      gap: var(--pb-space-3);
      padding: var(--pb-space-2) var(--pb-space-3) var(--pb-space-2) var(--pb-space-4);
      border-bottom: 1px solid var(--pb-color-line);
    }
    .title {
      font-size: var(--pb-font-size-lg);
      font-weight: 700;
    }
    .title:focus-visible {
      outline: 3px solid var(--pb-color-focus);
      outline-offset: 2px;
    }
    .close {
      display: grid;
      flex: none;
      place-items: center;
      width: 44px;
      height: 44px;
      padding: 0;
      border: 2px solid transparent;
      border-radius: var(--pb-radius-md);
      background: transparent;
      color: var(--pb-color-text);
      cursor: pointer;
    }
    .close svg {
      width: 16px;
      height: 16px;
    }
    .close:focus-visible,
    .body:focus-visible {
      outline: 3px solid var(--pb-color-focus);
      outline-offset: 2px;
    }
    /* Only the body scrolls. */
    .body {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: var(--pb-space-4);
    }
    footer {
      flex: none;
      padding: var(--pb-space-3) var(--pb-space-4);
      border-top: 1px solid var(--pb-color-line);
    }
    footer.empty {
      display: none;
    }
    /* Keep clear of notches and the home bar. */
    :host(:not([placement='side'])) footer:not(.empty) {
      padding-bottom: calc(var(--pb-space-3) + env(safe-area-inset-bottom));
    }
    :host(:not([placement='side'])) .body:last-child {
      padding-bottom: calc(var(--pb-space-4) + env(safe-area-inset-bottom));
    }
    @media (prefers-reduced-motion: no-preference) {
      dialog[open] {
        animation: slide-up 0.18s ease-out;
      }
      @media (min-width: 640px) {
        :host(
            :not(
              [placement='bottom'],
              [placement='center'],
              [placement='top'],
              [placement='orientation']
            )
          )
          dialog[open] {
          animation-name: slide-in;
        }
      }
      :host([placement='side']) dialog[open] {
        animation-name: slide-in;
      }
      :host([placement='center']) dialog[open] {
        animation-name: fade-in;
      }
      :host([placement='top']) dialog[open] {
        animation-name: slide-down;
      }
      @media (orientation: landscape) {
        :host([placement='orientation']) dialog[open] {
          animation-name: fade-in;
        }
      }
    }
    @keyframes slide-down {
      from {
        transform: translateY(-24px);
        opacity: 0;
      }
    }
    @keyframes fade-in {
      from {
        transform: scale(0.97);
        opacity: 0;
      }
    }
    @keyframes slide-up {
      from {
        transform: translateY(24px);
        opacity: 0;
      }
    }
    @keyframes slide-in {
      from {
        transform: translateX(24px);
        opacity: 0;
      }
    }
    @media (forced-colors: active) {
      dialog {
        border-color: CanvasText;
      }
    }
  `;

  get #dialog(): HTMLDialogElement | null {
    return this.renderRoot.querySelector('dialog');
  }

  override render(): TemplateResult {
    return html`<dialog
      aria-labelledby="title"
      aria-modal="true"
      @cancel=${this.#onCancel}
      @close=${this.#onNativeClose}
      @pointerdown=${this.#onPointerDown}
      @click=${this.#onClick}
    >
      <div class="grab" aria-hidden="true"></div>
      <header>
        <div class="title" id="title" role="heading" aria-level=${this.headingLevel} tabindex="-1">
          ${this.label}
        </div>
        ${
          this.hideClose
            ? nothing
            : html`<button
                class="close"
                type="button"
                aria-label=${this.closeLabel}
                @click=${() => {
                  this.#requestClose('button');
                }}
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path
                    d="M3 3l10 10M13 3 3 13"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                  />
                </svg>
              </button>`
        }
      </header>
      <div class="body" tabindex=${this._scrolls ? '0' : nothing}>
        <slot @slotchange=${this.#measure}></slot>
      </div>
      <footer class=${this._hasFooter ? '' : 'empty'}>
        <slot name="footer" @slotchange=${this.#onFooterChange}></slot>
      </footer>
    </dialog>`;
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (!changed.has('open')) return;
    const dialog = this.#dialog;
    if (!dialog) return;
    if (this.open && !dialog.open) {
      this.#show(dialog);
    } else if (!this.open && dialog.open) {
      this.#hide(dialog);
    } else if (!this.open && changed.get('open') === true) {
      this.#afterClose();
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#unlock();
  }

  #show(dialog: HTMLDialogElement): void {
    this.#opener = deepActive();
    this.#announcedClose = false;
    dialog.showModal();
    this.#lock();
    this.#measure();
    // The browser puts focus on the first control in the dialog, which is the close button. The
    // brief asks for the first control in the body, or the title when there is none (a rules page).
    const body = this.renderRoot.querySelector('slot:not([name])');
    const first = (body as HTMLSlotElement | null)
      ?.assignedElements({ flatten: true })
      .map(firstFocusable)
      .find((el) => el !== null);
    (first ?? this.renderRoot.querySelector<HTMLElement>('.title'))?.focus();
    this.dispatchEvent(new CustomEvent('pb-open', { bubbles: true, composed: true }));
  }

  #hide(dialog: HTMLDialogElement): void {
    dialog.close();
    this.#afterClose();
  }

  #afterClose(): void {
    this.#unlock();
    const opener = this.#opener;
    this.#opener = null;
    // The browser restores focus itself; this covers an opener it could not (re-rendered, for one).
    if (opener?.isConnected === true && deepActive() !== opener) opener.focus();
    if (!this.#announcedClose) {
      this.dispatchEvent(
        new CustomEvent('pb-close', { detail: { reason: 'app' }, bubbles: true, composed: true }),
      );
    }
    this.#announcedClose = false;
  }

  #requestClose(reason: CloseReason): void {
    const accepted = this.dispatchEvent(
      new CustomEvent('pb-close', {
        detail: { reason },
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    if (!accepted) return;
    this.#announcedClose = true;
    this.open = false;
  }

  #onCancel(event: Event): void {
    // Escape. The sheet decides, so the app can stop it, and `pb-close` is always the one event.
    event.preventDefault();
    this.#requestClose('escape');
  }

  #onNativeClose(): void {
    // The browser closed it on its own (a second Escape in some browsers, when the first was
    // refused): if the app still wants it open, open it again.
    const dialog = this.#dialog;
    if (this.open && dialog && !dialog.open) dialog.showModal();
  }

  #onPointerDown(event: PointerEvent): void {
    this.#pointerDownOnBackdrop = event.target === this.#dialog;
  }

  #onClick(event: MouseEvent): void {
    // A press that starts inside and is released on the backdrop (a drag) is not a backdrop press.
    if (event.target === this.#dialog && this.#pointerDownOnBackdrop)
      this.#requestClose('backdrop');
    this.#pointerDownOnBackdrop = false;
  }

  #onFooterChange(event: Event): void {
    this._hasFooter = (event.target as HTMLSlotElement).assignedNodes().length > 0;
  }

  /** A body that scrolls and holds nothing to focus needs a tab stop of its own, to be scrolled by keyboard. */
  #measure = (): void => {
    const body = this.renderRoot.querySelector<HTMLElement>('.body');
    const slot = this.renderRoot.querySelector<HTMLSlotElement>('slot:not([name])');
    if (!body || !slot) return;
    const hasControl = slot.assignedElements({ flatten: true }).some((el) => firstFocusable(el));
    this._scrolls = !hasControl && body.scrollHeight > body.clientHeight;
  };

  /** The page behind does not move while a sheet is open. */
  #lock(): void {
    if (this.#locked) return;
    this.#locked = true;
    if (locks === 0) {
      savedOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
    }
    locks += 1;
  }

  #unlock(): void {
    if (!this.#locked) return;
    this.#locked = false;
    locks -= 1;
    if (locks === 0) document.documentElement.style.overflow = savedOverflow;
  }
}

if (!customElements.get('pb-sheet')) customElements.define('pb-sheet', PbSheet);

declare global {
  interface HTMLElementTagNameMap {
    'pb-sheet': PbSheet;
  }
}
