import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await go(page, '/reports/custom'); await page.waitForTimeout(2500);
  await shot('rep-custom-donut');
  // Category+Group two-ring donut
  await page.getByRole('combobox').filter({ has: page.locator('option[value=CategoryGroup]') }).first().selectOption('CategoryGroup');
  await page.waitForTimeout(1500);
  await shot('rep-custom-catgroup');
  // Time mode, quarterly, budgeted, table
  await page.getByRole('button', { name: 'Time', exact: true }).click();
  await page.waitForTimeout(500);
  const selects = page.locator('select');
  const n = await selects.count();
  for (let i = 0; i < n; i++) {
    const s = selects.nth(i);
    if (await s.locator('option[value=Quarterly]').count()) await s.selectOption('Quarterly');
  }
  for (let i = 0; i < n; i++) {
    const s = selects.nth(i);
    if (await s.locator('option[value=TableGraph]').count()) await s.selectOption('TableGraph');
  }
  await page.waitForTimeout(1500);
  await shot('rep-custom-quarterly-table');
  for (let i = 0; i < n; i++) {
    const s = selects.nth(i);
    if (await s.locator('option[value=Budgeted]').count()) await s.selectOption('Budgeted');
  }
  await page.waitForTimeout(2500);
  await shot('rep-custom-budgeted');
  for (let i = 0; i < n; i++) {
    const s = selects.nth(i);
    if (await s.locator('option[value="Net Payment"]').count()) await s.selectOption('Payment');
  }
  await page.waitForTimeout(1500);
  // drill-down: click first money cell in the table
  const btn = page.locator('table tbody tr').first().locator('button').first();
  console.log('drill text', await btn.innerText());
  await btn.click();
  await page.waitForTimeout(3000);
  console.log('url', decodeURIComponent(page.url()).slice(0, 400));
  const rows = page.locator('[role=row][aria-selected]');
  console.log('rows', await rows.count());
  await shot('rep-custom-drill');
  console.log('errors', JSON.stringify(errors));
};
