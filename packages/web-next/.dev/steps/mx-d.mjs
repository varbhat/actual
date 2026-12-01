import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  const tag = process.env.TAG ?? 'd';
  await page.waitForTimeout(1500);
  await page.mouse.click(700, 400);
  await page.keyboard.press('Control+k');
  await page.waitForTimeout(400);
  await page.mouse.click(1300, 800);
  await page.waitForTimeout(400);
  console.log('cmd open after outside click', await page.getByPlaceholder(/Search Demo/).count());
  await page.keyboard.press('Control+k');
  await page.waitForTimeout(400);
  await shot(`mx-cmd-${tag}`);
  await page.keyboard.press('Escape');
  // Dialog overlay click (existing Dialog primitive) — informational
  await go(page, '/accounts');
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: /Add transaction/i }).first().click();
  await page.waitForTimeout(500);
  await page.getByRole('textbox', { name: 'Date' }).first().click();
  await page.waitForTimeout(400);
  await shot(`mx-date-open-${tag}`);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  // Import dialog
  await go(page, '/accounts');
  await page.waitForTimeout(600);
  await page.getByText('Bank of America').first().click();
  await page.waitForTimeout(1200);
  const imp = page.getByRole('button', { name: /^Import/ }).first();
  if (await imp.isVisible({ timeout: 1000 }).catch(() => false)) await imp.click();
  else {
    await page.getByRole('button', { name: /more|menu|actions/i }).first().click().catch(() => {});
    await page.getByRole('menuitem', { name: /Import/ }).first().click({ timeout: 2000 }).catch(e => console.log('no import item'));
  }
  await page.waitForTimeout(600);
  await shot(`mx-import-${tag}`);
  const input = page.locator('input[type=file]');
  console.log('file inputs', await input.count());
  if (await input.count()) {
    await input.first().setInputFiles({ name: 'bank.qif', mimeType: 'application/octet-stream', buffer: Buffer.from('!Type:Bank\nD12/01/2026\nT-12.34\nPCoffee Shop\n^\n') });
    await page.waitForTimeout(2500);
    await shot(`mx-import-parsed-${tag}`);
    console.log('parsed text', (await page.getByText(/will be imported/).first().textContent().catch(() => 'none')));
  }
};
