import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.getByRole('row').filter({ hasText: /^Food/ }).first().click();
  await page.waitForTimeout(1000);
  await page.getByRole('button', { name: 'Edit notes' }).first().click();
  await page.getByPlaceholder('Notes (Markdown supported)').fill('**Groceries** only\nline two\n- milk\n- [link](https://example.com)');
  await page.getByRole('button', { name: 'Save' }).click();
  await page.waitForTimeout(1200);
  const card = page.getByRole('button', { name: 'Edit notes' }).first();
  console.log('html:', (await card.innerHTML()).replace(/class="[^"]*"/g, '').slice(0, 300));
  await card.screenshot({ path: '.dev/shots/budget-notes.png' }).catch(() => {});
  console.log('errors', JSON.stringify(errors));
};
