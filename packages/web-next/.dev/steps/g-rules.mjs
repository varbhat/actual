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
  // Rule with an inflow amount condition
  const notes = 'ZZINFLOW';
  const id = await send(page, 'rule-add', {
    stage: null,
    conditionsOp: 'and',
    conditions: [
      { field: 'amount', op: 'gt', value: 10000, type: 'number', options: { inflow: true } },
      { field: 'notes', op: 'contains', value: notes, type: 'string' },
    ],
    actions: [{ op: 'set', field: 'notes', value: 'x', type: 'string' }],
  });
  console.log('rule id', JSON.stringify(id));
  await go(page, '/rules');
  await page.waitForTimeout(1500);
  await page.getByRole('row').filter({ hasText: notes }).first().click();
  await page.waitForTimeout(800);
  const dlg = page.getByRole('dialog');
  console.log('field select value', await dlg.locator('select').nth(1).inputValue());
  console.log('op options', await dlg.locator('select').nth(2).locator('option').allInnerTexts());
  await shot('g-rule-inflow');
  await dlg.getByRole('button', { name: 'Save' }).click();
  await page.waitForTimeout(1000);
  const rules = await send(page, 'rules-get');
  const r = rules.find(x => x.conditions.some(c => c.value === notes));
  console.log('saved conds', JSON.stringify(r.conditions[0]));
  // Recurring date rule: a schedule's rule
  const sched = rules.find(x => x.conditions.some(c => c.field === 'date' && c.value && c.value.frequency));
  console.log('sched rule', !!sched);
  if (sched) {
    const dateCond = sched.conditions.find(c => c.field === 'date');
    console.log('date cond', JSON.stringify(dateCond));
    await go(page, '/rules');
    await page.waitForTimeout(1000);
    // Find its row by link-schedule text
    await page.getByRole('row').filter({ hasText: /Every/ }).first().click();
    await page.waitForTimeout(800);
    await shot('g-rule-recurring');
    const btn = page.getByRole('dialog').getByRole('button', { name: /Every/ }).first();
    console.log('recurring btn', await btn.innerText());
    await btn.click();
    await page.waitForTimeout(800);
    await shot('g-rule-recurring-open');
  }
};
