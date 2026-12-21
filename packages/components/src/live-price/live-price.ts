import { LitElement, css, html, nothing, svg, type TemplateResult } from 'lit';
import { Speaker, spokenStyles } from '../speaker.ts';
import {
  CUE_MS,
  captionFor,
  isStale,
  maySpeak,
  priceView,
  spokenText,
  waitBeforeSpeaking,
  type PriceConnection,
} from './rules.ts';

const RECONNECT = svg`<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
  <path d="M12 7a5 5 0 1 1-2-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
</svg>`;

/**
 * The current price of something that changes under the reader (briefs/live-price.md). Look A: the
 * label above, the price large, a line below for the app's own text.
 *
 * The formatted price is the element's own light DOM, in the default slot, formatted by the app:
 * put `data-testid` (and any test's `toHaveText`) on that slotted element, not on the host, so the
 * text read is exactly the price, and it reads with scripts off. The element never formats money.
 *
 * Known and empty ("no bids yet") is `empty` with the app's `empty-text`, never `$0.00`. A missing
 * `value` that is not `empty` is "Not known". A price that may be out of date turns muted (not
 * faded, so it keeps its contrast) and says "Last known, reconnecting".
 *
 * A change shows a brief highlight, a static outline under `prefers-reduced-motion`. A change is
 * silent unless `announce` is set; then it is said once through the page's `pb-announcer`
 * (`announcement`, or "label, price"), at most once a second with the latest winning, never while
 * the connection is in doubt, never once final, and never for the first draw.
 */
export class PbLivePrice extends LitElement {
  static override properties = {
    value: { type: Number },
    empty: { type: Boolean, reflect: true },
    label: { type: String },
    emptyText: { type: String, attribute: 'empty-text' },
    state: { type: String },
    outcome: { type: String, reflect: true },
    announce: { type: Boolean },
    announcement: { type: String },
    changed: { state: true },
  };

  /** The price in cents. Only used to see that it changed; the text is the app's. Null is not known. */
  declare value: number | null;
  /** Known, and there is nothing yet ("no bids yet"). */
  declare empty: boolean;
  declare label: string;
  /** The app's words for no price yet. */
  declare emptyText: string;
  declare state: PriceConnection;
  declare outcome: 'open' | 'final';
  /** Say a change through the announcer. */
  declare announce: boolean;
  /** The app's sentence for the latest change ("New high bid $12.00 by Bidder 3f9a."). */
  declare announcement: string;
  declare changed: boolean;

  readonly #speaker = new Speaker(this);
  #drawn = false;
  #cueTimer: number | undefined;
  #speakTimer: number | undefined;
  #pending = '';
  #lastSpokenAt: number | null = null;

  constructor() {
    super();
    this.value = null;
    this.empty = false;
    this.label = '';
    this.emptyText = 'No bids yet';
    this.state = 'live';
    this.outcome = 'open';
    this.announce = false;
    this.announcement = '';
    this.changed = false;
  }

  static override styles = css`
    :host {
      display: block;
      font: var(--pb-font-size-md) / 1.4 var(--pb-font-family-sans);
      color: var(--pb-color-text);
    }
    .price {
      display: flex;
      flex-direction: column;
      gap: var(--pb-space-1);
    }
    .label,
    .caption {
      display: flex;
      align-items: center;
      gap: 6px;
      color: var(--pb-color-muted);
      font-size: var(--pb-font-size-sm);
    }
    .value {
      align-self: flex-start;
      padding: 0 var(--pb-space-2);
      margin: 0 calc(var(--pb-space-2) * -1);
      border-radius: var(--pb-radius-md);
      font-size: var(--pb-live-price-size, 2.75rem);
      font-weight: 700;
      line-height: 1.1;
      font-variant-numeric: tabular-nums;
      outline: 2px solid transparent;
      transition:
        background-color 1s ease-out,
        outline-color 1s ease-out;
    }
    .value.words {
      font-size: calc(var(--pb-live-price-size, 2.75rem) * 0.7);
    }
    .stale .value,
    .unknown .value {
      color: var(--pb-color-muted);
    }
    .value.changed {
      background: color-mix(in srgb, var(--pb-color-accent) 18%, var(--pb-color-surface));
      outline-color: var(--pb-color-accent);
      transition: none;
    }
    ::slotted([slot='detail']) {
      color: var(--pb-color-muted);
    }
    @media (prefers-reduced-motion: reduce) {
      .value {
        transition: none;
      }
    }
    @media (forced-colors: active) {
      .value.changed {
        outline-color: Highlight;
      }
    }
    ${spokenStyles}
  `;

  override disconnectedCallback(): void {
    window.clearTimeout(this.#cueTimer);
    window.clearTimeout(this.#speakTimer);
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
    const moved = changed.has('value') || changed.has('announcement');
    if (this.#drawn && moved && this.outcome !== 'final') this.#cue();
    if (this.#drawn && moved && this.announce && maySpeak(this.state, this.outcome === 'final')) {
      this.#queue(spokenText(this.announcement, this.label, this.#priceText()));
    }
    this.#drawn = true;
  }

  /** The text in the default slot only: not the app's detail line. */
  #priceText(): string {
    return [...this.childNodes]
      .filter((node) => !(node instanceof Element && node.hasAttribute('slot')))
      .map((node) => node.textContent)
      .join('')
      .trim();
  }

  /** The brief highlight: on now, off after a second. The CSS makes it a static outline when motion is reduced. */
  #cue(): void {
    this.changed = true;
    window.clearTimeout(this.#cueTimer);
    this.#cueTimer = window.setTimeout(() => {
      this.changed = false;
    }, CUE_MS);
  }

  #queue(text: string): void {
    if (text === '') return;
    this.#pending = text;
    if (this.#speakTimer !== undefined) return;
    const wait = waitBeforeSpeaking(this.#lastSpokenAt, Date.now());
    this.#speakTimer = window.setTimeout(() => {
      this.#speakTimer = undefined;
      this.#lastSpokenAt = Date.now();
      this.#speaker.say(this.#pending);
    }, wait);
  }

  override render(): TemplateResult {
    const final = this.outcome === 'final';
    const view = priceView(this.value, this.empty);
    const stale = view === 'price' && isStale(this.state, final);
    const caption = view === 'unknown' ? 'Not known' : captionFor(this.state, final);
    const label = this.label.trim();
    const cls = view === 'unknown' ? 'unknown' : stale ? 'stale' : '';
    return html`<div
        class="price ${cls}"
        role="group"
        aria-labelledby=${label === '' ? nothing : 'label'}
        aria-describedby=${caption === '' ? nothing : 'caption'}
      >
        ${label === '' ? nothing : html`<span class="label" id="label">${label}</span>`}
        <div class="value ${view === 'price' ? '' : 'words'} ${this.changed ? 'changed' : ''}">
          ${
            view === 'price'
              ? html`<slot></slot>`
              : view === 'empty'
                ? this.emptyText
                : html`<span aria-hidden="true">–</span>`
          }
        </div>
        <slot name="detail"></slot>
        ${
          caption === ''
            ? nothing
            : html`<span class="caption" id="caption"
                >${stale || view === 'price' ? RECONNECT : nothing}${caption}</span
              >`
        }
      </div>
      ${this.#speaker.region()}`;
  }
}

if (!customElements.get('pb-live-price')) {
  customElements.define('pb-live-price', PbLivePrice);
}

declare global {
  interface HTMLElementTagNameMap {
    'pb-live-price': PbLivePrice;
  }
}
