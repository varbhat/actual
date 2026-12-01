import { openDemo, go } from './lib.mjs';
const P = process.env.P ?? 's2';
export default async ({ page, shot, base }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router && globalThis.__send, null, { timeout: 60000 });
  const id = await page.evaluate(async () => {
    const r = await globalThis.__send('query', { table: 'dashboard', filterExpressions: [{ type: 'summary-card' }], selectExpressions: ['id'], groupExpressions: [], orderExpressions: [], calculation: false, rawMode: false, withDead: false, validateRefs: true, limit: null, offset: null });
    return r.data[0].id;
  });
  await go(page, '/reports');
  await page.waitForTimeout(2500);
  await shot(`${P}-dash1`);
  const scroller = page.locator('.overflow-y-auto').first();
  await page.mouse.move(800, 500);
  await page.mouse.wheel(0, 700); await page.waitForTimeout(800);
  await shot(`${P}-dash2`);
  await page.mouse.wheel(0, 900); await page.waitForTimeout(800);
  await shot(`${P}-dash3`);
  await go(page, `/reports/summary?widget=${id}`);
  await page.waitForTimeout(2500);
  await shot(`${P}-sum`);
  const sel = page.getByRole('combobox', { name: 'Show as' });
  await sel.selectOption('avgPerYear'); await page.waitForTimeout(1200);
  await shot(`${P}-avgPerYear`);
  await page.getByRole('button', { name: /^Live$/ }).click(); await page.waitForTimeout(600);
  await shot(`${P}-static`);
  if (!process.env.SKIPMORE) {
    await go(page, '/reports/age-of-money'); await page.waitForTimeout(2500); await shot(`${P}-aom`);
    await go(page, '/reports/calendar'); await page.waitForTimeout(2500); await shot(`${P}-cal`);
    await go(page, '/reports/cash-flow'); await page.waitForTimeout(2500); await shot(`${P}-cf`);
  }
  console.log('errors', JSON.stringify(errors));
};
