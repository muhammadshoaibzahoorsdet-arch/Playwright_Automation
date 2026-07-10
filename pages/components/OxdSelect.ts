import { Locator, Page } from '@playwright/test';
import { TIMEOUTS } from '../../constants/timeouts';

export class OxdSelect {
  constructor(private readonly container: Locator) {}

  static byLabel(page: Page, labelText: string): OxdSelect {
    const group = page
      .locator('.oxd-input-group')
      .filter({ has: page.locator('.oxd-label', { hasText: labelText }) });
    return new OxdSelect(group.locator('.oxd-select-text').first());
  }

  static nth(page: Page, index: number): OxdSelect {
    return new OxdSelect(page.locator('.oxd-select-text').nth(index));
  }

  async open(): Promise<void> {
    const innerInput = this.container.locator('.oxd-select-text-input');
    if ((await innerInput.count()) > 0) {
      await innerInput.first().click({ timeout: TIMEOUTS.ACTION }).catch(async () => {
        await this.container.click({ timeout: TIMEOUTS.ACTION, force: true });
      });
      return;
    }
    await this.container.click({ timeout: TIMEOUTS.ACTION }).catch(async () => {
      await this.container.click({ timeout: TIMEOUTS.ACTION, force: true });
    });
  }

  async select(optionText: string): Promise<void> {
    await this.open();
    const page = this.container.page();
    const option = page.locator('.oxd-select-dropdown .oxd-select-option', { hasText: optionText });
    await option.first().click({ timeout: TIMEOUTS.ACTION });
  }

  async selectedValue(): Promise<string> {
    return (await this.container.textContent())?.trim() ?? '';
  }
}
