import { LitElement, css, html, nothing, type TemplateResult } from 'lit';

export interface SeatFacts {
  name: string;
  you: boolean;
  partner: boolean;
  dealer: boolean;
  acting: boolean;
  away: boolean;
  sittingOut: boolean;
  cards: number | null;
  status: string;
}

/** A card count is known only if it is a whole number of 0 or more; anything else is hidden. */
export const knownCount = (cards: unknown): cards is number =>
  typeof cards === 'number' && Number.isInteger(cards) && cards >= 0;

/**
 * The words said for a seat, in the brief's order: name, you, partner, dealer, away, sitting out,
 * count, status. An empty seat is "Empty". A turn is said after the name, as "their turn" or, for
 * the person using the page, "your turn".
 */
export function accessibleName(seat: SeatFacts): string {
  const name = seat.name.trim();
  if (name === '') return 'Empty';
  const parts = [name];
  if (seat.you) parts.push('you');
  if (seat.partner) parts.push('partner');
  if (seat.dealer) parts.push('dealer');
  if (seat.acting) parts.push(seat.you ? 'your turn' : 'their turn');
  if (seat.away) parts.push('away');
  if (seat.sittingOut) parts.push('sitting out');
  if (knownCount(seat.cards))
    parts.push(`${String(seat.cards)} ${seat.cards === 1 ? 'card' : 'cards'}`);
  if (seat.status.trim() !== '') parts.push(seat.status.trim());
  return parts.join(', ');
}

/**
 * One person at a table: a coloured mark with an initial, a name, and a short line of what they
 * are doing (briefs/seat.md). It is not interactive and takes no focus; an app that makes a seat
 * tappable wraps it in its own button. It knows nothing of turn order or partners: the app derives
 * `partner` and `acting` and sets them. `colour` picks `--pb-color-seat-n`; where the theme has no
 * seat palette the mark falls back to the muted colour, and the initial and name still say who.
 *
 * Slot `trailing` holds what the app puts at the end of a row (a `pb-score-row`, say).
 */
export class PbSeat extends LitElement {
  static override properties = {
    name: { type: String },
    you: { type: Boolean, reflect: true },
    colour: { type: Number },
    away: { type: Boolean, reflect: true },
    sittingOut: { type: Boolean, reflect: true, attribute: 'sitting-out' },
    dealer: { type: Boolean, reflect: true },
    acting: { type: Boolean, reflect: true },
    partner: { type: Boolean, reflect: true },
    cards: { type: Number },
    status: { type: String },
    layout: { type: String, reflect: true },
  };

  /** The person's name, or empty for an empty seat. */
  declare name: string;
  declare you: boolean;
  /** A seat colour index, 1 to 8. Anything else means no mark colour. */
  declare colour: number | null;
  declare away: boolean;
  declare sittingOut: boolean;
  declare dealer: boolean;
  /** It is this seat's turn. */
  declare acting: boolean;
  declare partner: boolean;
  /** How many cards they hold. Not set means not known, which is never drawn as 0. */
  declare cards: number | null;
  /** Extra words, as in "has the dice". */
  declare status: string;
  /** `row` for a list in a panel, `compact` for a name tag. */
  declare layout: string;

  constructor() {
    super();
    this.name = '';
    this.you = false;
    this.colour = null;
    this.away = false;
    this.sittingOut = false;
    this.dealer = false;
    this.acting = false;
    this.partner = false;
    this.cards = null;
    this.status = '';
    this.layout = 'row';
  }

