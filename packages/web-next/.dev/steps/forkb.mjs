import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  for (let i = 0; i < 3; i++) {
    await go(page, '/budget/edit');
    if (await page.getByText('Edit budget').first().waitFor({ timeout: 8000 }).then(() => true, () => false)) break;
  }
  await page.waitForTimeout(800);
  await shot('fb-edit');
  await page.getByRole('button', { name: 'Add category to Usual Expenses' }).click(); await page.waitForTimeout(400);
  await page.getByPlaceholder('Category name').fill('Pets');
  await page.getByRole('dialog').getByRole('button', { name: 'Add category', exact: true }).click(); await page.waitForTimeout(1200);
  await page.getByRole('button', { name: 'Bills options' }).click(); await page.waitForTimeout(400);
  await shot('fb-groupsheet');
  await page.getByRole('dialog').getByRole('button', { name: 'Add category', exact: true }).click(); await page.waitForTimeout(400);
  await page.getByPlaceholder('Category name').fill('Vet bills');
  await page.getByRole('dialog').getByRole('button', { name: 'Add category', exact: true }).click(); await page.waitForTimeout(1200);
  await page.getByRole('button', { name: 'New category group' }).click(); await page.waitForTimeout(300);
  await page.getByPlaceholder('Category group name').fill('Holidays');
  await page.getByRole('button', { name: 'Add category group' }).click(); await page.waitForTimeout(1200);
  console.log('Pets', await page.getByText('Pets', { exact: true }).count(), 'Vet', await page.getByText('Vet bills', { exact: true }).count(), 'Holidays', await page.getByText('Holidays', { exact: true }).count());
  await page.getByRole('button', { name: /^Pets/ }).click(); await page.waitForTimeout(400);
  await shot('fb-catsheet');
  await page.keyboard.press('Escape');
  await go(page, '/budget'); await page.waitForTimeout(1200);
  await page.getByText('Food', { exact: true }).first().click(); await page.waitForTimeout(800);
  await page.getByRole('button', { name: /Details/ }).click(); await page.waitForTimeout(1500);
  await shot('fb-cat');
  await page.mouse.wheel(0, 700); await page.waitForTimeout(500);
  await shot('fb-cat2');
  console.log('url', page.url());
  console.log('errors', JSON.stringify(errors));
};
