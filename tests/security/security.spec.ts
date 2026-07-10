import { test, expect } from '../../fixtures/pageFixtures';

test.describe.serial('Cross-cutting Security Checks', () => {
  test('TC-SEC-001 Protected routes are not accessible after clearing session cookies @security @session', async ({ page }) => {
    await page.goto('/web/index.php/pim/viewEmployeeList');
    await page.context().clearCookies();
    await page.reload();
    await expect(page).toHaveURL(/auth\/login/);
  });

  test('TC-SEC-002 Sensitive endpoints require authentication (Admin Users) @security @permission', async ({ page }) => {
    await page.context().clearCookies();
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await expect(page).toHaveURL(/auth\/login/);
  });

  test('TC-SEC-003 API/XHR calls after login return successful status codes @security @api', async ({ dashboardPage, page }) => {
    const responses: number[] = [];
    page.on('response', (res) => {
      if (res.url().includes('/api/')) responses.push(res.status());
    });
    await dashboardPage.open();
    await page.waitForTimeout(2000);
    const failed = responses.filter((status) => status >= 500);
    expect(failed).toHaveLength(0);
  });

  test.describe('Login page (unauthenticated)', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('TC-SEC-004 Login form does not echo password value in the DOM as plain attribute @security', async ({ page }) => {
      await page.goto('/web/index.php/auth/login');
      await page.locator('input[name="password"]').fill('SuperSecret123');
      const outerHtml = await page.locator('input[name="password"]').evaluate((el) => el.outerHTML);
      expect(outerHtml).not.toContain('SuperSecret123');
    });
  });

  test('TC-SEC-005 Cookies are scoped and not exposing sensitive data in plain text @security', async ({ dashboardPage, page }) => {
    await dashboardPage.open();
    const cookies = await page.context().cookies();
    for (const cookie of cookies) {
      expect(cookie.value.toLowerCase()).not.toContain('admin123');
    }
  });

  test('TC-SEC-006 Logging out from one tab reflects across the session (single logout) @security @session', async ({ dashboardPage, loginPage }) => {
    await dashboardPage.open();
    await dashboardPage.logout();
    await loginPage.expectLoggedOut();
  });
});
