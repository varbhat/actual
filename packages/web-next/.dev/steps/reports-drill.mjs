import { openDemo, go } from './lib.mjs';
async function pick(page, value) {
  const selects = page.locator('select');
  const n = await selects.count();
  for (let i = 0; i < n; i++) {
    const s = selects.nth(i);
    if (await s.locator(`option[value="${value}"]`).count()) { await s.selectOption(value); return; }
  }
  console.log('no select for', value);
}
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.waitForTimeout(2000); await go(page, '/reports/custom'); await page.waitForURL(/reports\/custom/, { timeout: 20000 }).catch(() => {}); await page.waitForTimeout(2500); console.log('at', page.url());
  await pick(page, 'TableGraph'); await page.waitForTimeout(300);
  await pick(page, 'Last 30 days'); await page.waitForTimeout(1500);
  console.log('range', await page.locator('span.inline-flex').first().innerText().catch(() => ''));
  await shot('rep-drill-table');
  const row = page.locator('table tbody tr').first();
  console.log('row', (await row.innerText()).replace(/\n|\t/g, ' | '));
  await row.locator('button').last().click();
  await page.waitForTimeout(3000);
  console.log('url', decodeURIComponent(page.url()).slice(0, 600));
  const rows = page.locator('[role=row][aria-selected]');
  console.log('rows', await rows.count());
  console.log('first', JSON.stringify((await rows.allInnerTexts()).slice(0, 4).map(r => r.replace(/\n/g, ' | '))));
  await shot('rep-drill-register');
  console.log('errors', JSON.stringify(errors));
};
