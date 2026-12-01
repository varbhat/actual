import { openDemo } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.getByText('Bank of America').first().click(); await page.waitForTimeout(3000);
  for (let i = 0; i < 5; i++) {
    const b = await page.locator('[role=row][aria-selected]').first().boundingBox();
    console.log('row0', JSON.stringify(b));
    await page.waitForTimeout(300);
  }
  await shot('stable');
  console.log('errors', JSON.stringify(errors));
};
