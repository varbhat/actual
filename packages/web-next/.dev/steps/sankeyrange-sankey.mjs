import { openDemo, go } from './lib.mjs';
async function nav(page, p) {
  await go(page, p); await page.waitForTimeout(3500);
}
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  const phone = Number(process.env.VW ?? 1440) < 600;
  const p = phone ? 'skp-' : 'sk-';
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.waitForTimeout(2000);
  await nav(page, '/reports/sankey');
  // Last 3 months
  await page.locator('button:has(svg.lucide-calendar)').first().click();
  await page.getByRole('button', { name: 'Last 3 months' }).click();
  await page.waitForTimeout(3000);
  await shot(p + 'default');
  const chart = page.locator('[aria-label="Sankey"]').first();
  const box = await chart.boundingBox().catch(() => null);
  console.log('chart box', JSON.stringify(box));
  if (box) {
    await page.mouse.move(box.x + box.width * 0.62, box.y + box.height * 0.35);
    await page.waitForTimeout(800); await shot(p + 'hover-link');
    await page.mouse.move(box.x + box.width - 8, box.y + 30);
    await page.waitForTimeout(800); await shot(p + 'hover-node');
  }
  await page.getByRole('button', { name: 'Options' }).click();
  await page.getByRole('menuitem', { name: 'Show transfers in Spent view' }).click();
  await page.waitForTimeout(3000);
  await shot(p + 'transfers');
  await page.getByRole('button', { name: 'Options' }).click();
  await page.getByRole('menuitem', { name: 'Group accounts in Spent view' }).click();
  await page.waitForTimeout(3000);
  await shot(p + 'group');
  await page.getByRole('button', { name: 'Options' }).click();
  await page.getByRole('menuitem', { name: 'Show as percentages' }).click();
  await page.waitForTimeout(2000);
  await shot(p + 'pct');
  await page.getByRole('button', { name: 'Budgeted' }).click();
  await page.waitForTimeout(3000);
  await shot(p + 'budgeted');
  await page.getByLabel('Change layer to').click();
  await page.getByRole('menuitem', { name: 'Category group' }).click();
  await page.waitForTimeout(2000);
  await shot(p + 'budgeted-group');
  await page.getByLabel('Change category limit').click();
  await page.getByRole('menuitem', { name: 'Show up to 10' }).click();
  await page.getByLabel('Change category sort order').click();
  await page.getByRole('menuitem', { name: 'Sort as budget' }).click();
  await page.waitForTimeout(2000);
  await shot(p + 'budgeted-sorted');
  console.log('errors', JSON.stringify(errors));
};
