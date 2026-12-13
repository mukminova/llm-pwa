import { expect, test } from '@playwright/test';

test('урок 01-01 завершается и даёт 1 из 100', async ({ page }) => {
  await page.goto('/modules/01/items/01-01');
  await page.locator('section.exercise input[value="1"]').check();
  await page.locator('section.exercise button.primary').click();
  await page.getByRole('button', { name: 'Завершить урок' }).click();
  await expect(page.getByRole('button', { name: 'Урок пройден' })).toBeVisible();
  await page.goto('/course');
  await expect(page.getByText('Пройдено 1 из 100')).toBeVisible();
});

test('пять завершённых модулей дают ровно 25 %', async ({ page }) => {
  const completions = [] as { key: string; itemId: string; courseVersion: string; completedAt: number; method: string }[];
  for (const module of ['01', '02', '03', '04', '05']) {
    for (const suffix of ['01', '02', '03', '04', '05']) {
      completions.push({
        key: `1.0.0:${module}-${suffix}`,
        itemId: `${module}-${suffix}`,
        courseVersion: '1.0.0',
        completedAt: Date.now(),
        method: 'e2e',
      });
    }
  }
  const payload = {
    schemaVersion: 2,
    courseVersion: '1.0.0',
    exportedAt: new Date().toISOString(),
    data: { attempts: [], completions, drafts: [], notes: [], bookmarks: [], reviews: [], settings: [] },
  };
  await page.goto('/settings');
  await page.setInputFiles('input[type="file"]', {
    name: 'export.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(payload)),
  });
  await page.getByRole('button', { name: 'Применить замену' }).click();
  await expect(page.getByText('Импорт выполнен.')).toBeVisible();
  await page.goto('/progress');
  await expect(page.getByText('Пройдено 25 из 100')).toBeVisible();
});

test('смена темпа пересчитывает продолжительность', async ({ page }) => {
  await page.goto('/settings');
  await expect(page.getByText(/Полный курс: 40/)).toBeVisible();
  await page.locator('input[type="number"]').fill('10');
  await expect(page.getByText(/Полный курс: 32/)).toBeVisible();
});

