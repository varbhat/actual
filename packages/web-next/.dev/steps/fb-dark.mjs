import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  for (let i = 0; i < 3; i++) {
    await go(page, '/budget/edit');
    if (await page.getByText('Edit budget').first().waitFor({ timeout: 8000 }).then(() => true, () => false)) break;
  }
  await page.waitForTimeout(800); await shot('fb-dark-edit');
  await go(page, '/budget'); await page.waitForTimeout(1200);
  await page.getByText('Food', { exact: true }).first().click(); await page.waitForTimeout(800);
  await page.getByRole('button', { name: /Details/ }).click(); await page.waitForTimeout(1500);
  await shot('fb-dark-cat');
  console.log('errors', JSON.stringify(errors));
};
