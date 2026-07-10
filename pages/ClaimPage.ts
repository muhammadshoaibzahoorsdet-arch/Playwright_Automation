import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { defineLocator } from '../utils/locatorBuilder';
import { OxdSelect } from './components/OxdSelect';
import { DataTable } from './components/DataTable';
import { ROUTES } from '../constants/urls';
import { ClaimRequest } from '../utils/types';

export class ClaimPage extends BasePage {
  readonly table: DataTable;

  constructor(page: Page) {
    super(page);
    this.table = new DataTable(page);
  }

  private readonly locators = {
    createButton: defineLocator('Claim.create', {
      role: { name: 'button', options: { name: 'Create' } },
      text: 'Create',
    }),
    employeeNameInput: defineLocator('Claim.employeeName', {
      placeholder: 'Type for hints...',
    }),
    employeeSuggestion: defineLocator('Claim.employeeSuggestion', {
      role: { name: 'option' },
      css: '.oxd-autocomplete-option',
    }),
    remarksTextarea: defineLocator('Claim.remarks', { css: 'textarea' }),
    requiredErrors: defineLocator('Claim.errors', { css: '.oxd-input-field-error-message' }),
    successToast: defineLocator('Claim.toast', { css: '.oxd-toast' }),
    pageTitle: defineLocator('Claim.title', {
      css: 'h6',
      text: 'Claim',
    }),
  };

  async openMyClaims(): Promise<void> {
    await this.goto(ROUTES.CLAIM_MY_CLAIMS);
    await this.expectVisible(this.locators.pageTitle);
  }

  async openAssignClaim(): Promise<void> {
    await this.goto(ROUTES.CLAIM_ASSIGN);
    await this.expectVisible(this.locators.pageTitle);
  }

  async assignClaim(claim: ClaimRequest & { employeeName?: string }): Promise<void> {
    await this.selectFirstAutocompleteSuggestion(
      this.locators.employeeNameInput,
      this.locators.employeeSuggestion,
      claim.employeeName || 'a',
    );
    await OxdSelect.nth(this.page, 0).select(claim.event);
    await OxdSelect.nth(this.page, 1).select(claim.currency);
    if (claim.remarks) {
      await this.fill(this.locators.remarksTextarea, claim.remarks);
    }
    await this.click(this.locators.createButton);
  }

  async submitEmptyAssignForm(): Promise<void> {
    await this.click(this.locators.createButton);
  }

  async expectValidationErrors(minCount = 1): Promise<void> {
    const locator = await this.locate(this.locators.requiredErrors);
    const count = await locator.count();
    if (count < minCount) {
      throw new Error(`Expected at least ${minCount} validation errors, found ${count}`);
    }
  }

  async expectClaimCreatedToast(): Promise<void> {
    await this.expectToast(/Successfully Saved/i);
  }

  async getMyClaimsRowCount(): Promise<number> {
    const rowOrEmptyState = this.page.locator('.oxd-table-card, .oxd-table-row:not(.oxd-table-header-row), :text("No Records Found")');
    await rowOrEmptyState.first().waitFor({ state: 'visible', timeout: 15_000 }).catch(() => undefined);
    return this.table.rowCount();
  }
}
