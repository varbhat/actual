import { openDemo } from './lib.mjs';
import { mk } from './visual-lib.mjs';
export default async ({ page, shot, base }) => {
  const { s, safe, esc, nav } = mk(page, shot);
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await safe('sched-new', async () => { await nav(page, '/schedules'); await page.getByRole('button', { name: /Add new schedule/ }).first().click({ timeout: 6000 }); await page.waitForTimeout(800); await s('schedule-new'); await esc(); });
  await safe('acct', async () => {
    await page.getByText('Bank of America').first().click(); await page.waitForTimeout(2000);
    await page.mouse.move(900, 600); await page.waitForTimeout(300);
    await page.mouse.click(278, 430); await page.waitForTimeout(400); await s('bulk-bar-1');
    await page.mouse.click(278, 470); await page.waitForTimeout(400); await s('bulk-bar');
    await page.getByRole('button', { name: 'More' }).click({ timeout: 3000 }); await page.waitForTimeout(400);
    await s('bulk-edit-menu');
    await page.getByRole('menuitem', { name: /amount/i }).first().click({ timeout: 3000 }); await page.waitForTimeout(500);
    await s('bulk-edit-amount'); await esc(); await esc();
    await page.getByRole('button', { name: 'Clear selection' }).click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(600); await s('bulk-cleared');
  });
  await safe('import', async () => { await page.getByRole('button', { name: 'Import' }).first().click({ timeout: 6000 }); await page.waitForTimeout(800); await s('import'); await esc(); });
  await safe('custom-time', async () => { await nav(page, '/reports/custom'); await page.waitForTimeout(1500); await page.getByRole('radio', { name: 'Static' }).check({ force: true, timeout: 3000 }).catch(() => page.getByText('Static', { exact: true }).click()); await page.waitForTimeout(800); await s('custom-static'); });
};
