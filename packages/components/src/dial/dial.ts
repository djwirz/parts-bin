import {
  LitElement,
  css,
  html,
  nothing,
  svg,
  type SVGTemplateResult,
  type TemplateResult,
} from 'lit';
import {
  dialGeometry,
  type DialLabel,
  type DialMark,
  type Geometry,
  type MarkShape,
} from './rules.ts';

const C = 50;
const RING = 38;

/** A small shape on the ring, told apart by its outline and not only its colour. */
function markShape(shape: MarkShape, angle: number, x: number, y: number): SVGTemplateResult {
  if (shape === 'triangle') {
    // Points in toward the centre.
    return svg`<polygon points="0,-6 -5,5 5,5" transform="translate(${x} ${y}) rotate(${angle + 180})" />`;
  }
  if (shape === 'square') {
    return svg`<rect x="-4" y="-4" width="8" height="8" transform="translate(${x} ${y}) rotate(${angle})" />`;
  }
  return svg`<rect x="-4" y="-4" width="8" height="8" transform="translate(${x} ${y}) rotate(${angle + 45})" />`;
}

/**
 * One ring that shows where we are in a cycle: a day, an auction, the time since the last sync
 * (briefs/dial.md). Look A: a thin ring, an arc for a span, a hand for the position, marks on the
 * rim. It is a picture of text the app writes beside it, never the only carrier: `summary` is its
 * accessible name ("Ends in 4 minutes").
 *
 * Not known (a null `value`) is a dashed ring with a dash in the middle and no hand, arc or marks:
 * never a hand at zero. `tone="caution"` makes the arc heavier and dashed in the warning tone, so
 * it is not colour alone. It draws its own SVG inside its shadow root and moves in steps: there is
 * nothing to animate, so nothing for reduced motion to switch off.
 */
export class PbDial extends LitElement {
  static override properties = {
    cycle: { type: Number },
    value: { type: Number },
    origin: { type: Number },
    arcFrom: { type: Number, attribute: 'arc-from' },
    arcTo: { type: Number, attribute: 'arc-to' },
    marks: { attribute: false },
    labels: { attribute: false },
    ticks: { type: Number },
    major: { type: Number },
    tone: { type: String },
    summary: { type: String },
    size: { type: Number },
    stale: { type: Boolean, reflect: true },
  };

  /** Seconds the whole ring stands for. */
  declare cycle: number;
  /** Where we are, in seconds. Null is not known. */
  declare value: number | null;
  /** The fraction of the cycle at the top: 0.5 puts noon at the top of a 24-hour face. */
  declare origin: number;
  declare arcFrom: number | null;
  declare arcTo: number | null;
  declare marks: DialMark[];
  /** Numerals inside the ring, drawn from 96 px up. */
  declare labels: DialLabel[];
  /** Seconds between ticks, and between the longer ones. */
  declare ticks: number | null;
  declare major: number | null;
  declare tone: 'neutral' | 'caution';
  /** The app's sentence for what the dial shows. It is the accessible name. */
  declare summary: string;
  /** Pixels across. */
  declare size: number;
  /** The value may be out of date: drawn muted. The summary says so in words. */
  declare stale: boolean;

  #warned = false;

  constructor() {
    super();
    this.cycle = 86400;
    this.value = null;
    this.origin = 0;
    this.arcFrom = null;
    this.arcTo = null;
    this.marks = [];
    this.labels = [];
    this.ticks = null;
    this.major = null;
    this.tone = 'neutral';
    this.summary = '';
    this.size = 64;
    this.stale = false;
  }

