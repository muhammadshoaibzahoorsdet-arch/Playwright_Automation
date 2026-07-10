import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { defineLocator } from '../utils/locatorBuilder';
import { ROUTES } from '../constants/urls';
import { Employee } from '../utils/types';
import { TIMEOUTS } from '../constants/timeouts';

export class PimAddEmployeePage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  private readonly locators = {
    firstNameInput: defineLocator('PimAddEmployee.firstName', {
      css: 'input[name="firstName"]',
    }),
    middleNameInput: defineLocator('PimAddEmployee.middleName', {
      css: 'input[name="middleName"]',
    }),
    lastNameInput: defineLocator('PimAddEmployee.lastName', {
      css: 'input[name="lastName"]',
    }),
    employeeIdInput: defineLocator('PimAddEmployee.employeeId', {
      css: '.oxd-grid-item:has-text("Employee Id") input, .oxd-input-group:has(label:has-text("Employee Id")) input',
    }),
    saveButton: defineLocator('PimAddEmployee.save', {
      role: { name: 'button', options: { name: 'Save' } },
    }),
    requiredErrors: defineLocator('PimAddEmployee.errors', {
      css: '.oxd-input-field-error-message',
    }),
    createLoginDetailsToggle: defineLocator('PimAddEmployee.createLoginDetails', {
      css: '.oxd-switch-input',
    }),
    successToast: defineLocator('PimAddEmployee.toast', {
      css: '.oxd-toast',
    }),
    employeeFullNameHeader: defineLocator('PimAddEmployee.fullNameHeader', {
      css: '.orangehrm-edit-employee-name, h6',
    }),
  };

  async open(): Promise<void> {
    await this.goto(ROUTES.PIM_ADD_EMPLOYEE);
    await this.expectVisible(this.locators.firstNameInput, { timeout: TIMEOUTS.LONG });
  }

  async fillPersonalDetails(employee: Employee): Promise<void> {
    await this.fill(this.locators.firstNameInput, employee.firstName);
    if (employee.middleName) {
      await this.fill(this.locators.middleNameInput, employee.middleName);
    }
    await this.fill(this.locators.lastNameInput, employee.lastName);
  }

  async save(): Promise<void> {
    await this.click(this.locators.saveButton, { timeout: TIMEOUTS.LONG });
  }

  async addEmployee(employee: Employee): Promise<void> {
    await this.fillPersonalDetails(employee);
    await this.save();
  }

  async submitEmptyForm(): Promise<void> {
    await this.click(this.locators.saveButton);
  }

  async expectRequiredErrors(minCount = 1): Promise<void> {
    const locator = await this.locate(this.locators.requiredErrors);
    const count = await locator.count();
    if (count < minCount) {
      throw new Error(`Expected at least ${minCount} required-field errors, found ${count}`);
    }
  }

  async expectRedirectedToEmployeeProfile(): Promise<void> {
    await this.expectUrl(/pim\/(viewPersonalDetails|addEmployee)/);
  }

  async getGeneratedEmployeeId(): Promise<string> {
    const locator = await this.locate(this.locators.employeeIdInput);
    return (await locator.first().inputValue()).trim();
  }
}
