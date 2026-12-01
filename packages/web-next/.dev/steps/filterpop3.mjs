import { openDemo } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.getByText('All accounts').first().click(); await page.waitForTimeout(2500);
  await page.getByRole('button', { name: /^Filter$/ }).first().click(); await page.waitForTimeout(800);
  const pops = page.locator('[role=dialog], [data-position]');
  for (let i = 0; i < await pops.count(); i++) console.log('pop', JSON.stringify(await pops.nth(i).boundingBox()));
  console.log('style', await pops.first().getAttribute('style'));
  await shot('fp-prod');
  console.log('errors', JSON.stringify(errors));
};
