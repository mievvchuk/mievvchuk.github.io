import { enterDesktop, expect, test, windowOf } from './helpers';

/** Останні два блоки сторінки задають довжину вступу та екскурсії. */
const introHeight = () => [...document.querySelectorAll<HTMLElement>('main > div[aria-hidden]')].at(-2)!.offsetHeight;

test('скрол веде крізь монітор до робочого столу і назад', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-ready] canvas')).toBeVisible({ timeout: 30_000 });
  const height = await page.evaluate(introHeight);
  const start = page.getByRole('button', { name: 'Пуск' });

  await page.evaluate((y) => scrollTo(0, y), height * 0.84);
  await expect(page.getByText('Portfolio Edition').first()).toBeVisible();
  await expect(start).toBeHidden();
  await page.evaluate((y) => scrollTo(0, y), height + 4);
  await expect(start).toBeVisible();
  await expect(windowOf(page, 'Мій профіль')).toBeVisible();

  await page.evaluate(() => scrollTo(0, 0));
  await expect(start).toBeHidden();
  await expect(page.locator('[data-ready] canvas')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Пропустити вступ' })).toBeVisible();
});

test('Escape пропускає вступ, не чекаючи на сцену', async ({ page }) => {
  await page.route('**/room.glb', () => undefined);
  await page.goto('/');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Пуск' })).toBeVisible();
});

test('Enter програє весь вступ', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Пуск' })).toBeVisible({ timeout: 25_000 });
});

test('без WebGL лишається зображення кімнати, а сайт працює', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith('webgl') ? null : (original as (...args: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof original;
  });
  await page.goto('/');
  await expect(page.getByAltText(/Старий комп’ютер/)).toBeVisible();
  await expect(page.locator('main canvas')).toHaveCount(0);
  await page.getByRole('button', { name: 'Пропустити вступ' }).click();
  await expect(windowOf(page, 'Мій профіль')).toBeVisible();
});

test('зменшена анімація: без 3D і плавного скролу', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await enterDesktop(page);
  await expect(page.locator('main canvas')).toHaveCount(0);
});

test('пошкоджена модель не ламає сторінку', async ({ browser }) => {
  // Помилка мережі тут очікувана, тому сторінку відкрито без загальної перевірки консолі.
  const page = await browser.newPage();
  await page.route('**/room.glb', (route) => route.fulfill({ status: 404 }));
  await page.goto('/');
  await expect(page.getByAltText(/Старий комп’ютер/)).toBeVisible();
  await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Пропустити вступ' }).click();
  await expect(windowOf(page, 'Мій профіль')).toBeVisible();
  await page.close();
});
