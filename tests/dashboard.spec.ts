import { test, expect } from '@playwright/test';

test.describe('Participant Dashboard Protection', () => {
  test('protects participant dashboard routes for guests', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);
  });

  test('protects profile route for guests', async ({ page }) => {
    await page.goto('/dashboard/profile');
    await expect(page).toHaveURL(/\/login/);
  });
});
