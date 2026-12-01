import { openDemo } from './lib.mjs';
import { mk } from './visual-lib.mjs';
export default async ({ page, shot, base }) => {
  const { s, safe, esc, nav } = mk(page, shot);
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  for (const r of ['custom', 'age-of-money', 'balance-forecast', 'net-worth', 'calendar', 'formula', 'spending']) {
    await safe(r, async () => { await nav(page, '/reports/' + r); await page.waitForTimeout(2200); await s('rep-' + r); });
  }
  await safe('privacy', async () => {
    await nav(page, '/reports/net-worth'); await page.waitForTimeout(1500);
    await page.evaluate(() => { document.documentElement.dataset.privacy = 'true'; });
    await page.waitForTimeout(400); await s('privacy-networth');
    await nav(page, '/budget'); await page.waitForTimeout(1500);
    await page.evaluate(() => { document.documentElement.dataset.privacy = 'true'; });
    await s('privacy-budget');
    await page.evaluate(() => { delete document.documentElement.dataset.privacy; });
  });
  for (const p of ['rules', 'payees', 'schedules', 'bank-sync']) await safe(p, async () => { await nav(page, '/' + p); await page.waitForTimeout(1200); await s(p); });
  await safe('rule-new', async () => { await nav(page, '/rules'); await page.getByRole('button', { name: /Add rule|New rule|Create rule/ }).first().click({ timeout: 6000 }); await page.waitForTimeout(800); await s('rule-new'); await esc(); });
  await safe('sched-new', async () => { await nav(page, '/schedules'); await page.getByRole('button', { name: /Add schedule|New schedule/ }).first().click({ timeout: 6000 }); await page.waitForTimeout(800); await s('schedule-new'); await esc(); });
  await safe('settings', async () => { await nav(page, '/settings'); await page.waitForTimeout(800); await page.mouse.move(800, 500); await page.mouse.wheel(0, 2400); await page.waitForTimeout(800); await s('settings-scrolled'); });
  await safe('filter', async () => {
    await nav(page, '/accounts'); await page.waitForTimeout(2000);
    await page.getByRole('button', { name: /^Filter$/ }).first().click(); await page.waitForTimeout(600);
    await s('filter-pop');
    const sel = page.getByRole('combobox', { name: /Field/ }).first();
    if (await sel.count()) await sel.selectOption('amount');
    await page.waitForTimeout(300);
    const op = page.getByRole('combobox', { name: /Operator/ }).first();
    if (await op.count()) await op.selectOption({ index: 0 });
    const amt = page.locator('[role=dialog] input, [data-position] input').last();
    await amt.fill('987654.32'); await page.waitForTimeout(200);
    await page.keyboard.press('Enter'); await page.waitForTimeout(400);
    await page.getByRole('button', { name: /^Apply$/ }).first().click({ timeout: 1500 }).catch(() => {});
    await page.waitForTimeout(1500); await s('filter-empty');
  });
  await safe('bulk', async () => {
    await nav(page, '/accounts'); await page.waitForTimeout(2000);
    await page.evaluate(() => { try { localStorage.removeItem('tour.introSeen'); } catch {} });
    const boxes = page.locator('[role=row] input[type=checkbox]');
    await boxes.nth(1).check({ timeout: 3000 }); await boxes.nth(2).check({ timeout: 3000 });
    await page.waitForTimeout(500); await s('bulk-bar');
  });
  await safe('import', async () => { await nav(page, '/accounts'); await page.waitForTimeout(1500); await page.getByRole('button', { name: /^Import$/ }).first().click({ timeout: 4000 }); await page.waitForTimeout(800); await s('import'); await esc(); });
};
