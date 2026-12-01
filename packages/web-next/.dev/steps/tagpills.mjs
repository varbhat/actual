import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await go(page, '/accounts'); await page.waitForTimeout(2500);
  const narrow = (page.viewportSize()?.width ?? 1440) < 700;
  if (narrow) { await go(page, '/accounts?all=true'); await page.evaluate(() => globalThis.__router.navigate({ to: '/accounts', search: { all: true } })); await page.waitForTimeout(2000); await shot('tagpills-m'); console.log('errors', JSON.stringify(errors)); return; }
  const rows = page.locator('[role=row][aria-selected]');
  const before = await rows.count();
  const pill = page.getByRole('button', { name: '#groceries' }).first();
  await shot('tagpills-before');
  await pill.click(); await page.waitForTimeout(2000);
  const after = await rows.count();
  const notes = await rows.evaluateAll(rs => rs.slice(0, 8).map(r => r.querySelector('[data-col=notes]')?.textContent));
  console.log('rows', before, '->', after, 'chip', await page.getByText(/notes.*has tags|#groceries/i).count(), JSON.stringify(notes));
  await shot('tagpills-after');
  console.log('errors', JSON.stringify(errors));
};
