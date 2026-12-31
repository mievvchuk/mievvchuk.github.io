import { enterDesktop, expect, noSidewaysScroll, settledBox, shortcut, test, windowOf } from './helpers';

test('вікна займають екран і відкриваються одним дотиком', async ({ page }) => {
  await enterDesktop(page);
  await windowOf(page, 'Мій профіль').getByRole('button', { name: /^Закрити/ }).tap();
  const { width, height } = page.viewportSize()!;
  for (const title of ['Мої проєкти', 'Технології', 'Освіта та досвід', 'Контакти', 'Резюме']) {
    await shortcut(page, title).tap();
    const win = windowOf(page, title);
    await expect(win).toBeVisible();
    await expect(win.getByText('Відкриваємо…', { exact: true })).toHaveCount(0);
    const box = await settledBox(win);
    expect(box.width).toBe(width);
    expect(box.height).toBeGreaterThan(height * 0.85);
    expect(await noSidewaysScroll(page)).toBe(true);
    await win.getByRole('button', { name: /^Закрити «/ }).tap();
  }
});

test('кнопки заголовка зручні для пальця', async ({ page }) => {
  await enterDesktop(page);
  const box = (await windowOf(page, 'Мій профіль').getByRole('button', { name: /^Закрити/ }).boundingBox())!;
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(32);
});

test('після повороту екрана вікно лишається в межах', async ({ page }) => {
  await enterDesktop(page);
  await page.setViewportSize({ width: 844, height: 390 });
  const box = (await windowOf(page, 'Мій профіль').boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(844);
  expect(await noSidewaysScroll(page)).toBe(true);
});
