import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import '../card/index.ts';
import { Speaker, spokenStyles } from '../speaker.ts';
import {
  chooseCount,
  cleanCards,
  cleanLegal,
  countLine,
  handName,
  moveFocus,
  needsLift,
  overlapStep,
  playable,
  sameHand,
  toggle,
  type HandCard,
} from './choose.ts';

const GAP = 4;

/**
 * A player's own cards in one overlapped row (briefs/hand.md, layout A). In `play` mode a press
 * on a playable card fires `pb-play` with `{ card }`; in `choose` mode a press toggles the card
 * and `pb-select` fires with `{ cards, indexes }`, up to `choose` cards. The hand never sends
 * anything, never removes a card and never decides what is legal: `legal` is the server's.
 *
 * Where the cards overlap so that the part of one you can press is under 44 px, a finger needs
 * two presses: the first lifts the card so all of it shows, the second acts. A keyboard does not:
 * the focused card is lifted already, and Enter or Space acts at once.
 */
export class PbHand extends LitElement {
  static override properties = {
    cards: { attribute: false },
    legal: { attribute: false },
    mode: { type: String, reflect: true },
    choose: { type: Number },
    disabled: { type: Boolean, reflect: true },
    reason: { type: String },
    turn: { type: String },
  };

  /** Your cards as sent: `[{ rank, suit }]`. Their order is kept. */
  declare cards: unknown;
  /** The server's `legal` array. */
  declare legal: unknown;
  /** `play` (a press plays) or `choose` (a press selects up to `choose`). */
  declare mode: string;
  /** How many to choose. Not set means the `count` of a `give` or `discard` entry in `legal`. */
  declare choose: number;
  declare disabled: boolean;
  /** Why the server refused a play (the protocol's `reason`): shown near the hand, said once. */
  declare reason: string;
  /** The app's words for whose turn it is, shown when nothing can be played. */
  declare turn: string;

  readonly #speaker = new Speaker(this);
  #selected: number[] = [];
  #focus = 0;
  #lifted: number | null = null;
  #step = 0;
  #drawn = false;
  #wasActive = false;
  #lastCards: HandCard[] = [];
  #observer: ResizeObserver | undefined;

  constructor() {
    super();
    this.cards = [];
    this.legal = [];
    this.mode = 'play';
    this.choose = 0;
    this.disabled = false;
    this.reason = '';
    this.turn = '';
  }

  static override styles = css`
    :host {
      --_w: var(--pb-card-size-hand, 56px);
      display: block;
      container-type: inline-size;
      font: var(--pb-font-size-md) / 1.4 var(--pb-font-family-sans);
      color: var(--pb-color-text);
    }
    .row {
      display: flex;
      justify-content: center;
      padding-top: 26px;
      padding-bottom: 8px;
    }
    .slot {
      position: relative;
      flex: none;
      box-sizing: border-box;
      width: var(--_w);
      height: calc(var(--_w) / var(--pb-card-ratio, 0.714));
      margin: 0;
      padding: 0;
      border: 0;
      border-radius: var(--pb-card-radius, 6px);
      background: none;
      color: inherit;
      cursor: pointer;
      font: inherit;
    }
    .slot + .slot {
      margin-inline-start: min(${GAP}px, calc((100cqw - var(--_w) * var(--n)) / (var(--n) - 1)));
    }
    .slot[aria-disabled='true'] {
      cursor: not-allowed;
    }
    .slot:focus-visible,
    .slot[data-lifted] {
      z-index: 2;
      transform: translateY(-12px);
    }
    .slot:focus-visible {
      outline: 3px solid var(--pb-color-focus);
      outline-offset: 3px;
    }
    @media (prefers-reduced-motion: no-preference) {
      .slot {
        transition: transform 120ms ease-out;
      }
    }
    .line {
      min-height: 1.4em;
      padding-top: var(--pb-space-1);
      color: var(--pb-color-muted);
      font-size: var(--pb-font-size-sm);
      text-align: center;
    }
    .reason {
      color: var(--pb-color-bad);
      font-weight: 600;
    }
    ${spokenStyles}
  `;

