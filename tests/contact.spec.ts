import { test, expect } from '@playwright/test';

test.describe('Contact & Support Page', () => {
  test('renders contact form and details', async ({ page }) => {
    await page.goto('/contact');
    await expect(page.getByRole('heading', { name: /contact/i })).toBeVisible();
    await expect(page.getByPlaceholder(/john doe/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /send message/i })).toBeVisible();
  });
});
