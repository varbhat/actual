import { openDemo } from './lib.mjs';

export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  // sidebar context menu on an account
  const acct = page.locator('a[href^="/accounts/"]').filter({ hasText: 'Bank of America' }).first();
  await acct.click({ button: 'right' });
  await page.waitForTimeout(300);
  await shot('sb-account-menu');
  await page.keyboard.press('Escape');
  await page.mouse.click(700, 50);
  // group header context menu (if any groups exist)
  await acct.click();
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: 'Reconcile' }).click();
  await page.getByRole('button', { name: 'Yes' }).click();
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Done reconciling' }).click();
  await page.waitForTimeout(1500);
  await shot('recon-locked');
  // click the lock on the first row
  await page.getByRole('button', { name: 'Reconciled (click to unlock)' }).first().click();
  await page.waitForTimeout(400);
  await shot('recon-unlock-dialog');
  await page.getByRole('button', { name: 'Cancel' }).click();
  // edit a reconciled transaction amount
  const row = page.locator('[role=row][aria-selected]').first();
  await row.click();
  await row.click();
  await page.waitForTimeout(400);
  await page.getByRole('textbox', { name: 'Payment' }).fill('999');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.waitForTimeout(500);
  await shot('recon-edit-dialog');
  await page.getByRole('button', { name: 'Cancel' }).last().click();
  await page.keyboard.press('Escape');
  // payee picker suggestions
  await page.getByRole('button', { name: 'Add transaction' }).click();
  await page.waitForTimeout(400);
  await page.getByRole('combobox', { name: 'Payee' }).or(page.getByLabel('Payee')).first().click();
  await page.waitForTimeout(400);
  await shot('payee-suggested');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  // collapse splits
  await page.getByRole('button', { name: 'View' }).click();
  await page.getByText('Collapse split transactions').click();
  await page.mouse.click(700, 50);
  await page.waitForTimeout(600);
  await shot('splits-collapsed');
  await page.getByRole('button', { name: 'Expand split' }).first().click({ timeout: 2000 }).catch(() => {});
  await page.waitForTimeout(400);
  await shot('splits-one-expanded');
};
