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
  await page.goto('/course');
  await page.evaluate(async () => {
    await new Promise<void>((resolve, reject) => {
      const open = indexedDB.open('llm-pwa');
      open.onblocked = () => reject(new Error('indexedDB open blocked'));
      open.onerror = () => reject(open.error ?? new Error('indexedDB open error'));
      open.onsuccess = () => {
        const tx = open.result.transaction(['completions'], 'readwrite');
        tx.oncomplete = () => resolve();
        tx.onabort = () => reject(tx.error ?? new Error('indexedDB tx abort'));
        tx.onerror = () => reject(tx.error ?? new Error('indexedDB tx error'));
        const store = tx.objectStore('completions');
        for (const module of ['01', '02', '03', '04', '05']) {
          for (const suffix of ['01', '02', '03', '04', '05']) {
            store.put({
              key: `1.0.0:${module}-${suffix}`,
              itemId: `${module}-${suffix}`,
              courseVersion: '1.0.0',
              completedAt: Date.now(),
              method: 'e2e',
            });
          }
        }
      };
    });
  });
  await page.goto('/progress');
  await expect(page.getByText('Пройдено 25 из 100')).toBeVisible();
});

test('смена темпа пересчитывает продолжительность', async ({ page }) => {
  await page.goto('/settings');
  await expect(page.getByText(/Полный курс: 40/)).toBeVisible();
  await page.locator('input[type="number"]').fill('10');
  await expect(page.getByText(/Полный курс: 32/)).toBeVisible();
});

