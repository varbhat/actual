import { openDemo, go } from './lib.mjs';
const boxes = async (page, label) => {
  const pops = page.locator('[role=dialog], [data-position], [role=listbox], [role=menu]');
  const out = [];
  for (let i = 0; i < await pops.count(); i++) { const b = await pops.nth(i).boundingBox(); if (b) out.push([Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]); }
  console.log(label, JSON.stringify(out));
};
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await go(page, '/accounts'); await page.waitForTimeout(2500);
  await page.getByRole('button', { name: /^Filter$/ }).first().click(); await page.waitForTimeout(600);
  await page.getByPlaceholder('Select a category').click(); await page.waitForTimeout(800);
  await boxes(page, 'register value picker'); await shot('filterpop-2');
  await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
  await go(page, '/reports/net-worth'); await page.waitForTimeout(2500);
  await page.getByRole('button', { name: /^Filter$/ }).first().click(); await page.waitForTimeout(800);
  await boxes(page, 'reports filter'); await shot('filterpop-3');
  console.log('errors', JSON.stringify(errors));
};
