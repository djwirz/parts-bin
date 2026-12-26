import { LitElement, css, html, type PropertyValues, type TemplateResult } from 'lit';
import { PbChoice } from './choice.ts';
import { countIsOk, tabStop, targetIndex } from './rules.ts';

/**
 * One answer out of two to four short options (briefs/choice-group.md). Radio-group semantics: one
 * tab stop, arrows move and choose, Space chooses. Form associated: submits `name` and the chosen
 * `value`, nothing when none is chosen. A user choice fires a cancelable `change` with
 * `detail.value`; unless the app calls `preventDefault()` the group takes it.
 *
 * Children are `pb-choice` elements. The question is the `legend` slot.
 */
export class PbChoiceGroup extends LitElement {
  static formAssociated = true;

  static override properties = {
    value: { type: String, reflect: true },
    name: { type: String },
    disabled: { type: Boolean, reflect: true },
  };

  /** The chosen choice's value; empty when none is chosen. */
  declare value: string;
  declare name: string;
  declare disabled: boolean;

  readonly #internals = this.attachInternals();
  #formDisabled = false;
  #defaultValue = '';
  #warned = false;

  constructor() {
    super();
    this.value = '';
    this.name = '';
    this.disabled = false;
    this.#internals.role = 'radiogroup';
    this.addEventListener('click', this.#onClick);
    this.addEventListener('keydown', this.#onKeyDown);
    this.addEventListener('pb-choice-update', () => {
      this.#sync();
    });
  }

  static override styles = css`
    :host {
      display: block;
    }
    .legend {
      display: block;
      margin-bottom: var(--pb-space-2);
      color: var(--pb-color-text);
      font: 700 var(--pb-font-size-md) / 1.3 var(--pb-font-family-sans);
    }
    /* Cells sit on a hairline: the container's background shows through the 1px gap, also where
       the cells wrap into rows. */
    .choices {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr));
      gap: 1px;
      overflow: hidden;
      border: 2px solid var(--pb-color-text);
      border-radius: var(--pb-radius-md);
      background: var(--pb-color-text);
    }
    @media (forced-colors: active) {
      .choices {
        border-color: CanvasText;
        background: CanvasText;
      }
    }
  `;

  override render(): TemplateResult {
    return html`<span class="legend" id="legend"><slot name="legend"></slot></span>
      <div class="choices"><slot @slotchange=${this.#sync}></slot></div>`;
  }

  get #choices(): PbChoice[] {
    return [...this.children].filter((el): el is PbChoice => el instanceof PbChoice);
  }

  get #isDisabled(): boolean {
    return this.disabled || this.#formDisabled;
  }

  protected override firstUpdated(): void {
    // What a form reset goes back to: the choice the markup started with.
    this.#defaultValue = this.value;
  }

  protected override updated(changed: PropertyValues): void {
    this.#sync();
    if (changed.has('value') || changed.has('name')) {
      this.#internals.setFormValue(this.value === '' ? null : this.value);
    }
  }

  /** Puts the chosen state, disabled state and tab stop on the choices, from this group's state. */
  #sync(): void {
    const choices = this.#choices;
    if (!this.#warned && choices.length > 0 && !countIsOk(choices.length)) {
      this.#warned = true;
      console.warn(`pb-choice-group takes two to four choices, not ${String(choices.length)}.`);
    }
    const states = choices.map((c) => ({
      value: c.value,
      disabled: c.disabled || this.#isDisabled,
    }));
    const stop = tabStop(this.value, states);
    choices.forEach((c, i) => {
      c.checked = this.value !== '' && c.value === this.value;
      c.tabIndex = i === stop ? 0 : -1;
      c.toggleAttribute('data-group-disabled', this.#isDisabled);
    });
    this.#internals.ariaDisabled = this.#isDisabled ? 'true' : 'false';
    const legend = this.shadowRoot?.getElementById('legend');
    if (legend) this.#internals.ariaLabelledByElements = [legend];
  }

  #choose(choice: PbChoice): void {
    if (this.#isDisabled || choice.disabled || choice.value === this.value) return;
    const accepted = this.dispatchEvent(
      new CustomEvent('change', {
        detail: { value: choice.value },
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    if (accepted) this.value = choice.value;
  }

  #onClick = (event: Event): void => {
    const choice = event.target instanceof Element ? event.target.closest('pb-choice') : null;
    if (choice instanceof PbChoice && choice.parentElement === this) this.#choose(choice);
  };

  #onKeyDown = (event: KeyboardEvent): void => {
    const choices = this.#choices;
    const from = choices.findIndex((c) => c === event.target);
    if (from < 0 || this.#isDisabled) return;
    if (event.key === ' ') {
      event.preventDefault();
      const here = choices[from];
      if (here) this.#choose(here);
      return;
    }
    const to = targetIndex(
      event.key,
      from,
      choices.map((c) => ({ value: c.value, disabled: c.disabled })),
    );
    if (to === undefined) return;
    event.preventDefault();
    const next = choices[to];
    if (!next) return;
    this.#choose(next);
    // A refused choice still moves focus only if it was taken; keep the tab stop with the value.
    if (this.value === next.value) next.focus();
  };

  formDisabledCallback(disabled: boolean): void {
    this.#formDisabled = disabled;
    this.requestUpdate();
  }

  formResetCallback(): void {
    this.value = this.#defaultValue;
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    this.value = typeof state === 'string' ? state : '';
  }
}

if (!customElements.get('pb-choice-group')) customElements.define('pb-choice-group', PbChoiceGroup);

declare global {
  interface HTMLElementTagNameMap {
    'pb-choice-group': PbChoiceGroup;
  }
}
