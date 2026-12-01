import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.waitForTimeout(2000);
  await go(page, '/reports/custom'); await page.waitForURL(/custom/, { timeout: 20000 }).catch(() => {}); await page.waitForTimeout(3000);
  await shot('rep-m-custom');
  await go(page, '/reports/balance-forecast'); await page.waitForURL(/forecast/, { timeout: 20000 }).catch(() => {}); await page.waitForTimeout(3000);
  await shot('rep-m-forecast');
  console.log('scrollW', await page.evaluate(() => document.documentElement.scrollWidth));
  console.log('errors', JSON.stringify(errors));
};
