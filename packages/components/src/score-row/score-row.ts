import { LitElement, css, html, nothing, type TemplateResult } from 'lit';
import { Speaker, spokenStyles } from '../speaker.ts';
import {
  changeWords,
  isNumber,
  plain,
  progress,
  signed,
  spoken,
  valueText,
  valueWords,
} from './format.ts';

/** An attribute that is empty or missing means no number, not 0. */
const optionalNumber = {
  fromAttribute: (value: string | null): number | null =>
    value === null || value.trim() === '' ? null : Number(value),
};

/**
 * A label, a value and a signed change: one line of a table of numbers (briefs/score-row.md).
 * Not interactive. An unknown value is an en dash and the words "Not known", never 0. The sign is a
 * real minus (U+2212) or a plus, and a change also has an arrow, so colour is never the only sign.
 * With a `target` it adds "of 40" and a thin bar, which is decorative. When the value or the
 * change changes after the first draw, the new line is said once ("Team 1, 24, plus 6").
 *
 * It does not format money, sort, rank or compute change. Numbers use tabular figures so a column
 * of rows lines up; set `--pb-score-value-width` and `--pb-score-change-width` to share one width.
 */
export class PbScoreRow extends LitElement {
  static override properties = {
    label: { type: String },
    value: { converter: optionalNumber },
    change: { converter: optionalNumber },
    target: { converter: optionalNumber },
    display: { type: String },
    quiet: { type: Boolean, reflect: true },
  };

  declare label: string;
  /** The number, or none (not set) for not known. It may be negative. */
  declare value: number | null;
  /** The signed change, or none to draw nothing. 0 is "±0". */
  declare change: number | null;
  /** The score that wins. */
  declare target: number | null;
  /** Text to show instead of the number, for a value the app has formatted. */
  declare display: string;
  /** Never speaks a change: a board that holds many rows says one sentence for all of them. */
  declare quiet: boolean;

  readonly #speaker = new Speaker(this);
  #drawn = false;

  constructor() {
    super();
    this.label = '';
    this.value = null;
    this.change = null;
    this.target = null;
    this.display = '';
    this.quiet = false;
  }

  static override styles = css`
    :host {
      display: block;
      font: var(--pb-font-size-md) / 1.4 var(--pb-font-family-sans);
      color: var(--pb-color-text);
    }
    .row {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto auto;
      align-items: baseline;
      column-gap: var(--pb-space-3);
      padding: var(--pb-space-2) 0;
      font-variant-numeric: tabular-nums;
    }
    .label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .value {
      min-width: var(--pb-score-value-width, 0);
      font-weight: 700;
      text-align: end;
    }
    .of,
    .unknown {
      color: var(--pb-color-muted);
      font-size: var(--pb-font-size-sm);
      font-weight: 400;
    }
    .change {
      display: inline-flex;
      align-items: baseline;
      justify-content: flex-end;
      gap: var(--pb-space-1);
      min-width: var(--pb-score-change-width, 5ch);
      color: var(--pb-color-muted);
    }
    .change[data-sign='up'] {
      color: var(--pb-color-ok);
    }
    .change[data-sign='down'] {
      color: var(--pb-color-bad);
    }
    .change svg {
      width: 10px;
      height: 10px;
      align-self: center;
    }
    .bar {
      grid-column: 1 / -1;
      height: 4px;
      margin-top: var(--pb-space-1);
      border-radius: 2px;
      background: var(--pb-color-line);
    }
    .bar > span {
      display: block;
      height: 100%;
      border-radius: 2px;
      background: var(--pb-color-accent);
    }
    @media (forced-colors: active) {
      .bar {
        border: 1px solid CanvasText;
      }
      .bar > span {
        background: Highlight;
      }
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
    ${spokenStyles}
  `;

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
    // The first draw is not news. Later changes of the numbers are said once.
    if (
      !this.quiet &&
      this.#drawn &&
      (changed.has('value') || changed.has('change') || changed.has('display'))
    ) {
      this.#speaker.say(spoken(this.label, this.value, this.change, this.display), { force: true });
    }
    this.#drawn = true;
  }

  override render(): TemplateResult {
    const known = this.display.trim() !== '' || isNumber(this.value);
    const fraction = this.display.trim() === '' ? progress(this.value, this.target) : undefined;
    const withTarget = known && isNumber(this.target);
    return html`<div class="row">
        <span class="label">${this.label}</span>
        <span class="value">
          <span aria-hidden="true"
            >${valueText(this.value, this.display)}${
              withTarget ? html` <span class="of">of ${plain(this.target ?? 0)}</span>` : nothing
            }${known ? nothing : html` <span class="unknown">Not known</span>`}</span
          >
          <span class="sr"
            >${valueWords(this.value, this.display)}${
              withTarget ? ` of ${plain(this.target ?? 0)}` : ''
            }</span
          >
        </span>
        ${isNumber(this.change) ? this.#change(this.change) : html`<span class="change"></span>`}
        ${
          fraction === undefined
            ? nothing
            : html`<span class="bar" aria-hidden="true"
                ><span style="width:${String(Math.round(fraction * 100))}%"></span
              ></span>`
        }
      </div>
      ${this.#speaker.region()}`;
  }

  #change(change: number): TemplateResult {
    const sign = change > 0 ? 'up' : change < 0 ? 'down' : 'none';
    return html`<span class="change" data-sign=${sign}>
      <span aria-hidden="true">
        ${
          sign === 'up'
            ? html`<svg viewBox="0 0 10 10"><path d="M5 1 9 6H1Z" fill="currentColor" /></svg>`
            : sign === 'down'
              ? html`<svg viewBox="0 0 10 10"><path d="M5 9 1 4h8Z" fill="currentColor" /></svg>`
              : nothing
        }${signed(change)}</span
      >
      <span class="sr">${changeWords(change)}</span>
    </span>`;
  }
}

if (!customElements.get('pb-score-row')) customElements.define('pb-score-row', PbScoreRow);

declare global {
  interface HTMLElementTagNameMap {
    'pb-score-row': PbScoreRow;
  }
}
