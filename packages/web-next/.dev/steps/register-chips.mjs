import { openDemo } from './lib.mjs';

export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  const conditions = [
    { field: 'date', op: 'gte', value: '2026-11-02', type: 'date' },
    { field: 'date', op: 'lte', value: '2026-12-01', type: 'date' },
    { field: 'amount', op: 'gte', value: 0, type: 'number', options: { outflow: true } },
    { field: 'notes', op: 'contains', value: 'groceries', type: 'string' },
    { field: 'cleared', op: 'is', value: true, type: 'boolean' },
  ];
  await page.evaluate(c => globalThis.__router.navigate({ to: '/accounts', search: { conditions: c } }), conditions);
  await page.waitForTimeout(2500);
  await shot('reg-chips-wrap');
};
