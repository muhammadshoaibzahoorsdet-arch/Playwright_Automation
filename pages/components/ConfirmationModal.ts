import { Page, expect } from '@playwright/test';
import { TIMEOUTS } from '../../constants/timeouts';

export class ConfirmationModal {
  constructor(private readonly page: Page) {}

  private root() {
    return this.page.locator('.oxd-dialog-sheet');
  }

  async expectVisible(): Promise<void> {
    await expect(this.root()).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
  }

  async expectTitle(text: string | RegExp): Promise<void> {
    await expect(this.root()).toContainText(text, { timeout: TIMEOUTS.MEDIUM });
  }

  async confirm(label = 'Yes, Delete'): Promise<void> {
    await this.root().getByRole('button', { name: label }).click();
  }

  async cancel(label = 'No, Cancel'): Promise<void> {
    await this.root().getByRole('button', { name: label }).click();
  }
}
