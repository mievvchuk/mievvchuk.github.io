import { enterDesktop, expect, settledBox, shortcut, test, windowOf } from './helpers';

const startMenu = 'Меню «Пуск»';

test('вікно можна відкрити, перетягнути, змінити, розгорнути, згорнути й закрити', async ({ page }) => {
  await enterDesktop(page);
  await shortcut(page, 'Мої проєкти').dblclick();
  const win = windowOf(page, 'Мої проєкти');
  await expect(win).toBeVisible();
  const before = await settledBox(win);

  await page.mouse.move(before.x + 200, before.y + 12);
  await page.mouse.down();
  await page.mouse.move(before.x + 140, before.y - 8, { steps: 5 });
  await page.mouse.up();
  const moved = (await win.boundingBox())!;
  expect(Math.round(moved.x - before.x)).toBe(-60);
  expect(Math.round(moved.y - before.y)).toBe(-20);

  await page.mouse.move(moved.x + moved.width - 2, moved.y + moved.height - 2);
  await page.mouse.down();
  await page.mouse.move(moved.x + moved.width - 102, moved.y + moved.height - 82, { steps: 5 });
  await page.mouse.up();
  const resized = (await win.boundingBox())!;
  expect(Math.round(moved.width - resized.width)).toBe(100);
  expect(Math.round(moved.height - resized.height)).toBe(80);

  await win.getByRole('button', { name: /^Розгорнути/ }).click();
  expect((await win.boundingBox())!.width).toBe(1280);
  await win.getByRole('button', { name: /^Відновити/ }).click();
  expect(Math.round((await win.boundingBox())!.width)).toBe(Math.round(resized.width));

  await win.getByRole('button', { name: /^Згорнути/ }).click();
  await expect(win).toBeHidden();
  await page.getByRole('list', { name: 'Відкриті вікна' }).getByRole('button', { name: 'Мої проєкти' }).click();
  await expect(win).toBeVisible();
  await win.getByRole('button', { name: /^Закрити/ }).click();
  await expect(win).toHaveCount(0);
});

test('клік піднімає вікно над іншими', async ({ page }) => {
  await enterDesktop(page);
  await shortcut(page, 'Контакти').dblclick();
  const profile = windowOf(page, 'Мій профіль');
  const contacts = windowOf(page, 'Контакти');
  await expect(contacts).toBeVisible();
  const z = (target: typeof profile) => target.evaluate((node) => Number(getComputedStyle(node).zIndex));
  expect(await z(contacts)).toBeGreaterThan(await z(profile));
  await page.getByRole('list', { name: 'Відкриті вікна' }).getByRole('button', { name: 'Мій профіль' }).click();
  expect(await z(profile)).toBeGreaterThan(await z(contacts));
});

test('усі розділи меню «Пуск» відкриваються', async ({ page }) => {
  await enterDesktop(page);
  const titles = ['Мої проєкти', 'Технології', 'Освіта та досвід', 'Контакти', 'Резюме', 'Командний рядок', 'Блокнот', 'Сапер', 'Властивості: Екран', 'Про RE:BOOT'];
  for (const title of titles) {
    await page.getByRole('button', { name: 'Пуск' }).click();
    await page.getByRole('button', { name: 'Усі програми' }).click();
    await page.getByRole('group', { name: startMenu }).getByRole('button', { name: title }).first().click();
    const win = windowOf(page, title);
    await expect(win).toBeVisible();
    await expect(win.getByText('Відкриваємо…', { exact: true })).toHaveCount(0);
    await win.getByRole('button', { name: /^Закрити «/ }).click();
  }
});

test('контекстне меню та зміна шпалер', async ({ page }) => {
  await enterDesktop(page);
  await windowOf(page, 'Мій профіль').getByRole('button', { name: /^Закрити/ }).click();
  await page.mouse.click(700, 300, { button: 'right' });
  await page.getByRole('menuitem', { name: 'Змінити шпалери' }).click();
  const display = windowOf(page, 'Властивості: Екран');
  await display.getByRole('radio', { name: 'Ніч над полем' }).check({ force: true });
  await display.getByRole('button', { name: 'OK' }).click();
  await expect(page.locator('img[src*="night"]').first()).toBeVisible();
});

