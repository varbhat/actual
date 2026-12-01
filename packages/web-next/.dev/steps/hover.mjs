import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  for (const r of ['/reports/net-worth', '/reports/cash-flow']) {
    await go(page, r); await page.waitForTimeout(2500);
    const box = await page.locator('.chart-scrub').first().boundingBox();
    await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.3);
    await page.waitForTimeout(400);
    console.log(r, JSON.stringify(await page.locator('.ts-chart-tooltip__rows').first().innerText({ timeout: 1000 }).catch(() => 'NONE')));
  }
  console.log('errors', JSON.stringify(errors));
};
