import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

if (existsSync('.env')) process.loadEnvFile('.env');

/**
 * One full journey against the real service and database. Start both first, see README.md. It creates an account with
 * made-up data in the local database.
 */
export default defineConfig({
  testDir: 'tests/browser',
  testMatch: '**/live.spec.ts',
  timeout: 90_000,
  reporter: 'list',
  use: {
    actionTimeout: 10_000,
    baseURL: process.env.BUGSTENCIL_WEB ?? 'https://localhost:5173',
    channel: process.env.PLAYWRIGHT_CHANNEL ?? 'chrome',
    // The .NET development certificate.
    ignoreHTTPSErrors: true,
    locale: 'en-GB',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'phone', use: { viewport: { width: 360, height: 740 } } },
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
  ],
});
