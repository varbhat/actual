import { openDemo, go } from './lib.mjs';
const T = process.env.TAG ?? 'x';
export default async ({ page, shot, base }) => {
  const s = n => shot(`theme-t/${T}-${n}`);
  const safe = async (n, fn) => { try { await fn(); } catch (e) { console.log('FAIL', n, e.message.split('\n')[0]); } };
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await safe('budget', async () => {
    await go(page, '/budget'); await page.waitForTimeout(1500);
    await page.getByText('Food', { exact: true }).first().click(); await page.waitForTimeout(800);
    await s('budget');
  });
  await safe('balance-pop', async () => {
    await page.locator('button:has-text("499"), button:has-text("610")').first().click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(600); await s('balance-pop'); await page.keyboard.press('Escape');
  });
  await safe('cmdk', async () => { await page.keyboard.press('Control+k'); await page.waitForTimeout(600); await s('cmdk'); await page.keyboard.press('Escape'); });
  await safe('register', async () => {
    await go(page, '/accounts'); await page.waitForTimeout(2000);
    const cb = page.locator('input[type=checkbox]').nth(2); await cb.check({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(400); await s('register');
  });
  await safe('reports', async () => { await go(page, '/reports'); await page.waitForTimeout(3000); await s('reports'); });
  await safe('networth', async () => {
    await go(page, '/reports/net-worth'); await page.waitForTimeout(3000);
    const svg = page.locator('svg.ts-chart').first(); const b = await svg.boundingBox();
    if (b) { await page.mouse.move(b.x + b.width * 0.6, b.y + b.height * 0.5); await page.waitForTimeout(500); }
    await s('networth');
  });
  await safe('aom', async () => { await go(page, '/reports/age-of-money'); await page.waitForTimeout(3000); await s('aom'); });
  await safe('rules', async () => { await go(page, '/rules'); await page.waitForTimeout(1500); await s('rules'); });
  await safe('payees', async () => { await go(page, '/payees'); await page.waitForTimeout(1500); await s('payees'); });
  await safe('settings', async () => { await go(page, '/settings'); await page.waitForTimeout(1500); await s('settings'); });
};
