import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { defineLocator } from '../utils/locatorBuilder';
import { ROUTES } from '../constants/urls';
import { Module } from '../constants/enums';
import { TIMEOUTS } from '../constants/timeouts';

const MODULE_ROUTE: Record<Module, string> = {
  [Module.ADMIN]: '/web/index.php/admin/viewAdminModule',
  [Module.PIM]: '/web/index.php/pim/viewPimModule',
  [Module.LEAVE]: ROUTES.LEAVE_MODULE,
  [Module.TIME]: '/web/index.php/time/viewTimeModule',
  [Module.RECRUITMENT]: '/web/index.php/recruitment/viewRecruitmentModule',
  [Module.MY_INFO]: ROUTES.MY_INFO,
  [Module.PERFORMANCE]: '/web/index.php/performance/viewPerformanceModule',
  [Module.DASHBOARD]: ROUTES.DASHBOARD,
  [Module.DIRECTORY]: ROUTES.DIRECTORY,
  [Module.MAINTENANCE]: ROUTES.MAINTENANCE,
  [Module.CLAIM]: '/web/index.php/claim/viewClaimModule',
  [Module.BUZZ]: ROUTES.BUZZ,
};

export class DashboardPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  private readonly locators = {
    sidebarMenuItem: (name: string) =>
      defineLocator(`Dashboard.menu.${name}`, {
        role: { name: 'link', options: { name } },
        css: `.oxd-main-menu-item:has-text("${name}")`,
      }),
    userDropdownTrigger: defineLocator('Dashboard.userDropdown', {
      css: '.oxd-userdropdown-tab',
    }),
    logoutLink: defineLocator('Dashboard.logout', {
      role: { name: 'link', options: { name: 'Logout' } },
      text: 'Logout',
    }),
    aboutLink: defineLocator('Dashboard.about', { text: 'About' }),
    changePasswordLink: defineLocator('Dashboard.changePassword', { text: 'Change Password' }),
    supportLink: defineLocator('Dashboard.support', { text: 'Support' }),
    userDropdownName: defineLocator('Dashboard.userName', { css: '.oxd-userdropdown-name' }),
    dashboardWidget: (title: string) =>
      defineLocator(`Dashboard.widget.${title}`, {
        css: `.orangehrm-dashboard-widget:has-text("${title}"), .oxd-text--h6:has-text("${title}")`,
      }),
    quickLaunchCard: (title: string) =>
      defineLocator(`Dashboard.quickLaunch.${title}`, {
        css: `.orangehrm-quick-launch-card:has-text("${title}")`,
      }),
    pageHeaderTitle: defineLocator('Dashboard.pageHeaderTitle', {
      css: '.oxd-topbar-header-breadcrumb h6, h6',
    }),
    breadcrumbModuleName: defineLocator('Dashboard.breadcrumbModule', {
      css: '.oxd-topbar-header-breadcrumb-module',
    }),
  };

  async open(): Promise<void> {
    await this.goto(ROUTES.DASHBOARD);
    // The shared public demo instance can be slow to render this page under load —
    // give it more room than the default MEDIUM timeout before failing.
    await this.expectVisible(this.locators.sidebarMenuItem('Admin'), { timeout: TIMEOUTS.LONG });
  }

  async navigateToModule(module: Module): Promise<void> {
    await this.click(this.locators.sidebarMenuItem(module));
    await this.waitForSpinnerToDisappear();
  }

  async expectAllMenuItemsVisible(): Promise<void> {
    for (const module of Object.values(Module)) {
      await this.expectVisible(this.locators.sidebarMenuItem(module));
    }
  }

  async logout(): Promise<void> {
    await this.click(this.locators.userDropdownTrigger);
    await this.click(this.locators.logoutLink);
  }

  async openChangePassword(): Promise<void> {
    await this.click(this.locators.userDropdownTrigger);
    await this.click(this.locators.changePasswordLink);
  }

  async openAbout(): Promise<void> {
    await this.click(this.locators.userDropdownTrigger);
    await this.click(this.locators.aboutLink);
  }

  async expectWidgetVisible(title: string): Promise<void> {
    await this.expectVisible(this.locators.dashboardWidget(title));
  }

  async expectPageHeader(title: string | RegExp): Promise<void> {
    await this.expectText(this.locators.pageHeaderTitle, title);
  }

  async getLoggedInUserName(): Promise<string> {
    return this.getText(this.locators.userDropdownName);
  }

  moduleRoute(module: Module): string {
    return MODULE_ROUTE[module];
  }
}
