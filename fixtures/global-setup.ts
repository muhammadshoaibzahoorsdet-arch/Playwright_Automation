import * as fs from 'fs';
import * as path from 'path';
import { chromium, FullConfig } from '@playwright/test';
import { ROUTES } from '../constants/urls';
import { Logger } from '../utils/logger';
import { ENV } from '../config/environment';

const STORAGE_STATE_PATH = path.resolve(process.cwd(), 'fixtures/storage/admin-session.json');

async function globalSetup(config: FullConfig): Promise<void> {
  const baseURL = config.projects[0]?.use?.baseURL ?? ENV.baseUrl;
  const username = ENV.adminUsername;
  const password = ENV.adminPassword;

  const dir = path.dirname(STORAGE_STATE_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  Logger.info('[global-setup] Authenticating admin session for shared storage state...');

  const browser = await chromium.launch();
  const page = await browser.newPage({ baseURL });

  await gotoWithRetry(page, `${baseURL}${ROUTES.LOGIN}`);
  await page.locator('input[name="username"]').waitFor({ state: 'visible', timeout: 120_000 });
  await page.locator('input[name="username"]').fill(username);
  await page.locator('input[name="password"]').fill(password);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(/dashboard\/index/, { timeout: 60_000 });
  await page.context().storageState({ path: STORAGE_STATE_PATH });
  await browser.close();

  Logger.info(`[global-setup] Session stored at ${STORAGE_STATE_PATH}`);
}

async function gotoWithRetry(page: import('@playwright/test').Page, url: string, attempts = 3): Promise<void> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      await page.goto(url, { waitUntil: 'commit', timeout: 30_000 });
      return;
    } catch (err) {
      lastError = err;
      Logger.warn(`[global-setup] Navigation attempt ${attempt}/${attempts} to ${url} failed: ${(err as Error).message}`);
      await page.waitForTimeout(3_000);
    }
  }
  throw lastError;
}

export default globalSetup;
