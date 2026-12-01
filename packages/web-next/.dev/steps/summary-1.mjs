import { openDemo, go } from './lib.mjs';
const P = process.env.P ?? 'summ';
export default async ({ page, shot, base }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router && globalThis.__send, null, { timeout: 60000 });
  const out = await page.evaluate(async () => {
    const send = globalThis.__send;
    const qq = (table, filters, select, extra = {}) => send('query', { table, filterExpressions: filters, selectExpressions: select, groupExpressions: [], orderExpressions: [], calculation: false, rawMode: false, withDead: false, validateRefs: true, limit: null, offset: null, ...extra });
    const w = await qq('dashboard', [{ type: 'summary-card' }], ['*']);
    const widget = w.data[0];
    const meta = typeof widget.meta === 'string' ? JSON.parse(widget.meta) : widget.meta;
    const { filters } = await send('make-filters-from-conditions', { conditions: meta.conditions ?? [] });
    const today = new Date().toISOString().slice(0, 10);
    const r = await qq('transactions', [{ $and: [{ date: { $gte: '2026-01-01' } }, { date: { $lte: today } }] }, { [meta.conditionsOp === 'or' ? '$or' : '$and']: filters }], [{ amount: { $sum: '$amount' } }, { count: { $count: '*' } }]);
    return { id: widget.id, meta, today, r: r.data };
  });
  console.log(JSON.stringify(out));
  const { amount, count } = out.r[0];
  const months = 11 + 1 / 31;
  const years = 335 / 365.25;
  console.log('expected sum', amount / 100, 'avgMonth', amount / months / 100, 'avgYear', amount / years / 100, 'avgTx', amount / count / 100, 'count', count);
  await go(page, '/reports');
  await page.waitForTimeout(2500);
  await shot(`${P}-dashboard`);
  await go(page, `/reports/summary?widget=${out.id}`);
  await page.waitForTimeout(2500);
  await shot(`${P}-sum`);
  const sel = page.getByRole('combobox', { name: 'Show as' });
  for (const v of ['avgPerMonth', 'avgPerYear', 'avgPerTransact', 'percentage']) {
    await sel.selectOption(v);
    await page.waitForTimeout(1200);
    await shot(`${P}-${v}`);
  }
  console.log('errors', JSON.stringify(errors));
};
