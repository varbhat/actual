import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await go(page, '/reports/monte-carlo'); await page.waitForTimeout(3000);
  await page.getByRole('tab', { name: 'Cashflow' }).click(); await page.waitForTimeout(1500);
  await shot('mc-cf');
  await page.getByRole('tab', { name: 'Pot balances' }).click(); await page.waitForTimeout(1500);
  await shot('mc-pb');
  console.log('errors', JSON.stringify(errors));
};
