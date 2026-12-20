import { LitElement, css, html, nothing, svg, type TemplateResult } from 'lit';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import '../button/index.ts';
import { STATES } from '../state-pill/states.ts';
import { Speaker, spokenStyles } from '../speaker.ts';
import { SLOW_LINE, STATUSES, UNKNOWN, isStatus, type StatusDef } from './statuses.ts';

/**
 * A line that says what is wrong with the connection to a table, and offers the one thing to do
 * about it (briefs/status-banner.md). The vocabulary is closed: the app sets `status`, and the
 * element supplies the words, the glyph, the tone and the label of the action. The app handles the
 * action, by `pb-action`, or by `href` when the action is a link.
 *
 * It says the change once through the page's `pb-announcer`, and does not use `role="status"`
 * itself. With no status it draws nothing and takes no space. It never reconnects, retries or counts
 * down: that is the table client's job.
 */
export class PbStatusBanner extends LitElement {
  static override properties = {
    status: { type: String, reflect: true },
    label: { type: String },
    href: { type: String },
    slow: { type: Boolean },
  };

  /** One of connecting, elsewhere, outdated, full, left, missing; empty for no banner. */
  declare status: string;
  /** The app's own wording. It replaces the words only, never what the status means. */
  declare label: string;
  /** Makes the action a link to this address instead of a button that fires `pb-action`. */
  declare href: string;
  /** The server is a free-tier host that sleeps, so `connecting` adds a line about the wait. */
  declare slow: boolean;

  readonly #speaker = new Speaker(this);

  constructor() {
    super();
    this.status = '';
    this.label = '';
    this.href = '';
    this.slow = false;
  }

  static override styles = css`
    :host {
      display: block;
      font: var(--pb-font-size-md) / 1.4 var(--pb-font-family-sans);
      color: var(--pb-color-text);
    }
    .bar {
      --tone: var(--pb-color-muted);
      display: flex;
      align-items: center;
      gap: var(--pb-space-3);
      box-sizing: border-box;
      padding: var(--pb-space-2) var(--pb-space-4);
      background: var(--pb-color-surface);
      border-bottom: 3px solid var(--tone);
    }
    .bar[data-tone='pending'] {
      --tone: var(--pb-color-accent);
    }
    .bar[data-tone='caution'] {
      --tone: var(--pb-color-warn);
    }
    .bar[data-tone='negative'] {
      --tone: var(--pb-color-bad);
    }
    svg {
      width: 12px;
      height: 12px;
      flex: none;
      color: var(--tone);
    }
    .words {
      flex: 1;
      min-width: 0;
    }
    .slow {
      display: block;
      color: var(--pb-color-muted);
      font-size: var(--pb-font-size-sm);
    }
    a.action {
      display: inline-flex;
      align-items: center;
      box-sizing: border-box;
      min-height: 44px;
      padding: 0 var(--pb-space-4);
      border: 1.5px solid var(--pb-color-accent);
      border-radius: var(--pb-radius-md);
      color: var(--pb-color-text);
      font-weight: 600;
      text-decoration: none;
      white-space: nowrap;
    }
    a.action:focus-visible {
      outline: 3px solid var(--pb-color-focus);
      outline-offset: 2px;
    }
    @media (prefers-reduced-motion: no-preference) {
      .bar[data-status='connecting'] svg {
        animation: spin 1.2s linear infinite;
      }
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
    @media (forced-colors: active) {
      .bar {
        border: 1.5px solid CanvasText;
        border-bottom-width: 3px;
      }
      svg {
        color: CanvasText;
      }
    }
    ${spokenStyles}
  `;

  /** The words as said and shown: the app's wording, else the fixed words, with the wait line. */
  #words(def: StatusDef): string {
    return this.label.trim() !== '' ? this.label.trim() : def.words;
  }

  override render(): TemplateResult {
    const status = this.status.trim();
    const def = isStatus(status) ? STATUSES[status] : status === '' ? undefined : UNKNOWN;
    return html`${def ? this.#bar(status, def) : nothing}${this.#speaker.region()}`;
  }

  #bar(status: string, def: StatusDef): TemplateResult {
    const showSlow = status === 'connecting' && this.slow;
    return html`<div class="bar" data-status=${status} data-tone=${def.tone}>
      <svg viewBox="0 0 12 12" aria-hidden="true">
        ${svg`${unsafeSVG(STATES[def.glyph].glyph)}`}
      </svg>
      <span class="words"
        >${this.#words(def)}${showSlow ? html`<span class="slow">${SLOW_LINE}</span>` : nothing}</span
      >
      ${
        def.action === undefined
          ? nothing
          : this.href !== ''
            ? html`<a class="action" href=${this.href}>${def.action}</a>`
            : html`<pb-button variant="secondary" @click=${this.#onAction}
                >${def.action}</pb-button
              >`
      }
    </div>`;
  }

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
    const status = this.status.trim();
    if (changed.has('status') && status !== '') {
      const words = this.#words(isStatus(status) ? STATUSES[status] : UNKNOWN);
      this.#speaker.say(status === 'connecting' && this.slow ? `${words} ${SLOW_LINE}` : words, {
        force: true,
      });
    }
  }

  #onAction(event: Event): void {
    event.stopPropagation();
    this.dispatchEvent(
      new CustomEvent('pb-action', {
        detail: { status: this.status },
        bubbles: true,
        composed: true,
      }),
    );
  }
}

if (!customElements.get('pb-status-banner'))
  customElements.define('pb-status-banner', PbStatusBanner);

declare global {
  interface HTMLElementTagNameMap {
    'pb-status-banner': PbStatusBanner;
  }
}
