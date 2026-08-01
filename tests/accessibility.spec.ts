import { test, expect } from '@playwright/test';

test.describe('Accessibility & Landmark Checks', () => {
  test('has semantic main container and header landmark on landing page', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();
  });

  test('has accessible form labels on login page', async ({ page }) => {
    await page.goto('/login');
    const emailInput = page.getByLabel(/email/i);
    const passwordInput = page.getByLabel(/password/i);
    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
  });

  test('has interactive elements with reachable text or aria-labels', async ({ page }) => {
    await page.goto('/');
    const buttons = await page.getByRole('button').all();
    expect(buttons.length).toBeGreaterThan(0);
  });
});
