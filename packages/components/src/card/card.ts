import { LitElement, css, nothing, svg, type SVGTemplateResult, type TemplateResult } from 'lit';
import { html } from 'lit';
import {
  BOARD,
  SUIT_PATH,
  cardName,
  isRank,
  isSuit,
  layout,
  rankLabel,
  type Mark,
  type Size,
  type Suit,
} from './faces.ts';

const SIZES: readonly Size[] = ['hand', 'trick', 'mini'];
const MARKS: readonly Mark[] = ['none', 'winner', 'lead'];

/**
 * One playing card (briefs/card.md), look B: a large suit mark and a small rank. It takes the
 * protocol's own `{rank, suit}`, knows nothing of trump, bowers or what is legal, and is not
 * focusable: a `pb-hand` or the app puts a button around it when it can be pressed.
 *
 * `selected`, `disabled`, `state` ("winner" or "lead") and `face="down"` show in shape and words as
 * well as colour. The face is `::part(card)`, so a parent can mute a card without muting its
 * "Winner" or "Lead" words. Its width is a token (`--pb-card-size-hand|trick|mini`) and its height keeps the
 * ratio (`--pb-card-ratio`). Four-colour suits are not part of this version.
 */
export class PbCard extends LitElement {
  static override properties = {
    rank: { type: Number, reflect: true },
    suit: { type: String, reflect: true },
    face: { type: String, reflect: true },
    size: { type: String, reflect: true },
    selected: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    state: { type: String, reflect: true },
  };

  /** 7 to 14 (11 jack, 12 queen, 13 king, 14 ace). */
  declare rank: number | null;
  /** `C`, `D`, `H` or `S`. */
  declare suit: string;
  /** `up` or `down`. */
  declare face: string;
  /** `hand`, `trick` or `mini`. */
  declare size: string;
  declare selected: boolean;
  /** Not playable: the app decides; the card only shows it. */
  declare disabled: boolean;
  /** `none`, `winner` or `lead`. */
  declare state: string;

  constructor() {
    super();
    this.rank = null;
    this.suit = '';
    this.face = 'up';
    this.size = 'hand';
    this.selected = false;
    this.disabled = false;
    this.state = 'none';
  }

  static override styles = css`
    :host {
      --_w: var(--pb-card-size-hand, 56px);
      display: inline-block;
      position: relative;
      width: var(--_w);
      height: calc(var(--_w) / var(--pb-card-ratio, 0.714));
      vertical-align: top;
      font: 700 var(--pb-font-size-sm, 12px) / 1 var(--pb-font-family-sans, system-ui, sans-serif);
      color: var(--pb-color-text, currentColor);
    }
    :host([size='trick']) {
      --_w: var(--pb-card-size-trick, 44px);
    }
    :host([size='mini']) {
      --_w: var(--pb-card-size-mini, 28px);
    }
    .card {
      position: absolute;
      inset: 0;
      box-sizing: border-box;
      border: 1.5px solid var(--pb-color-card-edge);
      border-radius: var(--pb-card-radius, 6px);
      background: var(--pb-color-card-surface);
      overflow: hidden;
    }
    svg {
      display: block;
      width: 100%;
      height: 100%;
    }
    .rank {
      font-family: var(--pb-font-family-sans, system-ui, sans-serif);
      font-weight: 700;
      text-anchor: middle;
    }
    .red {
      fill: var(--pb-color-card-suit-red);
    }
    .black {
      fill: var(--pb-color-card-suit-black);
    }
    .tick-bg {
      fill: var(--pb-color-focus);
    }
    .tick {
      fill: none;
      stroke: var(--pb-color-bg, #fff);
      stroke-width: 2.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .lines-light {
      stroke: var(--pb-color-card-surface);
      stroke-opacity: 0.4;
    }
    .lines-dark {
      stroke: var(--pb-color-card-ink);
      stroke-opacity: 0.3;
    }
    .frame {
      fill: none;
      stroke: var(--pb-color-card-surface);
      stroke-opacity: 0.85;
      stroke-width: 1.2;
    }
    .hatch {
      stroke: var(--pb-color-card-ink);
      stroke-opacity: 0.22;
    }
    :host([face='down']) .card {
      background: var(--pb-color-card-back);
    }
    :host([disabled]) .card {
      border-style: dashed;
    }
    :host([disabled]) {
      transform: translateY(4px);
    }
    :host([selected]) {
      transform: translateY(calc(var(--_w) * -0.14));
    }
    :host([selected]) .card {
      box-shadow: 0 0 0 2.5px var(--pb-color-focus);
    }
    :host([state='winner']) .card {
      box-shadow: 0 0 0 2.5px var(--pb-color-accent);
    }
    :host([state='lead']) .card {
      outline: 2px dashed var(--pb-color-text);
      outline-offset: 2px;
    }
    .mark {
      position: absolute;
      top: calc(100% + 6px);
      left: 50%;
      transform: translateX(-50%);
      white-space: nowrap;
    }
    @media (prefers-reduced-motion: no-preference) {
      :host {
        transition: transform 120ms ease-out;
      }
    }
    @media (forced-colors: active) {
      .card {
        border-color: CanvasText;
        forced-color-adjust: none;
        background: Canvas;
      }
      .red,
      .black,
      .rank {
        fill: CanvasText;
      }
      :host([selected]) .card,
      :host([state='winner']) .card {
        box-shadow: 0 0 0 2.5px Highlight;
      }
    }
  `;

