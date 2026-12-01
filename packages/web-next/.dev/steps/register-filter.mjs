import { openDemo } from './lib.mjs';

export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.locator('a[href^="/accounts/"]').filter({ hasText: 'Bank of America' }).first().click();
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: 'Filter' }).first().click();
  await page.getByRole('combobox', { name: 'Field' }).selectOption('amount');
  await page.getByRole('combobox', { name: 'Compare by' }).selectOption('outflow');
  await page.getByRole('combobox', { name: 'Operator' }).selectOption('gt');
  const amt = page.locator('input[inputmode=decimal]').last();
  await amt.fill('50');
  await amt.blur();
  await shot('filter-outflow-editor');
  await page.getByRole('button', { name: 'Apply' }).click();
  await page.waitForTimeout(1500);
  await shot('filter-outflow');
  await page.getByRole('button', { name: 'Remove filter' }).click();
  await page.getByRole('button', { name: 'Filter' }).first().click();
  await page.getByRole('combobox', { name: 'Field' }).selectOption('date');
  await page.getByRole('combobox', { name: 'Compare by' }).selectOption('month');
  await page.getByLabel('Month').fill('2026-10');
  await page.getByRole('button', { name: 'Apply' }).click();
  await page.waitForTimeout(1500);
  await shot('filter-month');
};
