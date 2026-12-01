import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await go(page, '/budget'); await page.waitForTimeout(1500); await shot('m-budget');
  await page.getByText('Food', { exact: true }).first().click(); await page.waitForTimeout(900); await shot('m-budget-tap');
  await go(page, '/accounts'); await page.waitForTimeout(1500); await shot('m-accounts');
  await page.getByText('Bank of America').first().click(); await page.waitForTimeout(1500); await shot('m-register');
  await go(page, '/more'); await page.waitForTimeout(800); await shot('m-more');
};
