import { expect, test } from '@playwright/test';

async function completeLesson(page: import('@playwright/test').Page, itemId: string, correctValue: number) {
  await page.goto(`/modules/02/items/${itemId}`);
  await page.locator(`section.exercise input[value="${correctValue}"]`).check();
  await page.locator('section.exercise button.primary').click();
  await page.getByRole('button', { name: 'Завершить урок' }).click();
  await expect(page.getByRole('button', { name: 'Урок пройден' })).toBeVisible();
}

test('модуль 02 проходится целиком через интерфейс', async ({ page }) => {
  await completeLesson(page, '02-01', 1);
  await completeLesson(page, '02-02', 1);
  await completeLesson(page, '02-03', 0);

  await page.goto('/modules/02/items/02-04');
  await page.getByRole('tab', { name: 'Моё решение' }).click();
  await page.locator('textarea.field').nth(0).fill('Реализовал косинус и top-k. Нулевой вектор исключаю, равенства разрешаю по id.');
  await page.locator('textarea.field').nth(1).fill('Top 3: a, d, j');
  for (let index = 0; index < 5; index++) {
    await page.locator('input[type="checkbox"]').nth(index).check();
  }
  await page.getByRole('tab', { name: 'Проверка' }).click();
  await page.getByRole('button', { name: 'Проверить' }).click();
  await expect(page.getByText('Все условия выполнены')).toBeVisible();
  await page.getByRole('button', { name: 'Завершить лабораторную' }).click();
  await expect(page.getByText('Лабораторная пройдена')).toBeVisible();

  await page.goto('/modules/02/items/02-05');
  const answers = [0, 1, 0, 1, 0, 1];
  for (let index = 0; index < answers.length; index++) {
    await page.locator(`input[name="q${index}"][value="${answers[index]}"]`).check();
  }
  await page.getByRole('button', { name: 'Завершить тест' }).click();
  await expect(page.getByText(/6 из 6 · 100 % · зачёт/)).toBeVisible();

  await page.goto('/progress');
  await expect(page.getByText('Пройдено 5 из 100')).toBeVisible();
});

