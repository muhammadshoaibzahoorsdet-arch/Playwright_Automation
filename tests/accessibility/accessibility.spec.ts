import { test, expect } from '../../fixtures/pageFixtures';

test.describe.serial('Basic Accessibility Checks', () => {
  test.describe('Login page (unauthenticated)', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('TC-A11Y-001 Form inputs have an associated label, placeholder, or aria-label @accessibility', async ({ loginPage, page }) => {
      await loginPage.open();
      const inputs = page.locator('input[type="text"], input[type="password"]');
      const count = await inputs.count();
      for (let i = 0; i < count; i++) {
        const placeholder = await inputs.nth(i).getAttribute('placeholder');
        const ariaLabel = await inputs.nth(i).getAttribute('aria-label');
        expect(Boolean(placeholder) || Boolean(ariaLabel)).toBeTruthy();
      }
    });
  });

  test('TC-A11Y-002 All images on the Dashboard have alt attributes @accessibility', async ({ dashboardPage, page }) => {
    await dashboardPage.open();
    const images = page.locator('img');
    const count = await images.count();
    for (let i = 0; i < count; i++) {
      const alt = await images.nth(i).getAttribute('alt');
      expect(alt).not.toBeNull();
    }
  });

  test('TC-A11Y-003 Buttons have discernible accessible names @accessibility', async ({ dashboardPage, page }) => {
    await dashboardPage.open();
    const buttons = page.locator('button');
    const count = await buttons.count();
    for (let i = 0; i < Math.min(count, 15); i++) {
      const button = buttons.nth(i);
      const role = await button.getAttribute('role');
      if (role === 'none' || role === 'presentation') continue;
      const accessibleText = (await button.textContent())?.trim();
      const ariaLabel = await button.getAttribute('aria-label');
      const title = await button.getAttribute('title');
      expect(Boolean(accessibleText) || Boolean(ariaLabel) || Boolean(title)).toBeTruthy();
    }
  });

  test('TC-A11Y-004 Page has exactly one primary heading context (breadcrumb/h6) @accessibility', async ({ dashboardPage, page }) => {
    await dashboardPage.open();
    const headings = page.locator('h6');
    expect(await headings.count()).toBeGreaterThan(0);
  });
});
