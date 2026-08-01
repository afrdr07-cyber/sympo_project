import { test, expect } from '@playwright/test';

test.describe('Events Catalog & Details', () => {
  test('displays events catalog list', async ({ page }) => {
    await page.goto('/events');
    await expect(page.locator('body')).toBeVisible();
    const heading = page.getByRole('heading').first();
    await expect(heading).toBeVisible();
  });

  test('opens event details page', async ({ page }) => {
    await page.goto('/events/paper-presentation');
    await expect(page.locator('body')).toBeVisible();
  });
});
