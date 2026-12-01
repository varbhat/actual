import { openDemo, go } from './lib.mjs';
const boxes = async (page, label) => {
  const pops = page.locator('[role=dialog], [data-position]');
  const out = [];
  for (let i = 0; i < await pops.count(); i++) { const b = await pops.nth(i).boundingBox(); if (b) out.push([Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]); }
  console.log(label, JSON.stringify(out));
};
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  const narrow = (page.viewportSize()?.width ?? 1440) < 700;
  await go(page, narrow ? '/reports/net-worth' : '/accounts'); await page.waitForTimeout(2500);
  await shot('fp2-page');
  await page.getByRole('button', { name: /Filter/ }).first().click({ timeout: 5000 }); await page.waitForTimeout(700);
  await boxes(page, 'open'); await shot('fp2-open');
  const sel = page.locator('select').first();
  await sel.selectOption({ index: 1 }).catch(e => console.log('sel fail', e.message.slice(0, 80)));
  await page.waitForTimeout(700); await boxes(page, 'after field change'); await shot('fp2-field');
  await page.mouse.wheel(0, 400); await page.waitForTimeout(500); await boxes(page, 'after scroll');
  console.log('errors', JSON.stringify(errors));
};
