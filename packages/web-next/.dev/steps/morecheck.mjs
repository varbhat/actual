import { openDemo } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.getByText('More', { exact: true }).last().click(); await page.waitForTimeout(1500);
  console.log('theme radios', await page.getByRole('radio').count(), 'server row', await page.getByText('Start using a server').count());
  await page.getByTitle('Dark').first().click(); await page.waitForTimeout(800);
  console.log('data-theme', await page.evaluate(() => document.documentElement.dataset.theme));
  await shot('m-more');
  await page.getByTitle('Light').first().click(); await page.waitForTimeout(500);
  await page.getByText('Budget', { exact: true }).last().click(); await page.waitForTimeout(1500);
  const tb = page.getByText(/ready to budget|Overbudgeted|All money budgeted/i).first();
  await tb.click().catch(() => {}); await page.waitForTimeout(1000);
  await shot('m-tobudget');
  console.log('sheet rows', JSON.stringify(await page.locator('[role=dialog]').allInnerTexts().then(a => a.join(' | ').slice(0, 300))));
  console.log('errors', JSON.stringify(errors));
};
