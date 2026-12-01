import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  const send = (n, a) => page.evaluate(async ([n, a]) => (await import('/src/lib/backend.ts')).send(n, a), [n, a]);
  const accts = await send('accounts-get');
  const boa = accts.find(a => a.name === 'Bank of America').id;
  const ally = accts.find(a => a.name === 'Ally Savings').id;
  const payees = await send('payees-get');
  const toAlly = payees.find(p => p.transfer_acct === ally).id;
  const cats = (await send('get-categories')).list;
  const cat = cats.find(c => !c.is_income).id;
  const today = '2026-12-03';
  // Broken split: parent -100, one line of -80.
  await send('transactions-batch-update', { added: [
    { id: 'brokenparent', account: boa, date: today, amount: -10000, is_parent: true, payee: payees.find(p => !p.transfer_acct).id },
    { id: 'brokenchild', account: boa, date: today, amount: -8000, is_child: true, parent_id: 'brokenparent', category: cat },
  ] });
  // Budget transfer that carries a category.
  await send('transactions-batch-update', { added: [{ id: 'xfer1', account: boa, date: today, amount: -2500, payee: toAlly }] });
  await send('transactions-batch-update', { updated: [{ id: 'xfer1', category: cat }], runTransfers: false });
  await page.getByText('Bank of America').first().click(); await page.waitForTimeout(2500);
  const rows = await page.locator('[role=row]').allInnerTexts();
  console.log(JSON.stringify(rows.filter(r => r.includes('12/03/2026') || r.includes('Amount left') || r.includes('Repair')).map(s => s.replace(/\s+/g, ' '))));
  await shot('regr-flags-1');
  await page.getByText('Amount left').first().click(); await page.waitForTimeout(600);
  await shot('regr-flags-edit');
  await page.keyboard.press('Escape');
  await page.getByText('Vanguard 401k').first().click(); await page.waitForTimeout(2500);
  const v = await page.locator('[role=row]').allInnerTexts();
  console.log('vanguard', JSON.stringify(v.slice(1, 4).map(s => s.replace(/\s+/g, ' '))));
  await shot('regr-flags-off');
  console.log('errors', JSON.stringify(errors));
};
