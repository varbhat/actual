import { openDemo } from './lib.mjs';
export default async ({ page, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.getByText('Schedules', { exact: true }).first().click(); await page.waitForTimeout(1500);
  await page.getByRole('button', { name: /Add new schedule/ }).click(); await page.waitForTimeout(1500);
  await page.getByText('Repeats', { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(1500);
  console.log('upcoming', JSON.stringify(await page.getByText(/Upcoming dates/).first().innerText({ timeout: 2000 }).catch(() => 'none')));
  console.log('toasts', await page.getByText(/internally went wrong/).count(), 'errors', JSON.stringify(errors));
};
