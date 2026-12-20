import { LitElement, css, html, nothing, type TemplateResult } from 'lit';
import '../card/index.ts';
import { Speaker, spokenStyles } from '../speaker.ts';
import {
  cleanPlays,
  cleanSeats,
  playSentence,
  relativeSeat,
  seatName,
  seatOrNone,
  slotPosition,
  tableHeight,
  wonSentence,
} from './layout.ts';

/**
 * The cards played so far in one trick, each at its seat's place around the middle, you at the
 * bottom and the rest clockwise (briefs/trick.md, a cross as at a table). It decides nothing:
 * `winner`, `lead` and the order of `plays` come from the server. A seat that has not played shows
 * a dashed slot, so where its card will land is visible. When a winner is set, the other cards
 * are muted a little, and the winning card says "Winner" in words and a glyph.
 *
 * Position is not the only way to learn who played what: a list in the order played is there for a
 * screen reader. A completed trick is said once, as one sentence, through the announcer.
 */
export class PbTrick extends LitElement {
  static override properties = {
    plays: { attribute: false },
    names: { attribute: false },
    you: { type: Number },
    seats: { type: Number, reflect: true },
    lead: { type: Number },
    winner: { type: Number },
    last: { type: Boolean, reflect: true },
    hideNames: { type: Boolean, reflect: true, attribute: 'hide-names' },
  };

  /** `[{ seat, card: { rank, suit } }]` in the order played. */
  declare plays: unknown;
  /** Seat number to name, as in `{ 0: "You", 1: "Sam" }`. A seat without a name is "Seat 2". */
  declare names: unknown;
  /** The person's own seat. */
  declare you: number;
  /** 4 or 6. */
  declare seats: number;
  /** The seat that led. */
  declare lead: number | null;
  /** The seat that won, once the trick is complete. */
  declare winner: number | null;
  /** The last completed trick: smaller cards and a heading. */
  declare last: boolean;
  /** Leave the names off the drawn table, as when seat tags round it already carry them. */
  declare hideNames: boolean;

  readonly #speaker = new Speaker(this);
  #seenWinner: number | null | undefined;

  constructor() {
    super();
    this.plays = [];
    this.names = {};
    this.you = 0;
    this.seats = 4;
    this.lead = null;
    this.winner = null;
    this.last = false;
    this.hideNames = false;
  }

  static override styles = css`
    :host {
      --_w: var(--pb-card-size-trick, 44px);
      display: inline-block;
      font: var(--pb-font-size-sm) / 1.2 var(--pb-font-family-sans);
      color: var(--pb-color-text);
    }
    :host([last]) {
      --_w: var(--pb-card-size-mini, 28px);
    }
    h3 {
      margin: 0 0 var(--pb-space-2);
      color: var(--pb-color-muted);
      font-size: var(--pb-font-size-sm);
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .table {
      position: relative;
      width: calc(var(--_w) * var(--pb-trick-cards, 5.9));
      height: calc(var(--_w) * var(--_h));
    }
    .slot {
      position: absolute;
      width: var(--_w);
      height: calc(var(--_w) / var(--pb-card-ratio, 0.714));
      transform: translate(-50%, -50%);
    }
    .name {
      position: absolute;
      bottom: 100%;
      left: 50%;
      max-width: calc(var(--_w) * 1.9);
      margin-bottom: var(--pb-space-1);
      overflow: hidden;
      font-weight: 600;
      text-overflow: ellipsis;
      transform: translateX(-50%);
      white-space: nowrap;
    }
    :host([hide-names]) .name {
      display: none;
    }
    .empty {
      box-sizing: border-box;
      width: 100%;
      height: 100%;
      border: 1.5px dashed var(--pb-color-muted);
      border-radius: var(--pb-card-radius, 6px);
    }
    .slot[data-dim] pb-card::part(card) {
      opacity: 0.6;
    }
    .sr {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    ol {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    ${spokenStyles}
  `;

  protected override willUpdate(): void {
    const seats = cleanSeats(this.seats);
    const winner = seatOrNone(this.winner, seats);
    // The first draw is not news. A trick that completes after that is said once, in one sentence.
    if (
      this.#seenWinner !== undefined &&
      winner !== null &&
      winner !== this.#seenWinner &&
      !this.last
    ) {
      const plays = cleanPlays(this.plays, seats);
      const won = plays.find((p) => p.seat === winner);
      this.#speaker.say(wonSentence(seatName(this.names, winner, this.you), won?.card), {
        force: true,
      });
    }
    this.#seenWinner = winner;
  }

  override render(): TemplateResult {
    const seats = cleanSeats(this.seats);
    const you = seatOrNone(this.you, seats) ?? 0;
    const plays = cleanPlays(this.plays, seats);
    const lead = seatOrNone(this.lead, seats);
    const winner = seatOrNone(this.winner, seats);
    const size = this.last ? 'mini' : 'trick';
    const seatList = Array.from({ length: seats }, (_, seat) => seat);
    return html`${this.last ? html`<h3 id="h">Last trick</h3>` : nothing}
      <div class="table" aria-hidden="true" style="--_h:${String(tableHeight(seats))}">
        ${seatList.map((seat) => {
          const { x, y } = slotPosition(relativeSeat(seat, you, seats), seats);
          const play = plays.find((p) => p.seat === seat);
          const state = seat === winner ? 'winner' : seat === lead ? 'lead' : 'none';
          return html`<div
            class="slot"
            style="left:${String(x * 100)}%;top:${String(y * 100)}%"
            ?data-dim=${winner !== null && seat !== winner && play !== undefined}
          >
            <span class="name">${seatName(this.names, seat, you)}</span>
            ${
              play
                ? html`<pb-card
                    .rank=${play.card.rank}
                    suit=${play.card.suit}
                    size=${size}
                    state=${state}
                  ></pb-card>`
                : html`<div class="empty"></div>`
            }
          </div>`;
        })}
      </div>
      <ol class="sr" aria-label=${this.last ? 'Last trick' : 'This trick'}>
        ${plays.map(
          (p) =>
            html`<li>
              ${playSentence(seatName(this.names, p.seat, you), p.card, p.seat === lead, p.seat === winner)}
            </li>`,
        )}
        ${
          winner !== null && !plays.some((p) => p.seat === winner)
            ? html`<li>${seatName(this.names, winner, you)} won the trick.</li>`
            : nothing
        }
      </ol>
      ${this.#speaker.region()}`;
  }
}

if (!customElements.get('pb-trick')) customElements.define('pb-trick', PbTrick);

declare global {
  interface HTMLElementTagNameMap {
    'pb-trick': PbTrick;
  }
}
