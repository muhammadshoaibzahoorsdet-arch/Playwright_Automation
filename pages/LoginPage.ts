import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { defineLocator } from '../utils/locatorBuilder';
import { ROUTES } from '../constants/urls';
import { MESSAGES } from '../constants/messages';
import { TIMEOUTS } from '../constants/timeouts';
import { Credentials } from '../utils/types';

export class LoginPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  private readonly locators = {
    usernameInput: defineLocator('Login.username', {
      role: { name: 'textbox', options: { name: 'Username' } },
      placeholder: 'Username',
      css: 'input[name="username"]',
    }),
    passwordInput: defineLocator('Login.password', {
      placeholder: 'Password',
      css: 'input[name="password"]',
    }),
    loginButton: defineLocator('Login.submit', {
      role: { name: 'button', options: { name: 'Login' } },
      css: 'button[type="submit"]',
    }),
    forgotPasswordLink: defineLocator('Login.forgotPassword', {
      text: 'Forgot your password?',
      css: '.orangehrm-login-forgot-header',
    }),
    errorAlert: defineLocator('Login.errorAlert', {
      css: '.oxd-alert-content-text',
    }),
    requiredFieldErrors: defineLocator('Login.requiredFieldErrors', {
      css: '.oxd-input-field-error-message',
    }),
    logo: defineLocator('Login.logo', {
      css: '.orangehrm-login-branding img, img[alt="company-branding"]',
    }),
    resetPasswordUsernameInput: defineLocator('Login.resetUsername', {
      role: { name: 'textbox', options: { name: 'Username' } },
      css: 'input[name="username"]',
    }),
    resetPasswordSubmit: defineLocator('Login.resetSubmit', {
      role: { name: 'button', options: { name: 'Reset Password' } },
    }),
    resetPasswordConfirmation: defineLocator('Login.resetConfirmation', {
      css: '.orangehrm-forgot-password-title, h6',
    }),
  };

  async open(): Promise<void> {
    await this.goto(ROUTES.LOGIN);
    await this.expectVisible(this.locators.usernameInput, { timeout: TIMEOUTS.LONG });
  }

  async login(username: string, password: string): Promise<void> {
    await this.fill(this.locators.usernameInput, username);
    await this.fill(this.locators.passwordInput, password);
    await this.click(this.locators.loginButton);
  }

  async loginWithCredentials(credentials: Credentials): Promise<void> {
    await this.login(credentials.username, credentials.password);
  }

  async submitEmptyForm(): Promise<void> {
    await this.click(this.locators.loginButton);
  }

  async expectRequiredFieldErrors(count = 2): Promise<void> {
    const locator = await this.locate(this.locators.requiredFieldErrors);
    await this.page.waitForFunction(
      (expected) => document.querySelectorAll('.oxd-input-field-error-message').length >= expected,
      count,
    );
    const total = await locator.count();
    if (total < count) {
      throw new Error(`Expected at least ${count} required-field errors, found ${total}`);
    }
  }

  async expectInvalidCredentialsError(): Promise<void> {
    await this.expectText(this.locators.errorAlert, MESSAGES.INVALID_CREDENTIALS);
  }

  async clickForgotPassword(): Promise<void> {
    await this.click(this.locators.forgotPasswordLink);
  }

  async requestPasswordReset(username: string): Promise<void> {
    await this.clickForgotPassword();
    await this.fill(this.locators.resetPasswordUsernameInput, username);
    await this.click(this.locators.resetPasswordSubmit);
  }

  async expectResetConfirmation(): Promise<void> {
    await this.expectText(this.locators.resetPasswordConfirmation, /Reset Password link sent successfully/i);
  }

  async expectLoggedOut(): Promise<void> {
    await this.expectUrl(/auth\/login/);
    await this.expectVisible(this.locators.usernameInput, { timeout: TIMEOUTS.LONG });
  }
}
