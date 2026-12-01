import { openDemo } from './lib.mjs';
export default async ({ page, shot, base }) => {
  await page.goto(base);
  await page.evaluate(() => localStorage.removeItem('tour.introSeen'));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.getByText('Bank of America').first().click(); await page.waitForTimeout(2000);
  await page.mouse.move(900, 600);
  const n = () => page.evaluate(() => [document.querySelectorAll('[data-selection-bar]').length, document.body.innerText.includes('New here?')]);
  console.log('start', await n());
  await page.mouse.click(278, 430); await page.waitForTimeout(800);
  console.log('selected', await n());
  await shot('s-tour-selected');
  await page.mouse.click(278, 430); await page.waitForTimeout(1500);
  console.log('unselected', await n());
  await shot('s-tour-back');
};
