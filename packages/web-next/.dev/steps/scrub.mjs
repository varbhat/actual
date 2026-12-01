import { openDemo, go } from './lib.mjs';
// Simulates a finger drag across the net worth chart with CDP touch events.
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  console.log('at', page.url());
  await go(page, '/reports/net-worth'); await page.waitForTimeout(3000);
  const chart = page.locator('.chart-scrub').first();
  await chart.scrollIntoViewIfNeeded();
  const box = await chart.boundingBox();
  const cdp = await page.context().newCDPSession(page);
  const y = box.y + box.height * 0.45;
  const touch = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const scrollBefore = await page.evaluate(() => document.scrollingElement.scrollTop);
  await touch('touchStart', box.x + 40);
  const seen = [];
  for (let i = 1; i <= 10; i++) {
    await touch('touchMove', box.x + 40 + i * (box.width - 80) / 10);
    await page.waitForTimeout(120);
    const tip = await page.locator('.ts-chart-tooltip__title').first().innerText({ timeout: 300 }).catch(() => '');
    seen.push(tip.split('\n')[0]);
    if (i === 5) await shot('scrub-mid');
  }
  await touch('touchEnd');
  console.log('tooltip headers while dragging:', JSON.stringify([...new Set(seen)]));
  console.log('page scrolled:', scrollBefore !== await page.evaluate(() => document.scrollingElement.scrollTop));
  const total = () => page.evaluate(() => [...document.querySelectorAll('*')].map(e => e.scrollTop).reduce((a, b) => a + b, 0));
  const swipe = async (x, y0) => {
    const t = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    await t('touchStart', y0);
    for (let i = 1; i <= 12; i++) { await t('touchMove', y0 - i * 20); await page.waitForTimeout(16); }
    await t('touchEnd');
    await page.waitForTimeout(600);
  };
  let b = await total();
  await swipe(box.x + box.width / 2, box.y + box.height * 0.8);
  console.log('vertical swipe on chart scrolled:', (await total()) > b);
  await page.evaluate(() => document.querySelectorAll('*').forEach(e => { e.scrollTop = 0; }));
  b = await total();
  await swipe(195, Math.min(780, box.y + box.height + 40));
  console.log('control swipe scrolled:', (await total()) > b);
  console.log('errors', JSON.stringify(errors));
};
