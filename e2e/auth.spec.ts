import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.describe('Login', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/login');
    });

    test('should display login form', async ({ page }) => {
      await expect(page.locator('form')).toBeVisible();
      await expect(page.locator('input[type="email"]')).toBeVisible();
      await expect(page.locator('input[type="password"]')).toBeVisible();
      await expect(page.locator('button[type="submit"]')).toBeVisible();
    });

    test('should show validation errors for empty fields', async ({ page }) => {
      // Click submit without filling fields
      await page.locator('button[type="submit"]').click();
      
      // Should show validation messages
      await expect(page.locator('text=/required/i')).toBeVisible();
    });

    test('should show error for invalid email format', async ({ page }) => {
      await page.fill('input[type="email"]', 'invalid-email');
      await page.fill('input[type="password"]', 'password123');
      await page.locator('button[type="submit"]').click();
      
      // Should show email validation error
      await expect(page.locator('text=/valid email/i')).toBeVisible();
    });

    test('should handle login attempt with valid format', async ({ page }) => {
      await page.fill('input[type="email"]', 'test@example.com');
      await page.fill('input[type="password"]', 'password123');
      
      // Mock the authentication response for testing
      await page.route('**/auth/**', async route => {
        await route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Invalid credentials' })
        });
      });
      
      await page.locator('button[type="submit"]').click();
      
      // Should show authentication error
      await expect(page.locator('text=/invalid credentials/i')).toBeVisible();
    });

    test('should navigate to signup page', async ({ page }) => {
      await page.locator('text=/sign up/i').click();
      await expect(page).toHaveURL(/sign-up/);
    });
  });

  test.describe('Sign Up', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/sign-up');
    });

    test('should display signup form', async ({ page }) => {
      await expect(page.locator('form')).toBeVisible();
      await expect(page.locator('input[type="email"]')).toBeVisible();
      await expect(page.locator('input[type="password"]')).toBeVisible();
      await expect(page.locator('button[type="submit"]')).toBeVisible();
    });

    test('should enforce password requirements', async ({ page }) => {
      await page.fill('input[type="email"]', 'test@example.com');
      await page.fill('input[type="password"]', '123'); // Weak password
      await page.locator('button[type="submit"]').click();
      
      // Should show password validation error
      await expect(page.locator('text=/password.*strong/i')).toBeVisible();
    });

    test('should navigate to login page', async ({ page }) => {
      await page.locator('text=/log in/i').click();
      await expect(page).toHaveURL(/login/);
    });
  });

  test.describe('Protected Routes', () => {
    test('should redirect unauthenticated users to login', async ({ page }) => {
      // Try to access a protected route
      await page.goto('/dashboard');
      
      // Should redirect to login
      await expect(page).toHaveURL(/login/);
    });

    test('should show auth check page', async ({ page }) => {
      await page.goto('/auth-smoke');
      
      // Should display authentication status
      await expect(page.locator('text=/authentication/i')).toBeVisible();
    });
  });
});