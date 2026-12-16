import type { Preview } from '@storybook/web-components-vite';
import { html } from 'lit';
import '@djwirzz/tokens/holdfast.css';

// Every story is drawn on the theme's page colour, in light or dark. `data-theme` on the root is
// how @djwirzz/tokens switches mode (ADR 0007), so this matches what an app does.
const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Colour mode',
      toolbar: { title: 'Mode', items: ['light', 'dark'], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: 'light' },
  decorators: [
    (story, context) => {
      const mode = context.globals['theme'] === 'dark' ? 'dark' : 'light';
      document.documentElement.dataset['theme'] = mode;
      return html`<div
        id="frame"
        style="padding:16px;background:var(--pb-color-bg);color:var(--pb-color-text);font:14px/1.4 system-ui,sans-serif"
      >
        ${story()}
      </div>`;
    },
  ],
  parameters: {
    layout: 'fullscreen',
    // A violation fails the test run, not only the panel.
    a11y: { test: 'error' },
  },
};

export default preview;
