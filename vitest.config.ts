import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      'bin/vitest.config.mts',
      'packages/*/vitest.config.{ts,mts}',
      {
        extends: 'packages/loot-core/vitest.web.config.ts',
        test: { name: 'loot-core-web', dir: 'packages/loot-core' },
      },
    ],
    onConsoleLog: (log, type) => {
      // print only console.error
      return type === 'stderr';
    },
  },
});
