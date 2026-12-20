import {
  css,
  html,
  type ReactiveController,
  type ReactiveControllerHost,
  type TemplateResult,
} from 'lit';
import type { AnnounceOptions } from './announcer/announcer.ts';

/**
 * Says a message once through the page's `pb-announcer`. With none on the page it speaks through
 * a live region of its own, so a change is never silent and never said twice. Render `region()`
 * once in the element's template to give the fallback somewhere to speak.
 */
export class Speaker implements ReactiveController {
  readonly #host: ReactiveControllerHost & HTMLElement;
  #text = '';
  #timer: number | undefined;

  constructor(host: ReactiveControllerHost & HTMLElement) {
    this.#host = host;
    host.addController(this);
  }

  hostDisconnected(): void {
    window.clearTimeout(this.#timer);
  }

  say(text: string, options: AnnounceOptions = {}): void {
    const announcer = document.querySelector('pb-announcer');
    if (typeof announcer?.announce === 'function') {
      void announcer.announce(text, options);
      return;
    }
    window.clearTimeout(this.#timer);
    this.#text = '';
    this.#host.requestUpdate();
    void this.#host.updateComplete.then(() => {
      this.#text = text;
      this.#host.requestUpdate();
      this.#timer = window.setTimeout(() => {
        this.#text = '';
        this.#host.requestUpdate();
      }, 5000);
    });
  }

  region(): TemplateResult {
    return html`<span class="spoken" role="status" aria-live="polite">${this.#text}</span>`;
  }
}

/** CSS for the fallback region: hidden to the eye, never `display: none`. */
export const spokenStyles = css`
  .spoken {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
