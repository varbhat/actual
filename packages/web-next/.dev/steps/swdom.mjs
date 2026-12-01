import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await go(page, '/settings'); await page.waitForTimeout(1500);
  const html = await page.evaluate(() => { const i = document.querySelector('input[aria-label="Hide decimal places"]'); return i ? i.closest('.inline-flex, [class*=root]')?.outerHTML ?? i.outerHTML : 'none'; });
  console.log(html.slice(0, 900));
  await page.locator('input[aria-label="Hide decimal places"]').scrollIntoViewIfNeeded().catch(() => {});
  await shot('sw-settings');
};
