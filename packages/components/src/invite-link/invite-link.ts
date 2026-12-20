import { LitElement, css, html, nothing, type TemplateResult } from 'lit';
import '../button/index.ts';
import { Speaker, spokenStyles } from '../speaker.ts';

export type InviteMethod = 'share' | 'copy' | 'manual';

/**
 * A button that gets a table's link to the people you want to play with, and a visible link as the
 * way out when sharing is not allowed (briefs/invite-link.md). A press runs the native share sheet
 * if there is one, else copies to the clipboard, and in every case then shows the link in a
 * read-only box that selects its whole text on focus. Sharing and the clipboard exist only on
 * HTTPS, so the visible link is the fallback by design, not an error.
 *
 * It fires `pb-invite` with `{ method }` once per press. The link is never written to the
 * announcer, a log or an attribute: only the box's value holds it.
 */
export class PbInviteLink extends LitElement {
  static override properties = {
    url: { type: String },
    title: { type: String },
    label: { type: String },
    linkLabel: { type: String, attribute: 'link-label' },
    copiedLabel: { type: String, attribute: 'copied-label' },
    _method: { state: true },
  };

  /** The full link, built by the app. */
  declare url: string;
  /** The share sheet's title. */
  declare title: string;
  /** The button's words. */
  declare label: string;
  /** The words above the link box. */
  declare linkLabel: string;
  /** The words above the link box after the link was copied. */
  declare copiedLabel: string;
  declare _method: InviteMethod | undefined;

  readonly #speaker = new Speaker(this);
  #busy = false;

  constructor() {
    super();
    this.url = '';
    this.title = '';
    this.label = 'Invite';
    this.linkLabel = 'Invite link';
    this.copiedLabel = 'Link copied';
    this._method = undefined;
  }

  static override styles = css`
    :host {
      display: block;
      font: var(--pb-font-size-md) / 1.4 var(--pb-font-family-sans);
      color: var(--pb-color-text);
    }
    .box {
      display: flex;
      flex-direction: column;
      gap: var(--pb-space-1);
      margin-top: var(--pb-space-3);
      max-width: 340px;
    }
    label {
      display: flex;
      align-items: center;
      gap: var(--pb-space-2);
      color: var(--pb-color-muted);
      font-size: var(--pb-font-size-sm);
    }
    label svg {
      width: 12px;
      height: 12px;
      flex: none;
      color: var(--pb-color-ok);
    }
    input {
      box-sizing: border-box;
      width: 100%;
      min-height: 44px;
      padding: 0 var(--pb-space-3);
      border: 1.5px solid var(--pb-color-muted);
      border-radius: var(--pb-radius-md);
      background: var(--pb-color-surface);
      color: var(--pb-color-text);
      font: inherit;
      text-overflow: ellipsis;
    }
    input:focus-visible {
      outline: 3px solid var(--pb-color-focus);
      outline-offset: 2px;
    }
    ${spokenStyles}
  `;

  override render(): TemplateResult {
    const copied = this._method === 'copy';
    return html`<pb-button ?disabled=${this.url === ''} @click=${this.#onPress}
        >${this.label}</pb-button
      >
      ${
        this._method === undefined
          ? nothing
          : html`<div class="box">
              <label for="link">
                ${
                  copied
                    ? html`<svg viewBox="0 0 12 12" aria-hidden="true">
                        <path
                          d="M2 6.5 5 9.5 10 3"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="1.5"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        />
                      </svg>`
                    : nothing
                }
                ${copied ? this.copiedLabel : this.linkLabel}
              </label>
              <input id="link" type="text" readonly .value=${this.url} @focus=${this.#select} />
            </div>`
      }
      ${this.#speaker.region()}`;
  }

  #select(event: FocusEvent): void {
    (event.target as HTMLInputElement).select();
  }

  async #onPress(event: Event): Promise<void> {
    event.stopPropagation();
    if (this.url === '' || this.#busy) return;
    this.#busy = true;
    const method = await this.#attempt().finally(() => {
      this.#busy = false;
    });
    this._method = method;
    if (method === 'copy') this.#speaker.say(this.copiedLabel);
    else if (method === 'manual') this.#speaker.say(`${this.linkLabel} shown`);
    this.dispatchEvent(
      new CustomEvent('pb-invite', { detail: { method }, bubbles: true, composed: true }),
    );
  }

  async #attempt(): Promise<InviteMethod> {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(
          this.title === '' ? { url: this.url } : { title: this.title, url: this.url },
        );
        return 'share';
      } catch (error) {
        // Closing the share sheet is a choice, not a failure: show the link and stop.
        if (error instanceof DOMException && error.name === 'AbortError') return 'manual';
        // Any other failure falls through to the clipboard.
      }
    }
    // Absent on a page that is not served over HTTPS.
    const clipboard = (navigator as { clipboard?: Clipboard }).clipboard;
    if (typeof clipboard?.writeText === 'function') {
      try {
        await clipboard.writeText(this.url);
        return 'copy';
      } catch {
        // Denied: the visible link is the way out.
      }
    }
    return 'manual';
  }
}

if (!customElements.get('pb-invite-link')) customElements.define('pb-invite-link', PbInviteLink);

declare global {
  interface HTMLElementTagNameMap {
    'pb-invite-link': PbInviteLink;
  }
}
