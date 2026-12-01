import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await go(page, '/schedules');
  await page.waitForTimeout(1500);
  await shot('sprt-schedules');
  // open first schedule row
  const row = page.getByRole('row').nth(1);
  await row.click().catch(e => console.log('row click', e.message));
  await page.waitForTimeout(1200);
  const add = page.getByRole('button', { name: 'Add specific days' });
  if (await add.isVisible({ timeout: 1000 }).catch(() => false)) {
    await add.click();
    await page.getByRole('button', { name: 'Add recurrence' }).first().click();
    const types = page.getByLabel('Day type');
    await types.nth(1).selectOption('FR');
    await page.getByLabel('Day of month').nth(1).selectOption('-1');
    await page.waitForTimeout(800);
  } else console.log('no add specific days');
  await shot('sprt-sched-editor');
  const find = page.getByRole('button', { name: 'Find matching transactions' });
  await find.click().catch(e => console.log('find', e.message));
  await page.waitForTimeout(1200);
  const dlg = page.getByRole('dialog');
  await dlg.evaluate(d => { const s = d.querySelector('.overflow-y-auto'); if (s) s.scrollTop = 99999; }).catch(() => {});
  await shot('sprt-sched-matching');
  console.log('upcoming', await page.getByText(/Upcoming dates/).textContent().catch(() => 'none'));
  console.log('errors', JSON.stringify(errors));
};
