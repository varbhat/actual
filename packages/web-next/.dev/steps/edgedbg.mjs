import { openDemo } from './lib.mjs';
export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await page.getByText('Reports', { exact: true }).first().click(); await page.waitForURL(/reports/); await page.waitForTimeout(2500);
  await page.getByRole('button', { name: /Edit dashboard/ }).click(); await page.waitForTimeout(800);
  const nw = page.locator('.react-grid-item').filter({ hasText: 'Net worth' }).first();
  await nw.scrollIntoViewIfNeeded(); await page.waitForTimeout(400);
  const e = await nw.locator('.react-resizable-handle-e').boundingBox();
  const card = await nw.boundingBox();
  console.log('card', JSON.stringify(card), 'e', JSON.stringify(e));
  const hit = await page.evaluate(([x, y]) => { const el = document.elementFromPoint(x, y); return el ? el.className + ' | ' + el.tagName : null; }, [e.x + e.width / 2, e.y + e.height / 2]);
  console.log('hit', hit);
  await page.mouse.move(e.x + e.width / 2, e.y + e.height / 2); await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(e.x + e.width / 2 - i * 20, e.y + e.height / 2); await page.waitForTimeout(20); }
  await page.mouse.up(); await page.waitForTimeout(1000);
  console.log('card after', JSON.stringify(await nw.boundingBox()));
};
