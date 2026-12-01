import { openDemo } from './lib.mjs';
export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  const row = page.getByText('Ally Savings').first();
  await row.hover(); await page.waitForTimeout(900);
  console.log('hover card before right-click', await page.locator('[data-position]').filter({ hasText: 'Cleared' }).count());
  await row.click({ button: 'right' }); await page.waitForTimeout(800);
  console.log('hover card after right-click', await page.locator('[data-position]').filter({ hasText: 'Cleared' }).count(), 'menu', await page.getByRole('menuitem', { name: 'Rename' }).count());
};
