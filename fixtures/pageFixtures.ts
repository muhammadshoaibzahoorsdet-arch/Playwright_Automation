import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { AdminUsersPage } from '../pages/AdminUsersPage';
import { PimEmployeeListPage } from '../pages/PimEmployeeListPage';
import { PimAddEmployeePage } from '../pages/PimAddEmployeePage';
import { MyInfoPage } from '../pages/MyInfoPage';
import { LeaveApplyPage } from '../pages/LeaveApplyPage';
import { LeaveListPage } from '../pages/LeaveListPage';
import { TimePage } from '../pages/TimePage';
import { RecruitmentPage } from '../pages/RecruitmentPage';
import { PerformancePage } from '../pages/PerformancePage';
import { DirectoryPage } from '../pages/DirectoryPage';
import { MaintenancePage } from '../pages/MaintenancePage';
import { ClaimPage } from '../pages/ClaimPage';
import { BuzzPage } from '../pages/BuzzPage';

interface PageFixtures {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  adminUsersPage: AdminUsersPage;
  pimEmployeeListPage: PimEmployeeListPage;
  pimAddEmployeePage: PimAddEmployeePage;
  myInfoPage: MyInfoPage;
  leaveApplyPage: LeaveApplyPage;
  leaveListPage: LeaveListPage;
  timePage: TimePage;
  recruitmentPage: RecruitmentPage;
  performancePage: PerformancePage;
  directoryPage: DirectoryPage;
  maintenancePage: MaintenancePage;
  claimPage: ClaimPage;
  buzzPage: BuzzPage;
}

export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  adminUsersPage: async ({ page }, use) => {
    await use(new AdminUsersPage(page));
  },
  pimEmployeeListPage: async ({ page }, use) => {
    await use(new PimEmployeeListPage(page));
  },
  pimAddEmployeePage: async ({ page }, use) => {
    await use(new PimAddEmployeePage(page));
  },
  myInfoPage: async ({ page }, use) => {
    await use(new MyInfoPage(page));
  },
  leaveApplyPage: async ({ page }, use) => {
    await use(new LeaveApplyPage(page));
  },
  leaveListPage: async ({ page }, use) => {
    await use(new LeaveListPage(page));
  },
  timePage: async ({ page }, use) => {
    await use(new TimePage(page));
  },
  recruitmentPage: async ({ page }, use) => {
    await use(new RecruitmentPage(page));
  },
  performancePage: async ({ page }, use) => {
    await use(new PerformancePage(page));
  },
  directoryPage: async ({ page }, use) => {
    await use(new DirectoryPage(page));
  },
  maintenancePage: async ({ page }, use) => {
    await use(new MaintenancePage(page));
  },
  claimPage: async ({ page }, use) => {
    await use(new ClaimPage(page));
  },
  buzzPage: async ({ page }, use) => {
    await use(new BuzzPage(page));
  },
});

export { expect } from '@playwright/test';
