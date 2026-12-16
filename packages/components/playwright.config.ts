import { defineConfig } from '@playwright/test';

// Baselines are only recorded in CI (ADR 0011): screenshots differ between operating systems, so
// a baseline made on a laptop would fail there. Locally this config compares only.
const recording = process.env['PB_RECORD'] === '1';
if (recording && !process.env['CI']) {
  throw new Error('Screenshot baselines are recorded in CI only. See docs/workshop.md.');
}

export default defineConfig({
  testDir: './visual',
  snapshotDir: './screenshots',
  snapshotPathTemplate: '{snapshotDir}/{arg}-{projectName}{ext}',
  updateSnapshots: recording ? 'all' : 'none',
  reporter: process.env['CI'] ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://127.0.0.1:6007', viewport: { width: 800, height: 600 } },
  webServer: {
    command: 'node scripts/serve.ts',
    url: 'http://127.0.0.1:6007/index.json',
    reuseExistingServer: !process.env['CI'],
  },
  projects: [
    { name: 'light', use: { colorScheme: 'light' } },
    { name: 'dark', use: { colorScheme: 'dark' } },
  ],
});
