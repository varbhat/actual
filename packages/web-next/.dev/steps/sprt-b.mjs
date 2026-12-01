import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.waitForTimeout(2000);
  await go(page, '/schedules');
  await page.waitForTimeout(2500);
  await page.getByRole('row').nth(1).click();
  await page.waitForTimeout(1200);
  await page.locator('input[type=date]').first().fill('2026-10-13');
  const money = page.getByRole('dialog').locator('input[inputmode=decimal], input[inputmode=numeric]').first();
  await money.fill('100.00');
  await money.blur();
  await page.getByRole('button', { name: 'Find matching transactions' }).click();
  await page.waitForTimeout(1500);
  const dlg = page.getByRole('dialog');
  const boxes = dlg.locator('ul input[type=checkbox]');
  console.log('matches', await boxes.count());
  if (await boxes.count()) {
    await boxes.first().check();
    await shot('sprt-sched-match-sel');
    await page.getByRole('button', { name: /Link 1 transaction/ }).click();
    await page.waitForTimeout(1000);
    await page.getByRole('button', { name: 'Linked transactions' }).click();
    await page.waitForTimeout(1000);
    console.log('linked', await dlg.locator('ul input[type=checkbox]').count());
  }
  await dlg.evaluate(d => { for (const s of d.querySelectorAll('*')) if (s.scrollHeight > s.clientHeight + 5 && getComputedStyle(s).overflowY !== 'visible') s.scrollTop = 99999; });
  await shot('sprt-sched-linked');
  console.log('errors', JSON.stringify(errors));
};
