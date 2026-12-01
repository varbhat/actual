import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await go(page, '/budget'); await page.waitForTimeout(1500);
  await page.getByRole('row').filter({ hasText: 'Usual Expenses' }).first().hover(); await page.waitForTimeout(300);
  await shot('desk-chips');
  const food = page.getByRole('row').filter({ hasText: /^Food/ }).first();
  await food.getByRole('cell').nth(1).click(); await page.waitForTimeout(300);
  await page.keyboard.press('Control+A'); await page.keyboard.type('0'); await page.keyboard.press('Enter'); await page.waitForTimeout(1500);
  await page.getByRole('button', { name: /^Budget/ }).first().click(); await page.waitForTimeout(1500);
  await shot('desk-assign');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Money available' }).click(); await page.waitForTimeout(600);
  await shot('desk-filter');
  console.log('errors', JSON.stringify(errors));
};