  static override styles = css`
    :host {
      display: inline-block;
      line-height: 0;
      color: var(--pb-color-text);
    }
    svg {
      display: block;
    }
    .track {
      fill: none;
      stroke: var(--pb-color-line);
      stroke-width: 5;
    }
    .unknown .track {
      stroke: var(--pb-color-muted);
      stroke-width: 4;
      stroke-dasharray: 3 4;
    }
    .arc {
      fill: none;
      stroke: var(--pb-color-accent);
      stroke-width: 6;
      stroke-linecap: round;
    }
    .caution .arc {
      stroke: var(--pb-color-warn);
      stroke-width: 9;
      stroke-dasharray: 4 3;
      stroke-linecap: butt;
    }
    .stale .arc {
      stroke: var(--pb-color-muted);
    }
    .hand {
      stroke: var(--pb-color-text);
      stroke-width: 3;
      stroke-linecap: round;
    }
    .hub {
      fill: var(--pb-color-text);
    }
    .caution .hand {
      stroke: var(--pb-color-warn);
    }
    .caution .hub {
      fill: var(--pb-color-warn);
    }
    .stale .hand {
      stroke: var(--pb-color-muted);
    }
    .stale .hub {
      fill: var(--pb-color-muted);
    }
    .tick {
      stroke: var(--pb-color-muted);
      stroke-width: 0.7;
    }
    .tick.major {
      stroke-width: 1.2;
    }
    .num {
      fill: var(--pb-color-muted);
      font: 9px var(--pb-font-family-sans);
      text-anchor: middle;
      dominant-baseline: central;
    }
    .dash {
      stroke: var(--pb-color-muted);
      stroke-width: 3;
      stroke-linecap: round;
    }
    .mark {
      stroke: var(--pb-color-surface);
      stroke-width: 1.5;
    }
    .mark.accent {
      fill: var(--pb-color-accent);
    }
    .mark.warn {
      fill: var(--pb-color-warn);
    }
    .mark.ok {
      fill: var(--pb-color-ok);
    }
    .mark.bad {
      fill: var(--pb-color-bad);
    }
    .mark.muted {
      fill: var(--pb-color-muted);
    }
    @media (forced-colors: active) {
      .track {
        stroke: CanvasText;
      }
      .arc,
      .caution .arc {
        stroke: Highlight;
      }
      .hand {
        stroke: CanvasText;
      }
      .hub,
      .mark {
        fill: CanvasText;
      }
      .num,
      .tick {
        fill: CanvasText;
        stroke: CanvasText;
      }
    }
  `;

  override render(): TemplateResult {
    const size = this.size > 0 ? this.size : 64;
    const geometry: Geometry = dialGeometry(
      {
        cycle: this.cycle,
        value: this.value,
        origin: this.origin,
        arcFrom: this.arcFrom,
        arcTo: this.arcTo,
        marks: this.marks,
        labels: this.labels,
        ticks: this.ticks,
        major: this.major,
      },
      C,
      C,
      RING,
    );
    const unknown = geometry.hand === null;
    const summary = this.summary.trim();
    if (summary === '' && !this.#warned) {
      this.#warned = true;
      console.warn('pb-dial needs a summary: the dial is never the only carrier of its meaning.');
    }
    const label = summary === '' ? (unknown ? 'Not known' : 'Dial') : summary;
    const cls = [
      unknown ? 'unknown' : '',
      this.tone === 'caution' && !unknown ? 'caution' : '',
      this.stale ? 'stale' : '',
    ]
      .filter((name) => name !== '')
      .join(' ');
    return html`<svg
      class=${cls}
      width=${size}
      height=${size}
      viewBox="0 0 100 100"
      role="img"
      aria-label=${label}
    >
      ${geometry.ticks.map(
        (t) =>
          svg`<line class="tick ${t.major ? 'major' : ''}" x1=${t.x1} y1=${t.y1} x2=${t.x2} y2=${t.y2} />`,
      )}
      <circle class="track" cx=${C} cy=${C} r=${RING} />
      ${geometry.arc === null ? nothing : svg`<path class="arc" d=${geometry.arc.path} />`}
      ${
        size >= 96
          ? geometry.labels.map((l) => svg`<text class="num" x=${l.x} y=${l.y}>${l.text}</text>`)
          : nothing
      }
      ${geometry.marks.map(
        (m) =>
          svg`<g class="mark ${m.tone ?? 'accent'}">${markShape(m.shape, m.angle, m.x, m.y)}</g>`,
      )}
      ${
        geometry.hand === null
          ? svg`<line class="dash" x1="43" y1="50" x2="57" y2="50" />`
          : svg`<line class="hand" x1=${geometry.hand.x1} y1=${geometry.hand.y1} x2=${geometry.hand.x2} y2=${geometry.hand.y2} /><circle class="hub" cx=${C} cy=${C} r="3.5" />`
      }
    </svg>`;
  }
}

if (!customElements.get('pb-dial')) {
  customElements.define('pb-dial', PbDial);
}

declare global {
  interface HTMLElementTagNameMap {
    'pb-dial': PbDial;
  }
}
