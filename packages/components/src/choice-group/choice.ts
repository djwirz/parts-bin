import { LitElement, css, html, type PropertyValues, type TemplateResult } from 'lit';

/**
 * One option in a `pb-choice-group` (briefs/choice-group.md). The host is the radio: it carries
 * `role="radio"` and its checked state through `ElementInternals`, and the group sets its tab
 * stop. The label is the default slot. Choosing is the group's job; this only draws and reports.
 */
export class PbChoice extends LitElement {
  static override properties = {
    value: { type: String },
    checked: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
  };

  declare value: string;
  /** Set by the group from its `value`; not the app's to set. */
  declare checked: boolean;
  declare disabled: boolean;

  readonly #internals = this.attachInternals();

  constructor() {
    super();
    this.value = '';
    this.checked = false;
    this.disabled = false;
    this.#internals.role = 'radio';
  }

  static override styles = css`
    :host {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--pb-space-2);
      box-sizing: border-box;
      min-width: 44px;
      min-height: 44px;
      padding: var(--pb-space-2) var(--pb-space-3);
      background: var(--pb-color-bg);
      color: var(--pb-color-text);
      font: var(--pb-font-size-md) / 1.2 var(--pb-font-family-sans);
      text-align: center;
      cursor: pointer;
    }
    :host(:focus-visible) {
      outline: 3px solid var(--pb-color-focus);
      outline-offset: -3px;
    }
    svg {
      display: none;
      flex: none;
      width: 14px;
      height: 14px;
    }
    :host([checked]) {
      background: var(--pb-color-accent);
      color: var(--pb-color-accent-text);
      font-weight: 700;
    }
    :host([checked]) svg {
      display: block;
    }
    :host([disabled]) {
      color: var(--pb-color-muted);
      cursor: not-allowed;
    }
    :host([checked][disabled]) {
      background: transparent;
      box-shadow: inset 0 0 0 2px var(--pb-color-muted);
      color: var(--pb-color-muted);
    }
    @media (forced-colors: active) {
      :host {
        background: Canvas;
        color: CanvasText;
      }
      :host([checked]) {
        background: Highlight;
        color: HighlightText;
      }
      :host([disabled]) {
        color: GrayText;
      }
    }
  `;

  override render(): TemplateResult {
    return html`<svg viewBox="0 0 12 12" aria-hidden="true">
        <path
          d="M2.5 6.5 5 9l4.5-5.5"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <slot></slot>`;
  }

  protected override updated(changed: PropertyValues): void {
    this.#internals.ariaChecked = this.checked ? 'true' : 'false';
    this.#internals.ariaDisabled = this.disabled ? 'true' : 'false';
    if (changed.has('value') || changed.has('disabled')) {
      // The group re-reads its choices: a tab stop may have to move.
      this.dispatchEvent(new Event('pb-choice-update', { bubbles: true }));
    }
  }
}

if (!customElements.get('pb-choice')) customElements.define('pb-choice', PbChoice);

declare global {
  interface HTMLElementTagNameMap {
    'pb-choice': PbChoice;
  }
}
