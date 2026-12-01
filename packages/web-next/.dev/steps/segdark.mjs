import { openDemo } from './lib.mjs';
export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await page.getByText('More', { exact: true }).last().click(); await page.waitForTimeout(1500);
  const sw = page.locator('[aria-label="Theme"]').first();
  await sw.scrollIntoViewIfNeeded();
  for (const v of ['Light', 'Dark', 'Midnight', 'System']) {
    await page.getByTitle(v).first().click().catch(() => {}); await page.waitForTimeout(700);
    const b = await sw.boundingBox();
    const ind = await page.evaluate(() => { const r = document.querySelector('[aria-label="Theme"]'); const i = r?.querySelector('.absolute'); if (!i) return null; const a = r.getBoundingClientRect(), c = i.getBoundingClientRect(); return { root: [Math.round(a.left), Math.round(a.top), Math.round(a.width), Math.round(a.height)], ind: [Math.round(c.left - a.left), Math.round(c.top - a.top), Math.round(c.width), Math.round(c.height)] }; });
    console.log(v, JSON.stringify(ind));
    await page.screenshot({ path: `.dev/shots/segdark-${v}.png`, clip: { x: b.x - 8, y: b.y - 8, width: b.width + 16, height: b.height + 16 } });
  }
};
