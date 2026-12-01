import { openDemo } from './lib.mjs';
import { mk } from './visual-lib.mjs';
export default async ({ page, shot, base }) => {
  const { s, safe, nav } = mk(page, shot);
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await safe('more', async () => { await nav(page, '/more'); await page.waitForTimeout(800); await s('more');
    const sc = page.locator('main .overflow-y-auto').first(); await sc.evaluate(e => e.scrollTo(0, e.scrollHeight)); await page.waitForTimeout(300); await s('more-bottom'); });
  await safe('settings', async () => { await nav(page, '/settings'); await page.waitForTimeout(800); await s('settings'); });
  await safe('accounts', async () => { await nav(page, '/accounts'); await page.waitForTimeout(1200);
    const sc = page.locator('main .overflow-y-auto').first(); await sc.evaluate(e => e.scrollTo(0, e.scrollHeight)); await page.waitForTimeout(300); await s('accounts-bottom'); });
  await safe('nw', async () => { await nav(page, '/reports/net-worth'); await page.waitForTimeout(2000); await s('net-worth'); });
  await safe('reports', async () => { await nav(page, '/reports'); await page.waitForTimeout(2500); await s('reports');
    const sc = page.locator('main .overflow-y-auto').first(); await sc.evaluate(e => e.scrollTo(0, e.scrollHeight)); await page.waitForTimeout(500); await s('reports-bottom'); });
  await safe('cal', async () => { await nav(page, '/reports/calendar'); await page.waitForTimeout(2000); await s('calendar'); });
};
