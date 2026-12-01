import { openDemo } from './lib.mjs';
const box = async (page, title) => {
  const card = page.locator('.react-grid-item').filter({ hasText: title }).first();
  const b = await card.boundingBox(); return b && [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)];
};
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.getByText('Reports', { exact: true }).first().click(); await page.waitForURL(/reports/); await page.waitForTimeout(2500);
  await page.getByRole('button', { name: /Edit dashboard/ }).click(); await page.waitForTimeout(800);
  console.log('items', await page.locator('.react-grid-item').count(), 'handles', await page.locator('span.cursor-se-resize, span.cursor-sw-resize, span.cursor-ew-resize, span.cursor-ns-resize').count());
  await shot('dash-edit');
  console.log('before', JSON.stringify(await box(page, 'Total Income')), JSON.stringify(await box(page, 'Avg Per Transaction')));
  // Drag "Total Income" by its header to the right by ~1 card.
  const card = page.locator('.react-grid-item').filter({ hasText: 'Total Income' }).first();
  const hb = await card.locator('.widget-drag-handle').boundingBox();
  await page.mouse.move(hb.x + 60, hb.y + 10); await page.mouse.down();
  for (let i = 1; i <= 15; i++) { await page.mouse.move(hb.x + 60 + i * 20, hb.y + 10); await page.waitForTimeout(16); }
  await shot('dash-dragging');
  await page.mouse.up(); await page.waitForTimeout(800);
  console.log('after drag', JSON.stringify(await box(page, 'Total Income')));
  // Resize "Net worth" from the SE corner: wider and taller.
  const nw = page.locator('.react-grid-item').filter({ hasText: 'Net worth' }).first();
  const se = await nw.locator('span.cursor-se-resize').boundingBox();
  const before = await box(page, 'Net worth');
  await page.mouse.move(se.x + 8, se.y + 8); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(se.x + 8 + i * 15, se.y + 8 + i * 12); await page.waitForTimeout(16); }
  await page.mouse.up(); await page.waitForTimeout(800);
  console.log('resize SE', JSON.stringify(before), '->', JSON.stringify(await box(page, 'Net worth')));
  // Resize from the east edge narrower.
  const e = await nw.locator('span.cursor-ew-resize.right-0').boundingBox();
  await page.mouse.move(e.x + 5, e.y + e.height / 2); await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(e.x + 5 - i * 20, e.y + e.height / 2); await page.waitForTimeout(16); }
  await page.mouse.up(); await page.waitForTimeout(1200);
  const final = await box(page, 'Net worth');
  console.log('resize E ->', JSON.stringify(final));
  await shot('dash-after');
  await page.getByRole('button', { name: /Finish editing/ }).click(); await page.waitForTimeout(500);
  await page.getByText('Budget', { exact: true }).first().click(); await page.waitForTimeout(1500);
  await page.getByText('Reports', { exact: true }).first().click(); await page.waitForTimeout(3000);
  console.log('after leaving and returning', JSON.stringify(await box(page, 'Net worth')));
  console.log('errors', JSON.stringify(errors));
};
