import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await go(page, '/settings'); await page.waitForTimeout(1200);
  await page.getByRole('combobox', { name: 'Default currency' }).selectOption('EUR'); await page.waitForTimeout(1500);
  await go(page, '/budget'); await page.waitForTimeout(1500); await shot('cur-eur-budget');
  console.log('budget sample:', JSON.stringify(await page.getByRole('row').filter({ hasText: /^Food/ }).first().innerText()));
  await page.getByText('Bank of America').first().click(); await page.waitForTimeout(1500); await shot('cur-eur-register');
  await go(page, '/reports/net-worth'); await page.waitForTimeout(2500); await shot('cur-eur-chart');
  await go(page, '/settings'); await page.waitForTimeout(1000);
  await page.getByRole('combobox', { name: 'Default currency' }).selectOption('JPY'); await page.waitForTimeout(1500);
  await go(page, '/budget'); await page.waitForTimeout(1500); await shot('cur-jpy-budget');
  console.log('jpy sample:', JSON.stringify(await page.getByRole('row').filter({ hasText: /^Food/ }).first().innerText()));
  console.log('errors', JSON.stringify(errors));
};
