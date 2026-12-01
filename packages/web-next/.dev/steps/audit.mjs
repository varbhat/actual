import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const mobile = Number(process.env.VW ?? 1440) < 700;
  await openDemo(page, base);
  const p = mobile ? 'm' : 'd';
  await go(page, '/budget'); await page.waitForTimeout(1500); await shot(`${p}-budget`);
  if (!mobile) {
    await page.getByText('Food', { exact: true }).first().click(); await page.waitForTimeout(700); await shot(`${p}-budget-selected`);
  } else {
    await page.getByText('Food', { exact: true }).first().click(); await page.waitForTimeout(900); await shot(`${p}-budget-tap`);
    await page.keyboard.press('Escape');
  }
  await go(page, mobile ? '/accounts' : '/accounts'); await page.waitForTimeout(1500); await shot(`${p}-accounts`);
  await go(page, '/reports'); await page.waitForTimeout(2000); await shot(`${p}-reports`);
  await go(page, '/reports/spending'); await page.waitForTimeout(2000); await shot(`${p}-spending`);
  if (mobile) {
    await go(page, '/transactions/new'); await page.waitForTimeout(1200); await shot('m-txn-new');
    await go(page, '/more'); await page.waitForTimeout(800); await shot('m-more');
  }
};
