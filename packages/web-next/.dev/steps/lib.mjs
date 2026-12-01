// Shared helpers for e2e/shoot.mjs step scripts.
export async function openDemo(page, base) {
  await page.goto(base);
  const noServer = page.getByRole('button', { name: /Don.t use a server/ });
  const demo = page.getByRole('button', { name: 'View demo' });
  await Promise.race([
    noServer.waitFor({ timeout: 60000 }).catch(() => {}),
    demo.waitFor({ timeout: 60000 }).catch(() => {}),
  ]);
  if (await noServer.isVisible().catch(() => false)) await noServer.click();
  await demo.waitFor({ timeout: 60000 });
  await demo.click();
  // Desktop shows the budget name in the sidebar; mobile has no sidebar, so wait for the budget route.
  await page.waitForURL(/\/budget/, { timeout: 90000 });
  await page.waitForTimeout(1500);
}

export async function go(page, path) {
  await page.evaluate(p => globalThis.__router.navigate({ to: p }), path);
  await page.waitForTimeout(500);
}
