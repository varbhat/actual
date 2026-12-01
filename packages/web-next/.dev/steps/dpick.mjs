import { openDemo } from './lib.mjs';
export default async ({ page, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.getByText('All accounts').first().click(); await page.mouse.move(900, 860); await page.waitForTimeout(2500);
  await page.getByRole('button', { name: /^Filter$/ }).first().click(); await page.waitForTimeout(600);
  const input = page.getByPlaceholder('Select a category');
  console.log('desktop input (not button)', await input.count(), 'phone buttons', await page.locator('[aria-haspopup=dialog]').count());
  await input.click(); await input.fill('Gen'); await page.waitForTimeout(400);
  await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  console.log('value', await input.inputValue());
  console.log('errors', JSON.stringify(errors));
};
