import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.evaluate(() => globalThis.__router.navigate({ to: '/accounts', search: { conditions: [{ field: 'amount', op: 'gt', value: 5000, options: { outflow: true }, type: 'number' }] } }));
  await page.waitForTimeout(2500);
  const chip = page.locator('span.h-7.bg-primary-soft').filter({ has: page.getByRole('button', { name: 'Remove filter' }) }).first(); console.log('chip text', await chip.innerText());
  const cb = await chip.boundingBox();
  await chip.locator('button').first().click(); await page.waitForTimeout(800);
  const pop = await page.locator('[data-position]').first().boundingBox();
  console.log('chip', JSON.stringify(cb), 'popup', JSON.stringify(pop));
  await shot('filterchip');
  console.log('errors', JSON.stringify(errors));
};
