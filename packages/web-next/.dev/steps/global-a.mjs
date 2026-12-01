import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  // Settings: hidden pages + storage engine
  await go(page, '/settings');
  await page.waitForTimeout(1000);
  await page.locator('#hidden-pages').scrollIntoViewIfNeeded();
  await shot('ga-hidden-pages');
  console.log('hidden links', await page.locator('#hidden-pages a').allInnerTexts());
  await page.locator('#storage').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await shot('ga-storage');
  console.log('storage', await page.locator('#storage').innerText());
  // Shortcuts search
  await page.keyboard.press('Escape');
  await page.locator('body').click({ position: { x: 5, y: 5 } }).catch(() => {});
  await page.keyboard.press('?');
  await page.waitForTimeout(500);
  await page.getByPlaceholder('Search shortcuts').fill('month');
  await page.waitForTimeout(300);
  await shot('ga-shortcuts');
  await page.keyboard.press('Escape');
  // Backups dialog via global dialog store
  await page.evaluate(async () => {
    const m = await import('/src/lib/globalDialogs.ts');
    const prefs = await (await import('/src/lib/backend.ts')).send('load-prefs');
    m.openGlobalDialog({ name: 'load-backup', budgetId: prefs.id });
  });
  await page.waitForTimeout(800);
  await shot('ga-backups');
  await page.getByRole('button', { name: 'Back up now' }).click();
  await page.waitForTimeout(1500);
  await shot('ga-backups-after');
  await page.keyboard.press('Escape');
  // Out-of-sync migrations dialog
  await page.evaluate(async () => {
    const m = await import('/src/lib/globalDialogs.ts');
    m.openGlobalDialog({ name: 'out-of-sync-migrations' });
  });
  await page.waitForTimeout(500);
  await shot('ga-oosm');
  await page.keyboard.press('Escape');
  await page.evaluate(async () => {
    const m = await import('/src/lib/globalDialogs.ts');
    m.openGlobalDialog({ name: 'fix-encryption-key', hasExistingKey: false });
  });
  await page.waitForTimeout(500);
  await shot('ga-fixkey');
  await page.keyboard.press('Escape');
  // theme-color follows theme
  console.log('meta light', await page.evaluate(() => [...document.querySelectorAll('meta[name=theme-color]')].map(m => m.content)));
  await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
  await page.waitForTimeout(300);
  console.log('meta dark', await page.evaluate(() => [...document.querySelectorAll('meta[name=theme-color]')].map(m => m.content)));
  // Server-error toast
  await page.evaluate(async () => {
    const c = await import('/@fs/app/packages/loot-core/src/platform/client/connection/index.ts').catch(() => null);
    console.log(!!c);
  });
};
