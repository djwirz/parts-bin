import { LitElement, css, html, nothing, svg, type TemplateResult } from 'lit';
import { Speaker, spokenStyles } from '../speaker.ts';
import {
  DEFAULT_MILESTONES,
  SOON_MS,
  coarseRemaining,
  formatRemaining,
  milestoneCrossed,
  milestoneText,
  parseInstant,
  parseMilestones,
  remainingShare,
  type CountdownConnection,
} from './rules.ts';

const milestoneList = {
  fromAttribute: (value: string | null): number[] =>
    value === null ? [...DEFAULT_MILESTONES] : parseMilestones(value),
};

const NOTES: Record<CountdownConnection, string> = {
  live: '',
  connecting: 'Connecting\u2026',
  reconnecting: 'Time may be off: reconnecting',
  offline: 'Time may be off: offline',
};

const WARNING = svg`<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
  <path d="M7 1.5 13 12H1z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
  <path d="M7 5.5v3" stroke="currentColor" stroke-width="1.6" />
</svg>`;

/**
 * Time left until something ends or starts (briefs/countdown.md). Look C: the time as text, and a
 * thin bar for the share of the span still to run.
 *
 * It ticks once a second and is not live: `role="timer"` is silent, and its accessible name is a
 * coarse "about 4 minutes" that changes about once a minute. The bar is `aria-hidden` and adds
 * nothing to what is said. Milestones (`announce-at`, default 5 minutes, 1 minute, 10 seconds) go
 * through the page's `pb-announcer`, once each. A target that is missing or invalid is "Not
 * known", never `0s`. The server's clock decides the moment; this element only counts the client's.
 */
export class PbCountdown extends LitElement {
  static override properties = {
    target: { type: String },
    from: { type: String },
    mode: { type: String },
    state: { type: String },
    ended: { type: Boolean, reflect: true },
    announceAt: { attribute: 'announce-at', converter: milestoneList },
    now: { type: Number },
    tick: { state: true },
  };

  /** When it ends (or starts): an ISO string or milliseconds. Missing or invalid is not known. */
  declare target: string | number | null;
  /** When the span began, for the bar. Without it there is no bar: it is not guessed. */
  declare from: string | number | null;
  declare mode: 'ends' | 'starts';
  /** How sure the connection is. */
  declare state: CountdownConnection;
  /** The app says it is over. Past the target and not `ended` reads "Ending now…". */
  declare ended: boolean;
  /** Milestones to say, in seconds left. An empty list says none. */
  declare announceAt: number[];
  /** An injected clock in milliseconds, for stories and tests. Unset, the page's clock is used and the element ticks. */
  declare now: number | null;
  declare tick: number;

  readonly #speaker = new Speaker(this);
  #timer: number | undefined;
  #previous: number | null = null;
  #said = new Set<number>();
  #lastTarget: number | null = null;

  constructor() {
    super();
    this.target = null;
    this.from = null;
    this.mode = 'ends';
    this.state = 'live';
    this.ended = false;
    this.announceAt = [...DEFAULT_MILESTONES];
    this.now = null;
    this.tick = 0;
  }

  static override styles = css`
    :host {
      display: block;
      font: var(--pb-font-size-md) / 1.4 var(--pb-font-family-sans);
      color: var(--pb-color-text);
    }
    .countdown {
      display: flex;
      flex-direction: column;
      gap: var(--pb-space-1);
      max-width: 340px;
    }
    .caption {
      display: flex;
      align-items: center;
      gap: 6px;
      color: var(--pb-color-muted);
      font-size: var(--pb-font-size-sm);
    }
    .soon .caption {
      color: var(--pb-color-warn);
      font-weight: 600;
    }
    .time {
      font-size: var(--pb-countdown-size, 1.75rem);
      font-weight: 700;
      line-height: 1.1;
      font-variant-numeric: tabular-nums;
    }
    .soon .time {
      color: var(--pb-color-warn);
    }
    .unknown .time {
      color: var(--pb-color-muted);
    }
    .bar {
      box-sizing: border-box;
      width: 100%;
      height: 6px;
      margin-top: var(--pb-space-1);
      border-radius: var(--pb-radius-pill);
      background: var(--pb-color-line);
      overflow: hidden;
    }
    .soon .bar {
      height: 10px;
    }
    .fill {
      height: 100%;
      background: var(--pb-color-accent);
      transition: width 1s linear;
    }
    .soon .fill {
      background: repeating-linear-gradient(90deg, var(--pb-color-warn) 0 6px, transparent 6px 9px);
    }
    .bar.unknown-bar {
      border: 1px dashed var(--pb-color-muted);
      background: transparent;
    }
    .note {
      color: var(--pb-color-muted);
      font-size: var(--pb-font-size-sm);
    }
    ::slotted([slot='caveat']) {
      color: var(--pb-color-muted);
      font-size: var(--pb-font-size-sm);
    }
    @media (prefers-reduced-motion: reduce) {
      .fill {
        transition: none;
      }
    }
    @media (forced-colors: active) {
      .bar {
        border: 1px solid CanvasText;
      }
      .fill {
        background: Highlight;
      }
      .soon .fill {
        background: repeating-linear-gradient(90deg, Highlight 0 6px, transparent 6px 9px);
      }
    }
    ${spokenStyles}
  `;

