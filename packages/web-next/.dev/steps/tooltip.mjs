import { openDemo } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.getByText('3', { exact: true }).first().click().catch(() => {});
  await page.waitForTimeout(1200);
  const btn = page.getByRole('button', { name: 'Expand', exact: true }).first();
  await btn.hover(); await page.waitForTimeout(900);
  console.log('tooltip', JSON.stringify(await page.locator('[role=tooltip]').allInnerTexts()));
  console.log('errors', JSON.stringify(errors));
};
