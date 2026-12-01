import { openDemo, go } from './lib.mjs';
const send = (page, name, args) =>
  page.evaluate(
    async ([n, a]) => (await import('/src/lib/backend.ts')).send(n, a),
    [name, args],
  );
export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.waitForURL(/budget\/\d{4}-\d{2}/, { timeout: 30000 });
  await page.waitForTimeout(1000);
  const rules = await send(page, 'rules-get');
  const pre = await page.evaluate(async () => {
    const b = await import('/src/lib/backend.ts');
    return b.runQuery(b.q('schedules').filter({ name: 'Utilities' }).select('*'));
  });
  const r = rules.find(x => x.id === pre[0].rule);
  await send(page, 'rule-update', {
    ...r,
    conditions: [...r.conditions, { field: 'notes', op: 'contains', value: 'zz', type: 'string' }],
  });
  const scheds = await page.evaluate(async () => {
    const b = await import('/src/lib/backend.ts');
    return b.runQuery(b.q('schedules').select('*'));
  });
  console.log('rule', r.id, JSON.stringify(scheds.map(s => ({ rule: s.rule, name: s.name, nc: s._conditions?.length, completed: s.completed }))));
  await go(page, '/schedules');
  await page.waitForTimeout(1500);
  const name = scheds.find(x => x.rule === r.id).name;
  await page.getByText(name, { exact: true }).first().click();
  await page.waitForTimeout(1000);
  const n = await page.getByText('This schedule has custom conditions and actions').count();
  console.log('notice', n);
  if (n) await page.getByText('This schedule has custom conditions and actions').scrollIntoViewIfNeeded();
  await shot('g-sched-custom');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  const other = scheds.find(x => x.rule !== r.id).name;
  await page.getByText(other, { exact: true }).first().click();
  await page.waitForTimeout(1000);
  console.log('other notice', await page.getByText('This schedule has custom conditions and actions').count());
};
