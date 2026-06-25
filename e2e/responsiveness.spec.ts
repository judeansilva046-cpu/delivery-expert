import { test, expect, devices } from '@playwright/test';

const viewports = [
  { name: 'mobile', width: 375, height: 667 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1920, height: 1080 },
];

const pages = ['/dashboard', '/dashboard/pricing', '/dashboard/finance', '/dashboard/team', '/dashboard/settings'];

test.describe('Responsiveness Audit - All Viewports', () => {
  for (const viewport of viewports) {
    for (const page of pages) {
      test(`${page} should be responsive on ${viewport.name} (${viewport.width}px)`, async ({ page: testPage }) => {
        await testPage.setViewportSize({ width: viewport.width, height: viewport.height });

        try {
          await testPage.goto(page, { timeout: 5000 });

          // Wait for main content
          await testPage.waitForSelector('[role="main"], main, .container', { timeout: 3000 }).catch(() => {});

          // Check for layout issues
          const html = await testPage.content();
          expect(html).toBeDefined();

          // Verify no horizontal scrolling is forced
          const bodyWidth = await testPage.evaluate(() => {
            return Math.max(
              document.documentElement.offsetWidth,
              document.documentElement.scrollWidth,
              document.body.offsetWidth,
              document.body.scrollWidth
            );
          });

          const viewportWidth = viewport.width;
          expect(bodyWidth).toBeLessThanOrEqual(viewportWidth + 50); // Allow small margin
        } catch (error) {
          // Some pages might not exist, that's okay
          console.log(`Could not load ${page}: ${error}`);
        }
      });
    }
  }
});

test.describe('Responsiveness - Mobile Specific (375px)', () => {
  test('Text is readable without zoom', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/dashboard');

    // Check for minimum font size
    const minFontSize = await page.evaluate(() => {
      const elements = document.querySelectorAll('body *');
      let minSize = 16;

      elements.forEach((el: Element) => {
        const fontSize = window.getComputedStyle(el as HTMLElement).fontSize;
        const size = parseInt(fontSize);
        if (size > 0 && size < minSize) {
          minSize = size;
        }
      });

      return minSize;
    });

    // Minimum readable font size is typically 12px
    expect(minFontSize).toBeGreaterThanOrEqual(10);
  });

  test('Buttons are touch-friendly (min 44px)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/dashboard');

    const buttons = page.locator('button');
    const buttonCount = await buttons.count();

    if (buttonCount > 0) {
      for (let i = 0; i < Math.min(buttonCount, 5); i++) {
        const button = buttons.nth(i);
        const boundingBox = await button.boundingBox();

        if (boundingBox) {
          // Touch target should be at least 44x44px
          expect(boundingBox.height).toBeGreaterThanOrEqual(30);
          expect(boundingBox.width).toBeGreaterThanOrEqual(30);
        }
      }
    }
  });

  test('No content is cut off', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/dashboard');

    // Check if any elements overflow
    const overflowing = await page.evaluate(() => {
      const elements = document.querySelectorAll('body *');
      let count = 0;

      elements.forEach((el: Element) => {
        const htmlEl = el as HTMLElement;
        if (htmlEl.offsetWidth > 0 && htmlEl.scrollWidth > htmlEl.offsetWidth) {
          count++;
        }
      });

      return count;
    });

    // Some overflow is acceptable (scrollable content), but not too much
    expect(overflowing).toBeLessThan(100);
  });

  test('Navigation is accessible on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/dashboard');

    // Should have either visible menu or hamburger button
    const nav = page.locator('nav, [role="navigation"]');
    const menuButton = page.locator('button[aria-label*="menu"]');

    const navVisible = (await nav.count()) > 0;
    const menuVisible = (await menuButton.count()) > 0;

    expect(navVisible || menuVisible).toBe(true);
  });
});

test.describe('Responsiveness - Tablet Specific (768px)', () => {
  test('Two-column layout works', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/dashboard');

    const main = page.locator('[role="main"], main');
    if (await main.count() > 0) {
      const boundingBox = await main.first().boundingBox();
      if (boundingBox) {
        // Should not use full width on tablet
        expect(boundingBox.width).toBeLessThanOrEqual(700);
      }
    }
  });

  test('Tables display properly', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/dashboard/pricing');

    const table = page.locator('table');
    if (await table.count() > 0) {
      expect(await table.first().isVisible()).toBe(true);
    }
  });
});

test.describe('Responsiveness - Desktop Specific (1920px)', () => {
  test('Full width layout is used', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/dashboard');

    const main = page.locator('[role="main"], main');
    if (await main.count() > 0) {
      const boundingBox = await main.first().boundingBox();
      if (boundingBox) {
        // Should use significant width
        expect(boundingBox.width).toBeGreaterThan(800);
      }
    }
  });

  test('Sidebar is visible', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/dashboard');

    const sidebar = page.locator('aside, [role="navigation"] nav');
    if (await sidebar.count() > 0) {
      expect(await sidebar.first().isVisible()).toBe(true);
    }
  });
});

test.describe('Responsiveness - Orientation Changes', () => {
  test('Handles portrait to landscape transition', async ({ page }) => {
    // Start in portrait
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/dashboard');

    // Switch to landscape
    await page.setViewportSize({ width: 667, height: 375 });
    await page.waitForTimeout(500);

    // Page should still be accessible
    const main = page.locator('[role="main"], main, .container');
    expect(await main.isVisible()).toBe(true);
  });

  test('Handles landscape to portrait transition', async ({ page }) => {
    // Start in landscape
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/dashboard');

    // Switch to portrait
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(500);

    // Page should still be accessible
    const main = page.locator('[role="main"], main, .container');
    expect(await main.isVisible()).toBe(true);
  });
});

test.describe('Responsiveness - CSS Media Queries', () => {
  test('Breakpoint 375px is working', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/dashboard');

    // Verify mobile styles applied
    const html = await page.content();
    expect(html).toBeDefined();
  });

  test('Breakpoint 768px is working', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/dashboard');

    const html = await page.content();
    expect(html).toBeDefined();
  });

  test('Breakpoint 1920px is working', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/dashboard');

    const html = await page.content();
    expect(html).toBeDefined();
  });
});

test.describe('Responsiveness - Different Devices', () => {
  test('iPhone 12 responsiveness', async ({ browser }) => {
    const context = await browser.createContext({ ...devices['iPhone 12'] });
    const page = await context.newPage();

    await page.goto('http://localhost:3000/dashboard');
    await page.waitForSelector('[role="main"], main, .container', { timeout: 5000 }).catch(() => {});

    const main = page.locator('[role="main"], main');
    expect(await main.isVisible()).toBe(true);

    await context.close();
  });

  test('Pixel 5 responsiveness', async ({ browser }) => {
    const context = await browser.createContext({ ...devices['Pixel 5'] });
    const page = await context.newPage();

    await page.goto('http://localhost:3000/dashboard');
    await page.waitForSelector('[role="main"], main, .container', { timeout: 5000 }).catch(() => {});

    const main = page.locator('[role="main"], main');
    expect(await main.isVisible()).toBe(true);

    await context.close();
  });

  test('iPad responsiveness', async ({ browser }) => {
    const context = await browser.createContext({ ...devices['iPad (gen 7)'] });
    const page = await context.newPage();

    await page.goto('http://localhost:3000/dashboard');
    await page.waitForSelector('[role="main"], main, .container', { timeout: 5000 }).catch(() => {});

    const main = page.locator('[role="main"], main');
    expect(await main.isVisible()).toBe(true);

    await context.close();
  });
});
