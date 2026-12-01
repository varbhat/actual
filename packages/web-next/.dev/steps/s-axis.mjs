import { go, openDemo } from './lib.mjs';
export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  for (const r of ['/reports/net-worth','/reports/balance-forecast','/reports/spending','/reports/cash-flow','/reports/age-of-money','/reports/crossover','/reports/monte-carlo','/reports/calendar','/reports/custom','/reports/budget-analysis','/reports/sankey','/reports/summary']) {
    await go(page, r);
    await page.waitForTimeout(2500);
    const keys = await page.$$eval('svg text', els => [...new Set(els.map(e => { const k = e.getAttribute('data-ts-key') ?? 'NOKEY'; return k.replace(/:[^:]*$/, '') + ' e.g. ' + e.textContent; }).map(s=>s.replace(/ e\.g\. .*/, '')))].map(k => { const el = els.find(e => (e.getAttribute('data-ts-key') ?? 'NOKEY').startsWith(k)); return k + ' => ' + el?.textContent; }));
    console.log(r, JSON.stringify(keys));
  }
};
