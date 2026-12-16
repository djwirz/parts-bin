import { defineConfig } from 'vitest/config';

// Plain unit tests that need no browser, so the root `pnpm test` (and the release) stay light.
export default defineConfig({ test: { include: ['test/**/*.test.ts'] } });
