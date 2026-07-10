import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { defineLocator } from '../utils/locatorBuilder';
import { DataTable } from './components/DataTable';
import { ROUTES } from '../constants/urls';

export class PerformancePage extends BasePage {
  readonly table: DataTable;

  constructor(page: Page) {
    super(page);
    this.table = new DataTable(page);
  }

  private readonly locators = {
    searchButton: defineLocator('Performance.search', {
      role: { name: 'button', options: { name: 'Search' } },
      css: 'button[type="submit"]',
    }),
    addGoalButton: defineLocator('Performance.addGoal', {
      role: { name: 'button', options: { name: 'Add' } },
    }),
    pageTitle: defineLocator('Performance.title', { css: 'h6' }),
  };

  async openTrackers(): Promise<void> {
    await this.goto(ROUTES.PERFORMANCE_TRACKERS);
    await this.expectVisible(this.locators.searchButton);
  }

  async openMyTrackers(): Promise<void> {
    await this.goto(ROUTES.PERFORMANCE_MY_TRACKERS);
  }

  async openEmployeeTrackerList(): Promise<void> {
    await this.goto(ROUTES.PERFORMANCE_EMPLOYEE_TRACKERS);
  }

  async search(): Promise<void> {
    await this.click(this.locators.searchButton);
    await this.waitForSpinnerToDisappear();
  }

  async expectNoRecordsFound(): Promise<void> {
    await this.table.expectNoRecordsFound();
  }

  async getRowCount(): Promise<number> {
    return this.table.rowCount();
  }
}
