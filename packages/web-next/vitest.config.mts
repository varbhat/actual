import { defineConfig } from 'vitest/config';

// Unit tests for pure modules; no browser backend is started.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
    globals: true,
  },
});
