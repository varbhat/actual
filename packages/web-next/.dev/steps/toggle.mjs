import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await go(page, '/accounts'); await page.waitForTimeout(1200);
  await page.getByRole('button', { name: 'Transaction' }).click(); await page.waitForTimeout(1200);
  await page.getByRole('button', { name: 'Done' }).click().catch(() => {});
  await shot('toggle-pay');
  await page.getByRole('button', { name: 'Deposit' }).click(); await page.waitForTimeout(300);
  await shot('toggle-dep');
};
