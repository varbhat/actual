import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.getByText('Settings', { exact: true }).first().click(); await page.waitForURL(/settings/); await page.waitForTimeout(1500);
  const track = page.locator('input[aria-label="Add space between amount and symbol"] + span');
  await track.scrollIntoViewIfNeeded();
  console.log('before', await page.locator('input[aria-label="Add space between amount and symbol"]').isChecked());
  await track.click(); await page.waitForTimeout(3000);
  console.log('after', await page.locator('input[aria-label="Add space between amount and symbol"]').isChecked());
  await page.locator('input[aria-label="Add space between amount and symbol"] + span').scrollIntoViewIfNeeded();
  await shot('sw-after');
  console.log('errors', JSON.stringify(errors));
};
