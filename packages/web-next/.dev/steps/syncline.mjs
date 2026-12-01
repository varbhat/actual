import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await go(page, '/settings'); await page.waitForTimeout(1200);
  await page.getByRole('button', { name: 'Show experimental features' }).click();
  await page.getByText('Redesigned sidebar').click(); await page.waitForTimeout(1000);
  await go(page, '/budget'); await page.waitForTimeout(1000);
  await shot('syncline');
  console.log('line:', await page.getByText(/Local only|Local file|Synced|Offline/).first().textContent());
  console.log('errors', JSON.stringify(errors));
};
