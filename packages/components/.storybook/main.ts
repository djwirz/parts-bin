import type { StorybookConfig } from '@storybook/web-components-vite';

const config: StorybookConfig = {
  framework: '@storybook/web-components-vite',
  stories: ['../stories/**/*.stories.ts'],
  // addon-a11y runs axe on every story, in the browser and in the Vitest run.
  core: { disableTelemetry: true },
  addons: ['@storybook/addon-a11y', '@storybook/addon-vitest'],
};

export default config;
