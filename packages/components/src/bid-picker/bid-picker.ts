import { LitElement, css, html, nothing, type TemplateResult } from 'lit';
import {
  SUIT_GLYPH,
  TRUMPS,
  aloneAt,
  bidOptions,
  bidWords,
  findBid,
  openNumbers,
  openRange,
  settleNumber,
  trumpWord,
  trumpsAt,
  type Bid,
  type BidOptions,
  type LegalMove,
  type Trump,
} from './bids.ts';

const MINUS = '\u2212';

export interface BidPickerBid {
  bid: Bid;
}

/**
 * Choose one of the bids the server listed, or pass (briefs/bid-picker.md, look B). A stepper moves
 * over the legal numbers only; the trumps, and alone where it applies, are enabled from `legal`
 * alone. The choice is the triple (number, alone, trump), so after a plain 10, where every legal
 * bid at 10 is alone, alone shows as on and locked and the trumps can still be chosen.
 *
 * It sends nothing: a press fires `pb-bid` with `{ bid }` (one of the listed bids) or `pb-pass`.
 * The page sends the request and sets `busy`, and `reason` when the server refuses. `legal` is the
 * server's array: `null` is not known (no view yet), `[]` is not your turn.
 *
 * A control that cannot be chosen is `aria-disabled`, not `disabled`: it stays in the tab order
 * and says why. The picker says nothing about whose turn it is; that is the page's and the
 * announcer's.
 */
export class PbBidPicker extends LitElement {
  static override properties = {
    legal: { attribute: false },
    busy: { type: Boolean, reflect: true },
    reason: { type: String },
    disabled: { type: Boolean, reflect: true },
    _tricks: { state: true },
    _alone: { state: true },
    _trump: { state: true },
  };

  /** The server's `legal`, as sent. `null` is not known; `[]` is not your turn. */
  declare legal: readonly LegalMove[] | null | undefined;
  /** A request is waiting for the server. */
  declare busy: boolean;
  /** The server's refusal, shown near the picker as an alert. */
  declare reason: string;
  declare disabled: boolean;
  declare _tricks: number | null;
  declare _alone: boolean;
  declare _trump: Trump | undefined;

  constructor() {
    super();
    this.legal = null;
    this.busy = false;
    this.reason = '';
    this.disabled = false;
    this._tricks = null;
    this._alone = false;
    this._trump = undefined;
  }

  static override styles = css`
    :host {
      display: block;
      font: var(--pb-font-size-md) / 1.4 var(--pb-font-family-sans);
      color: var(--pb-color-text);
    }
    :host([hidden]) {
      display: none;
    }
    .picker {
      display: grid;
      gap: var(--pb-space-2);
    }
    .stepper {
      display: grid;
      grid-template-columns: 56px 1fr 56px;
      gap: var(--pb-space-2);
    }
    .number {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      justify-content: center;
      min-height: 56px;
      padding: var(--pb-space-1);
      border: 1px solid var(--pb-color-line);
      border-radius: var(--pb-radius-md);
      background: var(--pb-color-surface);
      text-align: center;
    }
    .number strong {
      font-size: 22px;
      font-variant-numeric: tabular-nums;
      line-height: 1.2;
    }
    .number span {
      color: var(--pb-color-muted);
      font-size: 12px;
    }
    .trumps {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: var(--pb-space-2);
    }
    .actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--pb-space-2);
    }
    button {
      box-sizing: border-box;
      min-width: 44px;
      min-height: 44px;
      padding: 0 var(--pb-space-1);
      border: 1px solid var(--pb-color-line);
      border-radius: var(--pb-radius-md);
      background: var(--pb-color-surface);
      color: var(--pb-color-text);
      font: 600 var(--pb-font-size-lg) / 1.2 var(--pb-font-family-sans);
      cursor: pointer;
    }
    button:hover {
      filter: brightness(0.94);
    }
    button[aria-pressed='true'],
    button.primary {
      border: 2px solid var(--pb-color-accent);
      background: var(--pb-color-accent);
      color: var(--pb-color-accent-text);
    }
    button[aria-disabled='true'] {
      border: 1px dashed var(--pb-color-muted);
      background: transparent;
      color: var(--pb-color-muted);
      cursor: not-allowed;
      filter: none;
    }
    /* A locked choice is still marked as chosen: filled, with a ring. */
    button[aria-pressed='true'][aria-disabled='true'] {
      border: 2px solid var(--pb-color-accent);
      background: var(--pb-color-accent);
      color: var(--pb-color-accent-text);
      cursor: default;
      outline: 2px solid var(--pb-color-accent);
      outline-offset: 2px;
    }
    button:focus-visible,
    .number:focus-visible {
      outline: 3px solid var(--pb-color-focus);
      outline-offset: 2px;
    }
    .red {
      color: var(--pb-color-bad);
    }
    button[aria-pressed='true'] .red {
      color: inherit;
    }
    .line {
      min-height: 1.4em;
      margin: 0;
      color: var(--pb-color-muted);
      font-size: var(--pb-font-size-sm);
    }
    .refused {
      margin: 0;
      color: var(--pb-color-bad);
      font-weight: 600;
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
    @media (forced-colors: active) {
      button[aria-pressed='true'] {
        border-color: Highlight;
        background: Highlight;
        color: HighlightText;
      }
      button[aria-disabled='true'] {
        border-color: GrayText;
        color: GrayText;
      }
    }
  `;

