import { LitElement, css, html, type TemplateResult } from 'lit';
import '../seat/index.ts';
import {
  areaName,
  cleanActing,
  cleanPlayer,
  cleanSeats,
  isPartner,
  readingOrder,
  relativeSeat,
  seatOrNone,
} from './layout.ts';

/**
 * Seats round a table, you at the bottom and the rest clockwise, with the middle left to the app
 * (a `pb-trick`, usually) in the default slot (briefs/seat-ring.md, a ring round the trick). It is
 * the one place that knows the layout of a four or six seat table and who is whose partner. It
 * decides nothing: `acting` and `dealer` come from the server.
 *
 * The seats are an ordered list starting at you, so position is never the only way to know who
 * sits where. Changes of turn are the announcer's to say, not the ring's.
 */
export class PbSeatRing extends LitElement {
  static override properties = {
    seats: { type: Number, reflect: true },
    you: { type: Number },
    players: { attribute: false },
    acting: { attribute: false },
    dealer: { type: Number },
  };

  /** 4 or 6. */
  declare seats: number;
  /** The person's own seat. */
  declare you: number;
  /** The protocol's `players`: `{ name, away, cards, sitting_out, dealer }` per seat, null if empty. */
  declare players: unknown;
  /** Seats whose turn it is: more than one during the swap. */
  declare acting: unknown;
  /** The dealer's seat, if the players do not say. */
  declare dealer: number | null;

  constructor() {
    super();
    this.seats = 4;
    this.you = 0;
    this.players = [];
    this.acting = [];
    this.dealer = null;
  }

  static override styles = css`
    :host {
      display: block;
      container-type: inline-size;
      font: var(--pb-font-size-sm) / 1.2 var(--pb-font-family-sans);
    }
    .ring {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
      grid-template-areas:
        '. t .'
        'l c r'
        '. b .';
      gap: var(--pb-space-3) var(--pb-space-2);
      align-items: center;
      justify-items: center;
    }
    :host([seats='6']) .ring {
      grid-template-areas:
        'ul t ur'
        'll c lr'
        '. b .';
    }
    ol {
      display: contents;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      min-width: 0;
      max-width: 100%;
    }
    li[data-area='t'] {
      grid-area: t;
    }
    li[data-area='b'] {
      grid-area: b;
    }
    li[data-area='l'] {
      grid-area: l;
    }
    li[data-area='r'] {
      grid-area: r;
    }
    li[data-area='ul'] {
      grid-area: ul;
    }
    li[data-area='ur'] {
      grid-area: ur;
    }
    li[data-area='ll'] {
      grid-area: ll;
    }
    li[data-area='lr'] {
      grid-area: lr;
    }
    .middle {
      grid-area: c;
      display: flex;
      justify-content: center;
    }
    pb-seat {
      max-width: 100%;
    }
    /* A trick in the middle is drawn narrower, so the side seats have room: how narrow is the
       closest the cards can sit without touching (checked in test/trick.test.ts). */
    ::slotted(pb-trick) {
      --pb-trick-cards: 3.8;
    }
    :host([seats='6']) ::slotted(pb-trick) {
      --pb-trick-cards: 4.4;
    }
  `;

  override render(): TemplateResult {
    const seats = cleanSeats(this.seats);
    const you = seatOrNone(this.you, seats) ?? 0;
    const acting = cleanActing(this.acting, seats);
    const dealerSeat = seatOrNone(this.dealer, seats);
    const list = Array.isArray(this.players) ? (this.players as unknown[]) : [];
    return html`<div class="ring">
      <ol aria-label="Seats, starting with you">
        ${readingOrder(you, seats).map((seat) => {
          const p = cleanPlayer(list[seat]);
          const area = areaName(relativeSeat(seat, you, seats), seats);
          return html`<li data-area=${area}>
            <pb-seat
              layout="compact"
              .name=${p.name}
              .colour=${seat + 1}
              .you=${seat === you}
              .partner=${isPartner(seat, you, seats)}
              .dealer=${p.dealer || seat === dealerSeat}
              .acting=${acting.includes(seat)}
              .away=${p.away}
              .sittingOut=${p.sittingOut}
              .cards=${p.cards}
            ></pb-seat>
          </li>`;
        })}
      </ol>
      <div class="middle"><slot></slot></div>
    </div>`;
  }
}

if (!customElements.get('pb-seat-ring')) customElements.define('pb-seat-ring', PbSeatRing);

declare global {
  interface HTMLElementTagNameMap {
    'pb-seat-ring': PbSeatRing;
  }
}
