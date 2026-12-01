import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await go(page, '/budget'); await page.waitForTimeout(1500);
  await shot('mb-budget');
  await page.getByRole('button', { name: 'Food category' }).click(); await page.waitForTimeout(800);
  await shot('mb-keypad');
  await page.getByRole('button', { name: 'Auto', exact: true }).click(); await page.waitForTimeout(1200);
  await shot('mb-auto');
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Budget menu' }).click(); await page.waitForTimeout(600);
  await shot('mb-menu');
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  const cover = page.getByRole('button', { name: 'Cover', exact: true });
  if (await cover.count()) { await cover.click(); await page.waitForTimeout(600); await shot('mb-cover'); await page.keyboard.press('Escape'); }
  await page.getByRole('button', { name: /Transaction$/ }).click(); await page.waitForTimeout(1200);
  await page.getByRole('button', { name: 'Done' }).click().catch(() => {});
  await page.getByRole('button', { name: 'Transfer', exact: true }).click(); await page.waitForTimeout(600);
  await shot('mb-transfer-pick');
  await page.getByRole('button', { name: /Ally Savings/ }).first().click(); await page.waitForTimeout(600);
  await shot('mb-transfer');
  console.log('errors', JSON.stringify(errors));
};
