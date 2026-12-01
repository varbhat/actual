import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: 'Usual Expenses', exact: true }).first().click();
  await page.waitForTimeout(500);
  await page.getByLabel('Group notes').fill('Fixed monthly bills');
  await page.getByRole('button', { name: 'OK' }).click();
  await page.waitForTimeout(1200);
  console.log('icon:', await page.getByRole('img', { name: 'Group notes' }).count());
  await shot('group-note');
  // start month: go to a previous month, then back to /budget
  await go(page, '/budget/2026-09'); await page.waitForTimeout(800);
  await go(page, '/budget'); await page.waitForTimeout(800);
  console.log('url:', page.url());
  console.log('errors', JSON.stringify(errors));
};
