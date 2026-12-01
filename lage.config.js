const CONCURRENCY = 2;
const BUILD_OUTPUT_GLOBS = [
  'lib-dist/**',
  'dist/**',
  'build/**',
  '@types/**',
  'app/stats.json',
];

/** @type {import('lage').ConfigOptions} */
module.exports = {
  pipeline: {
    typecheck: {
      type: 'npmScript',
      dependsOn: ['^typecheck'],
    },
    test: {
      type: 'npmScript',
      outputs: ['coverage/**', '**/test-results/**', '**/playwright-report/**'],
    },
    build: {
      type: 'npmScript',
      dependsOn: ['^build'],
      cache: true,
      outputs: BUILD_OUTPUT_GLOBS,
    },
  },
  cacheOptions: {
    cacheStorageConfig: {
      provider: 'local',
    },
    outputGlob: BUILD_OUTPUT_GLOBS,
  },
  npmClient: 'yarn',
  concurrency: CONCURRENCY,
};