  static override styles = css`
    :host {
      display: block;
      font: var(--pb-font-size-md) / 1.3 var(--pb-font-family-sans);
      color: var(--pb-color-text);
    }
    :host([layout='compact']) {
      display: inline-block;
    }
    .seat {
      display: flex;
      align-items: center;
      gap: var(--pb-space-3);
      box-sizing: border-box;
      min-width: 0;
      padding: var(--pb-space-2) 0;
      border: 2px solid transparent;
      border-radius: var(--pb-radius-md);
    }
    .seat[data-acting] {
      border-color: var(--pb-color-accent);
      padding-inline: var(--pb-space-2);
    }
    .mark {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: none;
      box-sizing: border-box;
      width: 32px;
      height: 32px;
      border: 2px solid var(--mark);
      border-radius: 50%;
      background: var(--mark);
      color: var(--pb-color-card-ink);
      font-weight: 700;
    }
    .mark[data-fallback] {
      --mark: var(--pb-color-muted);
      color: var(--pb-color-surface);
    }
    .mark[data-away] {
      background: transparent;
      border-style: dashed;
      color: var(--pb-color-text);
    }
    .mark[data-empty] {
      --mark: var(--pb-color-muted);
      background: transparent;
      border-style: dashed;
    }
    .text {
      display: flex;
      flex-direction: column;
      min-width: 0;
      flex: 1;
    }
    .line {
      display: flex;
      align-items: baseline;
      gap: var(--pb-space-2);
      min-width: 0;
    }
    .name {
      overflow: hidden;
      font-weight: 600;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .name[data-away] {
      color: var(--pb-color-muted);
    }
    .empty {
      color: var(--pb-color-muted);
      font-style: italic;
    }
    .sub {
      color: var(--pb-color-muted);
      font-size: var(--pb-font-size-sm);
    }
    .dealer {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: none;
      width: 18px;
      height: 18px;
      border: 1.5px solid var(--pb-color-text);
      border-radius: 50%;
      font-size: 11px;
      font-weight: 700;
    }
    ::slotted([slot='trailing']) {
      flex: none;
      margin-inline-start: auto;
    }
    :host([layout='compact']) .seat {
      gap: var(--pb-space-2);
      padding: var(--pb-space-1) var(--pb-space-2);
      border: 1.5px solid var(--pb-color-line);
      background: var(--pb-color-surface);
    }
    :host([layout='compact']) .seat[data-acting] {
      border: 2px solid var(--pb-color-accent);
    }
    :host([layout='compact']) .mark {
      width: 24px;
      height: 24px;
      font-size: var(--pb-font-size-sm);
    }
    :host([layout='compact']) .name {
      max-width: 12ch;
    }
    @media (forced-colors: active) {
      .mark {
        border-color: CanvasText;
        forced-color-adjust: none;
      }
      .seat[data-acting] {
        border-color: Highlight;
      }
    }
  `;

  /** The theme may have no seat palette (only crapless does): then the mark is muted. */
  #hasColour(n: number): boolean {
    return (
      getComputedStyle(this)
        .getPropertyValue(`--pb-color-seat-${String(n)}`)
        .trim() !== ''
    );
  }

  override render(): TemplateResult {
    const name = this.name.trim();
    const empty = name === '';
    const n =
      Number.isInteger(this.colour) && (this.colour ?? 0) >= 1 && (this.colour ?? 0) <= 8
        ? (this.colour ?? 0)
        : 0;
    const coloured = n !== 0 && this.#hasColour(n);
    const initial = empty ? '' : (Array.from(name)[0] ?? '').toUpperCase();
    const compact = this.layout === 'compact';
    const sub = this.#sub(compact);
    const label = accessibleName({
      name: this.name,
      you: this.you,
      partner: this.partner,
      dealer: this.dealer,
      acting: this.acting,
      away: this.away,
      sittingOut: this.sittingOut,
      cards: this.cards,
      status: this.status,
    });
    return html`<div class="seat" role="group" aria-label=${label} ?data-acting=${this.acting}>
      <span
        class="mark"
        style=${n !== 0 && coloured ? `--mark: var(--pb-color-seat-${String(n)})` : ''}
        ?data-fallback=${!empty && !coloured}
        ?data-away=${!empty && this.away}
        ?data-empty=${empty}
        aria-hidden="true"
        >${initial}</span
      >
      <span class="text" aria-hidden="true">
        <span class="line">
          ${
            empty
              ? html`<span class="empty">Empty</span>`
              : html`<span class="name" ?data-away=${this.away}>${name}</span>${
                    this.you ? html`<span class="sub">(you)</span>` : nothing
                  }${this.dealer ? html`<span class="dealer">D</span>` : nothing}`
          }
        </span>
        ${sub === '' ? nothing : html`<span class="sub">${sub}</span>`}
      </span>
      <slot name="trailing"></slot>
    </div>`;
  }

  /** The line under the name. Compact leaves out what the name tag has no room for. */
  #sub(compact: boolean): string {
    if (this.name.trim() === '') return '';
    const parts: string[] = [];
    if (this.acting) parts.push(this.you ? 'Your turn' : 'Their turn');
    if (this.partner) parts.push('Partner');
    if (this.dealer && !compact) parts.push('Dealer');
    if (this.away) parts.push('Away');
    if (this.sittingOut) parts.push('Sitting out');
    if (knownCount(this.cards)) {
      parts.push(`${String(this.cards)} ${this.cards === 1 ? 'card' : 'cards'}`);
    }
    if (this.status.trim() !== '') parts.push(this.status.trim());
    return parts.join(' · ');
  }
}

if (!customElements.get('pb-seat')) customElements.define('pb-seat', PbSeat);

declare global {
  interface HTMLElementTagNameMap {
    'pb-seat': PbSeat;
  }
}
