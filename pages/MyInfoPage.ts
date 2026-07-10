import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { defineLocator } from '../utils/locatorBuilder';
import { ROUTES } from '../constants/urls';
import { TIMEOUTS } from '../constants/timeouts';

export class MyInfoPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  private readonly locators = {
    tab: (name: string) =>
      defineLocator(`MyInfo.tab.${name}`, {
        role: { name: 'tab', options: { name } },
        css: `.oxd-topbar-body-nav-tab-item:has-text("${name}"), a:has-text("${name}")`,
      }),
    firstNameInput: defineLocator('MyInfo.firstName', { css: 'input[name="firstName"]' }),
    lastNameInput: defineLocator('MyInfo.lastName', { css: 'input[name="lastName"]' }),
    saveButton: defineLocator('MyInfo.save', {
      role: { name: 'button', options: { name: 'Save' } },
    }),
    successToast: defineLocator('MyInfo.toast', { css: '.oxd-toast' }),
    addContactDetailsButton: defineLocator('MyInfo.addContact', {
      role: { name: 'button', options: { name: 'Add' } },
    }),
    profileHeaderName: defineLocator('MyInfo.headerName', {
      css: '.oxd-topbar-header-breadcrumb h6, .orangehrm-employee-name',
    }),
  };

  async open(): Promise<void> {
    await this.goto(ROUTES.MY_INFO);
    await this.expectVisible(this.locators.firstNameInput);
  }

  async openTab(tabName: 'Personal Details' | 'Contact Details' | 'Emergency Contacts' | 'Dependents' | 'Immigration' | 'Job' | 'Salary' | 'Report-to' | 'Qualifications' | 'Membership'): Promise<void> {
    await this.click(this.locators.tab(tabName));
    await this.waitForSpinnerToDisappear();
  }

  async updateFirstName(firstName: string): Promise<void> {
    await this.fill(this.locators.firstNameInput, firstName);
    await this.click(this.locators.saveButton);
  }

  async expectSavedToast(): Promise<void> {
    await this.expectToast(/Successfully (Saved|Updated)/i);
  }

  async getFirstNameValue(): Promise<string> {
    const locator = (await this.locate(this.locators.firstNameInput)).first();
    await this.page
      .waitForFunction(
        (el) => (el as HTMLInputElement).value.trim().length > 0,
        await locator.elementHandle(),
        { timeout: TIMEOUTS.MEDIUM },
      )
      .catch(() => undefined);
    return locator.inputValue();
  }
}
