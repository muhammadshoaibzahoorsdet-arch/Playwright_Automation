import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { defineLocator } from '../utils/locatorBuilder';
import { DataTable } from './components/DataTable';
import { ConfirmationModal } from './components/ConfirmationModal';
import { ROUTES } from '../constants/urls';

export class RecruitmentPage extends BasePage {
  readonly table: DataTable;
  readonly deleteModal: ConfirmationModal;

  constructor(page: Page) {
    super(page);
    this.table = new DataTable(page);
    this.deleteModal = new ConfirmationModal(page);
  }

  private readonly locators = {
    addButton: defineLocator('Recruitment.add', {
      role: { name: 'button', options: { name: 'Add' } },
      text: 'Add',
    }),
    candidateNameInput: defineLocator('Recruitment.candidateName', { css: 'input[name="firstName"]' }),
    firstNameInput: defineLocator('Recruitment.firstName', { css: 'input[name="firstName"]' }),
    lastNameInput: defineLocator('Recruitment.lastName', { css: 'input[name="lastName"]' }),
    emailInput: defineLocator('Recruitment.email', {
      css: '.oxd-input-group:has(label:text-is("Email")) input',
    }),
    vacancySelect: defineLocator('Recruitment.vacancy', { css: '.oxd-select-text' }),
    saveButton: defineLocator('Recruitment.save', {
      role: { name: 'button', options: { name: 'Save' } },
    }),
    requiredErrors: defineLocator('Recruitment.errors', { css: '.oxd-input-field-error-message' }),
    searchButton: defineLocator('Recruitment.search', {
      role: { name: 'button', options: { name: 'Search' } },
      css: 'button[type="submit"]',
    }),
  };

  async openCandidates(): Promise<void> {
    await this.goto(ROUTES.RECRUITMENT_CANDIDATES);
    await this.expectVisible(this.locators.addButton);
  }

  async openVacancies(): Promise<void> {
    await this.goto(ROUTES.RECRUITMENT_VACANCIES);
  }

  async clickAddCandidate(): Promise<void> {
    await this.click(this.locators.addButton);
  }

  async addCandidate(firstName: string, lastName: string, email: string): Promise<void> {
    await this.clickAddCandidate();
    await this.fill(this.locators.firstNameInput, firstName);
    await this.fill(this.locators.lastNameInput, lastName);
    await this.fill(this.locators.emailInput, email);
    await this.click(this.locators.saveButton);
  }

  async submitEmptyForm(): Promise<void> {
    await this.clickAddCandidate();
    await this.click(this.locators.saveButton);
  }

  async expectValidationErrors(minCount = 1): Promise<void> {
    const locator = await this.locate(this.locators.requiredErrors);
    const count = await locator.count();
    if (count < minCount) {
      throw new Error(`Expected at least ${minCount} validation errors, found ${count}`);
    }
  }

  async expectCandidateInTable(fullName: string): Promise<void> {
    await this.table.rowByText(fullName).waitFor({ state: 'visible' });
  }

  async deleteCandidateByName(fullName: string): Promise<void> {
    await this.table.clickRowAction(fullName, 'delete');
    await this.deleteModal.expectVisible();
    await this.deleteModal.confirm();
  }
}
