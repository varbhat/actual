import { openDemo } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.waitForTimeout(1000);
  await page.evaluate(() => globalThis.__router.navigate({ to: '/reports/balance-forecast' })); await page.waitForTimeout(3000);
  await page.getByText('Daily', { exact: true }).first().click().catch(e => console.log('no daily')); await page.waitForTimeout(2500);
  const labels = await page.locator('svg text').evaluateAll(ts => ts.map(t => t.getBoundingClientRect()).filter(r => r.top > 300).map(r => [Math.round(r.left), Math.round(r.right), Math.round(r.top)]));
  const rows = {}; for (const [l, r, t] of labels) (rows[t] ??= []).push([l, r]);
  let overlaps = 0; for (const k in rows) { const a = rows[k].sort((x, y) => x[0] - y[0]); for (let i = 1; i < a.length; i++) if (a[i][0] < a[i - 1][1]) overlaps++; }
  console.log('forecast x labels overlapping pairs:', overlaps);
  await shot('cf-forecast');
  await page.evaluate(() => globalThis.__router.navigate({ to: '/reports/spending' })); await page.waitForTimeout(3000);
  console.log('dots (circles) on spending chart:', await page.locator('svg circle').count());
  await shot('cf-spending');
  console.log('errors', JSON.stringify(errors));
};
