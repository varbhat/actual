import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => /descendant|Warning/.test(m.text()) && errors.push('console: ' + m.text().slice(0, 120)));
  await openDemo(page, base);
  await go(page, '/accounts'); await page.waitForTimeout(1200); await shot('mt-accounts');
  await page.getByText('Bank of America').first().click(); await page.waitForTimeout(1500); await shot('mt-register');
  await go(page, '/transactions'); await page.waitForTimeout(1500); await shot('mt-transactions');
  await go(page, '/budget'); await page.waitForTimeout(1000);
  await page.getByRole('button', { name: 'Edit budget' }).click(); await page.waitForTimeout(1200); await shot('mt-edit');
  await go(page, '/budget'); await page.waitForTimeout(800);
  await page.getByRole('button', { name: 'Food category' }).click(); await page.waitForTimeout(600);
  await page.getByRole('button', { name: 'Details' }).click(); await page.waitForTimeout(1500); await shot('mt-details');
  console.log('errors', JSON.stringify(errors));
};
