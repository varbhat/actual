import { openDemo } from './lib.mjs';
export default async ({ page, base }) => {
  await openDemo(page, base);
  await page.getByText('More', { exact: true }).last().click(); await page.waitForTimeout(1500);
  const info = await page.evaluate(() => {
    const r = document.querySelector('[aria-label="Theme"]');
    const ctl = r.querySelector('.relative.z-\\[1\\]');
    const lbl = ctl?.querySelector('label');
    return { root: r.outerHTML.slice(0, 400), rootStyle: getComputedStyle(r).padding, ind: r.querySelector('.absolute')?.getAttribute('style'), ctlTop: ctl?.offsetTop, ctlH: ctl?.offsetHeight, lblH: lbl?.offsetHeight };
  });
  console.log(JSON.stringify(info));
};
