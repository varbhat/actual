import { openDemo } from './lib.mjs';
const P = process.env.PFX || 'fv';
export default async ({ page, shot, base }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });
  await openDemo(page, base);
  await page.waitForFunction(() => globalThis.__router, null, { timeout: 60000 });
  await page.getByRole('link', { name: 'Reports' }).first().click(); await page.waitForTimeout(4000);
  await page.getByRole('button', { name: 'Add widget' }).click();
  await page.getByRole('menuitem', { name: 'Formula card' }).click();
  await page.waitForTimeout(2500);
  const card = page.getByText('6.00').last();
  await card.scrollIntoViewIfNeeded({ timeout: 3000 }).catch(e => console.log('nocard', e.message));
  await page.waitForTimeout(800);
  await shot(P + '-dash');
  await card.click({ timeout: 3000 }).catch(e => console.log('click', e.message));
  await page.waitForTimeout(4000);
  await shot(P + '-page');
  // add a query
  await page.getByLabel('New query name').fill('food').catch(e => console.log('q', e.message));
  await page.getByRole('button', { name: 'Add query' }).click().catch(e => console.log('q2', e.message));
  await page.waitForTimeout(800);
  const ed = page.locator('.cm-content').first();
  await ed.click(); await page.keyboard.press('Control+a'); await page.keyboard.press('Backspace');
  await page.keyboard.type('=QUERY("food") + BUDGET_QUERY("spent", "', { delay: 10 });
  await page.waitForTimeout(800);
  await shot(P + '-autocomplete');
  await page.keyboard.press('Escape');
  await page.keyboard.type('", "2026-01", "2026-03") / SU', { delay: 10 });
  await page.waitForTimeout(800);
  await shot(P + '-autocomplete2');
  await page.keyboard.press('Tab');
  await page.keyboard.type('1, 2)');
  await page.waitForTimeout(2000);
  await shot(P + '-typed');
  // click dimension badge
  const badge = page.locator('.cm-content span[title="spent"]').first();
  if (await badge.isVisible({ timeout: 1000 }).catch(() => false)) {
    await badge.click(); await page.waitForTimeout(500); await shot(P + '-badge');
    await page.getByRole('menuitemcheckbox', { name: 'budgeted' }).click().catch(e => console.log('b', e.message));
    await page.waitForTimeout(800);
  } else console.log('no badge');
  const tf = page.locator('.cm-content span[title="2026-01"]').first();
  if (await tf.isVisible({ timeout: 1000 }).catch(() => false)) {
    await tf.click(); await page.waitForTimeout(500); await shot(P + '-badge-month');
    await page.keyboard.press('Escape');
  } else console.log('no tf badge');
  console.log('doc', await page.locator('.cm-content').first().innerText());
  // hover
  await page.mouse.move(0, 0);
  const qword = page.locator('.cm-content').first().getByText('QUERY', { exact: true }).first();
  await qword.hover().catch(e => console.log('hv', e.message)); await page.waitForTimeout(1200);
  await shot(P + '-hover');
  // colour formula
  const ced = page.locator('.cm-content').nth(1);
  await ced.click(); await page.keyboard.type('=IF(RESULT < 0, theme_numberNegative, theme_numberPositive)');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(1500);
  await page.mouse.click(5, 5);
  await shot(P + '-final');
  await page.evaluate(() => document.documentElement.dataset.theme = 'dark'); await page.waitForTimeout(800);
  await shot(P + '-final-dark');
  await page.evaluate(() => document.documentElement.dataset.theme = 'light');
  await page.getByRole('button', { name: 'Save widget' }).click().catch(e => console.log('save', e.message));
  await page.waitForTimeout(1000);
  await page.getByRole('link', { name: 'Reports' }).first().click(); await page.waitForTimeout(4000);
  const c2 = page.getByText('Formula', { exact: true }).last();
  await c2.scrollIntoViewIfNeeded().catch(() => {}); await page.waitForTimeout(1500);
  await shot(P + '-dash-after');
  console.log('errors', JSON.stringify(errors));
};
