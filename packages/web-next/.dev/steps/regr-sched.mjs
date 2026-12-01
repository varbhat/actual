import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  const send = (n, a) => page.evaluate(async ([n, a]) => (await import('/src/lib/backend.ts')).send(n, a), [n, a]);
  const accts = await send('accounts-get');
  const boa = accts.find(a => a.name === 'Bank of America').id;
  for (const [name, amt] of [['Gym', -500], ['Rent share', -700]]) {
    await send('schedule/create', { schedule: { name }, conditions: [
      { op: 'is', field: 'date', value: '2026-12-02' },
      { op: 'is', field: 'account', value: boa },
      { op: 'is', field: 'amount', value: amt },
    ] });
  }
  await page.getByText('All accounts').first().click(); await page.waitForTimeout(2500);
  await page.getByText('Bank of America').first().click(); await page.waitForTimeout(2500);
  const band = page.locator('div[draggable=true]');
  const texts = async () => (await band.allInnerTexts()).map(s => s.replace(/\s+/g, ' ').trim());
  const before = await texts();
  console.log('before', JSON.stringify(before));
  const dates = before.map(s => s.split(' ')[0]);
  let i = dates.findIndex((d, k) => dates.indexOf(d) !== k);
  if (i === -1) { console.log('no same-date previews'); await shot('regr-sched'); return; }
  const j = dates.indexOf(dates[i]);
  await band.nth(i).dragTo(band.nth(j), { targetPosition: { x: 50, y: 5 } });
  await page.waitForTimeout(1500);
  console.log('after', JSON.stringify(await texts()));
  // cross-date drop must be refused
  const other = dates.findIndex(d => d !== dates[i]);
  if (other >= 0) { await band.nth(j).dragTo(band.nth(other), { targetPosition: { x: 50, y: 5 } }); await page.waitForTimeout(1200); console.log('after cross', JSON.stringify(await texts())); }
  await shot('regr-sched');
  console.log('errors', JSON.stringify(errors));
};
