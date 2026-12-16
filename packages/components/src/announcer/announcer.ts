import { LitElement, css, html, nothing, type TemplateResult } from 'lit';

export interface AnnounceOptions {
  /** Speak the message again even if it is the same as the last one. */
  force?: boolean;
  /** For the rare urgent message. The default is polite. */
  assertive?: boolean;
}

type Kind = 'polite' | 'assertive';

/**
 * One live region per page, which speaks each change once (briefs/announcer.md). The regions are in
 * the page from the start, because a live region added together with its text is often not read.
 * They are visually hidden, never `display: none`, which is not announced. The app decides what
 * is worth saying; this only says it.
 */
export class PbAnnouncer extends LitElement {
  static override properties = {
    visible: { type: Boolean, reflect: true },
    clearAfter: { type: Number, attribute: 'clear-after' },
    _shown: { state: true },
  };

  /** Shows the last message on the page, for the workshop and for debugging. */
  declare visible: boolean;
  /** Milliseconds before a spoken message is cleared from the region. */
  declare clearAfter: number;
  declare _shown: string;

  static #instances = 0;
  readonly #last: Record<Kind, string> = { polite: '', assertive: '' };
  readonly #timers: Partial<Record<Kind, number>> = {};

  constructor() {
    super();
    this.visible = false;
    this.clearAfter = 5000;
    this._shown = '';
  }

  static override styles = css`
    :host {
      display: block;
    }
    /* The standard visually-hidden technique: still read by a screen reader, takes no space. */
    .region {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip: rect(0 0 0 0);
      clip-path: inset(50%);
      white-space: nowrap;
      border: 0;
    }
    .shown {
      box-sizing: border-box;
      min-height: 60px;
      padding: var(--pb-space-3) var(--pb-space-4);
      border: 1.5px dashed var(--pb-color-muted);
      border-radius: var(--pb-radius-sm);
      background: var(--pb-color-surface);
      color: var(--pb-color-text);
      font: var(--pb-font-size-md) / 1.4 var(--pb-font-family-sans);
    }
  `;

  override connectedCallback(): void {
    super.connectedCallback();
    PbAnnouncer.#instances += 1;
    if (PbAnnouncer.#instances > 1) {
      console.warn(
        'More than one <pb-announcer> is on the page; use one, so messages are not doubled.',
      );
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    PbAnnouncer.#instances -= 1;
  }

  override render(): TemplateResult {
    return html`<div
        class="region"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-kind="polite"
      ></div>
      <div
        class="region"
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
        data-kind="assertive"
      ></div>
      ${this.visible ? html`<div class="shown" aria-hidden="true">${this._shown}</div>` : nothing}`;
  }

  /**
   * Say `text`. The same text twice in a row is said once unless `force` is set. The region is
   * cleared and then set on the next frame, so a screen reader sees a change.
   */
  async announce(text: string, options: AnnounceOptions = {}): Promise<void> {
    const message = text.trim();
    if (message === '') return;
    const kind: Kind = options.assertive === true ? 'assertive' : 'polite';
    if (message === this.#last[kind] && options.force !== true) return;
    this.#last[kind] = message;
    this._shown = message;
    await this.updateComplete;
    const region = this.renderRoot.querySelector<HTMLElement>(`[data-kind="${kind}"]`);
    if (!region) return;
    window.clearTimeout(this.#timers[kind]);
    region.textContent = '';
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        resolve();
      });
    });
    region.textContent = message;
    // Spoken once, then gone, so it does not linger for people who browse the region.
    this.#timers[kind] = window.setTimeout(() => {
      region.textContent = '';
    }, this.clearAfter);
  }
}

if (!customElements.get('pb-announcer')) customElements.define('pb-announcer', PbAnnouncer);

declare global {
  interface HTMLElementTagNameMap {
    'pb-announcer': PbAnnouncer;
  }
}
