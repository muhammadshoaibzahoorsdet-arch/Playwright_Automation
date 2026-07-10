import { test, expect } from '../../fixtures/pageFixtures';
import { DataGenerator } from '../../utils/dataGenerator';

test.describe('My Info Module', () => {
  test.beforeEach(async ({ myInfoPage }) => {
    await myInfoPage.open();
  });

  test('TC-MYINFO-001 Personal Details tab renders with employee name fields @smoke @sanity @ui', async ({ myInfoPage }) => {
    const value = await myInfoPage.getFirstNameValue();
    expect(value.length).toBeGreaterThan(0);
  });

  test('TC-MYINFO-002 Updating first name saves successfully (CRUD: Update) @functional @crud @regression', async ({ myInfoPage }) => {
    const originalName = await myInfoPage.getFirstNameValue();
    const newName = DataGenerator.uniqueEmployeeFirstName('Updated');
    await myInfoPage.updateFirstName(newName);
    await myInfoPage.expectSavedToast();
    await myInfoPage.open();
    const savedName = await myInfoPage.getFirstNameValue();
    expect(savedName).toBe(newName);
    await myInfoPage.updateFirstName(originalName);
  });

  test('TC-MYINFO-003 Personal Details exposes navigation tabs (Contact, Emergency, etc.) @ui @navigation', async ({ myInfoPage, page }) => {
    await expect(page.locator('.oxd-topbar-body-nav-tab-item, .orangehrm-tabs a').first()).toBeVisible();
    await myInfoPage.openTab('Contact Details');
    await expect(page).toHaveURL(/contactDetails/);
  });

  test('TC-MYINFO-004 Emergency Contacts tab loads without error @functional @navigation', async ({ myInfoPage, page }) => {
    await myInfoPage.openTab('Emergency Contacts');
    await expect(page.locator('h6, .oxd-topbar-header-breadcrumb').first()).toBeVisible();
  });

  test('TC-MYINFO-005 Clearing first name and saving shows required error @negative @validation', async ({ page }) => {
    await page.locator('input[name="firstName"]').fill('');
    await page.waitForTimeout(300);
    await page.locator('button:has-text("Save")').first().click();
    await expect(page.locator('.oxd-input-field-error-message').first()).toBeVisible({ timeout: 15_000 });
  });
});
