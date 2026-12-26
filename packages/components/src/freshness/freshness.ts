import { LitElement, css, html, nothing, svg, type TemplateResult } from 'lit';
import { Speaker, spokenStyles } from '../speaker.ts';
import {
  announcement,
  ageWords,
  freshnessCaption,
  effectiveState,
  isOld,
  type FreshnessState,
} from './rules.ts';
import { parseInstant } from '../countdown/rules.ts';

const OLD = svg`<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
  <circle cx="7" cy="7" r="5.2" fill="none" stroke="currentColor" stroke-width="1.6" />
  <path d="M7 4v3.2l2 1.3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
</svg>`;

const MINUTE_MS = 60_000;

/**
 * Says how old what is inside it is (briefs/freshness.md). Look B: the content stays at full
 * contrast inside a dashed outline, with a caption bar above it ("Last known, as of 3 days ago").
 *
 * It never touches the content's colour, so text contrast cannot fall. Old is told three ways that
 * are not colour: the words, a mark and the dashed outline (which forced-colours mode keeps).
 * `fresh` makes no claim and draws nothing, unless `show-age` asks for a quiet "As of 4 minutes
 * ago" in a solid outline. No age (`as-of` and `age-text` both missing) is "not known", never
 * "0 seconds ago". The caption is the group's description, so it is read with the content.
 *
 * It does not fetch, refresh or choose thresholds: the app sets `state`, or `stale-after` and the
 * element turns itself `stale`. A change of state is said once through the page's `pb-announcer`;
 * the first look, a first connection and the minute-by-minute age are never spoken. The age is
 * looked at again about once a minute; `now` injects a clock for stories and tests, and set it
 * stops the element ticking.
 */
export class PbFreshness extends LitElement {
  static override properties = {
    asOf: { attribute: 'as-of' },
    state: { type: String, reflect: true },
    staleAfter: { type: Number, attribute: 'stale-after' },
    label: { type: String },
    ageText: { type: String, attribute: 'age-text' },
    showAge: { type: Boolean, attribute: 'show-age' },
    now: { type: Number },
    tick: { state: true },
  };

  /** When the content was last updated: an ISO string or milliseconds. Missing or invalid is not known. */
  declare asOf: string | number | null;
  declare state: FreshnessState;
  /** Seconds: once the content is older than this, a `fresh` element is `stale` by itself. */
  declare staleAfter: number | null;
  /** The app's words for the lead of the caption. */
  declare label: string;
  /** An age the app already wrote ("5 minutes ago"), used as given with no client clock. */
  declare ageText: string;
  /** Show a quiet "As of …" while fresh. */
  declare showAge: boolean;
  /** An injected clock in milliseconds, for stories and tests. */
  declare now: number | null;
  declare tick: number;

  readonly #speaker = new Speaker(this);
  #timer: number | undefined;
  #previous: FreshnessState | null = null;

  constructor() {
    super();
    this.asOf = null;
    this.state = 'fresh';
    this.staleAfter = null;
    this.label = 'Last known';
    this.ageText = '';
    this.showAge = false;
    this.now = null;
    this.tick = 0;
  }

  static override styles = css`
    :host {
      display: block;
      font: var(--pb-font-size-md) / 1.4 var(--pb-font-family-sans);
      color: var(--pb-color-text);
    }
    .frame {
      box-sizing: border-box;
      border-radius: var(--pb-radius-md);
      overflow: hidden;
    }
    .frame.quiet {
      border: 1px solid var(--pb-color-muted);
    }
    .frame.old {
      border: 2px dashed var(--pb-color-muted);
    }
    .bar {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px var(--pb-space-3);
      background: var(--pb-color-line);
      color: var(--pb-color-text);
      font-size: var(--pb-font-size-sm);
      line-height: 1.35;
    }
    .old .bar {
      font-weight: 600;
    }
    .bar svg {
      flex: none;
    }
    .content {
      padding: var(--pb-space-3);
    }
    .plain .content {
      padding: 0;
    }
    @media (forced-colors: active) {
      .frame.quiet {
        border-color: CanvasText;
      }
      .frame.old {
        border-color: CanvasText;
      }
      .bar {
        border-bottom: 1px solid CanvasText;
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
      this.#start();
      this.tick += 1;
    }
  };

  #start(): void {
    this.#stop();
    if (this.now !== null || document.hidden) return;
    this.#timer = window.setInterval(() => {
      this.tick += 1;
    }, MINUTE_MS);
  }

  #stop(): void {
    window.clearInterval(this.#timer);
    this.#timer = undefined;
  }

  #view(): { state: FreshnessState; age: string | null } {
    const given = parseInstant(this.asOf);
    const ageMs = given === null ? null : (this.now ?? Date.now()) - given;
    // The app's own age words, when given, are used as written; the clock decides only without them.
    const age = ageWords(this.ageText, ageMs);
    return { state: effectiveState(this.state, ageMs, this.staleAfter), age };
  }

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (changed.has('now')) this.#start();
    const { state } = this.#view();
    const said = announcement(this.#previous, state);
    this.#previous = state;
    if (said !== null) this.#speaker.say(said);
  }

  override render(): TemplateResult {
    const { state, age } = this.#view();
    const caption = freshnessCaption(state, this.label, age, this.showAge);
    const old = isOld(state);
    const cls = caption === null ? 'plain' : old ? 'old' : 'quiet';
    return html`<div
        class="frame ${cls}"
        role="group"
        aria-describedby=${caption === null ? nothing : 'caption'}
      >
        ${
          caption === null
            ? nothing
            : html`<div class="bar" id="caption">
                ${old ? OLD : nothing}<slot name="caption">${caption}</slot>
              </div>`
        }
        <div class="content"><slot></slot></div>
      </div>
      ${this.#speaker.region()}`;
  }
}

if (!customElements.get('pb-freshness')) {
  customElements.define('pb-freshness', PbFreshness);
}

declare global {
  interface HTMLElementTagNameMap {
    'pb-freshness': PbFreshness;
  }
}
