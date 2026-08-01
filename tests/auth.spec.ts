import { test, expect } from '@playwright/test';

test.describe('Authentication Flows', () => {
  test('renders login form with email and password inputs', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continue', exact: true })).toBeVisible();
  });

  test('renders registration form with required fields', async ({ page }) => {
    await page.goto('/register');
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
  });

  test('validates invalid login credentials gracefully', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('invalid@user.com');
    await page.getByLabel(/password/i).fill('wrongpassword123');
    await page.getByRole('button', { name: 'Continue', exact: true }).click();

    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByText(/Incorrect password|No account was found|Invalid email or password|configured correctly/i)).toBeVisible();
  });

  test('exposes password reset and email verification entry points', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: /forgot password/i }).click();
    await expect(page.getByRole('button', { name: /send reset link/i })).toBeVisible();
    await page.goto('/verify-email');
    await expect(page.getByRole('button', { name: /resend verification email/i })).toBeVisible();
  });
});
