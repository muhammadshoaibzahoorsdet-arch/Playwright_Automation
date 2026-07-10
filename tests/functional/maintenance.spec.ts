import { test, expect } from '../../fixtures/pageFixtures';
import { VALID_ADMIN_CREDENTIALS, INVALID_CREDENTIALS } from '../../data/credentials';

test.describe.serial('Maintenance Module', () => {
  test.beforeEach(async ({ maintenancePage }) => {
    await maintenancePage.open();
  });

  test('TC-MAINT-001 Maintenance module prompts for password re-authentication @smoke @sanity @security', async ({ page }) => {
    await expect(page.locator('input[name="username"]')).toBeVisible();
  });

  test('TC-MAINT-002 Incorrect password on re-authentication is rejected @negative @security', async ({ maintenancePage }) => {
    await maintenancePage.reAuthenticate(INVALID_CREDENTIALS.username, INVALID_CREDENTIALS.password);
    await maintenancePage.expectReAuthFailed();
  });

  test('TC-MAINT-003 Correct password grants access to Purchase module @functional @positive @security', async ({ maintenancePage }) => {
    await maintenancePage.reAuthenticate(VALID_ADMIN_CREDENTIALS.username, VALID_ADMIN_CREDENTIALS.password);
    await maintenancePage.expectPurchaseModuleVisible();
  });
});
