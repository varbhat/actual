import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.waitForTimeout(2000);
  // Rules: delete a schedule-linked rule
  await go(page, '/rules');
  await page.waitForTimeout(1500);
  const del = await page.evaluate(async () => {
    const b = await import('/src/lib/backend.ts');
    const s = await b.runQuery(b.q('schedules').select(['rule']));
    return s[0].rule;
  });
  // select via checkbox in row containing... just call through UI: tick all checkboxes
  const boxes = page.locator('main input[type=checkbox]');
  const n = await boxes.count();
  console.log('rule checkboxes', n);
  for (let i = 0; i < n; i++) await boxes.nth(i).check().catch(() => {});
  await page.getByRole('button', { name: /^Delete \d+ rules/ }).click();
  await page.waitForTimeout(1200);
  await shot('sprt-rules-delete');
  console.log('toast', await page.getByText('linked to schedules').textContent({ timeout: 2000 }).catch(() => 'none'), del);
  // Payees
  await go(page, '/payees');
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: 'Category learning' }).click();
  await page.waitForTimeout(600);
  await shot('sprt-payees-learning');
  await page.getByRole('button', { name: 'Disable category learning' }).click();
  await page.waitForTimeout(800);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  const pboxes = page.locator('input[type=checkbox]');
  await pboxes.nth(1).check(); await pboxes.nth(2).check();
  await page.waitForTimeout(600);
  await shot('sprt-payees-multi');
  // orphaned payees
  await page.evaluate(async () => {
    const b = await import('/src/lib/backend.ts');
    const payees = await b.send('payees-get');
    const other = payees.find(p => !p.transfer_acct);
    const accts = await b.send('accounts-get');
    const pid = await b.send('payee-create', { name: 'Old Coffee Shop' });
    const id = crypto.randomUUID();
    await b.send('transactions-batch-update', { added: [{ id, account: accts[0].id, payee: pid, amount: -500, date: '2026-11-20' }] });
    await new Promise(r => setTimeout(r, 500));
    await b.send('transactions-batch-update', { updated: [{ id, payee: other.id }] });
  });
  await page.waitForTimeout(1500);
  await shot('sprt-merge-unused');
  console.log('errors', JSON.stringify(errors));
};
