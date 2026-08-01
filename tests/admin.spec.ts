import { test, expect } from '@playwright/test';

test.describe('Admin Control Panel Route Security', () => {
  test('protects admin root dashboard from unauthorized guests', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/login|\//);
  });

  test('protects admin events management page from unauthorized guests', async ({ page }) => {
    await page.goto('/admin/events');
    await expect(page).toHaveURL(/\/login|\//);
  });
});
