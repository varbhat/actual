import { openDemo } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.getByText('Bank of America').first().click(); await page.mouse.move(900, 860); await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Import' }).first().click(); await page.waitForTimeout(800);
  const csv = 'Date,Description,Amount,Type\n2026-11-20,Coffee,12.50,DR\n2026-11-21,Salary,100,CR\n';
  await page.locator('input[type=file]').first().setInputFiles({ name: 'bank.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await page.waitForTimeout(2500);
  await page.getByText('Select column to specify if amount goes in/out').click(); await page.waitForTimeout(300);
  await page.locator('label').filter({ has: page.locator('span', { hasText: /^In\/Out$/ }) }).locator('select').selectOption('Type');
  await page.getByLabel('In/Out outflow value').fill('DR'); await page.waitForTimeout(800);
  await shot('inout');
  const body = await page.locator('[role=dialog]').innerText();
  console.log('amounts', JSON.stringify(body.match(/−?-?\d+\.\d\d/g)));
  console.log('errors', JSON.stringify(errors));
};
