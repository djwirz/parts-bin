import { LitElement, css, html, nothing, type TemplateResult } from 'lit';
import '../score-row/index.ts';
import { Speaker, spokenStyles } from '../speaker.ts';
import { cleanRows, rowIndex, signature, spokenHand, valueWidth } from './format.ts';

/**
 * The scores of two or more sides toward a target, one `pb-score-row` each, in the order given
 * (briefs/score-board.md, look A: stacked rows). It never sorts, computes a score or decides the
 * winner: `rows`, `winner` and `last-hand` come from the server. When a hand ends, the whole board
 * says one sentence once, instead of every row speaking. The first draw is not said.
 *
 * Slot `summary` replaces the `last-hand` text (the app writes "Bid six hearts, made with eight
 * tricks"). `you` marks the row that is the person's own side.
 */
export class PbScoreBoard extends LitElement {
  static override properties = {
    rows: { attribute: false },
    target: {
      converter: {
        fromAttribute: (value: string | null): number | null =>
          value === null || value.trim() === '' ? null : Number(value),
      },
    },
    you: { type: Number },
    winner: { type: Number },
    heading: { type: String },
    lastHand: { type: String, attribute: 'last-hand' },
  };

  /** `[{ label, value, change?, target? }]`. A value left out is not known, never 0. */
  declare rows: unknown;
  /** The score that wins, shown as "First to 40" and "of 40" on each row. */
  declare target: number | null;
  /** Index of the row that is the person's own side. */
  declare you: number | null;
  /** Index of the winning row, or none. */
  declare winner: number | null;
  declare heading: string;
  /** The app's one-line summary of how the last hand ended. */
  declare lastHand: string;

  readonly #speaker = new Speaker(this);
  #seen: string | undefined;

  constructor() {
    super();
    this.rows = [];
    this.target = null;
    this.you = null;
    this.winner = null;
    this.heading = 'Scores';
    this.lastHand = '';
  }

  static override styles = css`
    :host {
      display: block;
      font: var(--pb-font-size-md) / 1.4 var(--pb-font-family-sans);
      color: var(--pb-color-text);
    }
    .head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: var(--pb-space-3);
      margin: 0 0 var(--pb-space-2);
    }
    h2 {
      margin: 0;
      color: var(--pb-color-muted);
      font-size: var(--pb-font-size-sm);
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .goal {
      color: var(--pb-color-muted);
      font-size: var(--pb-font-size-sm);
    }
    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      padding-inline-start: var(--pb-space-3);
      border-inline-start: 3px solid transparent;
    }
    li[data-you] {
      border-inline-start-color: var(--pb-color-accent);
    }
    pb-score-row {
      font-size: var(--pb-font-size-lg);
    }
    .winner {
      display: inline-flex;
      align-items: center;
      gap: var(--pb-space-1);
      padding-bottom: var(--pb-space-2);
      font-size: var(--pb-font-size-sm);
      font-weight: 700;
    }
    .winner svg {
      width: 12px;
      height: 12px;
    }
    .summary {
      margin-top: var(--pb-space-2);
      color: var(--pb-color-muted);
      font-size: var(--pb-font-size-sm);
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
      li[data-you] {
        border-inline-start-color: Highlight;
      }
    }
    ${spokenStyles}
  `;

  protected override willUpdate(): void {
    const rows = cleanRows(this.rows);
    const now = signature(rows, rowIndex(this.winner, rows));
    // The first draw is not news. After that a changed board is said once, as one sentence.
    if (this.#seen !== undefined && now !== this.#seen) {
      this.#speaker.say(spokenHand(rows, rowIndex(this.winner, rows)), { force: true });
    }
    this.#seen = now;
  }

  override render(): TemplateResult {
    const rows = cleanRows(this.rows);
    const winner = rowIndex(this.winner, rows);
    const you = rowIndex(this.you, rows);
    const width = valueWidth(rows, this.target);
    return html`<section aria-labelledby="h">
        <div class="head">
          <h2 id="h">${this.heading}</h2>
          ${
            typeof this.target === 'number' && Number.isFinite(this.target)
              ? html`<span class="goal">First to ${String(this.target)}</span>`
              : nothing
          }
        </div>
        <ul style="--pb-score-value-width:${String(width)}ch">
          ${rows.map(
            (row, index) =>
              html`<li ?data-you=${index === you}>
                ${index === you ? html`<span class="sr">Your side, </span>` : nothing}
                <pb-score-row
                  quiet
                  label=${row.label}
                  .value=${row.value}
                  .change=${row.change}
                  .target=${row.target ?? this.target}
                ></pb-score-row>
                ${
                  index === winner
                    ? html`<span class="winner"
                        ><svg viewBox="0 0 12 12" aria-hidden="true">
                          <path
                            d="M6 .8l1.6 3.4 3.7.5-2.7 2.6.7 3.7L6 9.2 2.7 11l.7-3.7L.7 4.7l3.7-.5Z"
                            fill="currentColor"
                          /></svg
                        >Winner</span
                      >`
                    : nothing
                }
              </li>`,
          )}
        </ul>
        ${
          this.lastHand.trim() === ''
            ? html`<slot name="summary" class="summary"></slot>`
            : html`<div class="summary"><slot name="summary">${this.lastHand}</slot></div>`
        }
      </section>
      ${this.#speaker.region()}`;
  }
}

if (!customElements.get('pb-score-board')) customElements.define('pb-score-board', PbScoreBoard);

declare global {
  interface HTMLElementTagNameMap {
    'pb-score-board': PbScoreBoard;
  }
}
