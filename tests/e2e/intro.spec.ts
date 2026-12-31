import { enterDesktop, expect, test, windowOf } from './helpers';

/** Передостанній блок сторінки задає довжину вступу. */
const introHeight = () => [...document.querySelectorAll<HTMLElement>('main > div[aria-hidden]')].at(-2)!.offsetHeight;

test('скрол веде крізь монітор до робочого столу і назад', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-ready] canvas')).toBeVisible({ timeout: 30_000 });
  const height = await page.evaluate(introHeight);
  const start = page.getByRole('button', { name: 'Пуск' });

  await page.evaluate((y) => scrollTo(0, y), height * 0.8);
  await expect(page.getByText('Portfolio Edition').first()).toBeVisible();
  // Далі система завантажується сама: зупинитися на темному екрані не можна.
  await expect(start).toBeVisible();
  await expect(windowOf(page, 'Мій профіль')).toBeVisible();

  await page.getByRole('button', { name: 'На головну сторінку' }).click();
  await expect(start).toBeHidden({ timeout: 10_000 });
  await expect(page.locator('[data-ready] canvas')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Пропустити вступ' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => scrollY), { timeout: 10_000 }).toBeLessThan(5);
});

test('на робочому столі колесо гортає вікно, а сторінка стоїть', async ({ page }) => {
  await enterDesktop(page);
  await page.goto('/#/projects/port');
  const content = windowOf(page, 'Port').getByRole('region');
  await expect(content).toBeVisible();
  await page.waitForTimeout(600);
  const before = await page.evaluate(() => scrollY);
  await content.hover();
  await page.mouse.wheel(0, 300);
  await expect.poll(() => content.evaluate((element) => element.scrollTop)).toBeGreaterThan(200);
  await page.mouse.wheel(0, -200);
  await expect.poll(() => content.evaluate((element) => element.scrollTop)).toBeLessThan(150);
  // Перекручуємо далеко за край в обидва боки: вікно має лишитися тим самим.
  for (const delta of [-2500, -2500, 6000, 6000]) await page.mouse.wheel(0, delta);
  await page.mouse.move(1250, 300);
  await page.mouse.wheel(0, -3000);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => scrollY)).toBe(before);
  await expect(windowOf(page, 'Port')).toBeVisible();
});

test('зміна розміру браузера не викидає з робочого столу', async ({ page }) => {
  await enterDesktop(page);
  await page.setViewportSize({ width: 1500, height: 1000 });
  await page.waitForTimeout(700);
  await expect(page.getByRole('button', { name: 'Пуск' })).toBeVisible();
  expect(await page.evaluate(() => scrollY)).toBe(await page.evaluate(introHeight));
});

test('посилання в шапці відкриває розділ', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Розділи' }).getByRole('link', { name: 'Проєкти' }).click();
  await expect(windowOf(page, 'Мої проєкти')).toBeVisible({ timeout: 15_000 });
  await expect(windowOf(page, 'Мій профіль')).toHaveCount(0);
});

test('Escape пропускає вступ, не чекаючи на сцену', async ({ page }) => {
  await page.route('**/monitor.glb', () => undefined);
  await page.goto('/');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Пуск' })).toBeVisible();
});

test('Enter програє весь вступ', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Пуск' })).toBeVisible({ timeout: 25_000 });
});

test('без WebGL лишається зображення монітора, а сайт працює', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith('webgl') ? null : (original as (...args: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof original;
  });
  await page.goto('/');
  await expect(page.getByAltText(/Старий комп’ютерний монітор/)).toBeVisible();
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
  await page.route('**/monitor.glb', (route) => route.fulfill({ status: 404 }));
  await page.goto('/');
  await expect(page.getByAltText(/Старий комп’ютерний монітор/)).toBeVisible();
  await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Пропустити вступ' }).click();
  await expect(windowOf(page, 'Мій профіль')).toBeVisible();
  await page.close();
});
