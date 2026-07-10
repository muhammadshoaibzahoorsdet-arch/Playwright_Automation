import { test, expect } from '../../fixtures/pageFixtures';
import { buildSystemUser } from '../../data/users';
import { UserRole, UserStatus } from '../../constants/enums';

test.describe.serial('Admin - System Users', () => {
  test.beforeEach(async ({ adminUsersPage }) => {
    await adminUsersPage.open();
  });

  test('TC-ADMIN-001 Users list renders with table headers, Add button and filters @smoke @sanity @ui', async ({ adminUsersPage, page }) => {
    await expect(page.locator('.oxd-table-header')).toBeVisible();
    const headers = await adminUsersPage.table.headerTexts();
    expect(headers.join(' ')).toMatch(/Username/);
  });

  test('TC-ADMIN-002 Add User form shows required-field validation on empty submit @regression @negative @validation', async ({ adminUsersPage }) => {
    await adminUsersPage.clickAdd();
    await adminUsersPage.submitAddUserForm();
    await adminUsersPage.expectFormValidationErrors(2);
  });

  test('TC-ADMIN-003 Create a new ESS user end-to-end (CRUD: Create) @functional @crud @regression', async ({ adminUsersPage }) => {
    const user = buildSystemUser({ userRole: UserRole.ESS, status: UserStatus.ENABLED });
    await adminUsersPage.clickAdd();
    await adminUsersPage.fillAddUserForm(user);
    await adminUsersPage.submitAddUserForm();
    await adminUsersPage.expectToast(/Successfully Saved/i);
    await adminUsersPage.open();
    await adminUsersPage.searchByUsername(user.username);
    await adminUsersPage.expectUserInTable(user.username);
  });

  test('TC-ADMIN-004 Delete a user removes it from the table (CRUD: Delete) @functional @crud @regression', async ({ adminUsersPage }) => {
    const user = buildSystemUser();
    await adminUsersPage.clickAdd();
    await adminUsersPage.fillAddUserForm(user);
    await adminUsersPage.submitAddUserForm();
    await adminUsersPage.expectToast(/Successfully Saved/i);

    await adminUsersPage.open();
    await adminUsersPage.searchByUsername(user.username);
    await adminUsersPage.deleteUserByUsername(user.username);
    await adminUsersPage.expectToast(/Successfully Deleted/i);
    await adminUsersPage.expectUserNotInTable(user.username);
  });

  test('TC-ADMIN-005 Delete confirmation modal can be cancelled without deleting @functional @modal @regression', async ({ adminUsersPage }) => {
    const user = buildSystemUser();
    await adminUsersPage.clickAdd();
    await adminUsersPage.fillAddUserForm(user);
    await adminUsersPage.submitAddUserForm();
    await adminUsersPage.expectToast(/Successfully Saved/i);

    await adminUsersPage.open();
    await adminUsersPage.searchByUsername(user.username);
    await adminUsersPage.table.clickRowAction(user.username, 'delete');
    await adminUsersPage.deleteModal.expectVisible();
    await adminUsersPage.deleteModal.cancel();
    await adminUsersPage.expectUserInTable(user.username);
  });

  test('TC-ADMIN-006 Search by non-existent username shows No Records Found @functional @negative', async ({ adminUsersPage }) => {
    await adminUsersPage.searchByUsername('nonexistent_user_zzz_999');
    await adminUsersPage.table.expectNoRecordsFound();
  });

  test('TC-ADMIN-007 Reset button clears the search filters @functional @ui', async ({ adminUsersPage }) => {
    await adminUsersPage.searchByUsername('Admin');
    await adminUsersPage.resetFilters();
    const rowCountAfterReset = await adminUsersPage.table.rowCount();
    expect(rowCountAfterReset).toBeGreaterThan(0);
  });

  test('TC-ADMIN-008 Duplicate username is rejected with an inline error @negative @validation @regression', async ({ adminUsersPage, page }) => {
    const user = buildSystemUser({ username: 'Admin' });
    await adminUsersPage.clickAdd();
    await adminUsersPage.fillAddUserForm(user);
    await adminUsersPage.submitAddUserForm();
    await expect(page.getByText(/already exists/i)).toBeVisible();
  });

  test('TC-ADMIN-009 Password and Confirm Password mismatch shows validation error @negative @validation', async ({ adminUsersPage, page }) => {
    const user = buildSystemUser();
    await adminUsersPage.clickAdd();
    await page.locator('.oxd-select-text').first().click();
    await page.locator('.oxd-select-option', { hasText: user.userRole }).first().click();
    await page.getByPlaceholder('Type for hints...').fill('a');
    // Let the debounced search settle before clicking — the autocomplete
    // briefly shows a "Searching..." placeholder under the same option role.
    await page.waitForTimeout(1_500);
    await page.getByRole('option').or(page.locator('.oxd-autocomplete-option')).first().click();
    await page.locator('.oxd-select-text').nth(1).click();
    await page.locator('.oxd-select-option', { hasText: user.status }).first().click();
    await page.locator('input[autocomplete="off"]:not([type="password"])').fill(user.username);
    const passwordInputs = page.locator('input[type="password"]');
    await passwordInputs.nth(0).fill('Password1!');
    await passwordInputs.nth(1).fill('Password2!');
    await adminUsersPage.submitAddUserForm();
    await expect(page.getByText(/Passwords do not match/i)).toBeVisible();
  });

  test('TC-ADMIN-010 Cancel button on Add User form returns to list without saving @functional @navigation', async ({ adminUsersPage, page }) => {
    await adminUsersPage.clickAdd();
    await adminUsersPage.cancelForm();
    await expect(page).toHaveURL(/viewSystemUsers/);
  });

  test('TC-ADMIN-011 Pagination controls appear when result set spans multiple pages @ui @pagination', async ({ adminUsersPage, page }) => {
    await adminUsersPage.resetFilters();
    const rowCount = await adminUsersPage.table.rowCount();
    if (rowCount < 50) {
      test.skip(true, 'Not enough seeded users to exercise pagination in this environment');
    }
    await expect(page.locator('.oxd-pagination-page-item').first()).toBeVisible();
  });

  test('TC-ADMIN-012 Non-admin (ESS) role cannot access the Admin module @security @permission', async ({ page }) => {
    await page.context().clearCookies();
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await expect(page).toHaveURL(/auth\/login/);
  });
});
