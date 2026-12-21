import {
  LitElement,
  css,
  html,
  nothing,
  unsafeCSS,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import {
  ACROSS_CELL,
  ACROSS_LABEL,
  DARK_LEVEL,
  SHADE,
  accessibleName,
  bounds,
  chooseLayout,
  cleanCells,
  edge,
  markText,
  move,
  shadeLevel,
  tabStop,
  type GridCell,
  type Layout,
  type Step,
} from './layout.ts';

export interface GridSelectDetail {
  key: string;
}

interface Key {
  confirmed: string;
  provisional: string;
  notKnown: string;
}

const KEY_WORDS: Key = {
  confirmed: 'Confirmed: a proven value, zero included',
  provisional: 'Provisional: at least this; may still change',
  notKnown: 'Not known: nothing proves it. It is not zero',
};

const shades = SHADE.map(
  (percent, level) =>
    `.cell[data-level='${String(level)}'] { background-color: color-mix(in srgb, var(--pb-grid-tone, var(--pb-color-accent)) ${String(percent)}%, var(--pb-color-surface)); }`,
).join('\n');

/**
 * A grid of cells, each confirmed, provisional or not known, with one tab stop, arrow keys and
 * one selected cell (briefs/grid.md). Respiratory-view's day strip, made generic: it knows
 * nothing about dates or doses, so the app gives each cell a place, a state, a mark, a shade and
 * the whole accessible description.
 *
 * `role="grid"` with real rows of gridcells. Weeks go across when they all fit and down when not,
 * so a phone never scrolls sideways; the rows in the document are the rows drawn, and the arrow
 * keys follow what is drawn. Arrows move focus only; Enter, Space or a click selects and fires
 * `pb-select`. A not-known cell always says "?", whatever the app sends, and state is shown by
 * border, pattern and mark as well as colour.
 */
export class PbGrid extends LitElement {
  static override properties = {
    cells: { attribute: false },
    rows: { attribute: false },
    columns: { attribute: false },
    selected: { type: String },
    wrap: { type: Boolean, reflect: true },
    label: { type: String },
    layout: { type: String, reflect: true },
    hideKey: { type: Boolean, attribute: 'hide-key', reflect: true },
    keyWords: { attribute: false },
    _width: { state: true },
    _active: { state: true },
  };

  /** `{ key, row, column, state, mark?, level?, label, amended?, updated? }` per cell. */
  declare cells: unknown;
  /** Names for the rows (weekdays), by row number. */
  declare rows: string[];
  /** Names for the columns (week starts), by column number. */
  declare columns: string[];
  /** The selected cell's key. */
  declare selected: string | null;
  /** Down from the last row goes on to the next column, so days read in time order. */
  declare wrap: boolean;
  /** The grid's accessible name. */
  declare label: string;
  /** `auto` fits the width; `across` or `down` force a layout. */
  declare layout: 'auto' | Layout;
  declare hideKey: boolean;
  /** Words for the key; any not given keep the default. */
  declare keyWords: Partial<Key>;
  declare _width: number;
  declare _active: string | null;

  #observer: ResizeObserver | undefined;

  constructor() {
    super();
    this.cells = [];
    this.rows = [];
    this.columns = [];
    this.selected = null;
    this.wrap = false;
    this.label = 'Grid';
    this.layout = 'auto';
    this.hideKey = false;
    this.keyWords = {};
    this._width = 0;
    this._active = null;
  }

  static override styles = css`
    :host {
      display: block;
      container-type: inline-size;
      color: var(--pb-color-text);
      font: var(--pb-font-size-sm) / 1.3 var(--pb-font-family-sans);
    }
    .grid {
      display: flex;
      flex-direction: column;
      gap: var(--pb-space-1);
    }
    .row {
      display: grid;
      gap: var(--pb-space-1);
      align-items: stretch;
    }
    .head {
      color: var(--pb-color-muted);
      font-size: 0.8em;
      display: flex;
      align-items: center;
    }
    .grid[data-layout='down'] .head[role='columnheader'] {
      justify-content: center;
    }
    .cell {
      position: relative;
      box-sizing: border-box;
      min-height: 34px;
      min-width: 0;
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--pb-color-text);
      background-color: var(--pb-color-surface);
      border: 2px solid var(--pb-color-muted);
      border-radius: var(--pb-radius-sm);
      cursor: pointer;
    }
    .grid[data-layout='across'] .cell {
      height: 32px;
      min-height: 0;
    }
    /* A state is its border, its pattern and its mark, as well as its colour. */
    .cell[data-state='provisional'] {
      border-style: dashed;
      background-image: repeating-linear-gradient(
        45deg,
        color-mix(in srgb, var(--pb-color-muted) 40%, transparent) 0 3px,
        transparent 3px 7px
      );
    }
    .cell[data-state='not-known'] {
      border-style: dotted;
      color: var(--pb-color-muted);
      background-image: radial-gradient(
        color-mix(in srgb, var(--pb-color-muted) 45%, transparent) 1px,
        transparent 1.5px
      );
      background-size: 6px 6px;
    }
    ${unsafeCSS(shades)}
    ${unsafeCSS(`.cell[data-level='${String(DARK_LEVEL)}'][data-state='confirmed']`)} {
      color: var(--pb-grid-tone-text, var(--pb-color-accent-text));
    }
    .cell[data-amended] {
      border-style: double;
      border-width: 4px;
    }
    .cell[aria-selected='true'] {
      box-shadow: 0 0 0 2px var(--pb-color-text);
    }
    .cell:focus-visible {
      outline: 3px solid var(--pb-color-focus);
      outline-offset: 1px;
    }
    .dot {
      position: absolute;
      top: 1px;
      right: 1px;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentcolor;
    }
    .key {
      list-style: none;
      margin: var(--pb-space-3) 0 0;
      padding: 0;
      display: grid;
      gap: var(--pb-space-2);
    }
    .key li {
      display: flex;
      align-items: center;
      gap: var(--pb-space-2);
    }
    .key .cell {
      flex: none;
      width: 28px;
      height: 24px;
      min-height: 0;
      cursor: default;
      font-size: 0.85em;
    }
    @media (forced-colors: active) {
      .cell {
        border-color: CanvasText;
      }
      .cell[aria-selected='true'] {
        outline: 2px solid Highlight;
      }
      .cell:focus-visible {
        outline: 3px solid Highlight;
        outline-offset: 3px;
      }
    }
  `;

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver !== 'undefined') {
      this.#observer = new ResizeObserver((entries) => {
        const width = entries[0]?.contentRect.width ?? 0;
        if (Math.round(width) === this._width) return;
        const hadFocus = this.shadowRoot?.activeElement != null;
        this._width = Math.round(width);
        if (hadFocus)
          void this.updateComplete.then(() => {
            this.#focusActive();
          });
      });
      this.#observer.observe(this);
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
    this.#observer = undefined;
  }

  protected override willUpdate(changed: PropertyValues): void {
    // Measure before the first draw so the right layout is drawn at once.
    if (this._width === 0 && this.isConnected)
      this._width = Math.round(this.getBoundingClientRect().width);
    if (changed.has('cells') || changed.has('selected')) this.#syncActive();
  }

  #list(): GridCell[] {
    return cleanCells(this.cells);
  }

  #layout(cells: GridCell[]): Layout {
    if (this.layout === 'across' || this.layout === 'down') return this.layout;
    return chooseLayout(this._width, bounds(cells).columns);
  }

  /** Keep the tab stop on a cell that exists. */
  #syncActive(): void {
    const cells = this.#list();
    if (this._active !== null && cells.some((c) => c.key === this._active)) return;
    this._active = tabStop(cells, this.selected, this.#layout(cells));
  }

  #focusActive(): void {
    const key = this._active;
    if (key === null) return;
    for (const el of this.shadowRoot?.querySelectorAll<HTMLElement>('.grid .cell') ?? []) {
      if (el.dataset['key'] === key) {
        el.focus();
        return;
      }
    }
  }

  #select(key: string): void {
    this.selected = key;
    this._active = key;
    this.dispatchEvent(
      new CustomEvent<GridSelectDetail>('pb-select', {
        detail: { key },
        bubbles: true,
        composed: true,
      }),
    );
  }

  #goTo(cell: GridCell): void {
    this._active = cell.key;
    void this.updateComplete.then(() => {
      this.#focusActive();
    });
  }

  #onKeyDown(e: KeyboardEvent): void {
    const cells = this.#list();
    const layout = this.#layout(cells);
    const from = cells.find((c) => c.key === this._active);
    if (!from) return;
    let to: GridCell | undefined;
    // Across: left and right move a week, up and down a weekday. Down: the other way round.
    const horizontal = layout === 'across' ? 'column' : 'row';
    const vertical = layout === 'across' ? 'row' : 'column';
    switch (e.key) {
      case 'ArrowLeft':
        to = move(cells, from, horizontal, -1, this.wrap);
        break;
      case 'ArrowRight':
        to = move(cells, from, horizontal, 1, this.wrap);
        break;
      case 'ArrowUp':
        to = move(cells, from, vertical, -1, this.wrap);
        break;
      case 'ArrowDown':
        to = move(cells, from, vertical, 1, this.wrap);
        break;
      case 'Home':
      case 'End': {
        const step: Step = e.ctrlKey
          ? e.key === 'Home'
            ? 'first'
            : 'last'
          : e.key === 'Home'
            ? 'rowStart'
            : 'rowEnd';
        to = edge(cells, from, layout, step);
        break;
      }
      case 'Enter':
      case ' ':
        e.preventDefault();
        this.#select(from.key);
        return;
      default:
        return;
    }
    e.preventDefault();
    this.#goTo(to);
  }

  #cell(cell: GridCell, rowIndex: number, colIndex: number, active: boolean): TemplateResult {
    return html`<div
      class="cell"
      role="gridcell"
      data-key=${cell.key}
      data-state=${cell.state}
      data-level=${shadeLevel(cell)}
      ?data-amended=${cell.amended}
      aria-label=${accessibleName(cell)}
      aria-selected=${cell.key === this.selected ? 'true' : 'false'}
      aria-rowindex=${rowIndex}
      aria-colindex=${colIndex}
      tabindex=${active ? '0' : '-1'}
      style="grid-row:1;grid-column:${String(colIndex)}"
      @click=${(): void => {
        this.#select(cell.key);
      }}
      @focusin=${(): void => {
        this._active = cell.key;
      }}
    >
      ${markText(cell)}${cell.updated ? html`<span class="dot" aria-hidden="true"></span>` : nothing}
    </div>`;
  }

  #keyRow(
    state: 'confirmed' | 'provisional' | 'not-known',
    mark: string,
    text: string,
  ): TemplateResult {
    return html`<li>
      <span
        class="cell"
        data-state=${state}
        data-level=${state === 'confirmed' ? '3' : '0'}
        aria-hidden="true"
        >${mark}</span
      >${text}
    </li>`;
  }

  override render(): TemplateResult {
    const cells = this.#list();
    const layout = this.#layout(cells);
    const { rows, columns } = bounds(cells);
    const rowNames = Array.isArray(this.rows) ? this.rows : [];
    const colNames = Array.isArray(this.columns) ? this.columns : [];
    const across = layout === 'across';
    // Drawn rows run along the row axis when weeks go across, along the column axis when they go down.
    const drawnRows = across ? rows : columns;
    const drawnCols = across ? columns : rows;
    const rowLabels = across ? rowNames : colNames;
    const colLabels = across ? colNames : rowNames;
    const hasColHeads = colLabels.some((s) => s !== '');
    const hasRowHeads = across && rowLabels.some((s) => s !== '');
    const stop = tabStop(cells, this.selected, layout);
    const active =
      this._active !== null && cells.some((c) => c.key === this._active) ? this._active : stop;
    const headOffset = hasColHeads ? 1 : 0;
    const shift = hasRowHeads ? 1 : 0;
    const words = { ...KEY_WORDS, ...this.keyWords };
    const rowStyle = across
      ? `grid-template-columns:${shift ? `${String(ACROSS_LABEL)}px ` : ''}repeat(${String(drawnCols)},${String(ACROSS_CELL)}px)`
      : `grid-template-columns:repeat(${String(drawnCols)},minmax(0,1fr))`;

    const body: TemplateResult[] = [];
    for (let r = 0; r < drawnRows; r++) {
      const inRow = cells.filter((c) => (across ? c.row === r : c.column === r));
      if (inRow.length === 0) continue;
      body.push(
        html`<div class="row" role="row" aria-rowindex=${r + 1 + headOffset} style=${rowStyle}>
          ${
            hasRowHeads
              ? html`<span class="head" role="rowheader" style="grid-row:1;grid-column:1"
                  >${rowLabels[r] ?? ''}</span
                >`
              : nothing
          }
          ${inRow.map((c) => {
            const col = (across ? c.column : c.row) + 1 + shift;
            return this.#cell(c, r + 1 + headOffset, col, c.key === active);
          })}
        </div>`,
      );
    }

    return html`<div
        class="grid"
        role="grid"
        aria-label=${this.label}
        aria-rowcount=${drawnRows + headOffset}
        aria-colcount=${drawnCols + shift}
        data-layout=${layout}
        @keydown=${(e: KeyboardEvent): void => {
          this.#onKeyDown(e);
        }}
      >
        ${
          hasColHeads
            ? html`<div class="row" role="row" aria-rowindex="1" style=${rowStyle}>
                ${Array.from(
                  { length: drawnCols },
                  (_, c) =>
                    html`<span
                      class="head"
                      role="columnheader"
                      style="grid-row:1;grid-column:${String(c + 1 + shift)}"
                      >${colLabels[c] ?? ''}</span
                    >`,
                )}
              </div>`
            : nothing
        }
        ${body}
      </div>
      ${
        this.hideKey
          ? nothing
          : html`<ul class="key" aria-label="What the cells mean">
              ${this.#keyRow('confirmed', '2', words.confirmed)}
              ${this.#keyRow('provisional', '≥2', words.provisional)}
              ${this.#keyRow('not-known', '?', words.notKnown)}
            </ul>`
      }`;
  }
}

if (!customElements.get('pb-grid')) customElements.define('pb-grid', PbGrid);

declare global {
  interface HTMLElementTagNameMap {
    'pb-grid': PbGrid;
  }
  interface HTMLElementEventMap {
    'pb-select': CustomEvent<GridSelectDetail>;
  }
}
