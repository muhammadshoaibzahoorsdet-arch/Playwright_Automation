import { test, expect } from '../../fixtures/pageFixtures';
import {
  BOUNDARY_CREDENTIALS,
  INVALID_CREDENTIALS,
  SQL_INJECTION_CREDENTIALS,
  VALID_ADMIN_CREDENTIALS,
  XSS_PAYLOAD_CREDENTIALS,
} from '../../data/credentials';
import { ROUTES } from '../../constants/urls';

test.describe.serial('Login Module', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('TC-LOGIN-001 Login page renders with all core elements @smoke @sanity @ui', async ({ page }) => {
    await expect(page).toHaveTitle(/OrangeHRM/);
    await expect(page.locator('input[name="username"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
    await expect(page.getByText('Forgot your password?')).toBeVisible();
  });

  test('TC-LOGIN-002 Valid Admin credentials log in successfully @smoke @functional @positive', async ({ loginPage, dashboardPage, page }) => {
    await loginPage.loginWithCredentials(VALID_ADMIN_CREDENTIALS);
    await expect(page).toHaveURL(/dashboard\/index/);
    await dashboardPage.expectWidgetVisible('Time at Work');
  });

  test('TC-LOGIN-003 Empty form submission shows required field errors @regression @negative @validation', async ({ loginPage }) => {
    await loginPage.submitEmptyForm();
    await loginPage.expectRequiredFieldErrors(2);
  });

  test('TC-LOGIN-004 Invalid credentials show generic error message @regression @negative @security', async ({ loginPage }) => {
    await loginPage.loginWithCredentials(INVALID_CREDENTIALS);
    await loginPage.expectInvalidCredentialsError();
  });

  test('TC-LOGIN-006 SQL injection payload is rejected, not authenticated @security @negative', async ({ loginPage, page }) => {
    await loginPage.loginWithCredentials(SQL_INJECTION_CREDENTIALS);
    await expect(page).not.toHaveURL(/dashboard/);
    await loginPage.expectInvalidCredentialsError();
  });

  test('TC-LOGIN-007 XSS payload in username is not executed and login fails @security @negative', async ({ loginPage, page }) => {
    let dialogFired = false;
    page.on('dialog', async (dialog) => {
      dialogFired = true;
      await dialog.dismiss();
    });
    await loginPage.loginWithCredentials(XSS_PAYLOAD_CREDENTIALS);
    await page.waitForTimeout(1000);
    expect(dialogFired).toBe(false);
    await expect(page).not.toHaveURL(/dashboard/);
  });

  test('TC-LOGIN-009 Very long username (60 chars) is handled without crash @boundary @negative', async ({ loginPage }) => {
    await loginPage.loginWithCredentials(BOUNDARY_CREDENTIALS.longUsername);
    await loginPage.expectInvalidCredentialsError();
  });

  test('TC-LOGIN-011 Forgot password link navigates to reset password page @functional @navigation', async ({ loginPage, page }) => {
    await loginPage.clickForgotPassword();
    await expect(page).toHaveURL(/requestPasswordResetCode/);
  });

  test('TC-LOGIN-012 Requesting password reset for a valid user shows confirmation @functional @positive', async ({ loginPage }) => {
    await loginPage.requestPasswordReset(VALID_ADMIN_CREDENTIALS.username);
    await loginPage.expectResetConfirmation();
  });

  test('TC-LOGIN-013 Password field masks input @ui @security', async ({ page }) => {
    await page.locator('input[name="password"]').fill('admin123');
    const type = await page.locator('input[name="password"]').getAttribute('type');
    expect(type).toBe('password');
  });

  test('TC-LOGIN-014 Direct navigation to a protected route without auth redirects to login @security @session', async ({ page }) => {
    await page.goto(ROUTES.PIM_EMPLOYEE_LIST);
    await expect(page).toHaveURL(/auth\/login/);
  });

  test('TC-LOGIN-015 Login is case-sensitive for password @negative @security', async ({ loginPage }) => {
    await loginPage.login(VALID_ADMIN_CREDENTIALS.username, VALID_ADMIN_CREDENTIALS.password.toUpperCase());
    await loginPage.expectInvalidCredentialsError();
  });

  test('TC-LOGIN-016 Repeated failed login attempts each show the same error (no account lockout leakage) @security @regression', async ({ loginPage }) => {
    for (let i = 0; i < 3; i++) {
      await loginPage.loginWithCredentials(INVALID_CREDENTIALS);
      await loginPage.expectInvalidCredentialsError();
      await loginPage.open();
    }
  });
});
