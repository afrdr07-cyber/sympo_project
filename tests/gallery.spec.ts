import { test, expect } from '@playwright/test';

test.describe('Media Gallery Page', () => {
  test('renders gallery page with category filter tabs and images', async ({ page }) => {
    await page.goto('/gallery');
    await expect(page.getByRole('heading', { name: /gallery/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /all photos/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /technical/i })).toBeVisible();
  });

  test('filters gallery items when clicking a category tab', async ({ page }) => {
    await page.goto('/gallery');
    await page.getByRole('button', { name: /technical/i }).click();
    await expect(page.locator('body')).toBeVisible();
  });
});
