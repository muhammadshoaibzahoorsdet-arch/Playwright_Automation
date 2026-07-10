import { Locator, Page, expect } from '@playwright/test';
import { LocatorDefinition } from '../utils/types';
import { SelfHealingLocator, ResolveOptions } from '../utils/selfHealingLocator';
import { Logger } from '../utils/logger';
import { TIMEOUTS } from '../constants/timeouts';
import { ENV } from '../config/environment';
import { retry } from '../helpers/retryHelper';

export abstract class BasePage {
  protected readonly healer: SelfHealingLocator;

  constructor(protected readonly page: Page) {
    this.healer = new SelfHealingLocator(page);
  }

  async goto(path: string, attempts = 3): Promise<void> {
    const url = path.startsWith('http') ? path : `${ENV.baseUrl}${path}`;
    let lastError: unknown;

    for (let attempt = 1; attempt <= attempts; attempt++) {
      try {
        Logger.info(`Navigating to ${url} (attempt ${attempt}/${attempts})`);
        await this.page.goto(url, { waitUntil: 'commit', timeout: TIMEOUTS.NAVIGATION });
        return;
      } catch (err) {
        lastError = err;
        if (attempt < attempts) {
          Logger.warn(`Navigation to ${url} failed on attempt ${attempt}/${attempts}: ${(err as Error).message}. Retrying...`);
          await this.page.waitForTimeout(2_000);
        }
      }
    }

    Logger.error(`Navigation to ${url} failed after ${attempts} attempts.`);
    throw lastError;
  }

  async reload(): Promise<void> {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
  }

  currentUrl(): string {
    return this.page.url();
  }

  async waitForSpinnerToDisappear(): Promise<void> {
    const spinner = this.page.locator('.oxd-loading-spinner, .oxd-loading-spinner-container');
    await spinner
      .first()
      .waitFor({ state: 'hidden', timeout: TIMEOUTS.LONG })
      .catch(() => undefined);
  }

  async locate(definition: LocatorDefinition, options?: ResolveOptions): Promise<Locator> {
    return this.healer.resolve(definition, options);
  }

  async click(definition: LocatorDefinition, options?: ResolveOptions): Promise<void> {
    const locator = await this.locate(definition, options);
    await locator.first().click({ timeout: TIMEOUTS.ACTION });
  }

  async fill(definition: LocatorDefinition, value: string, options?: ResolveOptions): Promise<void> {
    const locator = await this.locate(definition, options);
    await locator.first().fill(value, { timeout: TIMEOUTS.ACTION });
  }

  async type(definition: LocatorDefinition, value: string, options?: ResolveOptions): Promise<void> {
    const locator = await this.locate(definition, options);
    await locator.first().pressSequentially(value, { timeout: TIMEOUTS.ACTION });
  }

  async selectFirstAutocompleteSuggestion(
    inputDefinition: LocatorDefinition,
    suggestionDefinition: LocatorDefinition,
    query: string,
    attempts = 5,
  ): Promise<void> {
    const inputLocator = (await this.locate(inputDefinition)).first();

    for (let attempt = 1; attempt <= attempts; attempt++) {
      await inputLocator.fill('');
      await inputLocator.fill(query);

      const suggestionLocator = (await this.locate(suggestionDefinition, { timeout: TIMEOUTS.MEDIUM })).first();
      await suggestionLocator.waitFor({ state: 'visible', timeout: TIMEOUTS.MEDIUM });
      await this.page.waitForTimeout(1_500);
      await suggestionLocator.click();
      await this.page.waitForTimeout(500);

      const value = await inputLocator.inputValue();
      if (value.trim().length > query.length) {
        return;
      }

      Logger.warn(`Autocomplete suggestion click didn't update the input (attempt ${attempt}/${attempts}, value still "${value}"). Retrying.`);
    }

    throw new Error(`selectFirstAutocompleteSuggestion: input never updated past the typed query "${query}" after ${attempts} attempts.`);
  }

  async selectOption(definition: LocatorDefinition, optionText: string, options?: ResolveOptions): Promise<void> {    await this.click(definition, options);
    const optionLocator = this.page.locator('.oxd-select-dropdown .oxd-select-option', { hasText: optionText });
    await optionLocator.first().click({ timeout: TIMEOUTS.ACTION });
  }

  async check(definition: LocatorDefinition, options?: ResolveOptions): Promise<void> {
    const locator = await this.locate(definition, options);
    if (!(await locator.first().isChecked())) {
      await locator.first().check({ timeout: TIMEOUTS.ACTION });
    }
  }

  async getText(definition: LocatorDefinition, options?: ResolveOptions): Promise<string> {
    const locator = await this.locate(definition, options);
    return (await locator.first().textContent())?.trim() ?? '';
  }

  async isVisible(definition: LocatorDefinition, options?: ResolveOptions): Promise<boolean> {
    try {
      const locator = await this.locate(definition, { timeout: TIMEOUTS.SHORT, ...options });
      return await locator.first().isVisible();
    } catch {
      return false;
    }
  }

  async expectVisible(definition: LocatorDefinition, options?: ResolveOptions): Promise<void> {
    const locator = await this.locate(definition, options);
    await expect(locator.first()).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
  }

  async expectHidden(definition: LocatorDefinition, options?: ResolveOptions): Promise<void> {
    const locator = await this.locate(definition, options);
    await expect(locator.first()).toBeHidden({ timeout: TIMEOUTS.MEDIUM });
  }

  async expectText(definition: LocatorDefinition, expected: string | RegExp, options?: ResolveOptions): Promise<void> {
    const locator = await this.locate(definition, options);
    await expect(locator.first()).toContainText(expected, { timeout: TIMEOUTS.MEDIUM });
  }

  async expectUrl(expected: string | RegExp): Promise<void> {
    await expect(this.page).toHaveURL(expected, { timeout: TIMEOUTS.MEDIUM });
  }

  async expectTitle(expected: string | RegExp): Promise<void> {
    await expect(this.page).toHaveTitle(expected, { timeout: TIMEOUTS.MEDIUM });
  }

  async expectToast(expectedText: string | RegExp): Promise<void> {
    await retry(
      async () => {
        const toast = this.page.locator('.oxd-toast, .oxd-toast-content');
        await expect(toast.first()).toBeVisible({ timeout: TIMEOUTS.TOAST });
        await expect(toast.first()).toContainText(expectedText, { timeout: TIMEOUTS.TOAST });
      },
      { attempts: 2, delayMs: 1_000, label: 'expectToast' },
    );
  }

  async dismissToastIfPresent(): Promise<void> {
    const closeBtn = this.page.locator('.oxd-toast-close-button, .oxd-toast-toaster button');
    await closeBtn.first().click({ timeout: TIMEOUTS.TINY }).catch(() => undefined);
  }

  async getTableHeaders(): Promise<string[]> {
    const headers = this.page.locator('.oxd-table-header .oxd-table-cell, .oxd-table-header-cell-wrapper');
    return headers.allTextContents();
  }

  async getTableRowCount(): Promise<number> {
    return this.page.locator('.oxd-table-card, .oxd-table-row').count();
  }

  async getTableRowByText(text: string): Promise<Locator> {
    return this.page.locator('.oxd-table-card, .oxd-table-row', { hasText: text }).first();
  }

  async expectNoRecordsFound(): Promise<void> {
    await expect(this.page.getByText('No Records Found').first()).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
  }

  async confirmModalAction(buttonText: string): Promise<void> {
    const modal = this.page.locator('.oxd-dialog-sheet');
    await expect(modal).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
    await modal.getByRole('button', { name: buttonText }).click();
  }
}
