import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { defineLocator } from '../utils/locatorBuilder';
import { OxdSelect } from './components/OxdSelect';
import { DataTable } from './components/DataTable';
import { ConfirmationModal } from './components/ConfirmationModal';
import { ROUTES } from '../constants/urls';
import { SystemUser } from '../utils/types';

export class AdminUsersPage extends BasePage {
  readonly table: DataTable;
  readonly deleteModal: ConfirmationModal;

  constructor(page: Page) {
    super(page);
    this.table = new DataTable(page);
    this.deleteModal = new ConfirmationModal(page);
  }

  private readonly locators = {
    addButton: defineLocator('AdminUsers.add', {
      role: { name: 'button', options: { name: 'Add' } },
      text: 'Add',
    }),
    searchButton: defineLocator('AdminUsers.search', {
      role: { name: 'button', options: { name: 'Search' } },
      css: 'button[type="submit"]',
    }),
    resetButton: defineLocator('AdminUsers.reset', {
      role: { name: 'button', options: { name: 'Reset' } },
    }),
    usernameFilterInput: defineLocator('AdminUsers.filter.username', {
      css: '.oxd-form input.oxd-input',
    }),
    employeeNameFilterInput: defineLocator('AdminUsers.filter.employeeName', {
      placeholder: 'Type for hints...',
    }),
    pageTitle: defineLocator('AdminUsers.title', { css: 'h6', text: 'System Users' }),

    formUserRoleSelect: defineLocator('AdminUsers.form.userRole', {
      css: '.oxd-form .oxd-select-text',
    }),
    formEmployeeNameInput: defineLocator('AdminUsers.form.employeeName', {
      placeholder: 'Type for hints...',
    }),
    formEmployeeSuggestion: defineLocator('AdminUsers.form.employeeSuggestion', {
      role: { name: 'option' },
      css: '.oxd-autocomplete-option',
    }),
    formStatusSelect: defineLocator('AdminUsers.form.status', {
      css: '.oxd-form .oxd-select-text',
    }),
    formUsernameInput: defineLocator('AdminUsers.form.username', {
      css: '.oxd-form input[autocomplete="off"]',
    }),
    formPasswordInput: defineLocator('AdminUsers.form.password', {
      css: '.oxd-form input[type="password"]',
    }),
    formConfirmPasswordInput: defineLocator('AdminUsers.form.confirmPassword', {
      css: '.oxd-form input[type="password"] >> nth=1',
    }),
    formSaveButton: defineLocator('AdminUsers.form.save', {
      role: { name: 'button', options: { name: 'Save' } },
    }),
    formCancelButton: defineLocator('AdminUsers.form.cancel', {
      role: { name: 'button', options: { name: 'Cancel' } },
    }),
    formErrorMessages: defineLocator('AdminUsers.form.errors', {
      css: '.oxd-input-field-error-message',
    }),
  };

  async open(): Promise<void> {
    await this.goto(ROUTES.ADMIN_USERS);
    await this.expectVisible(this.locators.addButton);
  }

  async clickAdd(): Promise<void> {
    await this.click(this.locators.addButton);
  }

  async searchByUsername(username: string): Promise<void> {
    await this.fill(this.locators.usernameFilterInput, username);
    await this.click(this.locators.searchButton);
    await this.waitForSpinnerToDisappear();
    // The spinner can flash too briefly to reliably catch on a fast search
    // response, so the table can still hold the previous result set for a
    // moment after this resolves — give the re-render a beat to land.
    await this.page.waitForTimeout(500);
  }

  async filterByUserRole(role: string): Promise<void> {
    await OxdSelect.nth(this.page, 0).select(role);
  }

  async filterByStatus(status: string): Promise<void> {
    await OxdSelect.nth(this.page, 2).select(status);
  }

  async resetFilters(): Promise<void> {
    await this.click(this.locators.resetButton);
    await this.waitForSpinnerToDisappear();
    await this.page.waitForTimeout(500);
  }

  async fillAddUserForm(user: SystemUser): Promise<string> {
    await OxdSelect.nth(this.page, 0).select(user.userRole);
    await this.selectFirstAutocompleteSuggestion(
      this.locators.formEmployeeNameInput,
      this.locators.formEmployeeSuggestion,
      user.employeeName || 'a',
    );
    const selectedEmployeeName = await (await this.locate(this.locators.formEmployeeNameInput)).first().inputValue();
    await OxdSelect.nth(this.page, 1).select(user.status);
    await this.fill(this.locators.formUsernameInput, user.username);
    await this.fill(this.locators.formPasswordInput, user.password);
    await this.fill(this.locators.formConfirmPasswordInput, user.password);
    return selectedEmployeeName;
  }

  async submitAddUserForm(): Promise<void> {
    await this.click(this.locators.formSaveButton);
  }

  async cancelForm(): Promise<void> {
    await this.click(this.locators.formCancelButton);
  }

  async addUser(user: SystemUser): Promise<void> {
    await this.clickAdd();
    await this.fillAddUserForm(user);
    await this.submitAddUserForm();
  }

  async deleteUserByUsername(username: string): Promise<void> {
    await this.table.clickRowAction(username, 'delete');
    await this.deleteModal.expectVisible();
    await this.deleteModal.confirm();
  }

  async editUserByUsername(username: string): Promise<void> {
    await this.table.clickRowAction(username, 'edit');
  }

  async expectFormValidationErrors(minCount = 1): Promise<void> {
    const locator = await this.locate(this.locators.formErrorMessages);
    const count = await locator.count();
    if (count < minCount) {
      throw new Error(`Expected at least ${minCount} validation errors on Add User form, found ${count}`);
    }
  }

  async expectUserInTable(username: string): Promise<void> {
    const row = this.table.rowByText(username);
    await row.waitFor({ state: 'visible' });
  }

  async expectUserNotInTable(username: string): Promise<void> {
    await this.searchByUsername(username);
    await this.table.expectNoRecordsFound();
  }
}
