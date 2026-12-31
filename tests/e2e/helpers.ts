import { test as base, expect, type Locator, type Page } from '@playwright/test';

/** Кожен тест додатково перевіряє, що сторінка не мала помилок у консолі. */
export const test = base.extend<{ cleanConsole: void }>({
  cleanConsole: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
      await use();
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export const windowOf = (page: Page, title: string) => page.getByRole('dialog', { name: title, exact: true });
export const shortcut = (page: Page, title: string) => page.getByRole('navigation', { name: 'Ярлики робочого столу' }).getByRole('button', { name: title });

/** Розмір і положення вікна після анімації відкриття. */
export async function settledBox(win: Locator) {
  await expect.poll(() => win.evaluate((node) => new DOMMatrix(getComputedStyle(node).transform).isIdentity)).toBe(true);
  return (await win.boundingBox())!;
}

export async function enterDesktop(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Пропустити вступ' }).click();
  await expect(page.getByRole('button', { name: 'Пуск' })).toBeVisible();
  await expect(windowOf(page, 'Мій профіль')).toBeVisible();
}

export const noSidewaysScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
