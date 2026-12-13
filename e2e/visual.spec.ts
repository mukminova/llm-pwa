import { expect, test } from '@playwright/test';

for (const width of [360, 768, 1440]) {
  test(`каталог на ${width} px без горизонтальной прокрутки`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/course');
    await expect(page.getByRole('heading', { name: 'Программа курса' })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    await page.screenshot({ path: `test-results/course-${width}.png`, fullPage: true });
  });
}

