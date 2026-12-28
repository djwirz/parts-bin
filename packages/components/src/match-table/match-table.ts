import { LitElement, css, html, nothing, type TemplateResult } from 'lit';
import '../ball/index.ts';
import '../button/index.ts';
import {
  canGiveRack,
  cleanIds,
  cleanScore,
  cleanScores,
  cleanSides,
  indexOfSide,
  layoutOf,
  resultScore,
  shownName,
  spokenSummary,
  statusOf,
  type MatchLayout,
  type MatchSide,
  type MatchStatus,
} from './rules.ts';

/**
 * The table you score a race on (briefs/match-table.md): a half per side with the rack count as the
 * biggest number, a 56 px button to give that side the rack, the race and the break in the middle,
 * and the result with confirm and dispute once someone has won. Pure presentation. The host works
 * out the score, the winner and the break (with @djwirzz/pool-match) and sets the properties; the
 * component says what was pressed and never changes its own properties.
 *
 * `band` and `footer` slots are the host's. A band is styled by `--pb-color-mode-band*`, so under
 * `data-mode="tournament"` (ADR 0017) it is the tournament header. The score is also spoken, in a
 * live region that is in the page from the start and speaks on change only.
 */
export class PbMatchTable extends LitElement {
  static override properties = {
    sides: { attribute: false },
    score: { attribute: false },
    raceTo: { type: Number, attribute: 'race-to' },
    status: { type: String, reflect: true },
    winner: { type: String },
    breaker: { type: String },
    canScore: { attribute: false },
    canUndo: { type: Boolean, attribute: 'can-undo' },
    canConfirm: { type: Boolean, attribute: 'can-confirm' },
    canDispute: { type: Boolean, attribute: 'can-dispute' },
    busy: { type: Boolean, reflect: true },
    layout: { type: String, reflect: true },
    label: { type: String },
    _hasBand: { state: true },
    _hasFooter: { state: true },
    _spoken: { state: true },
  };

  /** The two sides, left then right. */
  declare sides: [MatchSide, MatchSide];
  /** Racks won, in `sides` order. */
  declare score: [number, number];
  declare raceTo: number;
  declare status: MatchStatus;
  /** The winning side's id, once there is one. */
  declare winner: string | null;
  /** The side that breaks the next rack. */
  declare breaker: string | null;
  /** The ids of the sides whose "won the rack" button is live. */
  declare canScore: string[];
  declare canUndo: boolean;
  declare canConfirm: boolean;
  declare canDispute: boolean;
  declare busy: boolean;
  declare layout: MatchLayout;
  declare label: string;
  declare _hasBand: boolean;
  declare _hasFooter: boolean;
  declare _spoken: string;

  #lastSummary: string | undefined;

  constructor() {
    super();
    this.sides = [
      { id: 'a', name: '' },
      { id: 'b', name: '' },
    ];
    this.score = [0, 0];
    this.raceTo = 0;
    this.status = 'inProgress';
    this.winner = null;
    this.breaker = null;
    this.canScore = [];
    this.canUndo = false;
    this.canConfirm = false;
    this.canDispute = false;
    this.busy = false;
    this.layout = 'auto';
    this.label = 'Match';
    this._hasBand = false;
    this._hasFooter = false;
    this._spoken = '';
  }

