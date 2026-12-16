import path from 'node:path';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// Runs every story's play function and its axe check in Chromium, once per colour mode, because
// contrast differs between them.
const project = (mode: 'light' | 'dark') => ({
  extends: true as const,
  plugins: [
    storybookTest({
      configDir: path.join(import.meta.dirname, '.storybook'),
      initialGlobals: { theme: mode },
    }),
  ],
  test: {
    name: `stories-${mode}`,
    browser: {
      enabled: true,
      headless: true,
      provider: playwright({}),
      instances: [{ browser: 'chromium' as const }],
    },
  },
});

export default defineConfig({ test: { projects: [project('light'), project('dark')] } });
