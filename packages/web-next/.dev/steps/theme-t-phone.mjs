import { openDemo, go } from './lib.mjs';
const T = process.env.TAG ?? 'x';
export default async ({ page, shot, base }) => {
  const s = n => shot(`theme-t/${T}-${n}`);
  const safe = async (n, fn) => { try { await fn(); } catch (e) { console.log('FAIL', n, e.message.split('\n')[0]); } };
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await safe('budget', async () => { await go(page, '/budget'); await page.waitForTimeout(2000); await s('m-budget'); });
  await safe('accounts', async () => { await go(page, '/accounts'); await page.waitForTimeout(2000); await s('m-accounts'); });
  await safe('more', async () => { await page.getByRole('link', { name: 'More' }).click({ timeout: 2000 }).catch(() => go(page, '/more')); await page.waitForTimeout(1500); await s('m-more'); });
  await safe('txnew', async () => { await go(page, '/transactions/new'); await page.waitForTimeout(2000); await s('m-txnew'); });
  await safe('register', async () => { await go(page, '/accounts'); await page.waitForTimeout(1500); await page.getByText('Bank of America').first().click(); await page.waitForTimeout(2000); await s('m-register');
    await page.locator('[role=button], button').filter({ hasText: /Publix|Kroger|Home Depot/ }).first().click({ timeout: 2000 }); await page.waitForTimeout(1500); await s('m-txedit'); });
};
