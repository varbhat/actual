import { openDemo } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.getByText('Bank of America').first().click(); await page.waitForTimeout(2000);
  await page.getByRole('button', { name: 'Scheduled transaction actions' }).first().click(); await page.waitForTimeout(500);
  await shot('sched-band');
  console.log('errors', JSON.stringify(errors));
};