  get #options(): BidOptions {
    return bidOptions(this.legal);
  }

  /** The choice that survives a new `legal` or a press: it never names a bid that is not listed. */
  #reconcile(): void {
    const options = this.#options;
    this._tricks = settleNumber(openNumbers(options), this._tricks);
    if (this._tricks === null) {
      this._alone = false;
      this._trump = undefined;
      return;
    }
    const alone = this.#alone(options, this._tricks);
    this._alone = alone;
    if (
      this._trump !== undefined &&
      !trumpsAt(options, this._tricks, alone).includes(this._trump)
    ) {
      this._trump = undefined;
    }
  }

  #alone(options: BidOptions, tricks: number): boolean {
    const kind = aloneAt(options, tricks);
    return kind === 'only' ? true : kind === 'optional' ? this._alone : false;
  }

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (changed.has('legal')) this.#reconcile();
  }

  /** Forget the choice, as at a new hand. The number goes back to the lowest open one. */
  reset(): void {
    this._tricks = null;
    this._alone = false;
    this._trump = undefined;
    this.#reconcile();
  }

  get #mode(): 'unknown' | 'off' | 'busy' | 'ready' {
    if (this.legal === null || this.legal === undefined) return 'unknown';
    if (this.disabled) return 'off';
    if (this.busy) return 'busy';
    return 'ready';
  }

  #whyNot(): string {
    switch (this.#mode) {
      case 'unknown':
      case 'busy':
        return 'Waiting for the table';
      case 'off':
        return 'Not available now';
      default:
        return '';
    }
  }

  override render(): TemplateResult {
    const options = this.#options;
    const mode = this.#mode;
    const numbers = openNumbers(options);
    const tricks = this._tricks;
    const ready = mode === 'ready' && numbers.length > 0 && tricks !== null;
    const kind = tricks === null ? 'none' : aloneAt(options, tricks);
    const alone = tricks === null ? false : this.#alone(options, tricks);
    const trumps = ready ? trumpsAt(options, tricks, alone) : [];
    const bid = ready ? findBid(options, tricks, alone, this._trump) : null;
    const wait = this.#whyNot();
    const index = tricks === null ? -1 : numbers.indexOf(tricks);

    const nothingOpen =
      numbers.length === 0 ? (options.canPass ? 'No bid is open to you.' : '') : '';
    const line =
      wait !== ''
        ? mode === 'off'
          ? ''
          : wait
        : nothingOpen !== ''
          ? nothingOpen
          : bid === null
            ? 'Choose a trump.'
            : '';
    const lowReason = ready
      ? 'This is the lowest bid open'
      : numbers.length === 0
        ? 'No bid is open to you'
        : wait;
    const highReason = ready
      ? 'This is the highest bid open'
      : numbers.length === 0
        ? 'No bid is open to you'
        : wait;

    return html`<div
      class="picker"
      role="group"
      aria-label="Your bid"
      aria-busy=${this.busy ? 'true' : 'false'}
    >
      <div class="stepper">
        ${this.#control(
          'lower',
          'Lower the number',
          MINUS,
          !ready || index <= 0,
          lowReason,
          false,
          () => {
            this.#move(-1);
          },
        )}
        <div
          class="number"
          role="spinbutton"
          tabindex="0"
          aria-label="Tricks"
          aria-valuenow=${ready ? String(tricks) : nothing}
          aria-valuemin=${numbers.length > 0 ? String(numbers[0]) : nothing}
          aria-valuemax=${numbers.length > 0 ? String(numbers[numbers.length - 1]) : nothing}
          aria-valuetext=${ready ? `${String(tricks)} tricks` : 'No number open'}
          aria-disabled=${ready ? 'false' : 'true'}
          aria-describedby="range"
          @keydown=${this.#onKeyDown}
        >
          <strong>${tricks === null || numbers.length === 0 ? '\u2013' : String(tricks)}</strong>
          <span id="range">${mode === 'ready' ? openRange(numbers) : ''}</span>
        </div>
        ${this.#control(
          'higher',
          'Raise the number',
          '+',
          !ready || index >= numbers.length - 1,
          highReason,
          false,
          () => {
            this.#move(1);
          },
        )}
      </div>
      <div class="trumps">
        ${TRUMPS.map((trump) => this.#trump(trump, trumps, ready, tricks, alone))}
      </div>
      ${
        kind === 'none' || !ready
          ? nothing
          : this.#control(
              'alone',
              kind === 'only' ? `Alone: on, the only kind at ${String(tricks)}` : 'Alone',
              kind === 'only' ? `Alone: on, the only kind at ${String(tricks)}` : 'Alone',
              kind === 'only',
              `Alone is the only kind of bid at ${String(tricks)}`,
              alone,
              () => {
                this._alone = !this._alone;
                this.#reconcile();
              },
            )
      }
      <p class="line" id="line">${line}</p>
      <div class="actions">
        ${this.#control(
          'pass',
          'Pass',
          'Pass',
          !(mode === 'ready' && options.canPass),
          mode === 'ready' ? 'Pass is not offered' : wait,
          undefined,
          () => {
            this.dispatchEvent(new CustomEvent('pb-pass', { bubbles: true, composed: true }));
          },
        )}
        ${this.#control(
          'bid',
          'Bid',
          this.busy ? 'Working\u2026' : bid === null ? 'Bid' : `Bid ${bidWords(bid)}`,
          bid === null,
          mode !== 'ready' ? wait : 'Choose a trump first',
          undefined,
          () => {
            if (bid !== null) {
              this.dispatchEvent(
                new CustomEvent<BidPickerBid>('pb-bid', {
                  detail: { bid: { ...bid } },
                  bubbles: true,
                  composed: true,
                }),
              );
            }
          },
          'primary',
        )}
      </div>
      ${this.reason.trim() === '' ? nothing : html`<p class="refused" role="alert">${this.reason}</p>`}
    </div>`;
  }

  #trump(
    trump: Trump,
    open: readonly Trump[],
    ready: boolean,
    tricks: number | null,
    alone: boolean,
  ): TemplateResult {
    const word = trumpWord(trump);
    const blocked = !open.includes(trump);
    const reason = !ready
      ? this.#whyNot() || 'No bid is open to you'
      : `No ${word} bid at ${String(tricks)}${alone ? ' alone' : ''}`;
    const glyph =
      trump === null
        ? html`NT`
        : html`<span class=${trump === 'H' || trump === 'D' ? 'red' : ''} aria-hidden="true"
            >${SUIT_GLYPH[trump]}</span
          >`;
    return this.#control(
      `trump-${trump ?? 'N'}`,
      trump === null ? 'NT, no-trump' : word,
      glyph,
      blocked,
      reason,
      this._trump === trump,
      () => {
        this._trump = trump;
      },
    );
  }

  /** One button. A blocked one is `aria-disabled`, stays focusable and says why. */
  #control(
    id: string,
    name: string,
    content: string | TemplateResult,
    blocked: boolean,
    why: string,
    pressed: boolean | undefined,
    press: () => void,
    extra = '',
  ): TemplateResult {
    const reason = `why-${id}`;
    return html`<button
        type="button"
        class=${extra}
        data-control=${id}
        aria-label=${name === 'Bid' ? nothing : name}
        aria-pressed=${pressed === undefined ? nothing : pressed ? 'true' : 'false'}
        aria-disabled=${blocked ? 'true' : 'false'}
        aria-describedby=${blocked ? reason : nothing}
        @click=${() => {
          if (!blocked) press();
        }}
      >
        ${content}
      </button>
      ${blocked && why !== '' ? html`<span class="sr" id=${reason}>${why}</span>` : nothing}`;
  }

  #move(direction: 1 | -1): void {
    const numbers = openNumbers(this.#options);
    if (this._tricks === null) return;
    const next = numbers[numbers.indexOf(this._tricks) + direction];
    if (next === undefined) return;
    this._tricks = next;
    this.#reconcile();
  }

  #onKeyDown(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey || this.#mode !== 'ready') return;
    const numbers = openNumbers(this.#options);
    switch (event.key) {
      case 'ArrowUp':
      case 'ArrowRight':
        this.#move(1);
        break;
      case 'ArrowDown':
      case 'ArrowLeft':
        this.#move(-1);
        break;
      case 'Home':
        this._tricks = numbers[0] ?? null;
        this.#reconcile();
        break;
      case 'End':
        this._tricks = numbers[numbers.length - 1] ?? null;
        this.#reconcile();
        break;
      default:
        return;
    }
    event.preventDefault();
  }
}

if (!customElements.get('pb-bid-picker')) {
  customElements.define('pb-bid-picker', PbBidPicker);
}

declare global {
  interface HTMLElementTagNameMap {
    'pb-bid-picker': PbBidPicker;
  }
}
