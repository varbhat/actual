import { openDemo } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  const food = await page.evaluate(async () => {
    const r = await globalThis.__router;
    return null;
  });
  // Find Food's category id from the budget page link-less: use backend via router context is hard; use a tag search + a category condition by name lookup.
  await page.evaluate(() => globalThis.__router.navigate({ to: '/accounts', search: { q: '#clothing' } }));
  await page.waitForTimeout(2500);
  console.log('q cards', await page.locator('main [role=button], main li').count(), 'search value', await page.locator('input[type=search], input[placeholder*=Search]').first().inputValue({ timeout: 1000 }).catch(() => '?'));
  await shot('m-drill-q');
  await page.evaluate(() => globalThis.__router.navigate({ to: '/accounts', search: { conditions: [{ field: 'amount', op: 'gt', value: 5000, options: { outflow: true }, type: 'number' }] } }));
  await page.waitForTimeout(2500);
  console.log('banner', await page.getByText(/Filtered \(1 condition/).count());
  await shot('m-drill-cond');
  await page.getByRole('button', { name: 'Clear' }).click(); await page.waitForTimeout(1000);
  console.log('after clear', page.url());
  console.log('errors', JSON.stringify(errors));
};
