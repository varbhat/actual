import { openDemo } from './lib.mjs';
export default async ({ page, base }) => {
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__send, null, { timeout: 60000 });
  const out = await page.evaluate(async () => {
    const send = globalThis.__send;
    const conditions = [
      { field: 'amount', op: 'gt', value: 0, type: 'number' },
      { field: 'account', op: 'onBudget', value: null, type: 'id' },
      { field: 'transfer', op: 'is', value: false, type: 'boolean' },
    ];
    const { filters } = await send('make-filters-from-conditions', { conditions });
    const today = new Date().toISOString().slice(0, 10);
    const run = async (end) => {
      const r = await send('query', { table: 'transactions', filterExpressions: [{ $and: [{ date: { $gte: '2026-01-01' } }, { date: { $lte: end } }] }, { $and: filters }], selectExpressions: [{ amount: { $sum: '$amount' } }], groupExpressions: [], orderExpressions: [], calculation: false, rawMode: false, withDead: false, validateRefs: true, limit: null, offset: null });
      return r;
    };
    return { filters, toToday: await run(today), toMonthEnd: await run('2026-12-31'), today };
  });
  console.log(JSON.stringify(out).slice(0, 900));
};
