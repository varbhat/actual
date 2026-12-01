import { openDemo } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.getByText('Bank of America').first().click(); await page.mouse.move(900, 860); await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Import' }).first().click(); await page.waitForTimeout(800);
  const qif = '!Type:Bank\nD25.11.2026\nT-12.34\nPCoffee Shop\nMlatte\n^\nD03.11.2026\nT100.00\nPEmployer\n^\n';
  await page.locator('input[type=file]').first().setInputFiles({ name: 'bank.qif', mimeType: 'text/plain', buffer: Buffer.from(qif) });
  await page.waitForTimeout(2500);
  await shot('regr-qif-1');
  console.log(await page.locator('[role=dialog]').innerText());
  const flip = page.getByLabel('Flip amount');
  if (await flip.isVisible({ timeout: 1000 }).catch(() => false)) {
    await page.getByLabel('Date format').selectOption({ label: 'DD MM YYYY' }).catch(e => console.log('sel', e.message));
    await flip.check(); await page.waitForTimeout(800);
    await shot('regr-qif-2');
    console.log('AFTER', await page.locator('[role=dialog]').innerText());
    await page.getByLabel('Date format').selectOption('mm dd yyyy'); await page.waitForTimeout(400);
    console.log('BAD', (await page.locator('[role=dialog]').innerText()).match(/\d+ dates[^\n]*/)?.[0]);
    await page.getByLabel('Date format').selectOption('dd mm yyyy');
    await page.getByLabel('Swap payee and memo').check(); await page.waitForTimeout(1200);
    console.log('SWAP', (await page.locator('[role=dialog] table').innerText()));
    await page.getByRole('button', { name: /^Import \d+ transactions/ }).click(); await page.waitForTimeout(1500); console.log('TOAST', (await page.locator('body').innerText()).match(/Imported[^\n]*/)?.[0]);
    await page.getByRole('button', { name: 'Import' }).first().click(); await page.waitForTimeout(800);
    await page.locator('input[type=file]').first().setInputFiles({ name: 'bank.qif', mimeType: 'text/plain', buffer: Buffer.from(qif) });
    await page.waitForTimeout(2500);
    console.log('REMEMBERED date=', await page.getByLabel('Date format').inputValue(), 'flip=', await page.getByLabel('Flip amount').isChecked(), 'swap=', await page.getByLabel('Swap payee and memo').isChecked());
    await page.waitForTimeout(3000); await shot('regr-qif-3'); console.log('ROWS', await page.locator('[role=dialog] table').innerText());
  }
  console.log('errors', JSON.stringify(errors));
};
