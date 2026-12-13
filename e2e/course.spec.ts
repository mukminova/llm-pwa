import { expect, test } from '@playwright/test';

test('каталог открывается и ведёт на модуль 01', async ({ page }) => {
  await page.goto('/course');
  await expect(page.getByRole('heading', { name: 'Программа курса' })).toBeVisible();
  await expect(page.getByText('Пройдено 0 из 100')).toBeVisible();
  await page.getByRole('link', { name: /Python для JVM-разработчика/ }).click();
  await expect(page.getByRole('heading', { name: 'Python для JVM-разработчика' })).toBeVisible();
});

test('диагностику можно пропустить', async ({ page }) => {
  await page.goto('/diagnostics');
  await expect(page.getByRole('heading', { name: 'Входной тест' })).toBeVisible();
  await page.getByRole('button', { name: 'Пропустить диагностику' }).click();
  await expect(page).toHaveURL(/\/course$/);
});

