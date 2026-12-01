export const P = process.env.P ?? 'v';
export function mk(page, shot) {
  const s = async n => shot(`visual-${P}-${n}`);
  const safe = async (n, fn) => {
    try { await fn(); } catch (e) { console.log('FAIL', n, e.message.split('\n')[0]); await s(n + '-ERR').catch(() => {}); }
  };
  const esc = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(250); };
  const nav = async (a, b) => { const path = typeof a === "string" ? a : b;
    await page.waitForFunction(() => globalThis.__router, null, { timeout: 30000 });
    await page.evaluate(p => { globalThis.__router.navigate({ to: p }); }, path);
    await page.waitForTimeout(1500);
  };
  return { s, safe, esc, nav };
}
