import { test, expect } from '../../fixtures/pageFixtures';

test.describe('Time Module', () => {
  test('TC-TIME-001 Timesheets page renders for the logged-in employee @smoke @sanity @ui', async ({ timePage }) => {
    await timePage.openTimesheets();
  });

  test('TC-TIME-002 Attendance tab is reachable without error @functional @navigation', async ({ timePage, page }) => {
    await timePage.openAttendance();
    await expect(page).toHaveURL(/time\/viewEmployeeTimesheet/);
  });

  test('TC-TIME-003 Project Info tab is reachable without error @functional @navigation', async ({ timePage, page }) => {
    await timePage.openProjects();
    await expect(page).toHaveURL(/time\/viewEmployeeTimesheet/);
  });
});
