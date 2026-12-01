import { openDemo, go } from './lib.mjs';
export default async ({ page, base }) => {
  page.on('pageerror', e => console.log('PAGEERR', e.message.slice(0, 300)));
  await openDemo(page, base);
  await go(page, '/budget/edit'); await page.waitForTimeout(2000);
  console.log('url', page.url(), 'heading', await page.getByText('Edit budget').count());
};
