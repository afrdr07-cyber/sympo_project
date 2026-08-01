import { test, expect } from '@playwright/test';

test.describe('Event Registration Workflow', () => {
  test('redirects unauthenticated user to login when accessing registration', async ({ page }) => {
    await page.goto('/dashboard/register');
    // RoleRoute should redirect unauthenticated user to /login
    await expect(page).toHaveURL(/\/login/);
  });
});
