import { openDemo } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.getByText('Bank of America').first().click(); await page.waitForTimeout(2500);
  const rows = page.locator('[role=row][aria-selected]');
  const info = await rows.evaluateAll(rs => rs.slice(0, 40).map(r => [r.querySelector('[data-col=date]')?.textContent?.trim(), r.querySelector('[data-col=payee]')?.textContent?.trim(), r.querySelector('[data-col=payment]')?.textContent?.trim() || r.querySelector('[data-col=deposit]')?.textContent?.trim()]));
  let i = info.findIndex((r, k) => k > 0 && r[0] && r[0] === info[k - 1][0]);
  console.log('pair at', i, JSON.stringify(info.slice(i - 1, i + 1)));
  const src = rows.nth(i), dst = rows.nth(i - 1);
  const db = await dst.boundingBox();
  await src.dragTo(dst, { targetPosition: { x: 200, y: 4 } });
  await page.waitForTimeout(2000);
  const after = await rows.evaluateAll(rs => rs.slice(0, 40).map(r => [r.querySelector('[data-col=date]')?.textContent?.trim(), r.querySelector('[data-col=payee]')?.textContent?.trim(), r.querySelector('[data-col=payment]')?.textContent?.trim() || r.querySelector('[data-col=deposit]')?.textContent?.trim()]));
  console.log('after', JSON.stringify(after.slice(i - 1, i + 1)));
  console.log('errors', JSON.stringify(errors));
};
