import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await go(page, '/budget'); await page.waitForTimeout(1500); await shot('d-budget');
  await page.getByText('Food', { exact: true }).first().click(); await page.waitForTimeout(700); await shot('d-budget-sel');
  await go(page, '/accounts'); await page.waitForTimeout(1500); await shot('d-register');
  await go(page, '/reports'); await page.waitForTimeout(2000); await shot('d-reports');
};
