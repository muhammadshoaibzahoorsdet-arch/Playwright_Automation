import { Page, Response } from '@playwright/test';

export class ApiHelper {
  constructor(private readonly page: Page) {}

  async waitForApiResponse(urlPattern: string | RegExp, action: () => Promise<void>): Promise<Response> {
    const [response] = await Promise.all([this.page.waitForResponse(urlPattern), action()]);
    return response;
  }

  async expectSuccessfulApiCall(urlPattern: string | RegExp, action: () => Promise<void>): Promise<Response> {
    const response = await this.waitForApiResponse(urlPattern, action);
    if (response.status() >= 400) {
      throw new Error(`Expected successful response for ${urlPattern}, got ${response.status()}`);
    }
    return response;
  }

  async captureNetworkErrors(action: () => Promise<void>): Promise<Response[]> {
    const failures: Response[] = [];
    const handler = (response: Response) => {
      if (response.status() >= 400) failures.push(response);
    };
    this.page.on('response', handler);
    try {
      await action();
    } finally {
      this.page.off('response', handler);
    }
    return failures;
  }
}
