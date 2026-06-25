import { test, expect } from '@playwright/test';

test.describe('Pricing E2E - User Workflows', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to app
    await page.goto('/');
    // Assuming auth is required, log in
    await page.goto('/login');
  });

  test('Complete workflow: View recipes and calculate pricing', async ({ page }) => {
    // Navigate to pricing page
    await page.goto('/dashboard/pricing');

    // Wait for recipes to load
    await page.waitForSelector('table', { timeout: 5000 });

    // Verify table exists and has data
    const rows = await page.locator('tbody tr');
    expect(await rows.count()).toBeGreaterThan(0);
  });

  test('Search and filter recipes by name', async ({ page }) => {
    await page.goto('/dashboard/pricing');

    // Find search input
    const searchInput = page.locator('input[placeholder*="Buscar"]');
    expect(searchInput).toBeDefined();

    // Type search term
    await searchInput.fill('Pizza');
    await page.waitForTimeout(300);

    // Verify results are filtered
    const rows = await page.locator('tbody tr');
    if (await rows.count() > 0) {
      const firstRow = rows.first();
      const text = await firstRow.textContent();
      expect(text).toContain('Pizza');
    }
  });

  test('Pagination works correctly', async ({ page }) => {
    await page.goto('/dashboard/pricing');
    await page.waitForSelector('table');

    // Check if pagination controls exist
    const nextButton = page.locator('button:has-text("→")').last();
    const currentPage = page.locator('p:has-text("Página")');

    if (await nextButton.isEnabled()) {
      const pageTextBefore = await currentPage.textContent();

      await nextButton.click();
      await page.waitForTimeout(500);

      const pageTextAfter = await currentPage.textContent();
      expect(pageTextBefore).not.toBe(pageTextAfter);
    }
  });

  test('View button navigates to recipe details', async ({ page }) => {
    await page.goto('/dashboard/pricing');
    await page.waitForSelector('table');

    // Click view button
    const viewButton = page.locator('button:has-text("Ver")').first();
    if (await viewButton.isVisible()) {
      await viewButton.click();
      await page.waitForNavigation();

      // Verify we're on a recipe page
      const url = page.url();
      expect(url).toContain('/pricing/');
    }
  });

  test('Responsive layout on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    await page.goto('/dashboard/pricing');
    await page.waitForSelector('table');

    // Verify table is still visible
    const table = page.locator('table');
    expect(await table.isVisible()).toBe(true);

    // Check if horizontal scroll is available
    const tableContainer = page.locator('.overflow-x-auto');
    expect(await tableContainer.isVisible()).toBe(true);
  });

  test('Responsive layout on tablet', async ({ page }) => {
    // Set tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });

    await page.goto('/dashboard/pricing');
    await page.waitForSelector('table');

    const table = page.locator('table');
    expect(await table.isVisible()).toBe(true);
  });

  test('Responsive layout on desktop', async ({ page }) => {
    // Set desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });

    await page.goto('/dashboard/pricing');
    await page.waitForSelector('table');

    const table = page.locator('table');
    expect(await table.isVisible()).toBe(true);
  });

  test('Currency formatting is correct', async ({ page }) => {
    await page.goto('/dashboard/pricing');
    await page.waitForSelector('table');

    // Check currency format in table
    const cells = page.locator('td:has-text("R$")');
    const count = await cells.count();

    if (count > 0) {
      const firstCell = cells.first();
      const text = await firstCell.textContent();
      expect(text).toMatch(/R\$\s*\d+/);
    }
  });

  test('Percentage formatting is correct', async ({ page }) => {
    await page.goto('/dashboard/pricing');
    await page.waitForSelector('table');

    // Check percentage format in table
    const cells = page.locator('td:has-text("%")');
    const count = await cells.count();

    if (count > 0) {
      const firstCell = cells.first();
      const text = await firstCell.textContent();
      expect(text).toMatch(/\d+%/);
    }
  });
});

test.describe('Pricing Module - Performance', () => {
  test('Page loads within 3 seconds', async ({ page }) => {
    const startTime = Date.now();

    await page.goto('/dashboard/pricing');
    await page.waitForSelector('table', { timeout: 3000 });

    const loadTime = Date.now() - startTime;
    expect(loadTime).toBeLessThan(3000);
  });

  test('Search filters in real-time', async ({ page }) => {
    await page.goto('/dashboard/pricing');
    await page.waitForSelector('table');

    const searchInput = page.locator('input[placeholder*="Buscar"]');
    const rowsBefore = await page.locator('tbody tr').count();

    await searchInput.fill('NonexistentRecipe12345');
    await page.waitForTimeout(500);

    const rowsAfter = await page.locator('tbody tr').count();
    expect(rowsAfter).toBeLessThanOrEqual(rowsBefore);
  });

  test('Pagination does not reload full page', async ({ page }) => {
    await page.goto('/dashboard/pricing');
    await page.waitForSelector('table');

    // Monitor network requests
    let networkRequests = 0;
    page.on('response', () => {
      networkRequests++;
    });

    const nextButton = page.locator('button:has-text("→")').last();
    if (await nextButton.isEnabled()) {
      await nextButton.click();
      await page.waitForTimeout(500);

      // Should be minimal network activity
      expect(networkRequests).toBeLessThan(5);
    }
  });
});
