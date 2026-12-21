import { LitElement, css, html, svg, type TemplateResult } from 'lit';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { STATES, isKnown, type PillState } from './states.ts';

export { STATES, type PillState, type Tone } from './states.ts';

/**
 * A state shown as a pill: a glyph and a word. The vocabulary is closed (see briefs/state-pill.md).
 * A value that is not a known state is drawn as "Not known", never as an invented state. The pill
 * has no numeric property, so it cannot show 0. It takes no focus and does nothing when clicked.
 */
export class PbStatePill extends LitElement {
  static override properties = {
    state: { type: String, reflect: true },
    label: { type: String },
  };

  declare state: string;
  /** Wording for the `info` state only; every other state keeps its fixed label. */
  declare label: string;

  constructor() {
    super();
    this.state = 'not-known';
    this.label = '';
  }

  static override styles = css`
    :host {
      display: inline-block;
    }
    .pill {
      display: inline-flex;
      align-items: center;
      gap: var(--pb-space-2);
      padding: var(--pb-space-2) var(--pb-space-3);
      border: 1.5px solid var(--tone);
      border-radius: var(--pb-radius-pill);
      background: var(--pb-color-surface);
      color: var(--pb-color-text);
      font: var(--pb-font-size-md) / 1.2 var(--pb-font-family-sans);
      white-space: nowrap;
    }
    .pill[data-tone='positive'] {
      --tone: var(--pb-color-ok);
    }
    .pill[data-tone='caution'] {
      --tone: var(--pb-color-warn);
    }
    .pill[data-tone='negative'] {
      --tone: var(--pb-color-bad);
    }
    .pill[data-tone='pending'] {
      --tone: var(--pb-color-accent);
    }
    .pill[data-tone='neutral'] {
      --tone: var(--pb-color-muted);
    }
    .pill[data-state='not-known'] {
      border-style: dashed;
    }
    svg {
      width: 12px;
      height: 12px;
      flex: none;
      color: var(--tone);
    }
    @media (prefers-reduced-motion: no-preference) {
      .pill[data-state='reconnecting'] svg {
        animation: spin 1.2s linear infinite;
      }
      .pill[data-state='connecting'] svg {
        animation: spin 2.4s linear infinite;
      }
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
    @media (forced-colors: active) {
      .pill {
        border-color: CanvasText;
      }
    }
  `;

  override render(): TemplateResult {
    const state: PillState = isKnown(this.state) ? this.state : 'not-known';
    const def = STATES[state];
    const label = state === 'info' && this.label.trim() !== '' ? this.label.trim() : def.label;
    return html`<span class="pill" data-state=${state} data-tone=${def.tone}
      ><svg viewBox="0 0 12 12" aria-hidden="true">${svg`${unsafeSVG(def.glyph)}`}</svg
      >${label}</span
    >`;
  }
}

if (!customElements.get('pb-state-pill')) customElements.define('pb-state-pill', PbStatePill);

declare global {
  interface HTMLElementTagNameMap {
    'pb-state-pill': PbStatePill;
  }
}
