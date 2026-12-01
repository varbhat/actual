import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await go(page, '/more'); await page.waitForTimeout(800);
  await page.getByText('Hide amounts (privacy mode)').click(); await page.waitForTimeout(800);
  await go(page, '/budget'); await page.waitForTimeout(1200); await shot('priv-m-budget');
  await go(page, '/more'); await page.waitForTimeout(500);
  await page.getByText('Hide amounts (privacy mode)').click(); await page.waitForTimeout(500);
};
