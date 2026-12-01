import { openDemo, go } from './lib.mjs';
const T = { timeout: 1500 };
export default async ({ page, shot, base }) => {
  const tag = process.env.TAG ?? 'l';
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  await shot(`am-budget-${tag}`);
  await page.getByRole('button', { name: 'Show spent column' }).click(T);
  await page.waitForTimeout(500);
  await shot(`am-budget-spent-${tag}`);
  await page.getByRole('button', { name: 'Show budgeted column' }).click(T);
  // month notes
  await page.getByRole('button', { name: 'Budget menu' }).click(T);
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Edit notes' }).click(T);
  await page.waitForTimeout(600);
  await page.getByRole('textbox', { name: 'Notes' }).fill('Month note test');
  await shot(`am-monthnotes-${tag}`);
  await page.getByRole('button', { name: 'Save notes' }).click(T);
  await page.waitForTimeout(500);
  // budget a category, undo toast
  await page.getByRole('button', { name: 'Food category' }).click(T);
  await page.waitForTimeout(500);
  for (const k of ['1', '2', '3', '4', '5']) await page.getByRole('button', { name: k, exact: true }).click(T);
  await page.getByRole('button', { name: 'Done' }).click(T);
  await page.waitForTimeout(800);
  await shot(`am-undo-${tag}`);
  await page.getByRole('button', { name: 'Undo' }).click(T).catch(e => console.log('no undo', e.message));
  await page.waitForTimeout(800);
  console.log('food after undo', await page.getByRole('button', { name: 'Food category' }).innerText());
  // free up money: budget Food lower
  await page.getByRole('button', { name: 'Food category' }).click(T);
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: 'Clear' }).click(T);
  for (const k of ['3', '0', '0', '0', '0']) await page.getByRole('button', { name: k, exact: true }).click(T);
  await page.getByRole('button', { name: 'Done' }).click(T);
  await page.waitForTimeout(800);
  // To budget move flow
  const tb = page.getByRole('button', { name: /To Budget|Overbudgeted/ }).first();
  await tb.click(T).catch(() => console.log('no tobudget'));
  await page.waitForTimeout(500);
  await shot(`am-tobudget-${tag}`);
  const mv = page.getByRole('button', { name: /Move to a category|Choose a category/ });
  if (await mv.isVisible().catch(() => false)) {
    await mv.click();
    await page.waitForTimeout(500);
    await page.locator('li button').filter({ hasText: 'General' }).first().click(T).catch(() => console.log('no General'));
    await page.waitForTimeout(500);
    await shot(`am-tobudget-keypad-${tag}`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
  }
  // edit budget group sheet
  await go(page, '/budget/edit');
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: /Usual Expenses options/ }).first().click(T).catch(e => console.log('group btn', e.message));
  await page.waitForTimeout(500);
  await shot(`am-groupsheet-${tag}`);
  await page.keyboard.press('Escape');
  await go(page, '/more');
  await page.waitForTimeout(600);
  await shot(`am-more-${tag}`);
  await go(page, '/tags');
  await page.waitForTimeout(800);
  await shot(`am-tags-${tag}`);
};
