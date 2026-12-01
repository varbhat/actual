// Dev/build config for Actual's web client (@actual-app/web).
// Boots the loot-core backend in a web worker: the worker bundle is served
// from /kcab, and data files from /data.
import { spawn } from 'node:child_process';
import { createReadStream, readFileSync } from 'node:fs';
import { cp, mkdir, readdir, rename, rm, writeFile } from 'node:fs/promises';
import * as path from 'node:path';

import {
  defaultDbPath,
  migrationsDir,
  sqlWasmPath,
} from '@actual-app/core/default-filesystem';
import inject from '@rollup/plugin-inject';
import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';
import { build, defineConfig } from 'vite';
import type { Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const __dirname = import.meta.dirname;
// The web client reports Actual's release version (its package version).
const actualVersion: string = JSON.parse(
  readFileSync(path.resolve(__dirname, 'package.json'), 'utf8'),
).version;
const repoRoot = path.resolve(__dirname, '../..');
const lootCoreRoot = path.resolve(__dirname, '../loot-core');
const lootCoreOutDir = path.resolve(lootCoreRoot, 'lib-dist/browser');
const lootCoreConfig = path.resolve(lootCoreRoot, 'vite.config.mts');
const publicDir = path.resolve(__dirname, 'public');
const publicDataDir = path.resolve(publicDir, 'data');
const publicKcabDir = path.resolve(publicDir, 'kcab');
// Bundle stats for CI's size comparison (kept out of the served build).
const buildStatsDir = path.resolve(__dirname, 'build-stats');

const CONTENT_TYPES: Record<string, string> = {
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.map': 'application/json',
  '.wasm': 'application/wasm',
};
const DATA_FILE_EXTENSIONS = new Set(['.sql', '.js', '.sqlite']);

function resolveYarnCli(): string {
  const yarnRc = readFileSync(path.resolve(repoRoot, '.yarnrc.yml'), 'utf8');
  const yarnPath = /^yarnPath:\s*(.+?)\s*$/m.exec(yarnRc)?.[1];
  if (!yarnPath) {
    throw new Error('Could not resolve "yarnPath" from .yarnrc.yml');
  }
  return path.resolve(repoRoot, yarnPath);
}

async function stagePublicData(): Promise<void> {
  const migrationsDest = path.resolve(publicDataDir, 'migrations');
  await mkdir(publicDataDir, { recursive: true });
  await rm(migrationsDest, { recursive: true, force: true });
  await Promise.all([
    cp(migrationsDir, migrationsDest, { recursive: true }),
    cp(defaultDbPath, path.resolve(publicDataDir, 'default-db.sqlite')),
    cp(sqlWasmPath, path.resolve(publicDir, 'sql-wasm.wasm')),
  ]);
  const entries = await readdir(publicDataDir, {
    recursive: true,
    withFileTypes: true,
  });
  const files = entries
    .filter(e => e.isFile())
    .map(e =>
      path
        .relative(publicDataDir, path.join(e.parentPath, e.name))
        .replaceAll(path.sep, '/'),
    )
    .filter(f => !f.split('/').some(part => part.startsWith('.')))
    .filter(f => DATA_FILE_EXTENSIONS.has(path.extname(f)))
    .sort();
  await writeFile(
    path.resolve(publicDir, 'data-file-index.txt'),
    files.join('\n') + '\n',
  );
}

function serveDir(mount: string, dir: string): Plugin['configureServer'] {
  return server => {
    server.middlewares.use(mount, (req, res, next) => {
      const url = new URL(req.url ?? '/', 'http://localhost');
      const filePath = path.join(dir, url.pathname);
      if (!filePath.startsWith(dir + path.sep)) return next();
      const stream = createReadStream(filePath);
      stream
        .on('open', () => {
          res.setHeader(
            'Content-Type',
            CONTENT_TYPES[path.extname(filePath)] ?? 'application/octet-stream',
          );
          stream.pipe(res);
        })
        .on('error', () => next());
    });
  };
}

// In dev, rebuild loot-core's browser worker in watch mode and serve it.
const lootCoreBackend = (): Plugin => ({
  name: 'loot-core-backend',
  configureServer(server) {
    if (!process.env.SKIP_LOOT_CORE_WATCH) {
      const child = spawn(
        process.execPath,
        [
          resolveYarnCli(),
          'vite',
          'build',
          '--config',
          lootCoreConfig,
          '--mode',
          'development',
          '--watch',
        ],
        { cwd: lootCoreRoot, stdio: 'inherit' },
      );
      const cleanup = () => !child.killed && child.kill('SIGTERM');
      server.httpServer?.once('close', cleanup);
      process.once('exit', cleanup);
    }
    (serveDir('/kcab', lootCoreOutDir) as (s: typeof server) => void)(server);
  },
});

// Moves loot-core's bundle stats out of the served build into build-stats/.
const lootCoreStats = (): Plugin => ({
  name: 'loot-core-stats',
  apply: 'build',
  async closeBundle() {
    await mkdir(buildStatsDir, { recursive: true });
    try {
      await rename(
        path.resolve(__dirname, 'build/kcab/stats.json'),
        path.resolve(buildStatsDir, 'loot-core-stats.json'),
      );
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err;
    }
  },
});

export default defineConfig(async ({ command }) => {
  if (command === 'build') {
    await build({
      configFile: lootCoreConfig,
      mode: 'production',
      root: lootCoreRoot,
    });
    const hash = (await readdir(lootCoreOutDir))
      .map(f => /^kcab\.worker\.(.+)\.js$/.exec(f)?.[1])
      .find(Boolean);
    if (!hash) {
      throw new Error('loot-core worker build produced no hashed output');
    }
    await rm(publicKcabDir, { recursive: true, force: true });
    await cp(lootCoreOutDir, publicKcabDir, { recursive: true });
    await stagePublicData();
    process.env.REACT_APP_BACKEND_WORKER_HASH = hash;
  } else {
    // A previous production build leaves its hashed worker in public/kcab,
    // which Vite would serve ahead of the dev middleware's /kcab route
    // (404 for kcab.worker.dev.js). Dev serves the worker from loot-core.
    await rm(publicKcabDir, { recursive: true, force: true });
    await stagePublicData();
    process.env.REACT_APP_BACKEND_WORKER_HASH = 'dev';
  }

  return {
    base: '/',
    envPrefix: 'REACT_APP_',
    // Never inline assets: the backend worker script (browser-server.js) must
    // be a real URL so its root-relative importScripts('/kcab/...') resolves.
    build: {
      target: 'es2022',
      sourcemap: true,
      outDir: 'build',
      assetsInlineLimit: 0,
    },
    optimizeDeps: {
      // Pre-bundle deps that are only reached through lazy route chunks, so
      // the dev server doesn't re-optimize (504 Outdated Optimize Dep) mid-session.
      include: [
        '@tanstack/charts',
        '@tanstack/charts/react',
        '@tanstack/charts/polar',
        '@tanstack/charts/network/sankey',
        '@tanstack/charts/export',
        '@tanstack/charts/scales/band',
        '@tanstack/charts/scales/linear',
        '@tanstack/charts/scales/point',
        '@tanstack/charts/tooltip',
        '@mantine/core',
        '@mantine/hooks',
        '@mantine/dates',
        '@mantine/dropzone',
        '@mantine/notifications',
        '@mantine/spotlight',
        '@uiw/react-codemirror',
        'react-grid-layout',
        '@codemirror/autocomplete',
        '@codemirror/language',
        '@codemirror/state',
        '@codemirror/view',
        '@lezer/highlight',
        'dayjs',
        'dayjs/plugin/customParseFormat',
        'date-fns/locale',
        'hyperformula',
        'hyperformula/i18n/languages/enUS',
        'react-markdown',
        'remark-gfm',
        'tailwind-merge',
      ],
    },
    server: {
      host: true,
      port: Number(process.env.PORT) || 3101,
      allowedHosts: true as const,
      headers: {
        'Cross-Origin-Opener-Policy': 'same-origin',
        'Cross-Origin-Embedder-Policy': 'require-corp',
      },
    },
    preview: {
      host: true,
      port: 3102,
      headers: {
        'Cross-Origin-Opener-Policy': 'same-origin',
        'Cross-Origin-Embedder-Policy': 'require-corp',
      },
    },
    resolve: { tsconfigPaths: true },
    define: {
      'import.meta.env.VITE_APP_VERSION': JSON.stringify(actualVersion),
    },
    plugins: [
      tanstackRouter({ target: 'react', autoCodeSplitting: true }),
      // Prompt before swapping in a new service-worker build ("App updated ·
      // Restart"); disabled in dev.
      VitePWA({
        registerType: 'prompt',
        // Installable app ("Add to Home screen", opens standalone like an
        // app). Colours are the navy header and page band.
        manifest: {
          id: '/',
          name: 'Actual',
          short_name: 'Actual',
          description: 'A local-first personal finance tool',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          orientation: 'any',
          theme_color: '#1c1f58',
          background_color: '#f8f6f2',
          icons: [
            {
              src: '/android-chrome-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/android-chrome-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/maskable-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'maskable',
            },
            {
              src: '/maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          shortcuts: [
            {
              name: 'Add transaction',
              short_name: 'Add transaction',
              url: '/transactions/new',
              icons: [{ src: '/shortcut-transaction.svg', sizes: '150x150' }],
            },
            {
              name: 'Accounts',
              short_name: 'Accounts',
              url: '/accounts',
              icons: [{ src: '/shortcut-accounts.svg', sizes: '150x150' }],
            },
            {
              name: 'Reports',
              short_name: 'Reports',
              url: '/reports',
              icons: [{ src: '/shortcut-reports.svg', sizes: '150x150' }],
            },
          ],
        },
        devOptions: { enabled: false, type: 'module' },
        workbox: {
          globPatterns: [
            '**/*.{js,css,html,txt,wasm,sql,sqlite,ico,png,woff2,webmanifest}',
          ],
          ignoreURLParametersMatching: [/^v$/],
          navigateFallback: '/index.html',
          maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
          navigateFallbackDenylist: [
            /^\/\?reload-from-server$/,
            /^\/account\/.*$/,
            /^\/admin\/.*$/,
            /^\/secret\/.*$/,
            /^\/openid\/.*$/,
            /^\/plugins\/.*$/,
            /^\/kcab\/.*$/,
            /^\/plugin-data\/.*$/,
            /^\/enablebanking\/.*$/,
            /^\/cdn-cgi\/.*$/,
            /^\/oauth2\/.*$/,
            /^\/outpost\.goauthentik\.io\/.*$/,
          ],
        },
      }),
      {
        enforce: 'post',
        ...(inject({
          global: [
            path.resolve(__dirname, 'src/bootstrap/build-shims.js'),
            'global',
          ],
        }) as unknown as Plugin),
      },
      lootCoreBackend(),
      lootCoreStats(),
      react(),
      tailwindcss(),
      visualizer({
        template: 'raw-data',
        filename: 'build-stats/web-stats.json',
      }),
    ],
    test: { environment: 'jsdom', globals: true },
  };
});
