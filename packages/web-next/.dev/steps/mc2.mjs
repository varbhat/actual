import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await go(page, '/reports/monte-carlo'); await page.waitForTimeout(3000);
  const rate = () => page.locator('text=Success rate').locator('xpath=following-sibling::div[1]').textContent();
  console.log('before', await rate());
  await page.getByRole('tab', { name: 'Spending' }).click();
  const spend = page.getByRole('textbox').nth(2);
  const field = page.locator('label', { hasText: 'Yearly spending' }).locator('input');
  await field.click(); await field.fill('40000'); await field.press('Enter'); await page.waitForTimeout(3000);
  console.log('after', await rate());
  await page.getByRole('tab', { name: 'Investment pots' }).click(); await page.waitForTimeout(500);
  await shot('mc-pots');
  console.log('errors', JSON.stringify(errors));
};
