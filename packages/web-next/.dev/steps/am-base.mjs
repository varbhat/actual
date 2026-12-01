import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await go(page, '/tags');
  await page.waitForTimeout(1200);
  await shot('am-tags');
  await go(page, '/payees');
  await page.waitForTimeout(1200);
  await shot('am-payees');
};
