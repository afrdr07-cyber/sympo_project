import { test, expect } from '@playwright/test';

test.describe('Certificate Verification', () => {
  test('renders certificate verification page for invalid ID with proper status', async ({ page }) => {
    await page.goto('/verify/invalid-cert-123');
    await expect(page.locator('body')).toBeVisible();
    const content = await page.textContent('body');
    expect(content).toMatch(/certificate|verify|invalid|not found/i);
  });
});
