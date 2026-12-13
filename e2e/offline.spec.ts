import { expect, test } from '@playwright/test';

test('глубокая ссылка урока открывается офлайн после первого визита', async ({ page, context }) => {
  await page.goto('/modules/01/items/01-01');
  await expect(page.getByRole('heading', { name: 'Типы и окружение' })).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker?.controller !== undefined);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Типы и окружение' })).toBeVisible();
  await context.setOffline(false);
});

test('экспорт данных скачивает JSON-файл', async ({ page }) => {
  await page.goto('/settings');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Экспорт' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toContain('llm-pwa-');
});

