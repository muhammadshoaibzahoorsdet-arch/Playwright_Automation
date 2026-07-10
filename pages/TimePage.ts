import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { defineLocator } from '../utils/locatorBuilder';
import { ROUTES } from '../constants/urls';

export class TimePage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  private readonly locators = {
    timesheetTitle: defineLocator('Time.timesheetTitle', { css: 'h6', text: 'Timesheets' }),
    submitButton: defineLocator('Time.submit', {
      role: { name: 'button', options: { name: 'Submit' } },
    }),
    editButton: defineLocator('Time.edit', {
      role: { name: 'button', options: { name: 'Edit' } },
    }),
    durationTotalText: defineLocator('Time.total', { css: '.orangehrm-time-total' }),
    punchInButton: defineLocator('Time.punchIn', {
      role: { name: 'button', options: { name: 'In' } },
    }),
    punchOutButton: defineLocator('Time.punchOut', {
      role: { name: 'button', options: { name: 'Out' } },
    }),
    projectNameInput: defineLocator('Time.projectSearch', { placeholder: 'Type for hints...' }),
    tab: (name: string) =>
      defineLocator(`Time.tab.${name}`, {
        css: `.oxd-topbar-body-nav-tab-item:has-text("${name}")`,
      }),
  };

  async openTimesheets(): Promise<void> {
    await this.goto(ROUTES.TIME_TIMESHEETS);
    await this.expectVisible(this.locators.timesheetTitle);
  }

  async openAttendance(): Promise<void> {
    await this.openTimesheets();
    await this.click(this.locators.tab('Attendance'));
  }
  async openProjects(): Promise<void> {
    await this.openTimesheets();
    await this.click(this.locators.tab('Project Info'));
  }

  async submitTimesheet(): Promise<void> {
    await this.click(this.locators.submitButton);
  }

  async expectTimesheetSubmitted(): Promise<void> {
    await this.expectToast(/Successfully/i);
  }
}
