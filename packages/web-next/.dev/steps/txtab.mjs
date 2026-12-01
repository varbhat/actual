import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await go(page, '/transactions'); await page.waitForTimeout(1500);
  console.log('tabs on /transactions:', await page.getByRole('navigation', { name: 'Main' }).count());
  await page.getByRole('button', { name: /Transaction$/ }).click(); await page.waitForTimeout(1200);
  console.log('tabs in editor:', await page.getByRole('navigation', { name: 'Main' }).count(), page.url());
};
