import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { defineLocator } from '../utils/locatorBuilder';
import { OxdSelect } from './components/OxdSelect';
import { ROUTES } from '../constants/urls';
import { TIMEOUTS } from '../constants/timeouts';
import { LeaveApplication } from '../utils/types';

export class LeaveApplyPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  private readonly locators = {
    leaveTypeSelect: defineLocator('LeaveApply.leaveType', { css: '.oxd-select-text' }),
    fromDateInput: defineLocator('LeaveApply.fromDate', {
      css: '.oxd-input-group:has-text("From Date") input, .oxd-date-input input',
    }),
    toDateInput: defineLocator('LeaveApply.toDate', {
      css: '.oxd-input-group:has-text("To Date") input, .oxd-date-input input >> nth=1',
    }),
    commentTextarea: defineLocator('LeaveApply.comment', { css: 'textarea' }),
    applyButton: defineLocator('LeaveApply.apply', {
      role: { name: 'button', options: { name: 'Apply' } },
    }),
    requiredErrors: defineLocator('LeaveApply.errors', { css: '.oxd-input-field-error-message' }),
    successToast: defineLocator('LeaveApply.toast', { css: '.oxd-toast' }),
    balanceText: defineLocator('LeaveApply.balance', { css: '.oxd-input-group + span, .leave-balance' }),
    noLeaveBalanceMessage: defineLocator('LeaveApply.noBalance', { text: 'No Leave Types with Leave Balance' }),
  };

  async open(): Promise<void> {
    await this.goto(ROUTES.LEAVE_APPLY);
    await this.expectVisible(this.locators.applyButton);
    if (await this.isVisible(this.locators.noLeaveBalanceMessage, { timeout: TIMEOUTS.SHORT })) {
      throw new Error(
        'Apply Leave form did not render: the logged-in employee has no leave entitlements ("No Leave Types with Leave Balance"). Assign a leave entitlement via Leave > Entitlements before running this flow.',
      );
    }
  }

  async selectLeaveType(leaveType: string): Promise<void> {
    await OxdSelect.nth(this.page, 0).select(leaveType);
  }

  async setDateRange(fromDate: string, toDate: string): Promise<void> {
    const fromLocator = await this.locate(this.locators.fromDateInput);
    await fromLocator.first().fill(fromDate);
    const toLocator = await this.locate(this.locators.toDateInput);
    await toLocator.first().fill(toDate);
    await this.page.keyboard.press('Escape');
  }

  async addComment(comment: string): Promise<void> {
    await this.fill(this.locators.commentTextarea, comment);
  }

  async submit(): Promise<void> {
    await this.click(this.locators.applyButton);
  }

  async applyLeave(application: LeaveApplication): Promise<void> {
    await this.selectLeaveType(application.leaveType);
    await this.setDateRange(application.fromDate, application.toDate);
    if (application.comment) {
      await this.addComment(application.comment);
    }
    await this.submit();
  }

  async submitEmptyForm(): Promise<void> {
    await this.click(this.locators.applyButton);
  }

  async expectValidationErrors(minCount = 1): Promise<void> {
    const locator = await this.locate(this.locators.requiredErrors);
    const count = await locator.count();
    if (count < minCount) {
      throw new Error(`Expected at least ${minCount} validation errors on Apply Leave form, found ${count}`);
    }
  }

  async expectAppliedToast(): Promise<void> {
    await this.expectToast(/Successfully Saved/i);
  }
}