  static override styles = css`
    :host {
      display: block;
      box-sizing: border-box;
      background: var(--pb-color-bg);
      color: var(--pb-color-text);
      font-family: var(--pb-font-family-sans);
      -webkit-user-select: none;
      user-select: none;
      --pb-button-min-height: 56px;
    }
    .frame {
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
      height: 100%;
      min-height: 0;
    }
    .band {
      padding: var(--pb-space-3) var(--pb-space-4);
      background: var(--pb-color-mode-band, var(--pb-color-surface));
      color: var(--pb-color-mode-band-text, var(--pb-color-text));
      border-bottom: 3px solid var(--pb-color-mode-band-edge, var(--pb-color-line));
      font-size: var(--pb-font-size-md);
      font-weight: 600;
    }
    .table {
      flex: 1;
      min-height: 16rem;
      /* Landscape sizes follow the table's own box, not the screen, so it fits under a band. */
      container-type: size;
      display: grid;
      grid-template-columns: 1fr minmax(180px, 1.1fr) 1fr;
      padding: var(--pb-space-2);
    }
    .half,
    .middle {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--pb-space-2);
      min-width: 0;
      min-height: 0;
      text-align: center;
    }
    .middle {
      border-inline: 1px solid var(--pb-color-line);
      padding: var(--pb-space-2);
    }
    .ball {
      display: block;
      width: min(30cqh, 26cqw);
      min-width: 56px;
    }
    .name {
      max-width: 100%;
      overflow-wrap: anywhere;
      font-size: var(--pb-font-size-lg);
      font-weight: 600;
      color: var(--pb-color-muted);
    }
    .score {
      font-size: clamp(40px, 20cqh, 96px);
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      line-height: 1;
    }
    .small {
      font-size: var(--pb-font-size-sm);
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--pb-color-muted);
    }
    .race {
      font-size: clamp(20px, 8cqh, 34px);
      font-weight: 800;
    }
    .breaks {
      font-size: var(--pb-font-size-lg);
      font-weight: 700;
      color: var(--pb-color-mode-accent, var(--pb-color-accent));
    }
    .result {
      margin: 0;
      font-size: clamp(18px, 6cqh, 28px);
      font-weight: 800;
      color: var(--pb-color-mode-accent, var(--pb-color-accent));
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: var(--pb-space-2);
    }
    .winner-mark {
      font-size: var(--pb-font-size-md);
      font-weight: 700;
      color: var(--pb-color-mode-accent, var(--pb-color-accent));
    }
    .footer {
      padding: var(--pb-space-2) var(--pb-space-4);
    }
    :host([layout='portrait']) .table {
      container-type: normal;
      min-height: 0;
      grid-template-columns: 1fr 1fr;
      grid-template-areas: 'left right' 'mid mid';
      align-content: start;
      overflow-y: auto;
    }
    :host([layout='portrait']) .half.left {
      grid-area: left;
    }
    :host([layout='portrait']) .half.right {
      grid-area: right;
    }
    :host([layout='portrait']) .middle {
      grid-area: mid;
      border-inline: 0;
      border-top: 1px solid var(--pb-color-line);
      margin-top: var(--pb-space-3);
    }
    :host([layout='portrait']) .ball {
      width: min(44vw, 24dvh);
    }
    :host([layout='portrait']) .score {
      font-size: clamp(56px, 12dvh, 96px);
    }
    @media (orientation: portrait) {
      :host([layout='auto']) .table {
        container-type: normal;
        min-height: 0;
        grid-template-columns: 1fr 1fr;
        grid-template-areas: 'left right' 'mid mid';
        align-content: start;
        overflow-y: auto;
      }
      :host([layout='auto']) .half.left {
        grid-area: left;
      }
      :host([layout='auto']) .half.right {
        grid-area: right;
      }
      :host([layout='auto']) .middle {
        grid-area: mid;
        border-inline: 0;
        border-top: 1px solid var(--pb-color-line);
        margin-top: var(--pb-space-3);
      }
      :host([layout='auto']) .ball {
        width: min(44vw, 24dvh);
      }
      :host([layout='auto']) .score {
        font-size: clamp(56px, 12dvh, 96px);
      }
    }
    .spoken {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
      border: 0;
    }
    @media (forced-colors: active) {
      .band {
        border-bottom-color: CanvasText;
      }
      .middle {
        border-color: CanvasText;
      }
    }
  `;

  override willUpdate(): void {
    const sides = cleanSides(this.sides);
    const status = statusOf(this.status);
    const winnerIndex = status === 'inProgress' ? -1 : indexOfSide(sides, this.winner);
    const summary = spokenSummary({
      names: [shownName(sides[0], 0), shownName(sides[1], 1)],
      score: cleanScores(this.score),
      raceTo: cleanScore(this.raceTo),
      status,
      winnerIndex,
    });
    // The first render sets the text without speaking it: only a change after that is spoken.
    if (this.#lastSummary !== undefined && summary !== this.#lastSummary) this._spoken = summary;
    this.#lastSummary = summary;
  }

  #fire(name: string, detail?: unknown): void {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  #half(index: 0 | 1, sides: [MatchSide, MatchSide], status: MatchStatus, winnerIndex: number) {
    const side = sides[index];
    const name = shownName(side, index);
    const racks = cleanScores(this.score)[index];
    const live = canGiveRack(side, cleanIds(this.canScore), status, this.busy);
    const won = winnerIndex === index;
    return html`<div
      part="half"
      class="half ${index === 0 ? 'left' : 'right'}"
      role="group"
      aria-label="${name}, ${String(racks)} ${racks === 1 ? 'rack' : 'racks'}"
    >
      <pb-ball part="ball" class="ball" name=${name} suit="plain"></pb-ball>
      <div class="name">${name}</div>
      <div part="score" class="score" aria-hidden="true">${String(racks)}</div>
      ${won ? html`<div class="winner-mark">✓ Winner</div>` : nothing}
      ${
        status === 'inProgress'
          ? html`<pb-button
              part="won"
              ?disabled=${!live}
              ?loading=${this.busy && cleanIds(this.canScore).includes(side.id)}
              @click=${() => {
                if (live) this.#fire('pb-rack-won', { side: side.id });
              }}
              >${name} won the rack</pb-button
            >`
          : nothing
      }
    </div>`;
  }

