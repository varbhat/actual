export default async ({ page, base }) => {
  await page.addInitScript(() => {
    window.addEventListener('unhandledrejection', e => console.log('REJ', JSON.stringify(e.reason), String(e.reason?.stack ?? '')));
    window.addEventListener('error', e => console.log('ERR', JSON.stringify(e.error), String(e.error?.stack ?? '')));
  });
  page.on('console', m => console.log(m.type(), m.text().slice(0, 300)));
  await page.goto(base); await page.waitForTimeout(8000);
  console.log('url', page.url());
};
