import { openDemo, go } from './lib.mjs';
export default async ({ page, shot, base }) => {
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  const tag = process.env.TAG ?? 'd';
  await page.waitForTimeout(1500);
  // Months toggle
  const seg = page.getByRole('radio', { name: '2' });
  console.log('seg radios', await page.getByRole('radio').count());
  await page.locator('label').filter({ hasText: /^2$/ }).first().click();
  await page.waitForTimeout(800);
  await shot(`mx-months-${tag}`);
  await page.locator('label').filter({ hasText: /^1$/ }).first().click();
  await page.waitForTimeout(500);
  // Tooltip on sidebar collapse button
  await page.getByRole('button', { name: 'Collapse sidebar' }).hover();
  await page.waitForTimeout(900);
  await shot(`mx-tooltip-${tag}`);
  // Command bar
  await page.mouse.click(700, 400);
  await page.keyboard.press('Control+k');
  await page.waitForTimeout(500);
  await shot(`mx-cmd-${tag}`);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  // Context menu on sidebar account
  await page.getByText('Ally Savings').first().click({ button: 'right' });
  await page.waitForTimeout(400);
  await shot(`mx-ctx-side-${tag}`);
  console.log('menu items', await page.getByRole('menuitem').count());
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  console.log('menu items after esc', await page.getByRole('menuitem').count());
  // Context menu in register
  await go(page, '/accounts');
  await page.waitForTimeout(1500);
  const row = page.getByText('Kroger').first();
  const box = await row.boundingBox();
  await row.click({ button: 'right' });
  await page.waitForTimeout(400);
  await shot(`mx-ctx-reg-${tag}`);
  const items = page.getByRole('menuitem');
  console.log('reg menu', await items.count(), box && Math.round(box.y));
  const mbox = await page.getByRole('menu').boundingBox().catch(() => null);
  console.log('menu box', mbox && [Math.round(mbox.x), Math.round(mbox.y)]);
  await page.mouse.click(1300, 60);
  await page.waitForTimeout(300);
  console.log('after outside click', await items.count());
  // Import dialog dropzone
  await go(page, '/accounts');
  await page.waitForTimeout(800);
};
