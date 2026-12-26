import { LitElement, css, html, nothing, type TemplateResult } from 'lit';
import { showsEmpty, wrapOf } from './rules.ts';

/**
 * A labelled group of chips (briefs/chip.md). One row that scrolls along, or, upright, a block
 * that wraps and scrolls inside itself. It fires nothing: a chip's `click` bubbles to the app.
 */
export class PbChipStrip extends LitElement {
  static override properties = {
    label: { type: String },
    emptyText: { type: String, attribute: 'empty-text' },
    wrap: { type: String, reflect: true },
    chips: { state: true },
    scrolls: { state: true },
  };

  /** The visible words ("NEXT"), also the group's name. */
  declare label: string;
  declare emptyText: string;
  declare wrap: string;
  declare chips: number;
  /** True while the content overflows, so the scroll area can take focus. */
  declare scrolls: boolean;

  #observer: ResizeObserver | undefined;

  constructor() {
    super();
    this.label = '';
    this.emptyText = '';
    this.wrap = 'auto';
    this.chips = 0;
    this.scrolls = false;
  }

  static override styles = css`
    :host {
      display: block;
      background: var(--pb-chip-strip-bg, var(--pb-color-surface));
      color: var(--pb-color-text);
      font-family: var(--pb-font-family-sans);
    }
    .strip {
      display: flex;
      align-items: center;
      gap: var(--pb-space-3);
      box-sizing: border-box;
      min-block-size: 56px;
      padding: var(--pb-space-2) max(var(--pb-space-4), env(safe-area-inset-right))
        max(var(--pb-space-2), env(safe-area-inset-bottom))
        max(var(--pb-space-4), env(safe-area-inset-left));
      overflow-x: auto;
    }
    .strip:focus-visible {
      outline: 3px solid var(--pb-color-focus);
      outline-offset: -3px;
    }
    .label {
      flex: none;
      color: var(--pb-color-muted);
      font-size: var(--pb-font-size-sm);
      letter-spacing: 0.16em;
    }
    .empty {
      color: var(--pb-color-muted);
      font-size: var(--pb-font-size-md);
    }
    slot:not([name]) {
      display: contents;
    }
    ::slotted([slot='add']) {
      flex: none;
    }
    /* In a row the add chip stays at the end of the visible part, over the chips going by. */
    :host(:not([wrap='wrap'])) ::slotted([slot='add']) {
      position: sticky;
      inset-inline-end: 0;
      background: var(--pb-chip-strip-bg, var(--pb-color-surface));
      box-shadow: -8px 0 8px var(--pb-chip-strip-bg, var(--pb-color-surface));
    }
    .wrapping {
      flex-wrap: wrap;
      align-content: flex-start;
      overflow-x: hidden;
      overflow-y: auto;
      max-block-size: var(--pb-chip-strip-max, 30dvh);
    }
    .wrapping .label {
      flex-basis: 100%;
    }
    :host([wrap='wrap']) ::slotted([slot='add']),
    .wrapping ::slotted([slot='add']) {
      position: static;
      box-shadow: none;
    }
    @media (orientation: portrait) {
      :host([wrap='auto']) .strip {
        flex-wrap: wrap;
        align-content: flex-start;
        overflow-x: hidden;
        overflow-y: auto;
        max-block-size: var(--pb-chip-strip-max, 30dvh);
      }
      :host([wrap='auto']) .label {
        flex-basis: 100%;
      }
      :host([wrap='auto']) ::slotted([slot='add']) {
        position: static;
        box-shadow: none;
      }
    }
  `;

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver !== 'undefined') {
      this.#observer = new ResizeObserver(() => {
        this.#measure();
      });
    }
  }

  override disconnectedCallback(): void {
    this.#observer?.disconnect();
    this.#observer = undefined;
    super.disconnectedCallback();
  }

  override firstUpdated(): void {
    const strip = this.renderRoot.querySelector('.strip');
    if (strip) this.#observer?.observe(strip);
  }

  override render(): TemplateResult {
    const wrap = wrapOf(this.wrap);
    const empty = showsEmpty(this.chips, this.emptyText);
    return html`<div
      class="strip ${wrap === 'wrap' ? 'wrapping' : ''}"
      part="strip"
      role="group"
      aria-label=${this.label === '' ? nothing : this.label}
      tabindex=${this.scrolls ? '0' : nothing}
    >
      ${this.label === '' ? nothing : html`<span class="label" aria-hidden="true">${this.label}</span>`}
      <slot @slotchange=${this.#onChips}></slot>
      ${empty ? html`<span class="empty">${this.emptyText}</span>` : nothing}
      <slot name="add"></slot>
    </div>`;
  }

  #onChips(event: Event): void {
    this.chips = (event.target as HTMLSlotElement).assignedElements({ flatten: true }).length;
    this.#measure();
  }

  #measure(): void {
    const strip = this.renderRoot.querySelector('.strip');
    if (!strip) return;
    this.scrolls =
      strip.scrollWidth > strip.clientWidth + 1 || strip.scrollHeight > strip.clientHeight + 1;
  }
}

if (!customElements.get('pb-chip-strip')) customElements.define('pb-chip-strip', PbChipStrip);

declare global {
  interface HTMLElementTagNameMap {
    'pb-chip-strip': PbChipStrip;
  }
}
