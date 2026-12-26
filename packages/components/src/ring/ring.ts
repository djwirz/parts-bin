import { LitElement, css, html, nothing, type TemplateResult } from 'lit';
import { clampRemaining, dashOffset, toneOf, type RingTone } from './rules.ts';

/**
 * A ring that shows how much of a span is left, as a share of a full turn (briefs/ring.md). Look
 * A: rack-clock's shot-clock ring as it is: a thin track and an arc that starts at the top and
 * runs clockwise, its leading end retreating as time goes. Mint, then amber when low, then red
 * with a red glow at zero. It fills its box and sits just outside a `pb-ball`'s disc, so it lays
 * over the ball's `ring` slot with no size to keep in step.
 *
 * It is a picture of a sentence the app writes beside it, never the only carrier: `summary` is its
 * accessible name. It is a label and not a live region, so nothing is read out as it counts down.
 * With `eased` the arc eases over a second for an app that feeds it once a second; reduced motion
 * turns that off and the arc moves in steps. A null `remaining` is not running: nothing is drawn.
 */
export class PbRing extends LitElement {
  static override properties = {
    remaining: { type: Number },
    tone: { type: String },
    lowAt: { type: Number, attribute: 'low-at' },
    eased: { type: Boolean, reflect: true },
    summary: { type: String },
  };

  /** The share left, 0 to 1. Null is not running: no ring is drawn. */
  declare remaining: number | null;
  /** `auto` (the default) is low under `low-at` and out at zero. */
  declare tone: RingTone;
  declare lowAt: number;
  /** Ease the arc over a second (off under reduced motion). */
  declare eased: boolean;
  /** The app's sentence for what the ring shows. It is the accessible name. */
  declare summary: string;

  #warned = false;

  constructor() {
    super();
    this.remaining = null;
    this.tone = 'auto';
    this.lowAt = 0.17;
    this.eased = false;
    this.summary = '';
  }

  static override styles = css`
    :host {
      display: block;
      width: 100%;
      aspect-ratio: 1;
      line-height: 0;
      pointer-events: none;
    }
    svg {
      display: block;
      width: 100%;
      height: 100%;
    }
    .track {
      fill: none;
      stroke: color-mix(in srgb, var(--pb-color-accent) 25%, var(--pb-color-surface));
      stroke-width: 3;
    }
    .arc {
      fill: none;
      stroke: var(--pb-color-accent);
      stroke-width: 3;
      stroke-linecap: round;
      transform: rotate(-90deg);
      transform-origin: 50px 50px;
    }
    .low .arc {
      stroke: var(--pb-color-warn);
    }
    .out .arc {
      stroke: var(--pb-color-bad);
    }
    .out {
      filter: drop-shadow(0 0 7px var(--pb-color-bad)) drop-shadow(0 0 14px var(--pb-color-bad));
    }
    @media (prefers-reduced-motion: no-preference) {
      :host([eased]) .arc {
        transition: stroke-dashoffset 1s linear;
      }
    }
    @media (forced-colors: active) {
      .track {
        stroke: GrayText;
      }
      .arc,
      .low .arc,
      .out .arc {
        stroke: Highlight;
      }
      .out {
        filter: none;
      }
    }
  `;

  override render(): TemplateResult | typeof nothing {
    const remaining = clampRemaining(this.remaining);
    if (remaining === null) return nothing;
    const summary = this.summary.trim();
    if (summary === '' && !this.#warned) {
      this.#warned = true;
      console.warn('pb-ring needs a summary: the ring is never the only carrier of its meaning.');
    }
    const tone = toneOf(remaining, this.tone, this.lowAt);
    return html`<svg
      class=${tone}
      viewBox="0 0 100 100"
      role="img"
      aria-label=${summary === '' ? 'Time left' : summary}
    >
      <circle class="track" cx="50" cy="50" r="48.5" />
      <circle
        class="arc"
        cx="50"
        cy="50"
        r="48.5"
        pathLength="100"
        stroke-dasharray="100"
        stroke-dashoffset=${dashOffset(remaining)}
      />
    </svg>`;
  }
}

if (!customElements.get('pb-ring')) {
  customElements.define('pb-ring', PbRing);
}

declare global {
  interface HTMLElementTagNameMap {
    'pb-ring': PbRing;
  }
}