  override connectedCallback(): void {
    super.connectedCallback();
    this.#observer = new ResizeObserver(() => {
      this.#measure();
    });
    this.#observer.observe(this);
  }

  override disconnectedCallback(): void {
    this.#observer?.disconnect();
    super.disconnectedCallback();
  }

  #measure(): void {
    const card = parseFloat(getComputedStyle(this).getPropertyValue('--pb-card-size-hand')) || 56;
    const step = overlapStep(this.clientWidth, cleanCards(this.cards).length, card, GAP);
    if (Math.abs(step - this.#step) > 0.5) {
      this.#step = step;
      this.requestUpdate();
    }
  }

  get #choosing(): boolean {
    return this.mode === 'choose';
  }

  get #max(): number {
    return chooseCount(this.choose, cleanLegal(this.legal));
  }

  /** Positions that may be pressed right now. */
  #active(cards: readonly HandCard[]): number[] {
    if (this.disabled) return [];
    if (this.#choosing) {
      if (this.#max === 0) return [];
      return this.#selected.length >= this.#max ? [...this.#selected] : cards.map((_, i) => i);
    }
    return playable(cards, cleanLegal(this.legal));
  }

  protected override willUpdate(changed: PropertyValues): void {
    const cards = cleanCards(this.cards);
    if (!sameHand(cards, this.#lastCards)) {
      this.#selected = [];
      this.#lifted = null;
    }
    this.#lastCards = cards;
    this.#selected = this.#selected.filter((i) => i < cards.length);
    if (this.#max > 0 && this.#selected.length > this.#max) {
      this.#selected = this.#selected.slice(0, this.#max);
    }
    // Focus stays on the same position when the cards are replaced, and lands on the first card
    // that can be pressed when the hand becomes active.
    const active = this.#active(cards);
    if (active.length > 0 && !this.#wasActive) this.#focus = active[0] ?? 0;
    this.#wasActive = active.length > 0;
    this.#focus = Math.min(Math.max(0, this.#focus), Math.max(0, cards.length - 1));
    if (changed.has('cards')) this.#measure();
    if (this.#drawn && changed.has('reason') && this.reason.trim() !== '') {
      this.#speaker.say(this.reason.trim(), { force: true });
    }
    this.#drawn = true;
  }

  override render(): TemplateResult {
    const cards = cleanCards(this.cards);
    const choosing = this.#choosing;
    const max = this.#max;
    const active = new Set(this.#active(cards));
    const lift = needsLift(this.#step || Infinity);
    return html`<div
        class="row"
        role=${choosing ? 'listbox' : 'group'}
        aria-label=${handName(cards.length)}
        aria-multiselectable=${choosing ? 'true' : nothing}
        style="--n:${String(Math.max(2, cards.length))}"
        @keydown=${this.#keydown}
        @focusout=${this.#focusout}
      >
        ${cards.map((card, i) => {
          const chosen = this.#selected.includes(i);
          const blocked = !active.has(i);
          return html`<button
            type="button"
            class="slot"
            role=${choosing ? 'option' : nothing}
            aria-selected=${choosing ? String(chosen) : nothing}
            aria-disabled=${blocked ? 'true' : nothing}
            aria-describedby=${choosing && blocked && !chosen ? 'line' : nothing}
            tabindex=${i === this.#focus ? '0' : '-1'}
            ?data-lifted=${this.#lifted === i}
            data-lift=${lift ? 'true' : nothing}
            @click=${(e: MouseEvent) => {
              this.#press(i, e, cards, blocked);
            }}
            @focus=${() => {
              this.#focus = i;
            }}
          >
            <pb-card
              .rank=${card.rank}
              suit=${card.suit}
              ?selected=${chosen}
              ?disabled=${blocked}
            ></pb-card>
          </button>`;
        })}
      </div>
      <div class="line" id="line">${this.#line(cards.length, active.size, max)}</div>
      ${this.#speaker.region()}`;
  }

  #line(count: number, activeCount: number, max: number): TemplateResult | typeof nothing {
    if (this.reason.trim() !== '') return html`<span class="reason">${this.reason.trim()}</span>`;
    if (this.#choosing && max > 0) return html`${countLine(this.#selected.length, max)}`;
    if (!this.#choosing && count > 0 && activeCount === 0 && this.turn.trim() !== '') {
      return html`${this.turn.trim()}`;
    }
    return nothing;
  }

  #press(i: number, e: MouseEvent, cards: readonly HandCard[], blocked: boolean): void {
    this.#focus = i;
    const pointer = e.detail > 0;
    if (pointer && needsLift(this.#step || Infinity) && this.#lifted !== i) {
      this.#lifted = i;
      this.requestUpdate();
      return;
    }
    if (blocked) return;
    const card = cards[i];
    if (!card) return;
    if (this.#choosing) {
      this.#lifted = null;
      this.#selected = toggle(this.#selected, i, this.#max);
      this.#speaker.say(countLine(this.#selected.length, this.#max), { force: true });
      this.requestUpdate();
      this.dispatchEvent(
        new CustomEvent('pb-select', {
          bubbles: true,
          composed: true,
          detail: { cards: this.#selected.map((n) => cards[n]), indexes: [...this.#selected] },
        }),
      );
    } else {
      this.#lifted = null;
      this.requestUpdate();
      this.dispatchEvent(
        new CustomEvent('pb-play', {
          bubbles: true,
          composed: true,
          detail: { card: { rank: card.rank, suit: card.suit } },
        }),
      );
    }
  }

  #keydown(e: KeyboardEvent): void {
    const count = cleanCards(this.cards).length;
    if (e.key === 'Escape' && this.#choosing && this.#selected.length > 0) {
      this.#selected = [];
      this.#speaker.say(countLine(0, this.#max), { force: true });
      this.requestUpdate();
      this.dispatchEvent(
        new CustomEvent('pb-select', {
          bubbles: true,
          composed: true,
          detail: { cards: [], indexes: [] },
        }),
      );
      return;
    }
    const next = moveFocus(e.key, this.#focus, count);
    if (next === null) return;
    e.preventDefault();
    this.#lifted = null;
    this.#focus = next;
    this.requestUpdate();
    void this.updateComplete.then(() => {
      this.renderRoot.querySelectorAll<HTMLButtonElement>('.slot')[next]?.focus();
    });
  }

  #focusout(e: FocusEvent): void {
    if (!(e.relatedTarget instanceof Node && this.renderRoot.contains(e.relatedTarget))) {
      if (this.#lifted !== null) {
        this.#lifted = null;
        this.requestUpdate();
      }
    }
  }
}

if (!customElements.get('pb-hand')) customElements.define('pb-hand', PbHand);

declare global {
  interface HTMLElementTagNameMap {
    'pb-hand': PbHand;
  }
}
