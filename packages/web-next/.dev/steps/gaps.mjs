import { openDemo } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  const narrow = (page.viewportSize()?.width ?? 1440) < 700;
  if (narrow) {
    await page.getByText('Accounts', { exact: true }).last().click(); await page.waitForTimeout(1500);
    await page.getByText('Bank of America').first().click(); await page.waitForTimeout(2000);
    await page.locator('main [role=button], main button').filter({ hasText: /Kroger|Publix|Online store|Deposit|Home Depot|Movies/ }).first().click(); await page.waitForTimeout(2000);
    await shot('gap-m-edit');
    console.log('errors', JSON.stringify(errors)); return;
  }
  await page.getByText('Bank of America').first().click(); await page.mouse.move(900, 860); await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Reconcile' }).click(); await page.waitForTimeout(800); await shot('gap-reconcile');
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  await page.getByRole('button', { name: /More actions|Account menu|actions/i }).first().click().catch(() => {}); await page.waitForTimeout(800); await shot('gap-accountmenu');
  await page.keyboard.press('Escape');
  await page.getByText('Ally Savings').first().click({ button: 'right' }); await page.waitForTimeout(800); await shot('gap-sidebar-ctx');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Import' }).first().click(); await page.waitForTimeout(800);
  await page.locator('input[type=file]').first().setInputFiles({ name: 'bank.csv', mimeType: 'text/csv', buffer: Buffer.from('Date,Description,Amount\n2026-11-20,Coffee,-12.50\n2026-11-21,Salary,100\n') });
  await page.waitForTimeout(2500); await shot('gap-import-preview');
  console.log('errors', JSON.stringify(errors));
};
