import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  const tag = process.env.TAG ?? 'd';
  // Toasts
  await page.evaluate(async () => {
    const m = await import('/src/components/ui/Toast.tsx');
    m.toast('Plain info toast');
    m.toast('Saved 3 transactions', { tone: 'success', action: { label: 'Undo', run: () => { globalThis.__undone = true; } } });
    m.toast('Something failed\nsecond line', { tone: 'error', title: 'Sync error', sticky: true, id: 'err' });
    m.toast('Replaced error', { tone: 'warning', sticky: true, id: 'err' });
  });
  await page.waitForTimeout(600);
  await shot(`mx-toast-${tag}`);
  const n = await page.locator('[role=status],[role=alert]').filter({ hasText: /toast|Saved|Replaced|failed/ }).count();
  console.log('toasts visible', n);
  await page.locator('[id^=toast-]').getByRole('button', { name: 'Undo' }).click();
  console.log('undone', await page.evaluate(() => globalThis.__undone));
  await page.evaluate(async () => {
    const m = await import('/src/components/ui/Toast.tsx');
    m.dismissToast('err');
  });
  await page.waitForTimeout(600);
  console.log('after dismiss', await page.getByText('Replaced error').count());
  // Command bar
  if (!process.env.TOUCH) {
    await page.keyboard.press('Control+k');
    await page.waitForTimeout(500);
    await shot(`mx-cmd-${tag}`);
    await page.keyboard.type('rep');
    await page.waitForTimeout(300);
    await shot(`mx-cmd-q-${tag}`);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(800);
    console.log('url after cmd', page.url());
    await page.keyboard.press('Control+k');
    await page.waitForTimeout(300);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(800);
    console.log('url after empty enter', page.url());
  }
};
