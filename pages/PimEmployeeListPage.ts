import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { defineLocator } from '../utils/locatorBuilder';
import { DataTable } from './components/DataTable';
import { ConfirmationModal } from './components/ConfirmationModal';
import { ROUTES } from '../constants/urls';
import { TIMEOUTS } from '../constants/timeouts';

export class PimEmployeeListPage extends BasePage {
  readonly table: DataTable;
  readonly deleteModal: ConfirmationModal;

  constructor(page: Page) {
    super(page);
    this.table = new DataTable(page);
    this.deleteModal = new ConfirmationModal(page);
  }

  private readonly locators = {
    addButton: defineLocator('PimEmployeeList.add', {
      role: { name: 'button', options: { name: 'Add' } },
      text: 'Add',
    }),
    searchButton: defineLocator('PimEmployeeList.search', {
      role: { name: 'button', options: { name: 'Search' } },
      css: 'button[type="submit"]',
    }),
    resetButton: defineLocator('PimEmployeeList.reset', {
      role: { name: 'button', options: { name: 'Reset' } },
    }),
    employeeNameFilterInput: defineLocator('PimEmployeeList.filter.name', {
      placeholder: 'Type for hints...',
    }),
    employeeNameSuggestion: defineLocator('PimEmployeeList.filter.nameSuggestion', {
      role: { name: 'option' },
      css: '.oxd-autocomplete-option',
    }),
    employeeIdFilterInput: defineLocator('PimEmployeeList.filter.id', {
      css: '.oxd-input-group:has-text("Employee Id") input',
    }),
    includeSelect: defineLocator('PimEmployeeList.filter.include', {
      css: '.oxd-select-text',
    }),
    checkboxSelectAll: defineLocator('PimEmployeeList.checkboxAll', {
      css: '.oxd-table-header .oxd-checkbox-wrapper input',
    }),
    deleteSelectedButton: defineLocator('PimEmployeeList.deleteSelected', {
      role: { name: 'button', options: { name: 'Delete Selected' } },
    }),
  };

  async open(): Promise<void> {
    await this.goto(ROUTES.PIM_EMPLOYEE_LIST);
    await this.expectVisible(this.locators.addButton, { timeout: TIMEOUTS.LONG });
    await this.page.locator('.oxd-table-header-cell, .oxd-table-header-cell-wrapper').first().waitFor({ state: 'visible', timeout: TIMEOUTS.LONG }).catch(() => undefined);
  }

  async clickAddEmployee(): Promise<void> {
    await this.click(this.locators.addButton);
  }

  async searchByEmployeeName(name: string): Promise<void> {
    await this.selectFirstAutocompleteSuggestion(this.locators.employeeNameFilterInput, this.locators.employeeNameSuggestion, name);
    await this.click(this.locators.searchButton);
    await this.waitForSpinnerToDisappear();
    await this.page.waitForTimeout(500);
  }

  async searchByEmployeeId(employeeId: string): Promise<void> {
    await this.fill(this.locators.employeeIdFilterInput, employeeId);
    await this.click(this.locators.searchButton);
    await this.waitForSpinnerToDisappear();
    await this.page.waitForTimeout(500);
  }

  async resetFilters(): Promise<void> {
    await this.click(this.locators.resetButton);
    await this.waitForSpinnerToDisappear();
    await this.page.waitForTimeout(500);
  }

  async deleteEmployeeByName(name: string): Promise<void> {
    await this.table.clickRowAction(name, 'delete');
    await this.deleteModal.expectVisible();
    await this.deleteModal.confirm();
  }

  async viewEmployeeByName(name: string): Promise<void> {
    await this.table.rowByText(name).click();
  }

  async expectEmployeeInTable(name: string): Promise<void> {
    await this.table.rowByText(name).waitFor({ state: 'visible' });
  }

  async expectNoRecordsFound(): Promise<void> {
    await this.table.expectNoRecordsFound();
  }

  async getRowCount(): Promise<number> {
    return this.table.rowCount();
  }
}
