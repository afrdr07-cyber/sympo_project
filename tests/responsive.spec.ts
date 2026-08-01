import { test, expect } from '@playwright/test';

test.describe('Responsive Viewport Tests', () => {
  const viewports = [
    { width: 320, height: 568 },
    { width: 375, height: 667 },
    { width: 768, height: 1024 },
    { width: 1280, height: 800 },
  ];

  for (const vp of viewports) {
    test(`renders home layout correctly at ${vp.width}x${vp.height}`, async ({ page }) => {
      await page.setViewportSize(vp);
      await page.goto('/');
      await expect(page.locator('header')).toBeVisible();

      const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
      expect(clientWidth).toBeGreaterThanOrEqual(vp.width - 2);
    });
  }
});
