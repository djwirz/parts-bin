import { LitElement, css, html, nothing, type TemplateResult } from 'lit';
import { Speaker, spokenStyles } from '../speaker.ts';
import { lower, raise, type AmountSpot } from './amounts.ts';

const MINUS = '\u2212';

/** An attribute that is empty or missing means no number, not 0. */
const optionalNumber = {
  fromAttribute: (value: string | null): number | null =>
    value === null || value.trim() === '' ? null : Number(value),
};

/** `chips="1, 5, 25"` as a list of positive numbers, smallest first. */
const chipList = {
  fromAttribute: (value: string | null): number[] =>
    (value ?? '')
      .split(',')
      .map((part) => Number(part.trim()))
      .filter((chip) => Number.isFinite(chip) && chip > 0)
      .sort((a, b) => a - b),
};

export interface AmountChange {
  /** The total asked for. */
  value: number;
  /** How far it is from what was shown (negative when going down). */
  delta: number;
}

/**
 * An amount that goes up and down in the steps and between the limits a server sends
 * (briefs/amount-stepper.md). The rules are the pure `raise` and `lower` in `amounts.ts`. It never
 * changes its own `value`: a press fires `change` with `{ value, delta }`, and the app sets `value`
 * when it accepts. A refusal by the server leaves the number where it was.
 *
 * A button that would do nothing is `aria-disabled`, not `disabled`: it stays in the tab order, so
 * a keyboard user can land on it and hear why ("At the limit of 498"). The number is a
 * `role="spinbutton"`; Arrow Up and Down step, Page Up and Down use the largest chip, Home and End
 * go to the limits.
 */
export class PbAmountStepper extends LitElement {
  static override properties = {
    value: { type: Number },
    step: { type: Number },
    min: { converter: optionalNumber },
    max: { converter: optionalNumber },
    removable: { type: Boolean },
    chips: { converter: chipList },
    label: { type: String },
    disabled: { type: Boolean, reflect: true },
    pending: { type: Boolean, reflect: true },
    display: { type: String },
    displayMin: { type: String, attribute: 'display-min' },
    displayMax: { type: String, attribute: 'display-max' },
  };

  /** What the amount is now. The app owns it. */
  declare value: number;
  /** Every total is a multiple of this. */
  declare step: number;
  /** The least a non-zero amount may be. None means changes are closed. */
  declare min: number | null;
  /** The most it may be. None means changes are closed. */
  declare max: number | null;
  /** Whether it may be taken down to 0. When not, it lowers to `min` and stops there. */
  declare removable: boolean;
  /** The increments offered besides the step, for example [1, 5, 25]. */
  declare chips: number[];
  declare label: string;
  declare disabled: boolean;
  /** The app is waiting for the server's answer. */
  declare pending: boolean;
  /** The amount as the app formats it ("$24"). Used for what is shown and said. */
  declare display: string;
  /** `min` as the app formats it ("30 s"). Used in the hint and the limit reasons; none shows `min`. */
  declare displayMin: string;
  /** `max` as the app formats it ("5 min"). Used the same way. */
  declare displayMax: string;

  readonly #speaker = new Speaker(this);
  #drawn = false;

  constructor() {
    super();
    this.value = 0;
    this.step = 1;
    this.min = null;
    this.max = null;
    this.removable = false;
    this.chips = [];
    this.label = '';
    this.disabled = false;
    this.pending = false;
    this.display = '';
    this.displayMin = '';
    this.displayMax = '';
  }

  static override styles = css`
    :host {
      display: block;
      font: var(--pb-font-size-md) / 1.4 var(--pb-font-family-sans);
      color: var(--pb-color-text);
    }
    .stepper {
      display: flex;
      flex-direction: column;
      gap: var(--pb-space-2);
      max-width: 340px;
    }
    .label {
      color: var(--pb-color-muted);
    }
    .main {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--pb-space-3);
    }
    .chips {
      display: flex;
      justify-content: space-between;
      gap: var(--pb-space-3);
    }
    .chips > span {
      display: flex;
      gap: var(--pb-space-2);
    }
    button {
      box-sizing: border-box;
      min-width: 44px;
      min-height: 44px;
      padding: 0 var(--pb-space-3);
      border: 2px solid var(--pb-color-text);
      border-radius: var(--pb-radius-md);
      background: var(--pb-color-surface);
      color: var(--pb-color-text);
      font: 600 var(--pb-font-size-lg) / 1.2 var(--pb-font-family-sans);
      font-variant-numeric: tabular-nums;
      cursor: pointer;
    }
    button:hover {
      filter: brightness(0.94);
    }
    button[aria-disabled='true'] {
      border: 2px dashed var(--pb-color-muted);
      background: transparent;
      color: var(--pb-color-muted);
      cursor: not-allowed;
      filter: none;
    }
    button:focus-visible,
    .number:focus-visible {
      outline: 3px solid var(--pb-color-focus);
      outline-offset: 2px;
    }
    .main button {
      font-size: 22px;
    }
    .number {
      min-width: 4ch;
      padding: var(--pb-space-1) var(--pb-space-2);
      border-radius: var(--pb-radius-md);
      font-size: 24px;
      font-variant-numeric: tabular-nums;
      font-weight: 700;
      text-align: center;
    }
    .hint {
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
      button[aria-disabled='true'] {
        border-color: GrayText;
        color: GrayText;
      }
    }
    ${spokenStyles}
  `;

