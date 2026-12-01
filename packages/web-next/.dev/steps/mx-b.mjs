import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  const tag = process.env.TAG ?? 'd';
  if (!process.env.TOUCH) {
    await page.keyboard.press('Control+k');
    await page.waitForTimeout(400);
    await shot(`mx-cmd-${tag}`);
    await page.keyboard.press('Escape');
  }
  await go(page, '/accounts');
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: /Add transaction/i }).first().click();
  await page.waitForTimeout(600);
  const date = page.getByRole('textbox', { name: 'Date' }).first();
  console.log('date count', await page.getByLabel('Date').count(), 'value', await date.inputValue().catch(e => e.message));
  await date.click();
  await page.waitForTimeout(400);
  await shot(`mx-date-open-${tag}`);
  await date.fill('');
  await date.pressSequentially('3/4/2026');
  await page.waitForTimeout(200);
  await page.keyboard.press('Tab');
  await page.waitForTimeout(300);
  console.log('after typing', await date.inputValue());
  await date.click();
  await page.waitForTimeout(300);
  await page.locator('[data-dates-dropdown] button').filter({ hasText: /^10$/ }).first().click().catch(e => console.log('day click', e.message.split('\n')[0]));
  await page.waitForTimeout(300);
  console.log('after pick', await date.inputValue());
  await shot(`mx-date-after-${tag}`);
};
