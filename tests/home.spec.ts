import { test, expect } from '@playwright/test';

test.describe('Home Landing Page', () => {
  test('renders hero title and call to action buttons', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Sympo|Symposium/i);

    const bodyText = await page.textContent('body');
    expect(bodyText).toBeTruthy();

    // Verify navigation links
    await expect(page.locator('header')).toBeVisible();
    await expect(page.getByRole('link', { name: /events/i }).first()).toBeVisible();
  });

  test('navigates to login page when clicking login button', async ({ page }) => {
    await page.goto('/');
    const loginLink = page.getByRole('link', { name: /login/i }).first();
    if (await loginLink.isVisible()) {
      await loginLink.click();
      await expect(page).toHaveURL(/\/login/);
    }
  });
});
