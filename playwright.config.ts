import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

if (existsSync('.env')) process.loadEnvFile('.env');

/**
 * Runs the production build in a real browser. The API is a stand-in (tests/browser/fakeService.ts), so no service or
 * database is needed. The second server has a stretched language, which shows labels that do not fit.
 */
const app = 'http://localhost:4173';
const stretched = 'http://localhost:4174';
const phone = { width: 360, height: 740 };
const desktop = { width: 1280, height: 800 };

export default defineConfig({
  testDir: 'tests/browser',
  testIgnore: '**/live.spec.ts',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    actionTimeout: 10_000,
    baseURL: app,
    // Uses the installed Chrome. "msedge" also works.
    channel: process.env.PLAYWRIGHT_CHANNEL ?? 'chrome',
    locale: 'en-GB',
    timezoneId: 'Asia/Kolkata',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'phone', testIgnore: /(stretch|live)\.spec/, use: { viewport: phone, hasTouch: true } },
    { name: 'desktop', testIgnore: /(stretch|live)\.spec/, use: { viewport: desktop } },
    { name: 'stretch', testMatch: /stretch\.spec/, use: { baseURL: stretched } },
  ],
  webServer: [
    {
      command:
        'npx vite build --outDir node_modules/.browser-tests/app && npx vite preview --outDir node_modules/.browser-tests/app --port 4173 --strictPort',
      url: app,
      env: { BUGSTENCIL_HTTP: '1' },
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command:
        'npx vite build --mode stretch --outDir node_modules/.browser-tests/stretch && npx vite preview --mode stretch --outDir node_modules/.browser-tests/stretch --port 4174 --strictPort',
      url: stretched,
      env: { BUGSTENCIL_HTTP: '1' },
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
