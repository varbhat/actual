import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await go(page, '/budget'); await page.waitForTimeout(1200);
  await page.keyboard.press('Control+Shift+P'); await page.waitForTimeout(1500);
  await page.mouse.move(5, 890);
  await shot('priv-budget');
  // a popover (portal): click a balance pill
  await page.getByRole('row').filter({ hasText: 'Restaurants' }).locator('button').last().click(); await page.waitForTimeout(600);
  await shot('priv-popover');
  await page.keyboard.press('Escape');
  await go(page, '/reports/net-worth'); await page.waitForTimeout(2500); await page.mouse.move(5, 890);
  await shot('priv-chart');
  console.log('privacy attr', await page.evaluate(() => document.documentElement.dataset.privacy));
  await page.keyboard.press('Control+Shift+P'); await page.waitForTimeout(500);
  console.log('errors', JSON.stringify(errors));
};
