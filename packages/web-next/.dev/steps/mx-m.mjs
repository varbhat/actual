import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  const tag = process.env.TAG ?? 'm';
  await page.waitForTimeout(1500);
  await page.getByText('Food', { exact: true }).first().click();
  await page.waitForTimeout(700);
  await shot(`mx-sheet-${tag}`);
  console.log('dialogs', await page.getByRole('dialog').count());
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  console.log('dialogs after esc', await page.getByRole('dialog').count());
  // overlay tap closes
  await page.getByText('Food', { exact: true }).first().click();
  await page.waitForTimeout(600);
  await page.mouse.click(195, 60);
  await page.waitForTimeout(500);
  console.log('dialogs after overlay tap', await page.getByRole('dialog').count());
  await page.evaluate(async () => {
    const m = await import('/src/components/ui/Toast.tsx');
    m.toast('Transaction deleted', { action: { label: 'Undo', run: () => {} } });
  });
  await page.waitForTimeout(500);
  await shot(`mx-toast-${tag}`);
  // transaction editor date (native on touch)
  await go(page, '/transactions/new');
  await page.waitForTimeout(1200);
  const dt = page.locator('input[type=date]');
  console.log('native date inputs', await dt.count(), 'mantine', await page.locator('[data-dates-input]').count());
  await shot(`mx-editor-${tag}`);
};
