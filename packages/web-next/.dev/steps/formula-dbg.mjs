import { openDemo } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' || m.type()==='warning') errors.push('console: ' + m.text().slice(0, 300)); });
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.getByRole('link', { name: 'Reports' }).first().click(); await page.waitForTimeout(4000);
  await page.getByRole('button', { name: 'Add widget' }).click();
  await page.getByRole('menuitem', { name: 'Formula card' }).click();
  await page.waitForTimeout(2500);
  await page.getByText('6.00').last().click();
  await page.waitForTimeout(8000);
  console.log(page.url(), (await page.content()).slice(0, 1500));
  await shot('fdbg');
  console.log('errors', JSON.stringify(errors, null, 1));
};
