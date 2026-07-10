import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { defineLocator } from '../utils/locatorBuilder';
import { ROUTES } from '../constants/urls';

export class DirectoryPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  private readonly locators = {
    employeeNameInput: defineLocator('Directory.employeeName', { placeholder: 'Type for hints...' }),
    employeeNameSuggestion: defineLocator('Directory.employeeNameSuggestion', {
      role: { name: 'option' },
      css: '.oxd-autocomplete-option',
    }),
    jobTitleSelect: defineLocator('Directory.jobTitle', { css: '.oxd-select-text' }),
    searchButton: defineLocator('Directory.search', {
      role: { name: 'button', options: { name: 'Search' } },
      css: 'button[type="submit"]',
    }),
    directoryCard: defineLocator('Directory.card', { css: '.orangehrm-directory-card' }),
  };

  async open(): Promise<void> {
    await this.goto(ROUTES.DIRECTORY);
    await this.expectVisible(this.locators.searchButton);
  }

  async searchByEmployeeName(name: string): Promise<string> {
    await this.selectFirstAutocompleteSuggestion(this.locators.employeeNameInput, this.locators.employeeNameSuggestion, name);
    const selectedName = await (await this.locate(this.locators.employeeNameInput)).first().inputValue();
    await this.click(this.locators.searchButton);
    return selectedName;
  }

  async expectCardVisibleForEmployee(name: string): Promise<void> {
    const card = this.page.locator('.orangehrm-directory-card', { hasText: name });
    await card.first().waitFor({ state: 'visible' });
  }

  async getResultCount(): Promise<number> {
    return this.page.locator('.orangehrm-directory-card').count();
  }
}
