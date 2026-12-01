import fs from 'node:fs';
import path from 'node:path';

// Dev helper: drive the app in the dockerized Playwright server and take
// screenshots. usage: node e2e/shoot.mjs <steps.mjs> [outDir]
// steps.mjs default-exports async ({ page, shot, base }) => {}
import { chromium } from '@playwright/test';

const base = process.env.WEBNEXT_URL ?? 'http://localhost:3101';
const out = path.resolve(
  process.argv[3] ?? path.resolve(import.meta.dirname, '../.dev/shots'),
);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.connect(
  process.env.PW_WS ?? 'ws://127.0.0.1:3334/',
  {
    headers: {
      'x-playwright-launch-options': JSON.stringify({
        args: [`--unsafely-treat-insecure-origin-as-secure=${base}`],
      }),
    },
  },
);
const ctx = await browser.newContext({
  viewport: {
    width: Number(process.env.VW ?? 1440),
    height: Number(process.env.VH ?? 900),
  },
  colorScheme: process.env.SCHEME ?? 'light',
  ...(process.env.TOUCH ? { hasTouch: true, isMobile: true } : {}),
  // GEO="lat,lon" grants geolocation for payee-location checks.
  ...(process.env.GEO
    ? {
        geolocation: {
          latitude: Number(process.env.GEO.split(',')[0]),
          longitude: Number(process.env.GEO.split(',')[1]),
        },
        permissions: ['geolocation'],
      }
    : {}),
  storageState: fs.existsSync(path.join(out, 'state.json'))
    ? path.join(out, 'state.json')
    : undefined,
});
const page = await ctx.newPage();
const logs = [];
page.on('console', m => {
  if (m.type() === 'error' || m.type() === 'warning') {
    logs.push(`[${m.type()}] ${m.text()}`);
  }
});
page.on('pageerror', e => logs.push(`[pageerror] ${e.message}`));
const shot = async name => {
  await page.screenshot({ path: path.join(out, `${name}.png`) });
  console.log('shot', path.join(out, `${name}.png`));
};
try {
  const mod = await import(path.resolve(process.argv[2]));
  await mod.default({ page, shot, base });
} catch (e) {
  console.log('STEP ERROR', e.message.split('\n').slice(0, 6).join('\n'));
  await shot('error').catch(() => undefined);
} finally {
  await ctx.storageState({
    path: path.join(out, 'state.json'),
    indexedDB: false,
  });
  console.log(logs.slice(0, 25).join('\n'));
  await browser.close();
}
