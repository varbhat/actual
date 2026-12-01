export default async ({ page, shot, base }) => {
  const t0 = Date.now();
  await page.goto(base, { waitUntil: 'commit' });
  for (const ms of [150, 400, 900]) {
    await page.waitForTimeout(Math.max(0, ms - (Date.now() - t0)));
    const splash = await page.locator('#splash').count();
    console.log(ms + 'ms splash visible:', splash > 0);
    if (ms === 400) await shot('splash');
  }
};
