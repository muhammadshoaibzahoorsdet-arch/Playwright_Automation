import { defineConfig, devices } from '@playwright/test';
import { ENV } from './config/environment';

const CI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  timeout: 180_000,
  expect: { timeout: 20_000 },
  fullyParallel: false,
  forbidOnly: CI,
  retries: CI ? 2 : ENV.retries ?? 1,
  workers: ENV.workers ?? (CI ? 2 : 4),

  globalSetup: require.resolve('./fixtures/global-setup.ts'),
  globalTeardown: require.resolve('./fixtures/global-teardown.ts'),

  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html-report', open: 'never' }],
    ['json', { outputFile: 'reports/results.json' }],
    ['junit', { outputFile: 'reports/junit-results.xml' }],
  ],

  use: {
    baseURL: ENV.baseUrl,
    headless: ENV.headless,
    viewport: { width: 1440, height: 900 },
    actionTimeout: 20_000,
    navigationTimeout: 45_000,
    trace: (process.env.TRACE_MODE as 'retain-on-failure') ?? 'retain-on-failure',
    video: (process.env.VIDEO_MODE as 'retain-on-failure') ?? 'retain-on-failure',
    screenshot: (process.env.SCREENSHOT_MODE as 'only-on-failure') ?? 'only-on-failure',
    storageState: 'fixtures/storage/admin-session.json',
    ignoreHTTPSErrors: true,
  },

  projects: [
    {
      name: 'chromium',
      testIgnore: /.*\.no-auth\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      testIgnore: /.*\.no-auth\.spec\.ts/,
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      testIgnore: /.*\.no-auth\.spec\.ts/,
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'mobile-chrome',
      testIgnore: /.*\.no-auth\.spec\.ts/,
      use: { ...devices['Pixel 7'] },
    },
    {
      name: 'no-auth',
      testMatch: /.*\.no-auth\.spec\.ts/,
      use: { storageState: { cookies: [], origins: [] } },
    },
  ],
});
