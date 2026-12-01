import { openDemo } from './lib.mjs';
import { mk } from './visual-lib.mjs';
export default async ({ page, shot, base }) => {
  const { s, safe, esc, nav } = mk(page, shot);
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.getByText('Reports', { exact: true }).first().click(); await page.waitForURL(/reports/); await page.waitForTimeout(3000);
  await s('reports');
  await page.mouse.wheel(0, 800); await page.waitForTimeout(800); await s('reports-scroll');
  await safe('edit', async () => { await page.getByRole('button', { name: /Edit dashboard/ }).click({ timeout: 6000 }); await page.waitForTimeout(800); await s('reports-edit');
    await page.getByRole('button', { name: /Add widget|Add/ }).first().click({ timeout: 4000 }).catch(() => {}); await page.waitForTimeout(400); await s('reports-add-widget'); await esc();
    await page.getByRole('button', { name: /Finish editing/ }).click({ timeout: 4000 }).catch(() => {}); });
  const pages = ['net-worth','cash-flow','spending','summary','calendar','custom','sankey','age-of-money','balance-forecast','budget-analysis','crossover','formula','monte-carlo'];
  for (const p of pages) await safe('rep-' + p, async () => { await nav(page, '/reports/' + p); await page.waitForTimeout(2500); await page.mouse.move(5, 890); await s('rep-' + p); });
  await safe('rep-privacy', async () => { await nav(page, '/reports/cash-flow'); await page.waitForTimeout(2000); await page.keyboard.press('Control+Shift+P'); await page.waitForTimeout(800); await page.mouse.move(5, 890); await s('rep-privacy-cashflow');
    await nav(page, '/reports'); await page.waitForTimeout(2500); await s('rep-privacy-dash'); await page.keyboard.press('Control+Shift+P'); });
};
