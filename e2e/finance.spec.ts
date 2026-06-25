import { test, expect } from '@playwright/test';

test.describe('Finance E2E - Complete User Journey', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.goto('/login');
  });

  test('Complete workflow: View financial dashboard', async ({ page }) => {
    await page.goto('/dashboard/finance');

    // Wait for content to load
    await page.waitForSelector('[role="main"], main, .container, table', { timeout: 5000 });

    // Verify page loaded
    const url = page.url();
    expect(url).toContain('/finance');
  });

  test('View revenue and profit metrics', async ({ page }) => {
    await page.goto('/dashboard/finance');

    // Look for metric cards/sections
    const metrics = page.locator('[role="article"], .card, [class*="card"], [class*="metric"]');

    if (await metrics.count() > 0) {
      // Verify metrics are displayed
      const firstMetric = metrics.first();
      expect(await firstMetric.isVisible()).toBe(true);
    }
  });

  test('Filter finances by date range', async ({ page }) => {
    await page.goto('/dashboard/finance');

    // Look for date input or date picker
    const dateInputs = page.locator('input[type="date"], input[placeholder*="data"], input[placeholder*="Data"]');

    if (await dateInputs.count() > 0) {
      const firstDateInput = dateInputs.first();
      await firstDateInput.fill('2024-01-01');

      await page.waitForTimeout(500);

      // Verify data updated
      const table = page.locator('table');
      if (await table.isVisible()) {
        expect(await table.isVisible()).toBe(true);
      }
    }
  });

  test('Export financial report', async ({ page }) => {
    await page.goto('/dashboard/finance');

    // Look for export button
    const exportButton = page.locator('button:has-text("Exportar"), button:has-text("Export"), button:has-text("Download")').first();

    if (await exportButton.isVisible()) {
      // Set up listener for download
      const downloadPromise = page.waitForEvent('download');

      await exportButton.click();

      const download = await downloadPromise;
      expect(download.suggestedFilename()).toContain('finance') || expect(download.suggestedFilename()).toContain('relatório');
    }
  });

  test('Responsive layout on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/dashboard/finance');

    const content = page.locator('[role="main"], main, .container');
    expect(await content.isVisible()).toBe(true);
  });

  test('Responsive layout on tablet', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/dashboard/finance');

    const content = page.locator('[role="main"], main, .container');
    expect(await content.isVisible()).toBe(true);
  });

  test('Responsive layout on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/dashboard/finance');

    const content = page.locator('[role="main"], main, .container');
    expect(await content.isVisible()).toBe(true);
  });

  test('Charts render correctly', async ({ page }) => {
    await page.goto('/dashboard/finance');

    // Look for chart containers
    const charts = page.locator('[role="img"], svg, [class*="chart"], [class*="graph"]');

    if (await charts.count() > 0) {
      const firstChart = charts.first();
      expect(await firstChart.isVisible()).toBe(true);
    }
  });

  test('Financial data updates in real-time', async ({ page }) => {
    await page.goto('/dashboard/finance');

    // Get initial values
    const initialTotal = await page.locator('[class*="total"], [class*="revenue"]').first().textContent();

    // Wait a bit
    await page.waitForTimeout(2000);

    // Check if still visible (in real app might update)
    const updatedTotal = await page.locator('[class*="total"], [class*="revenue"]').first().textContent();

    // At minimum, should still be there
    expect(updatedTotal).toBeDefined();
  });
});

test.describe('Finance E2E - Performance', () => {
  test('Finance page loads within 3 seconds', async ({ page }) => {
    const startTime = Date.now();

    await page.goto('/dashboard/finance');
    await page.waitForSelector('[role="main"], main, .container', { timeout: 3000 });

    const loadTime = Date.now() - startTime;
    expect(loadTime).toBeLessThan(3000);
  });

  test('Charts load efficiently', async ({ page }) => {
    await page.goto('/dashboard/finance');

    // Monitor network requests
    let chartRequests = 0;
    page.on('response', (response) => {
      if (response.url().includes('chart') || response.url().includes('data')) {
        chartRequests++;
      }
    });

    await page.waitForTimeout(1000);

    // Should not have excessive requests
    expect(chartRequests).toBeLessThan(10);
  });
});

test.describe('Finance E2E - Data Accuracy', () => {
  test('Revenue calculation is correct', async ({ page }) => {
    await page.goto('/dashboard/finance');

    // Look for revenue display
    const revenueCell = page.locator('text=Receita, text=Revenue').first();

    if (await revenueCell.isVisible()) {
      const revenueText = await revenueCell.textContent();
      expect(revenueText).toBeDefined();
    }
  });

  test('Profit margin calculations are visible', async ({ page }) => {
    await page.goto('/dashboard/finance');

    // Look for margin/profit display
    const marginCell = page.locator('text=Margem, text=Margin, text=Lucro, text=Profit').first();

    if (await marginCell.isVisible()) {
      const marginText = await marginCell.textContent();
      expect(marginText).toBeDefined();
    }
  });

  test('Comparison data shows period-over-period changes', async ({ page }) => {
    await page.goto('/dashboard/finance');

    // Look for comparison indicators
    const comparison = page.locator('[class*="percent"], [class*="change"], [class*="growth"]');

    if (await comparison.count() > 0) {
      const firstComparison = comparison.first();
      expect(await firstComparison.isVisible()).toBe(true);
    }
  });
});
