import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForTimeout(1500);
  await go(page, '/reports/calendar'); await page.waitForTimeout(2000);
  await page.getByRole('button', { name: /previous/i }).first().click().catch(e => console.log('noprev', e.message));
  await page.waitForTimeout(2000);
  await shot('cal-phone');
  await page.getByRole('button', { name: /November 14/ }).click();
  await page.waitForTimeout(1500);
  await shot('cal-phone-tap');
  console.log('errors', JSON.stringify(errors));
};
