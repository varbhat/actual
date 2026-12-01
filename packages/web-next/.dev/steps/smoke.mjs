import { openDemo, go } from './lib.mjs';
export default async ({ page, base }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(`${page.url()} ${e.message}`));
  await openDemo(page, base);
  const routes = ['/budget', '/accounts', '/accounts/onbudget', '/accounts/uncategorized', '/reports', '/reports/net-worth', '/reports/cash-flow', '/reports/spending', '/reports/summary', '/reports/calendar', '/reports/custom', '/reports/age-of-money', '/reports/crossover', '/reports/balance-forecast', '/reports/budget-analysis', '/reports/sankey', '/reports/formula', '/reports/monte-carlo', '/schedules', '/payees', '/rules', '/tags', '/settings', '/bank-sync', '/notifications', '/user-access', '/more', '/transactions', '/budget/edit'];
  for (const r of routes) {
    await go(page, r);
    await page.waitForTimeout(900);
    const crashed = await page.getByText('Something went wrong').count();
    if (crashed) errors.push(`${r} error screen`);
  }
  console.log('pageerrors', JSON.stringify(errors));
};