test('сапер, командний рядок і кошик працюють', async ({ page }) => {
  await enterDesktop(page);
  const launch = async (title: string) => {
    await page.getByRole('button', { name: 'Пуск' }).click();
    await page.getByRole('button', { name: 'Усі програми' }).click();
    await page.getByRole('group', { name: startMenu }).getByRole('button', { name: title }).first().click();
  };
  await launch('Сапер');
  const mines = windowOf(page, 'Сапер');
  const cells = mines.getByRole('group', { name: /^Поле/ }).getByRole('button');
  await expect(cells).toHaveCount(81);
  await cells.nth(80).click({ button: 'right' });
  await expect(mines.getByLabel('Лишилося мін')).toHaveText('009');
  await cells.nth(0).click();
  await expect(cells.nth(0)).toHaveAccessibleName(/порожн|відкрит/i);
  await mines.getByRole('button', { name: /^Закрити/ }).click();

  await launch('Командний рядок');
  const command = page.getByLabel('Команда', { exact: true });
  await command.fill('projects');
  await command.press('Enter');
  await expect(windowOf(page, 'Командний рядок')).toContainText('Portune');
  await command.fill('open port');
  await command.press('Enter');
  await expect(windowOf(page, 'Port')).toBeVisible();
  await windowOf(page, 'Port').getByRole('button', { name: /^Закрити/ }).click();
  await windowOf(page, 'Командний рядок').getByRole('button', { name: /^Закрити/ }).click();

  await shortcut(page, 'Кошик').dblclick();
  await expect(windowOf(page, 'Кошик')).toContainText('bugs.txt');
  await expect(windowOf(page, 'Кошик')).toContainText('unfinished_ideas.txt');
});

test('екскурсія йде далі лише після натискання', async ({ page }) => {
  await enterDesktop(page);
  const next = page.getByRole('button', { name: /^Далі:/ });
  await next.click();
  await expect(windowOf(page, 'Мої проєкти')).toBeVisible();
  await expect(next).toHaveText('Далі: Технології');
});

test('провідник: проєкт відкривається в тому самому вікні', async ({ page }) => {
  await enterDesktop(page);
  await shortcut(page, 'Мій комп’ютер').dblclick();
  const computer = windowOf(page, 'Мій комп’ютер');
  await computer.getByRole('button', { name: /^Мої проєкти/ }).click();
  await windowOf(page, 'Мої проєкти').getByRole('button', { name: /^Portune/ }).click();
  await expect(windowOf(page, 'Portune')).toBeVisible();
  await expect(windowOf(page, 'Мої проєкти')).toHaveCount(0);
  await windowOf(page, 'Portune').getByRole('button', { name: 'Вперед' }).click();
  await expect(windowOf(page, 'Port')).toBeVisible();
  await windowOf(page, 'Port').getByRole('button', { name: 'Назад' }).click();
  await expect(windowOf(page, 'Мої проєкти')).toBeVisible();
  await windowOf(page, 'Мої проєкти').getByRole('button', { name: 'Файл' }).click();
  await windowOf(page, 'Мої проєкти').getByRole('button', { name: 'Закрити', exact: true }).last().click();
  await expect(windowOf(page, 'Мої проєкти')).toHaveCount(0);
});

test('вимкнення повертає до 3D-сцени', async ({ page }) => {
  await enterDesktop(page);
  await shortcut(page, 'Контакти').dblclick();
  await expect(page).toHaveURL(/#\/contacts$/);
  await page.getByRole('button', { name: 'Пуск' }).click();
  await page.getByRole('button', { name: 'Вимкнути комп’ютер' }).click();
  await page.getByRole('dialog', { name: 'Вимкнення комп’ютера' }).getByRole('button', { name: 'Вимкнути' }).click();
  await expect(page.getByText('Завершення роботи RE:BOOT…')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Пропустити вступ' })).toBeVisible({ timeout: 20_000 });
  await expect.poll(() => page.evaluate(() => scrollY), { timeout: 15_000 }).toBeLessThan(5);
  await expect(page).not.toHaveURL(/#/);
});

test('клавіатура: меню «Пуск», стрілки та закриття вікна', async ({ page }) => {
  await enterDesktop(page);
  await page.getByRole('button', { name: 'Пуск' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('group', { name: startMenu })).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  const win = windowOf(page, 'Мої проєкти');
  await expect(win).toBeVisible();
  const before = (await win.boundingBox())!;
  await win.getByRole('group', { name: /^Заголовок вікна/ }).focus();
  await page.keyboard.press('ArrowRight');
  expect((await win.boundingBox())!.x).toBeGreaterThan(before.x);
});