  #middle(sides: [MatchSide, MatchSide], status: MatchStatus, winnerIndex: number): TemplateResult {
    const score = cleanScores(this.score);
    const raceTo = cleanScore(this.raceTo);
    const breakerIndex = indexOfSide(sides, this.breaker);
    const breaksText = `${shownName(sides[breakerIndex === 1 ? 1 : 0], breakerIndex === 1 ? 1 : 0)} breaks`;
    const over = status !== 'inProgress' && winnerIndex >= 0;
    const result = over
      ? `${status === 'provisional' ? 'Provisional' : 'Final'}: ${shownName(sides[winnerIndex === 1 ? 1 : 0], winnerIndex === 1 ? 1 : 0)} wins ${resultScore(score, winnerIndex)}`
      : '';
    const breakerLine = breakerIndex >= 0 ? html`<div class="breaks">${breaksText}</div>` : nothing;
    const showUndo = this.canUndo && status !== 'confirmed';
    const showConfirm = this.canConfirm && status === 'provisional';
    const showDispute = this.canDispute && status === 'provisional';
    return html`<div part="middle" class="middle">
      ${raceTo > 0 ? html`<div class="race">Race to ${String(raceTo)}</div>` : nothing}
      ${
        status === 'inProgress'
          ? html`<div class="small">Rack ${String(score[0] + score[1] + 1)}</div>
              ${breakerLine}`
          : html`<p part="result" class="result">${result}</p>`
      }
      ${
        showUndo || showConfirm || showDispute
          ? html`<div part="actions" class="actions">
              ${
                showConfirm
                  ? html`<pb-button
                      ?disabled=${this.busy}
                      ?loading=${this.busy}
                      @click=${() => {
                        if (!this.busy) this.#fire('pb-confirm');
                      }}
                      >Confirm result</pb-button
                    >`
                  : nothing
              }
              ${
                showDispute
                  ? html`<pb-button
                      variant="secondary"
                      ?disabled=${this.busy}
                      @click=${() => {
                        if (!this.busy) this.#fire('pb-dispute');
                      }}
                      >Dispute</pb-button
                    >`
                  : nothing
              }
              ${
                showUndo
                  ? html`<pb-button
                      variant="secondary"
                      ?disabled=${this.busy}
                      @click=${() => {
                        if (!this.busy) this.#fire('pb-undo');
                      }}
                      >Undo last rack</pb-button
                    >`
                  : nothing
              }
            </div>`
          : nothing
      }
    </div>`;
  }

  override render(): TemplateResult {
    const sides = cleanSides(this.sides);
    const status = statusOf(this.status);
    const layout = layoutOf(this.layout);
    const winnerIndex = status === 'inProgress' ? -1 : indexOfSide(sides, this.winner);
    return html`<div
      class="frame"
      part="table"
      role="group"
      aria-label=${this.label || 'Match'}
      data-layout=${layout}
    >
      <div part="band" class="band" ?hidden=${!this._hasBand}>
        <slot name="band" @slotchange=${this.#bandChanged}></slot>
      </div>
      <div class="table">
        ${this.#half(0, sides, status, winnerIndex)} ${this.#middle(sides, status, winnerIndex)}
        ${this.#half(1, sides, status, winnerIndex)}
      </div>
      <div part="footer" class="footer" ?hidden=${!this._hasFooter}>
        <slot name="footer" @slotchange=${this.#footerChanged}></slot>
      </div>
      <div class="spoken" role="status" aria-live="polite">${this._spoken}</div>
    </div>`;
  }

  #footerChanged(event: Event): void {
    const slot = event.target as HTMLSlotElement;
    this._hasFooter = slot.assignedNodes({ flatten: true }).length > 0;
  }

  #bandChanged(event: Event): void {
    const slot = event.target as HTMLSlotElement;
    this._hasBand = slot.assignedNodes({ flatten: true }).length > 0;
  }
}

if (!customElements.get('pb-match-table')) {
  customElements.define('pb-match-table', PbMatchTable);
}

declare global {
  interface HTMLElementTagNameMap {
    'pb-match-table': PbMatchTable;
  }
}
