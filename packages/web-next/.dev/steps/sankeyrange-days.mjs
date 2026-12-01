import { openDemo, go } from './lib.mjs';
async function nav(page, p) { await go(page, p); await page.waitForTimeout(3500); }
async function customDays(page, start, end, live) {
  await page.locator('button:has(svg.lucide-calendar)').first().click();
  await page.getByRole('button', { name: 'Custom…' }).click();
  await page.getByRole('button', { name: 'Day' }).click();
  await page.getByLabel('Start date').fill(start);
  await page.getByLabel('End date').fill(end);
  if (live) await page.getByLabel(/Live/).check();
}
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  const phone = Number(process.env.VW ?? 1440) < 600;
  const p = phone ? 'dayp-' : 'day-';
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.waitForTimeout(2000);
  await nav(page, '/reports/cash-flow');
  await customDays(page, '2026-11-10', '2026-11-24');
  await shot(p + 'picker');
  await page.getByRole('button', { name: 'Apply' }).click();
  await page.waitForTimeout(3000);
  await shot(p + 'cashflow');
  const box = await page.locator('[aria-label="Cash flow"]').first().boundingBox().catch(() => null);
  if (box) { await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5); await page.waitForTimeout(700); await shot(p + 'cashflow-hover'); }
  await page.getByRole('button', { name: 'Next period' }).click();
  await page.waitForTimeout(2500);
  await shot(p + 'cashflow-next');
  await nav(page, '/reports/net-worth');
  await customDays(page, '2026-11-01', '2026-11-14', true);
  await page.getByRole('button', { name: 'Apply' }).click();
  await page.waitForTimeout(1000);
  await page.getByLabel('Change interval').selectOption('Daily');
  await page.waitForTimeout(3000);
  await shot(p + 'networth-live-daily');
  await nav(page, '/reports/age-of-money');
  await customDays(page, '2026-09-15', '2026-11-20');
  await page.getByRole('button', { name: 'Apply' }).click();
  await page.waitForTimeout(1000);
  await page.getByRole('button', { name: 'Weekly' }).click();
  await page.waitForTimeout(3500);
  await shot(p + 'aom-weekly');
  console.log('errors', JSON.stringify(errors));
};
