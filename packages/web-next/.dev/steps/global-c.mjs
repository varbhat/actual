export default async ({ page, shot, base }) => {
  await page.goto(base + '/bootstrap');
  await page.waitForTimeout(6000);
  console.log(page.url());
  await page.getByRole('button', { name: 'OpenID' }).click({ timeout: 2000 }).catch(() => {});
  await shot('gc-bootstrap');
};
