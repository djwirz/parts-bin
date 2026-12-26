import { LitElement, css, html, nothing, svg, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  ballAccessibleName,
  displayName,
  fitName,
  graphemeCount,
  suitOf,
  type BallSuit,
} from './rules.ts';

/**
 * A ball with a suit and a name on a patch (briefs/ball.md). Look A: a radial-shaded solid, a
 * band across a white disc for the stripe, an outlined plain disc, a pill patch. The name shrinks
 * to fit, measured here by graphemes. It knows no game and draws no ring: the unnamed `ring` slot
 * sits over the ball for an app (or `pb-dial`) to fill.
 *
 * The colours come from `--pb-color-ball-*` tokens, each falling back to a token every theme has.
 * `role="img"` names the name and the suit ("DJW, solid").
 */
export class PbBall extends LitElement {
  static override properties = {
    name: { type: String },
    suit: { type: String, reflect: true },
  };

  /** The text on the patch. */
  declare name: string;
  declare suit: BallSuit;

  constructor() {
    super();
    this.name = '';
    this.suit = 'plain';
  }

  static override styles = css`
    :host {
      --_solid: var(--pb-color-ball-solid, var(--pb-color-ok));
      --_shade: var(--pb-color-ball-solid-shade, color-mix(in srgb, var(--pb-color-ok) 60%, #000));
      --_stripe: var(--pb-color-ball-stripe, var(--pb-color-ok));
      --_plain: var(
        --pb-color-ball-plain,
        color-mix(in srgb, var(--pb-color-text) 14%, var(--pb-color-surface))
      );
      --_plain-line: var(--pb-color-ball-plain-line, var(--pb-color-muted));
      --_patch: var(--pb-color-ball-patch, var(--pb-color-card-surface));
      --_ink: var(--pb-color-ball-ink, var(--pb-color-card-ink));
      position: relative;
      display: inline-block;
      width: 100%;
      aspect-ratio: 1;
      line-height: 0;
    }
    svg {
      display: block;
      width: 100%;
      height: 100%;
    }
    .lit {
      stop-color: var(--_solid);
    }
    .dark {
      stop-color: var(--_shade);
    }
    .ground,
    .patch {
      fill: var(--_patch);
    }
    .ground {
      stroke: var(--_plain-line);
      stroke-width: 2;
    }
    .band {
      fill: var(--_stripe);
    }
    .plain {
      fill: var(--_plain);
      stroke: var(--_plain-line);
      stroke-width: 2;
    }
    text {
      fill: var(--_ink);
      font-family: var(--pb-font-family-sans, system-ui, sans-serif);
      font-weight: 800;
    }
    slot[name='ring'] {
      position: absolute;
      inset: 0;
      display: block;
      pointer-events: none;
    }
    ::slotted(*) {
      width: 100%;
      height: 100%;
    }
    @media (forced-colors: active) {
      .lit,
      .dark {
        stop-color: Highlight;
      }
      .ground,
      .patch {
        fill: Canvas;
        stroke: CanvasText;
      }
      .band {
        fill: Highlight;
      }
      .plain {
        fill: Canvas;
        stroke: CanvasText;
      }
      text {
        fill: CanvasText;
      }
    }
  `;

  override render(): TemplateResult {
    const suit = suitOf(this.suit);
    const shown = displayName(this.name);
    const fit = fitName(graphemeCount(shown));
    const body =
      suit === 'stripe'
        ? svg`<circle class="ground" cx="50" cy="50" r="46" />
          <rect class="band" x="4" y="20" width="92" height="60" clip-path="url(#clip)" />`
        : suit === 'solid'
          ? svg`<circle cx="50" cy="50" r="46" fill="url(#shade)" />`
          : svg`<circle class="plain" cx="50" cy="50" r="46" />`;
    const patch =
      shown === ''
        ? nothing
        : svg`<rect part="patch" class="patch" x=${50 - fit.patchWidth / 2} y="30" width=${fit.patchWidth} height="40" rx="20" />
          <text
            x="50"
            y=${50 + fit.fontSize * 0.35}
            text-anchor="middle"
            font-size=${fit.fontSize}
            textLength=${ifDefined(fit.squeezeTo ?? undefined)}
            lengthAdjust=${ifDefined(fit.squeezeTo === null ? undefined : 'spacingAndGlyphs')}
          >${shown}</text>`;
    return html`<svg
        part="ball"
        viewBox="0 0 100 100"
        role="img"
        aria-label=${ballAccessibleName(this.name, suit)}
      >
        <defs>
          <clipPath id="clip"><circle cx="50" cy="50" r="46" /></clipPath>
          <radialGradient id="shade" cx="35%" cy="30%" r="80%">
            <stop class="lit" offset="0" />
            <stop class="dark" offset="1" />
          </radialGradient>
        </defs>
        ${body} ${patch}
      </svg>
      <slot name="ring"></slot>`;
  }
}

if (!customElements.get('pb-ball')) {
  customElements.define('pb-ball', PbBall);
}

declare global {
  interface HTMLElementTagNameMap {
    'pb-ball': PbBall;
  }
}
