import { test, expect } from '../../fixtures/pageFixtures';

test.describe('Performance Module', () => {
  test('TC-PERF-001 Performance Trackers page renders with search filters @smoke @sanity @ui', async ({ performancePage }) => {
    await performancePage.openTrackers();
  });

  test('TC-PERF-002 My Trackers page is reachable without error @functional @navigation', async ({ performancePage, page }) => {
    await performancePage.openMyTrackers();
    await expect(page).toHaveURL(/performance\/viewMyPerformanceTrackerList/);
  });

  test('TC-PERF-003 Employee Trackers list is reachable without error @functional @navigation', async ({ performancePage, page }) => {
    await performancePage.openEmployeeTrackerList();
    await expect(page).toHaveURL(/performance\/viewEmployeePerformanceTrackerList/);
  });
});
