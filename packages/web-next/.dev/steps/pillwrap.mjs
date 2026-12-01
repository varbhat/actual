import { openDemo } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.getByText('Settings', { exact: true }).first().click(); await page.waitForURL(/settings/); await page.waitForTimeout(1500);
  await page.getByRole('combobox', { name: 'Default currency' }).selectOption('EUR'); await page.waitForTimeout(1500);
  const pos = page.locator('select').filter({ has: page.locator('option[value="before"]') }).first();
  await pos.selectOption('before'); await page.waitForTimeout(1000);
  await page.getByText('Budget', { exact: true }).first().click(); await page.waitForTimeout(2000);
  await page.getByTitle('Show 2 months').first().click().catch(e => console.log('no 3', e.message.slice(0, 60))); await page.waitForTimeout(2500);
  const pills = page.locator('main .rounded-full').filter({ hasText: '€' });
  const n = await pills.count();
  let wrapped = 0; const hs = new Set();
  for (let i = 0; i < Math.min(n, 80); i++) { const b = await pills.nth(i).boundingBox(); if (b) { hs.add(Math.round(b.height)); if (b.height > 26) wrapped++; } }
  console.log('pills', n, 'heights', JSON.stringify([...hs]), 'wrapped', wrapped);
  await shot('pillwrap');
  console.log('errors', JSON.stringify(errors));
};
