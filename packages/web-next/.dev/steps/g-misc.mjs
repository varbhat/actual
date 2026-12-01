import { openDemo, go } from './lib.mjs';
const send = (page, name, args) =>
  page.evaluate(
    async ([n, a]) => (await import('/src/lib/backend.ts')).send(n, a),
    [name, args],
  );
const invalidate = page =>
  page.evaluate(async () => {
    // Full refetch of every query so direct backend writes show up.
    const qc = globalThis.__queryClient;
    if (qc) await qc.invalidateQueries();
  });
export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.waitForURL(/budget\/\d{4}-\d{2}/, { timeout: 30000 });
  await page.waitForTimeout(1000);

  // ---- Budget menu: theme + server items
  await page.getByRole('button', { name: /Demo Budget/ }).first().click();
  await page.waitForTimeout(500);
  await shot('g-budget-menu');
  await page.getByTitle('Dark', { exact: true }).click().catch(e => console.log('theme click', e.message));
  await page.waitForTimeout(800);
  console.log('data-theme', await page.evaluate(() => document.documentElement.dataset.theme));
  await shot('g-budget-menu-dark');
  await page.getByTitle('Light', { exact: true }).click().catch(() => {});
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // ---- Payee location forget
  const payees = await send(page, 'payees-get');
  const p = payees.find(x => !x.transfer_acct);
  await send(page, 'payee-location-create', { payeeId: p.id, latitude: 40.7128, longitude: -74.006 });
  await go(page, '/payees');
  await page.waitForTimeout(1000);
  await page.getByText(p.name, { exact: true }).first().click();
  await page.waitForTimeout(1000);
  await shot('g-payee-location');
  await page.getByRole('button', { name: 'Forget location' }).click({ timeout: 3000 });
  await page.waitForTimeout(1000);
  console.log('locations after', (await send(page, 'payee-locations-get', { payeeId: p.id })).length);
  await shot('g-payee-location-after');

  // ---- Summary all time divisor
  await go(page, '/reports/summary');
  await page.waitForTimeout(1200);
  await page.locator('select').filter({ hasText: 'Percentage' }).selectOption('percentage');
  await page.waitForTimeout(800);
  await page.getByLabel('All time divisor').check();
  await page.waitForTimeout(1200);
  await shot('g-summary-divisor');

  // ---- Widget error boundary
  const pages = await send(page, 'dashboard-get-pages');
  await send(page, 'dashboard-add-widget', {
    type: 'markdown-card',
    width: 4,
    height: 2,
    meta: null,
    dashboard_page_id: pages[0].id,
  }).catch(e => console.log('add widget err', e));
  await go(page, '/reports');
  await page.waitForTimeout(2500);
  console.log('failed widget text', await page.getByText('This widget has failed to load.').count());
  await page.getByText('This widget has failed to load.').first().scrollIntoViewIfNeeded().catch(() => {});
  await shot('g-widget-error');
};
