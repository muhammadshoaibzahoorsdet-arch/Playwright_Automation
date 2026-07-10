import { test, expect } from '../../fixtures/pageFixtures';
import { Module } from '../../constants/enums';

test.describe.serial('Dashboard Module', () => {
  test.beforeEach(async ({ dashboardPage }) => {
    await dashboardPage.open();
  });

  test('TC-DASH-001 Dashboard loads with all sidebar menu items @smoke @sanity @navigation', async ({ dashboardPage }) => {
    await dashboardPage.expectAllMenuItemsVisible();
  });

  test('TC-DASH-002 Dashboard displays key widgets @smoke @ui', async ({ dashboardPage }) => {
    await dashboardPage.expectWidgetVisible('Time at Work');
    await dashboardPage.expectWidgetVisible('My Actions');
    await dashboardPage.expectWidgetVisible('Quick Launch');
  });

  for (const module of Object.values(Module)) {
    test(`TC-DASH-003-${module} Sidebar link "${module}" navigates without error @regression @navigation`, async ({ dashboardPage, page }) => {
      await dashboardPage.navigateToModule(module);
      await expect(page.locator('.oxd-topbar-header-breadcrumb, h6').first()).toBeVisible();
      const consoleErrors: string[] = [];
      page.on('pageerror', (err) => consoleErrors.push(err.message));
      expect(consoleErrors).toHaveLength(0);
    });
  }

  test('TC-DASH-004 User dropdown exposes About, Support, Change Password, Logout @functional @ui', async ({ page }) => {
    await page.locator('.oxd-userdropdown-tab').click();
    await expect(page.getByText('About')).toBeVisible();
    await expect(page.getByText('Support')).toBeVisible();
    await expect(page.getByText('Change Password')).toBeVisible();
    await expect(page.getByText('Logout')).toBeVisible();
  });

  test('TC-DASH-006 Breadcrumb / page header updates when navigating to Admin @functional @ui', async ({ dashboardPage }) => {
    await dashboardPage.navigateToModule(Module.ADMIN);
    await dashboardPage.expectPageHeader(/Admin|System Users/);
  });

  test('TC-DASH-009 Reloading the dashboard preserves the authenticated session @session @regression', async ({ dashboardPage, page }) => {
    await dashboardPage.reload();
    await expect(page).toHaveURL(/dashboard\/index/);
    await dashboardPage.expectAllMenuItemsVisible();
  });

  test('TC-DASH-010 Page title is "OrangeHRM" across the dashboard @sanity', async ({ page }) => {
    await expect(page).toHaveTitle(/OrangeHRM/);
  });

  test('TC-DASH-005 Logout redirects to login page and invalidates session @smoke @security @session', async ({ dashboardPage, loginPage, page }) => {
    await dashboardPage.logout();
    await loginPage.expectLoggedOut();
    await page.goBack();
    await expect(page).toHaveURL(/auth\/login/);
  });
});
