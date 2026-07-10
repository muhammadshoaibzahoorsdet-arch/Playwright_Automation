import { Locator, Page, expect } from '@playwright/test';
import { TIMEOUTS } from '../../constants/timeouts';

export class DataTable {
  constructor(private readonly page: Page, private readonly root: Locator = page.locator('.oxd-table')) {}

  headerCells(): Locator {
    return this.root.locator('.oxd-table-header-cell, .oxd-table-header-cell-wrapper');
  }

  async headerTexts(): Promise<string[]> {
    return this.headerCells().allTextContents();
  }

  rows(): Locator {
    return this.root.locator('.oxd-table-card, .oxd-table-row:has(.oxd-table-cell)');
  }

  async rowCount(): Promise<number> {
    return this.rows().count();
  }

  rowByText(text: string): Locator {
    return this.rows().filter({ hasText: text }).first();
  }

  cellInRow(rowText: string, columnIndex: number): Locator {
    return this.rowByText(rowText).locator('.oxd-table-cell').nth(columnIndex);
  }

  async clickRowAction(rowText: string, actionTestIdOrTitle: 'edit' | 'delete' | 'view'): Promise<void> {
    const row = this.rowByText(rowText);
    const iconSelector =
      actionTestIdOrTitle === 'edit'
        ? '.oxd-icon.bi-pencil-fill, [class*="edit"]'
        : actionTestIdOrTitle === 'delete'
          ? '.oxd-icon.bi-trash, [class*="trash"]'
          : '.oxd-icon.bi-eye, [class*="eye"]';
    await row.locator(iconSelector).first().click();
  }

  async expectRecordsFoundCount(expected: number): Promise<void> {
    const label = this.page.locator('.orangehrm-horizontal-padding span, .oxd-text--span').filter({ hasText: /Record/ });
    await expect(label.first()).toContainText(String(expected), { timeout: TIMEOUTS.MEDIUM });
  }

  async expectNoRecordsFound(): Promise<void> {
    // Can match more than one element on some pages (e.g. a hidden/transitioning
    // duplicate) — .first() is enough to confirm the empty state is showing.
    await expect(this.page.getByText('No Records Found').first()).toBeVisible({ timeout: TIMEOUTS.MEDIUM });
  }

  private pageItem(label: string | number): Locator {
    return this.page.locator('.oxd-pagination-page-item', { hasText: String(label) });
  }

  async goToPage(pageNumber: number): Promise<void> {
    await this.pageItem(pageNumber).click();
  }

  async nextPage(): Promise<void> {
    await this.page.locator('.oxd-pagination-page-item--next').click();
  }

  async previousPage(): Promise<void> {
    await this.page.locator('.oxd-pagination-page-item--previous').click();
  }

  async isNextPageDisabled(): Promise<boolean> {
    const cls = await this.page.locator('.oxd-pagination-page-item--next').getAttribute('class');
    return cls?.includes('disabled') ?? false;
  }
}
