import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { defineLocator } from '../utils/locatorBuilder';
import { ROUTES } from '../constants/urls';

export class MaintenancePage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  private readonly locators = {
    usernameInput: defineLocator('Maintenance.username', { css: 'input[name="username"]' }),
    passwordInput: defineLocator('Maintenance.password', { css: 'input[name="password"]' }),
    continueButton: defineLocator('Maintenance.continue', {
      role: { name: 'button', options: { name: 'Continue' } },
    }),
    purchaseTitle: defineLocator('Maintenance.purchaseTitle', { css: 'h6', text: 'Purchase' }),
    errorAlert: defineLocator('Maintenance.error', { css: '.oxd-alert-content-text' }),
  };

  async open(): Promise<void> {
    await this.goto(ROUTES.MAINTENANCE);
    await this.expectVisible(this.locators.usernameInput);
  }

  async reAuthenticate(username: string, password: string): Promise<void> {
    const usernameLocator = (await this.locate(this.locators.usernameInput)).first();
    await this.page
      .waitForFunction(
        (el) => el instanceof HTMLInputElement && !el.disabled,
        await usernameLocator.elementHandle(),
        { timeout: 30_000 },
      )
      .catch(() => undefined);

    await this.fill(this.locators.usernameInput, username);
    await this.fill(this.locators.passwordInput, password);
    await this.click(this.locators.continueButton);
  }

  async expectReAuthFailed(): Promise<void> {
    await this.expectVisible(this.locators.errorAlert);
  }

  async expectPurchaseModuleVisible(): Promise<void> {
    await this.expectVisible(this.locators.purchaseTitle);
  }
}