  override render(): TemplateResult {
    const mark: Mark = (MARKS as readonly string[]).includes(this.state)
      ? (this.state as Mark)
      : 'none';
    const down = this.face === 'down';
    const label = cardName({
      rank: this.rank,
      suit: this.suit,
      down,
      selected: this.selected,
      disabled: this.disabled,
      mark,
    });
    const known = isRank(this.rank) && isSuit(this.suit);
    return html`<div class="card" part="card" role="img" aria-label=${label}>
        <svg viewBox="0 0 ${BOARD.width} ${BOARD.height}" aria-hidden="true">
          ${down ? this.#back() : known ? this.#face(this.rank as number, this.suit as Suit) : nothing}
          ${this.disabled && !down ? this.#hatch() : nothing}
          ${this.selected ? this.#tick() : nothing}
        </svg>
      </div>
      ${
        mark === 'none'
          ? nothing
          : html`<span class="mark" aria-hidden="true"
              >${mark === 'winner' ? '\u2605 Winner' : '\u25B8 Lead'}</span
            >`
      }`;
  }

  #face(rank: number, suit: Suit): SVGTemplateResult {
    const size: Size = (SIZES as readonly string[]).includes(this.size)
      ? (this.size as Size)
      : 'hand';
    const lay = layout(size, rank);
    const colour = suit === 'H' || suit === 'D' ? 'red' : 'black';
    const text = rankLabel(rank);
    const s = lay.suit.size;
    const at = (x: number, y: number, size2: number): string =>
      `translate(${String(x - 12 * size2)} ${String(y - 12 * size2)}) scale(${String(size2)})`;
    const baseline = (p: { y: number; size: number }): number => p.y + p.size * 0.36;
    return svg`
      <text class="rank ${colour}" x=${lay.rank.x} y=${baseline(lay.rank)} font-size=${lay.rank.size}>${text}</text>
      ${
        lay.single
          ? nothing
          : svg`<text class="rank ${colour}" transform="rotate(180 ${String(BOARD.width / 2)} ${String(BOARD.height / 2)})" x=${lay.rank.x} y=${baseline(lay.rank)} font-size=${lay.rank.size}>${text}</text>`
      }
      <path class=${colour} transform=${at(lay.suit.x, lay.suit.y, s)} d=${SUIT_PATH[suit]}></path>`;
  }

  /** A pattern as well as a colour, so a back is not told apart by colour alone. */
  #back(): SVGTemplateResult {
    const lines = Array.from({ length: 28 }, (_, i) => i * 6 - 80);
    return svg`
      ${lines.map((x) => svg`<line class="lines-light" x1=${x} y1="0" x2=${x + 70} y2="70" stroke-width="2"></line>`)}
      ${lines.map((x) => svg`<line class="lines-dark" x1=${x + 3} y1="0" x2=${x + 73} y2="70" stroke-width="1"></line>`)}
      <rect class="frame" x="4" y="4" width="42" height="62" rx="3"></rect>`;
  }

  /** Hatching, so "not playable" is a shape and not only dimming. */
  #hatch(): SVGTemplateResult {
    const lines = Array.from({ length: 24 }, (_, i) => i * 5 - 70);
    return svg`${lines.map((x) => svg`<line class="hatch" x1=${x} y1="70" x2=${x + 70} y2="0" stroke-width="1.5"></line>`)}`;
  }

  #tick(): SVGTemplateResult {
    return svg`
      <circle class="tick-bg" cx="40" cy="10" r="7"></circle>
      <path class="tick" d="M36.5 10.2l2.4 2.4 4.6-4.6"></path>`;
  }
}

if (!customElements.get('pb-card')) customElements.define('pb-card', PbCard);

declare global {
  interface HTMLElementTagNameMap {
    'pb-card': PbCard;
  }
}
