import { openDemo } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.waitForTimeout(2000); await shot('expand-start'); console.log('url', page.url());
  await page.locator('[title="Show 3 months"]').click(); await page.waitForTimeout(1500);
  const cell = page.getByText('Category', { exact: true }).first();
  const w0 = (await cell.boundingBox()).width;
  await page.getByRole('button', { name: 'Expand', exact: true }).click(); await page.waitForTimeout(800);
  const w1 = (await page.getByText('Category', { exact: true }).first().boundingBox()).width;
  await page.getByRole('button', { name: 'Fully Expand' }).click(); await page.waitForTimeout(800);
  const w2 = (await page.getByText('Category', { exact: true }).first().boundingBox()).width;
  console.log('widths', Math.round(w0), Math.round(w1), Math.round(w2), 'next label', await page.getByRole('button', { name: 'Collapse', exact: true }).count());
  await page.getByRole('button', { name: 'Collapse', exact: true }).click();
  await page.locator('[title="Show 1 months"], [title="Show 1 month"]').first().click({ timeout: 2000 }).catch(() => {});
  console.log('errors', JSON.stringify(errors));
};
