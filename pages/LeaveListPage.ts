import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { defineLocator } from '../utils/locatorBuilder';
import { DataTable } from './components/DataTable';
import { OxdSelect } from './components/OxdSelect';
import { ROUTES } from '../constants/urls';

export class LeaveListPage extends BasePage {
  readonly table: DataTable;

  constructor(page: Page) {
    super(page);
    this.table = new DataTable(page);
  }

  private readonly locators = {
    searchButton: defineLocator('LeaveList.search', {
      role: { name: 'button', options: { name: 'Search' } },
      css: 'button[type="submit"]',
    }),
    resetButton: defineLocator('LeaveList.reset', {
      role: { name: 'button', options: { name: 'Reset' } },
    }),
    statusBadge: (status: string) =>
      defineLocator(`LeaveList.status.${status}`, {
        css: `.oxd-table-cell:has-text("${status}")`,
      }),
  };

  async open(): Promise<void> {
    await this.goto(ROUTES.LEAVE_LIST);
    await this.expectVisible(this.locators.searchButton);
  }

  async filterByStatus(status: string): Promise<void> {
    await OxdSelect.byLabel(this.page, 'Show Leave with Status').select(status);
    await this.click(this.locators.searchButton);
    await this.waitForSpinnerToDisappear();
  }

  async search(): Promise<void> {
    await this.click(this.locators.searchButton);
    await this.waitForSpinnerToDisappear();
  }

  async resetFilters(): Promise<void> {
    await this.click(this.locators.resetButton);
  }

  async expectRowWithStatus(status: string): Promise<void> {
    await this.expectVisible(this.locators.statusBadge(status));
  }

  async getRowCount(): Promise<number> {
    return this.table.rowCount();
  }

  async expectNoRecordsFound(): Promise<void> {
    await this.table.expectNoRecordsFound();
  }
}
