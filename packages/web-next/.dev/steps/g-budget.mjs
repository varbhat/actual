import { openDemo } from './lib.mjs';
const send = (page, name, args) =>
  page.evaluate(
    async ([n, a]) => (await import('/src/lib/backend.ts')).send(n, a),
    [name, args],
  );
export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.waitForURL(/budget\/\d{4}-\d{2}/, { timeout: 30000 });
  console.log('url', page.url());
  const month = page.url().match(/(\d{4}-\d{2})/)?.[1];
  // ---- Months toggle on wide screen
  if (process.env.SKIPMONTHS) {} else {
  const radios = page.getByRole('radiogroup', { name: 'Months shown' }).getByRole('radio');
  console.log('month options', await radios.count());
  await page.getByRole('radiogroup', { name: 'Months shown' }).getByText('5', { exact: true }).click();
  await page.waitForTimeout(1500);
  await shot('g-months-5');
  await page.getByRole('radiogroup', { name: 'Months shown' }).getByText('1', { exact: true }).click();
  await page.waitForTimeout(1000);
  }

  // ---- Auto hold: turn on income carryover for this month
  await send(page, 'budget/reset-hold', { month });
  const cats = await send(page, 'get-categories');
  const income = cats.list.filter(c => c.is_income);
  for (const c of income) {
    await send(page, 'budget/set-carryover', { startMonth: month, category: c.id, flag: true });
  }
  const sheetName = 'budget' + month.replace('-', '');
  for (const n of ['to-budget', 'buffered', 'buffered-auto', 'buffered-selected']) {
    console.log(n, (await send(page, 'get-cell', { sheetName, name: n })).value);
  }
  await page.waitForTimeout(1000);
  await shot('g-autohold-card');
  const budgetBtn = page.getByRole('button', { name: /^(Budget|Fix this)$/ }).first();
  if (await budgetBtn.waitFor({ timeout: 5000 }).then(() => true, () => false)) {
    await budgetBtn.click();
    await page.waitForTimeout(400);
    await page.getByRole('radio', { name: 'Manually' }).click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(300);
    await page.getByText('Cover overbudgeted from').click({ timeout: 1000 }).catch(() => {});
    await page.waitForTimeout(300);
    await shot('g-autohold-menu');
    await page.getByRole('button', { name: 'Disable current auto hold' }).click({ timeout: 2000 });
    await page.waitForTimeout(1200);
    console.log('held text', await page.getByText(/held for/).first().innerText().catch(() => 'none'));
    console.log('after disable auto', (await send(page, 'get-cell', { sheetName, name: 'buffered-auto' })).value);
    await shot('g-autohold-after');
  } else {
    console.log('no Budget button visible');
  }

  // ---- Delete category with only a budgeted amount
  const group = cats.grouped.find(g => !g.is_income);
  const id = await send(page, 'category-create', { name: 'ZZ Budgeted only', groupId: group.id });
  await send(page, 'budget/budget-amount', { month, category: id, amount: 5000 });
  console.log('must transfer', await send(page, 'must-category-transfer', { id }));
  await page.waitForTimeout(1500);
  const row = page.getByRole('button', { name: 'ZZ Budgeted only', exact: true });
  await row.scrollIntoViewIfNeeded();
  await row.click();
  await page.waitForTimeout(300);
  await row.click();
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await page.waitForTimeout(800);
  await shot('g-delete-cat');
  console.log('delete disabled', await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).isDisabled());
};
