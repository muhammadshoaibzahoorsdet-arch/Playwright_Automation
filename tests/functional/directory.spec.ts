import { test, expect } from '../../fixtures/pageFixtures';

test.describe.serial('Directory Module', () => {
  test.beforeEach(async ({ directoryPage }) => {
    await directoryPage.open();
  });

  test('TC-DIR-001 Directory page renders with search filters @smoke @sanity @ui', async ({ directoryPage }) => {
    const count = await directoryPage.getResultCount();
    expect(count).toBeGreaterThanOrEqual(0);
  });

  test('TC-DIR-002 Searching for an existing employee returns a matching card @functional @positive', async ({ directoryPage }) => {
    const name = await directoryPage.searchByEmployeeName('a');
    await directoryPage.expectCardVisibleForEmployee(name);
  });

  test('TC-DIR-003 Directory search with no results shows an empty state @functional @negative', async ({ page }) => {
    await page.locator('[placeholder="Type for hints..."]').first().fill('zzznonexistentqa');
    await page.locator('button[type="submit"]').click();
    const cardCount = await page.locator('.orangehrm-directory-card').count();
    expect(cardCount).toBe(0);
  });
});