  get #spot(): AmountSpot {
    return {
      amount: this.value,
      step: this.step,
      low: this.min,
      high: this.max,
      removable: this.removable,
    };
  }

  /** The total a press of this size would ask for, or null if it would do nothing. */
  #target(direction: 1 | -1, chip: number): number | null {
    if (this.disabled || this.pending) return null;
    const next = direction === 1 ? raise(this.#spot, chip) : lower(this.#spot, chip);
    return next === null || next === this.value ? null : next;
  }

  /** Why a press of this size would do nothing, in words a keyboard user can hear. */
  #why(direction: 1 | -1): string {
    if (this.disabled) return 'Not available now';
    if (this.pending) return 'Waiting for the table';
    if (direction === 1) {
      if (this.min === null || this.max === null) return 'Not available now';
      return `At the limit of ${this.#shown(this.displayMax, this.max)}`;
    }
    if (this.value <= 0) return 'Nothing to take down';
    if (!this.removable) {
      if (this.min === null || this.max === null) return 'Not available now';
      return this.value <= this.min
        ? `At the limit of ${this.#shown(this.displayMin, this.min)}`
        : 'Cannot go lower';
    }
    return 'Cannot go lower';
  }

  /** A limit as the app formats it, or as a plain number. */
  #shown(formatted: string, raw: number): string {
    return formatted.trim() === '' ? String(raw) : formatted.trim();
  }

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
    // The first draw is not news. A new total, from anyone, is said once.
    if (this.#drawn && (changed.has('value') || changed.has('display'))) {
      const text = this.#text();
      this.#speaker.say(this.label.trim() === '' ? text : `${this.label.trim()}, ${text}`, {
        force: true,
      });
    }
    this.#drawn = true;
  }

  #text(): string {
    if (this.display.trim() !== '') return this.display.trim();
    return this.value < 0 ? `${MINUS}${String(-this.value)}` : String(this.value);
  }

  override render(): TemplateResult {
    const label = this.label.trim();
    const chips = this.chips.filter((chip) => chip !== this.step);
    const hint = this.pending
      ? 'Waiting for the table\u2026'
      : this.min !== null && this.max !== null
        ? `Between ${this.#shown(this.displayMin, this.min)} and ${this.#shown(this.displayMax, this.max)}`
        : '';
    return html`<div
        class="stepper"
        role="group"
        aria-labelledby=${label === '' ? nothing : 'label'}
        aria-label=${label === '' ? 'Amount' : nothing}
        aria-busy=${this.pending ? 'true' : 'false'}
      >
        ${label === '' ? nothing : html`<span class="label" id="label">${label}</span>`}
        <div class="main">
          ${this.#button(-1, this.step, MINUS)}
          <span
            class="number"
            role="spinbutton"
            tabindex="0"
            aria-label=${label === '' ? 'Amount' : label}
            aria-valuenow=${String(this.value)}
            aria-valuemin=${this.min === null ? nothing : String(this.min)}
            aria-valuemax=${this.max === null ? nothing : String(this.max)}
            aria-valuetext=${this.#text()}
            aria-disabled=${this.disabled || this.pending ? 'true' : 'false'}
            aria-describedby=${hint === '' ? nothing : 'hint'}
            @keydown=${this.#onKeyDown}
            >${this.#text()}</span
          >
          ${this.#button(1, this.step, '+')}
        </div>
        ${
          chips.length === 0
            ? nothing
            : html`<div class="chips">
                <span
                  >${[...chips].reverse().map((chip) => this.#button(-1, chip, `${MINUS}${String(chip)}`))}</span
                >
                <span>${chips.map((chip) => this.#button(1, chip, `+${String(chip)}`))}</span>
              </div>`
        }
        ${hint === '' ? nothing : html`<span class="hint" id="hint">${hint}</span>`}
      </div>
      ${this.#speaker.region()}`;
  }

  #button(direction: 1 | -1, chip: number, text: string): TemplateResult {
    const blocked = this.#target(direction, chip) === null;
    const id = `why-${direction === 1 ? 'up' : 'down'}-${String(chip)}`;
    return html`<button
        type="button"
        aria-disabled=${blocked ? 'true' : 'false'}
        aria-describedby=${blocked ? id : nothing}
        aria-label=${`${direction === 1 ? 'Raise' : 'Lower'} by ${String(chip)}`}
        @click=${() => {
          this.#press(direction, chip);
        }}
      >
        <span aria-hidden="true">${text}</span>
      </button>
      ${blocked ? html`<span class="sr" id=${id}>${this.#why(direction)}</span>` : nothing}`;
  }

  #press(direction: 1 | -1, chip: number): void {
    const next = this.#target(direction, chip);
    if (next !== null) this.#ask(next);
  }

  #ask(next: number): void {
    const detail: AmountChange = { value: next, delta: next - this.value };
    this.dispatchEvent(new CustomEvent('change', { detail, bubbles: true, composed: true }));
  }

  #onKeyDown(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const biggest = this.chips.length > 0 ? Math.max(...this.chips) : this.step;
    let next: number | null;
    switch (event.key) {
      case 'ArrowUp':
        next = this.#target(1, this.step);
        break;
      case 'ArrowDown':
        next = this.#target(-1, this.step);
        break;
      case 'PageUp':
        next = this.#target(1, biggest);
        break;
      case 'PageDown':
        next = this.#target(-1, biggest);
        break;
      case 'Home':
        next = this.#limit(this.min);
        break;
      case 'End':
        next = this.#limit(this.max);
        break;
      default:
        return;
    }
    event.preventDefault();
    if (next !== null) this.#ask(next);
  }

  /** Going to a limit: null when it is not known, or already there, or changes are closed. */
  #limit(limit: number | null): number | null {
    if (this.disabled || this.pending || limit === null || this.min === null || this.max === null) {
      return null;
    }
    return limit === this.value ? null : limit;
  }
}

if (!customElements.get('pb-amount-stepper')) {
  customElements.define('pb-amount-stepper', PbAmountStepper);
}

declare global {
  interface HTMLElementTagNameMap {
    'pb-amount-stepper': PbAmountStepper;
  }
}
