import { openDemo } from './lib.mjs';
export default async ({ page, base }) => {
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  const r = await page.evaluate(async () => {
    const b = await import('/src/lib/backend.ts');
    const scheds = await b.runQuery(b.q('schedules').select('*'));
    const s = scheds.find(x => x.name === 'Phone bills') ?? scheds[0];
    const tx = await b.runQuery(b.q('transactions').filter({ payee: s._payee }).select(['date', 'amount', 'account', 'schedule']).limit(10));
    const conds = [
      { op: 'is', field: 'payee', value: s._payee },
      { op: 'is', field: 'account', value: s._account },
      { op: s._amountOp, field: 'amount', value: s._amount },
      { op: 'isapprox', field: 'date', value: s._date },
    ];
    const { filters } = await b.send('make-filters-from-conditions', { conditions: conds });
    const m = await b.runQuery(b.q('transactions').filter({ $and: filters }).select(['date', 'amount']));
    return { s: { name: s.name, date: s._date, amt: s._amount, op: s._amountOp }, tx, m };
  });
  console.log(JSON.stringify(r, null, 1).slice(0, 2500));
};
