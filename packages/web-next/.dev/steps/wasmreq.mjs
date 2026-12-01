import { openDemo } from './lib.mjs';
export default async ({ page, base }) => {
  const reqs = []; const warn = [];
  page.context().on('request', r => { if (/wasm/.test(r.url())) reqs.push(r.url().replace(base, '')); });
  page.on('console', m => { if (/preload/i.test(m.text())) warn.push(m.text().slice(0, 140)); });
  await openDemo(page, base); await page.waitForTimeout(3000);
  console.log('wasm requests', JSON.stringify(reqs)); console.log('preload warnings', JSON.stringify(warn));
};
