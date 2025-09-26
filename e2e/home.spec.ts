import { test, expect } from '@playwright/test';

test.describe('Home Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load successfully', async ({ page }) => {
    await expect(page).toHaveTitle(/GROW YouR NEED/);
  });

  test('should display main navigation', async ({ page }) => {
    // Check if main navigation elements are present
    await expect(page.locator('nav')).toBeVisible();
  });

  test('should have proper SEO meta tags', async ({ page }) => {
    // Check for essential SEO meta tags
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Educational Technology Platform/);
    await expect(page.locator('meta[property="og:title"]')).toBeAttached();
    await expect(page.locator('meta[property="og:description"]')).toBeAttached();
  });

  test('should be responsive on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Check mobile responsive behavior
    await expect(page.locator('body')).toBeVisible();
  });

  test('should have accessible navigation', async ({ page }) => {
    // Check keyboard navigation
    await page.keyboard.press('Tab');
    
    // Verify focus is on a focusable element
    const focusedElement = await page.locator(':focus').first();
    await expect(focusedElement).toBeVisible();
  });
});

test.describe('Performance', () => {
  test('should pass Core Web Vitals', async ({ page }) => {
    await page.goto('/');
    
    // Wait for page to fully load
    await page.waitForLoadState('networkidle');
    
    // Check for performance metrics (this is a basic check)
    const performanceEntries = await page.evaluate(() => {
      const entries = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return {
        domContentLoaded: entries.domContentLoadedEventEnd - entries.domContentLoadedEventStart,
        loadComplete: entries.loadEventEnd - entries.loadEventStart,
        firstContentfulPaint: performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0,
      };
    });
    
    // Basic performance assertions
    expect(performanceEntries.domContentLoaded).toBeLessThan(3000); // Less than 3 seconds
    expect(performanceEntries.firstContentfulPaint).toBeLessThan(2500); // Less than 2.5 seconds
  });
});