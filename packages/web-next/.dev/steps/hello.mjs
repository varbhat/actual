import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await go(page, '/reports');
  await page.waitForTimeout(1000);
  await shot('hello');
  console.log('ok', page.url());
};
