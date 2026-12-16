import { LitElement, css, html, svg, type TemplateResult } from 'lit';

/**
 * The states this slice draws. The full vocabulary is in packages/components/briefs/state-pill.md
 * and arrives with the full pill; every state has its own glyph shape and a word, never colour alone.
 */
export const STATES = {
  live: { label: 'Live' },
  'not-known': { label: 'Not known' },
} as const;

export type PillState = keyof typeof STATES;

const isKnown = (value: unknown): value is PillState =>
  typeof value === 'string' && Object.hasOwn(STATES, value);

// Glyph shapes differ by state, so the set still reads in greyscale: a filled dot, and an en dash.
const glyphs: Record<PillState, TemplateResult> = {
  live: svg`<circle cx="6" cy="6" r="4" fill="currentColor" />`,
  'not-known': svg`<path d="M2 6h8" stroke="currentColor" stroke-width="2" stroke-linecap="butt" />`,
};

/**
 * A state shown as a pill: a glyph and a word. A value that is not a known state is drawn as
 * "Not known", never as an invented state. The pill has no numeric property, so it cannot show 0.
 */
export class PbStatePill extends LitElement {
  static override properties = {
    state: { type: String, reflect: true },
  };

  declare state: string;

  constructor() {
    super();
    this.state = 'not-known';
  }

  static override styles = css`
    :host {
      display: inline-block;
    }
    .pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border: 1.5px solid var(--tone);
      border-radius: 999px;
      background: var(--pb-color-surface);
      color: var(--pb-color-text);
      font:
        14px / 1.2 system-ui,
        sans-serif;
      white-space: nowrap;
    }
    .pill[data-state='live'] {
      --tone: var(--pb-color-ok);
    }
    .pill[data-state='not-known'] {
      --tone: var(--pb-color-muted);
      border-style: dashed;
    }
    svg {
      width: 12px;
      height: 12px;
      flex: none;
      color: var(--tone);
    }
    @media (forced-colors: active) {
      .pill {
        border-color: CanvasText;
      }
    }
  `;

  override render(): TemplateResult {
    const state: PillState = isKnown(this.state) ? this.state : 'not-known';
    return html`<span class="pill" data-state=${state}
      ><svg viewBox="0 0 12 12" aria-hidden="true">${glyphs[state]}</svg
      >${STATES[state].label}</span
    >`;
  }
}

if (!customElements.get('pb-state-pill')) customElements.define('pb-state-pill', PbStatePill);

declare global {
  interface HTMLElementTagNameMap {
    'pb-state-pill': PbStatePill;
  }
}
