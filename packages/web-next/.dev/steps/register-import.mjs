import { openDemo } from './lib.mjs';

export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.locator('a[href^="/accounts/"]').filter({ hasText: 'Bank of America' }).first().click();
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: 'Import' }).first().click();
  await page.waitForTimeout(500);
  await shot('import-options');
  const csv = 'Date,Payee,Amount\n2026-01-05,Alpha,-10.00\n2026-02-05,Beta,25.50\n2026-03-05,Gamma,-3.00\nTOTAL,,12.50\n';
  page.once('filechooser', fc =>
    fc.setFiles({ name: 'test.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) }),
  );
  await page.getByRole('spinbutton').nth(1).fill('1');
  await page.getByRole('button', { name: 'Choose file' }).click();
  await page.waitForTimeout(2500);
  await page.locator('input[type=date]').last().fill('2026-02-01');
  await page.getByPlaceholder('1').fill('2');
  await page.waitForTimeout(800);
  await shot('import-preview');
};
