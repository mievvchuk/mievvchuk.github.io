import { expect, test, windowOf } from './helpers';

test('пряме посилання відкриває проєкт без вступу', async ({ page }) => {
  await page.goto('/#/projects/glide');
  const win = windowOf(page, 'Glide Browser');
  await expect(win).toBeVisible();
  await expect(win.getByRole('img').first()).toBeVisible();
  await win.getByRole('button', { name: 'Наступний скриншот' }).click();
  await expect(win).toContainText('2 з 3');
});

test('сторінка резюме читається без JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/cv/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Михайло Євчук');
  await expect(page.getByText('Portune').first()).toBeVisible();
  await context.close();
});

test('метадані, карта сайту та картка для соцмереж на місці', async ({ page, request }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Михайло Євчук/);
  const image = await page.locator('meta[property="og:image"]').getAttribute('content');
  for (const path of ['/robots.txt', '/sitemap.xml', '/favicon.svg', new URL(image!).pathname]) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
});