  override connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener('visibilitychange', this.#onVisibility);
    this.#start();
  }

  override disconnectedCallback(): void {
    document.removeEventListener('visibilitychange', this.#onVisibility);
    this.#stop();
    super.disconnectedCallback();
  }

  readonly #onVisibility = (): void => {
    if (document.hidden) {
      this.#stop();
    } else {
      // What happened while hidden is not news: look again from scratch.
      this.#previous = null;
      this.#start();
      this.tick += 1;
    }
  };

  #start(): void {
    this.#stop();
    if (this.now !== null || document.hidden) return;
    this.#timer = window.setInterval(() => {
      this.tick += 1;
    }, 1000);
  }

  #stop(): void {
    window.clearInterval(this.#timer);
    this.#timer = undefined;
  }

  #clock(): number {
    return this.now ?? Date.now();
  }

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (changed.has('now')) this.#start();
    const target = parseInstant(this.target);
    if (target !== this.#lastTarget) {
      // A new target is a new countdown: nothing has been said for it yet.
      this.#lastTarget = target;
      this.#previous = null;
      this.#said.clear();
    }
    if (target === null || this.ended) {
      this.#previous = null;
      return;
    }
    const left = target - this.#clock();
    const crossed = milestoneCrossed(this.#previous, left, this.announceAt);
    this.#previous = left;
    if (crossed !== null && !this.#said.has(crossed)) {
      this.#said.add(crossed);
      this.#speaker.say(milestoneText(crossed, this.mode));
    }
  }

  override render(): TemplateResult {
    const target = parseInstant(this.target);
    const note = NOTES[this.state];
    const noteHtml = note === '' ? nothing : html`<span class="note">${note}</span>`;
    const caveat = html`<slot name="caveat"></slot>`;
    const starts = this.mode === 'starts';

    if (target === null) {
      return this.#shell(
        'unknown',
        'Not known',
        'Not known',
        '\u2013',
        null,
        noteHtml,
        caveat,
        true,
      );
    }
    if (this.ended) {
      return this.#shell('', 'Ended', 'Ended', 'Ended', null, noteHtml, caveat);
    }
    const now = this.#clock();
    const left = target - now;
    if (left <= 0) {
      const word = starts ? 'Starting now\u2026' : 'Ending now\u2026';
      return this.#shell('', word, word, word, null, noteHtml, caveat);
    }
    const share = remainingShare(parseInstant(this.from), target, now);
    const soon = left < SOON_MS;
    const caption = soon
      ? starts
        ? 'Starting soon'
        : 'Ending soon'
      : starts
        ? 'Starts in'
        : 'Ends in';
    const label = `${starts ? 'Starts in' : 'Ends in'} ${coarseRemaining(left)}`;
    return this.#shell(
      soon ? 'soon' : '',
      caption,
      label,
      formatRemaining(left),
      share,
      noteHtml,
      caveat,
    );
  }

  #shell(
    cls: string,
    caption: string,
    label: string,
    time: string,
    share: number | null,
    note: TemplateResult | typeof nothing,
    caveat: TemplateResult,
    unknownBar = false,
  ): TemplateResult {
    const soon = cls === 'soon';
    return html`<div
        class="countdown ${cls}"
        role="timer"
        aria-label=${NOTES[this.state] === '' ? label : `${label}. ${NOTES[this.state]}`}
      >
        <span class="caption">${soon ? WARNING : nothing}${caption}</span>
        <span class="time">${time}</span>
        ${
          share === null
            ? unknownBar
              ? html`<div class="bar unknown-bar" aria-hidden="true"></div>`
              : nothing
            : html`<div class="bar" aria-hidden="true">
                <div class="fill" style="width: ${String(Math.round(share * 1000) / 10)}%"></div>
              </div>`
        }
        ${note} ${caveat}
      </div>
      ${this.#speaker.region()}`;
  }
}

if (!customElements.get('pb-countdown')) {
  customElements.define('pb-countdown', PbCountdown);
}

declare global {
  interface HTMLElementTagNameMap {
    'pb-countdown': PbCountdown;
  }
}
