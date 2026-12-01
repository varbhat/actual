import { openDemo } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base); await page.waitForTimeout(1500);
  await page.getByRole('link', { name: 'Accounts' }).last().click(); await page.waitForTimeout(1500); await shot('fa-dark-accounts');
  await page.getByRole('link', { name: 'Transactions' }).last().click(); await page.waitForTimeout(1500);
  await page.locator('section button').filter({ hasText: /\d/ }).first().click({ button: 'right' }); await page.waitForTimeout(400);
  await page.getByRole('button', { name: 'More actions' }).last().click(); await page.waitForTimeout(500); await shot('fa-dark-bulk');
  console.log('errors', JSON.stringify(errors));
};
