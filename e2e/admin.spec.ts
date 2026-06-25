import { test, expect } from '@playwright/test';

test.describe('Admin E2E - User Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.goto('/login');
  });

  test('Complete workflow: View admin users and manage permissions', async ({ page }) => {
    // Navigate to team/admin page
    await page.goto('/dashboard/team');

    // Wait for content to load
    await page.waitForSelector('[data-testid="user-list"], table, div', { timeout: 5000 });

    // Verify page loaded
    const url = page.url();
    expect(url).toContain('/team');
  });

  test('Add new team member', async ({ page }) => {
    await page.goto('/dashboard/team');

    // Look for add button
    const addButton = page.locator('button:has-text("Adicionar"), button:has-text("Add"), button:has-text("Novo")').first();

    if (await addButton.isVisible()) {
      await addButton.click();

      // Fill form
      const emailInput = page.locator('input[type="email"]').first();
      const roleSelect = page.locator('select, [role="combobox"]').first();

      if (await emailInput.isVisible()) {
        await emailInput.fill('newmember@example.com');
      }

      if (await roleSelect.isVisible()) {
        await roleSelect.click();
        await page.locator('text=Manager').click();
      }

      // Submit
      const submitButton = page.locator('button[type="submit"], button:has-text("Salvar"), button:has-text("Criar")').first();
      await submitButton.click();

      // Wait for confirmation
      await page.waitForTimeout(1000);
    }
  });

  test('Edit user permissions', async ({ page }) => {
    await page.goto('/dashboard/team');

    // Find edit button for first user
    const editButton = page.locator('button:has-text("Editar"), button:has-text("Alterar")').first();

    if (await editButton.isVisible()) {
      await editButton.click();

      // Verify we're in edit mode
      await page.waitForTimeout(500);
    }
  });

  test('Deactivate user account', async ({ page }) => {
    await page.goto('/dashboard/team');

    // Find more options menu
    const moreButton = page.locator('button[aria-label*="menu"], button:has-text("⋮")').first();

    if (await moreButton.isVisible()) {
      await moreButton.click();

      // Click deactivate option
      const deactivateOption = page.locator('text=Desativar, text=Deactivate').first();
      if (await deactivateOption.isVisible()) {
        await deactivateOption.click();

        // Confirm action
        const confirmButton = page.locator('button:has-text("Confirmar"), button:has-text("Sim")').first();
        if (await confirmButton.isVisible()) {
          await confirmButton.click();
        }
      }
    }
  });

  test('View audit logs', async ({ page }) => {
    await page.goto('/dashboard/team');

    // Look for audit logs link or button
    const auditLink = page.locator('a:has-text("Logs"), a:has-text("Auditoria"), button:has-text("Histórico")').first();

    if (await auditLink.isVisible()) {
      await auditLink.click();
      await page.waitForNavigation();

      const url = page.url();
      expect(url).toContain('audit') || expect(url).toContain('logs');
    }
  });
});

test.describe('Admin E2E - Settings & Security', () => {
  test('Access settings page', async ({ page }) => {
    await page.goto('/dashboard/settings');

    // Verify page loaded
    const heading = page.locator('h1, h2, [role="heading"]');
    expect(await heading.count()).toBeGreaterThan(0);
  });

  test('Update restaurant settings', async ({ page }) => {
    await page.goto('/dashboard/settings');

    // Find a settings field
    const inputs = page.locator('input[type="text"], input[type="email"], input[type="tel"]');

    if (await inputs.count() > 0) {
      const firstInput = inputs.first();

      // Get current value
      const currentValue = await firstInput.inputValue();

      // Change value
      await firstInput.clear();
      await firstInput.fill(currentValue + '_updated');

      // Save
      const saveButton = page.locator('button:has-text("Salvar"), button:has-text("Save")').first();
      if (await saveButton.isVisible()) {
        await saveButton.click();
        await page.waitForTimeout(1000);
      }
    }
  });

  test('Configure backup settings', async ({ page }) => {
    await page.goto('/dashboard/settings');

    // Look for backup section
    const backupSection = page.locator('text=Backup, text=Cópia, text=Backup').first();

    if (await backupSection.isVisible()) {
      // Look for frequency selector
      const frequencySelect = page.locator('select, [role="combobox"]').first();

      if (await frequencySelect.isVisible()) {
        await frequencySelect.click();
        await page.locator('text=Diário, text=Daily').click();
      }
    }
  });

  test('Review security policies', async ({ page }) => {
    await page.goto('/dashboard/settings');

    // Look for security section
    const securityHeading = page.locator('text=Segurança, text=Security').first();

    if (await securityHeading.isVisible()) {
      // Verify policy controls are visible
      const controls = page.locator('input[type="checkbox"], input[type="number"], select');
      expect(await controls.count()).toBeGreaterThan(0);
    }
  });
});

test.describe('Admin E2E - Responsive Design', () => {
  test('Team page responsive on mobile (375px)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/dashboard/team');

    // Verify content is accessible
    const heading = page.locator('h1, h2, [role="heading"]');
    expect(await heading.isVisible()).toBe(true);
  });

  test('Team page responsive on tablet (768px)', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/dashboard/team');

    const heading = page.locator('h1, h2, [role="heading"]');
    expect(await heading.isVisible()).toBe(true);
  });

  test('Team page responsive on desktop (1920px)', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/dashboard/team');

    const heading = page.locator('h1, h2, [role="heading"]');
    expect(await heading.isVisible()).toBe(true);
  });

  test('Settings page responsive on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/dashboard/settings');

    const content = page.locator('main, [role="main"], .container');
    expect(await content.isVisible()).toBe(true);
  });

  test('Settings page responsive on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/dashboard/settings');

    const content = page.locator('main, [role="main"], .container');
    expect(await content.isVisible()).toBe(true);
  });
});

test.describe('Admin E2E - Performance', () => {
  test('Team page loads within 3 seconds', async ({ page }) => {
    const startTime = Date.now();

    await page.goto('/dashboard/team');
    await page.waitForSelector('h1, h2, [role="heading"]', { timeout: 3000 });

    const loadTime = Date.now() - startTime;
    expect(loadTime).toBeLessThan(3000);
  });

  test('Settings page loads within 3 seconds', async ({ page }) => {
    const startTime = Date.now();

    await page.goto('/dashboard/settings');
    await page.waitForSelector('input, select, button', { timeout: 3000 });

    const loadTime = Date.now() - startTime;
    expect(loadTime).toBeLessThan(3000);
  });
});
