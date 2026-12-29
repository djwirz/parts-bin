import { LitElement, css, html, type TemplateResult } from 'lit';
import { chipName, lookOf } from './rules.ts';

/**
 * A thumb-sized button that holds a short word (briefs/chip.md). A real `<button>` sits inside, so
 * the keyboard, focus and activation are the browser's. A tap is an ordinary `click`; the chip
 * knows nothing of what it stands for.
 */
export class PbChip extends LitElement {
  static override shadowRootOptions: ShadowRootInit = {
    mode: 'open',
    delegatesFocus: true,
  };

  static override properties = {
    look: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
    label: { type: String },
    circledText: { type: String, attribute: 'circled-text' },
    text: { state: true },
  };

  declare look: string;
  declare disabled: boolean;
  /** The accessible name, if it is not the text. An `add` chip needs one. */
  declare label: string;
  /** The word a circled chip's name ends with. */
  declare circledText: string;
  declare text: string;

  #warned = false;
  #observer: MutationObserver | undefined;

  constructor() {
    super();
    this.look = 'filled';
    this.disabled = false;
    this.label = '';
    this.circledText = 'circled';
    this.text = '';
  }

  static override styles = css`
    :host {
      display: inline-block;
      max-inline-size: var(--pb-chip-max, 11em);
      vertical-align: middle;
    }
    :host([look='add']) {
      max-inline-size: none;
    }
    button {
      display: block;
      box-sizing: border-box;
      inline-size: 100%;
      min-inline-size: 48px;
      min-block-size: 48px;
      padding: 0 var(--pb-space-4);
      border: 3px solid transparent;
      border-radius: var(--pb-radius-pill);
      background: var(--pb-color-accent);
      color: var(--pb-color-accent-text);
      font: 800 var(--pb-chip-font-size, 1.25rem) / 1.2 var(--pb-font-family-sans);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      cursor: pointer;
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
    }
    button:hover {
      filter: brightness(0.94);
    }
    button:active {
      filter: brightness(0.88);
    }
    button:focus-visible {
      outline: 3px solid var(--pb-color-focus);
      outline-offset: 2px;
    }
    /* Circled: a dashed outline and no fill, so it differs in shape and not in colour alone. */
    :host([look='circled']) button {
      border: 3px dashed var(--pb-color-accent);
      background: transparent;
      color: var(--pb-color-accent);
    }
    /* Add: round, a plus, outlined. */
    :host([look='add']) button {
      inline-size: 48px;
      padding: 0;
      border: 2px solid var(--pb-color-accent);
      border-radius: 50%;
      background: transparent;
      color: var(--pb-color-accent);
      font-size: 1.875rem;
      font-weight: 400;
      line-height: 1;
      text-overflow: clip;
    }
    :host([look='add']) button::before {
      content: '+';
    }
    :host([look='add']) slot {
      display: none;
    }
    :host button:disabled {
      border: 3px dashed var(--pb-color-muted);
      background: transparent;
      color: var(--pb-color-muted);
      cursor: not-allowed;
      filter: none;
    }
    @media (forced-colors: active) {
      button {
        border-color: ButtonText;
      }
      :host button:disabled {
        border-color: GrayText;
        color: GrayText;
      }
    }
  `;

  override render(): TemplateResult {
    const look = lookOf(this.look);
    const name = chipName({
      text: this.text,
      label: this.label,
      look,
      circledText: this.circledText,
    });
    return html`<button
      part="button"
      type="button"
      ?disabled=${this.disabled}
      aria-label=${name === '' ? '' : name}
      @click=${this.#onClick}
    >
      <slot @slotchange=${this.#onSlot}></slot>
    </button>`;
  }

  #onClick(event: Event): void {
    if (this.disabled) event.stopPropagation();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // `slotchange` fires when nodes come and go, not when a text node's data changes. An app that
    // rerenders a list into the same chips only edits that data, so the name would go stale.
    this.#observer = new MutationObserver(() => {
      this.#readText();
    });
    this.#observer.observe(this, { childList: true, characterData: true, subtree: true });
    this.#readText();
  }

  override disconnectedCallback(): void {
    this.#observer?.disconnect();
    this.#observer = undefined;
    super.disconnectedCallback();
  }

  #onSlot(): void {
    this.#readText();
  }

  /** The words the chip shows, read live from the default slot. */
  #readText(): void {
    const slot = this.renderRoot.querySelector('slot');
    const nodes = slot
      ? slot.assignedNodes({ flatten: true })
      : [...this.childNodes].filter((n) => !(n instanceof Element && n.hasAttribute('slot')));
    const text = nodes.map((node) => node.textContent ?? '').join('');
    if (text === this.text) return;
    this.text = text;
    this.#checkName();
  }

  override updated(): void {
    this.#checkName();
  }

  /** A chip with no text and no label has no accessible name; say so once while developing. */
  #checkName(): void {
    if (this.#warned) return;
    const name = chipName({
      text: this.text,
      label: this.label,
      look: lookOf(this.look),
      circledText: this.circledText,
    });
    if (name === '') {
      this.#warned = true;
      console.warn('<pb-chip> has no text and no label, so it has no accessible name.', this);
    }
  }
}

if (!customElements.get('pb-chip')) customElements.define('pb-chip', PbChip);

declare global {
  interface HTMLElementTagNameMap {
    'pb-chip': PbChip;
  }
}
