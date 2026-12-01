import { openDemo } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = [], logs = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.text().slice(0, 200)); });
  page.on('response', r => { if (r.status() >= 400) logs.push('HTTP ' + r.status() + ' ' + r.url()); });
  await openDemo(page, base);
  await page.getByText('More', { exact: true }).last().click(); await page.waitForTimeout(1200);
  await page.getByText('Settings', { exact: true }).first().click(); await page.waitForTimeout(3000);
  console.log('toasts', JSON.stringify(await page.locator('[class*=notification], [role=alert], [role=status]').allInnerTexts()));
  await shot('m-settings');
  console.log('errors', JSON.stringify(errors)); console.log('logs', JSON.stringify(logs.slice(0, 10)));
};
