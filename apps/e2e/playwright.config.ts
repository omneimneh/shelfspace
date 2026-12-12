import { defineConfig, devices } from '@playwright/test';

const API = 'http://127.0.0.1:4299';
const SITE = 'http://127.0.0.1:5299';

/** Runs the built site on a test API that keeps everything in memory. */
export default defineConfig({
  testDir: 'journeys',
  // The journeys share one catalog, so they take turns.
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: SITE, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: devices['Desktop Chrome'] },
    {
      name: 'phone',
      use: devices['Pixel 7'],
      testMatch: 'visitor.spec.ts',
    },
  ],
  webServer: [
    {
      command: 'node ../api/src/testing/serve.ts',
      url: `${API}/health`,
      env: { PORT: '4299', SITE_URL: SITE },
      timeout: 60_000,
    },
    {
      command:
        'node ../web/node_modules/@react-router/serve/bin.cjs ./server.js',
      cwd: '../web',
      url: SITE,
      env: {
        PORT: '5299',
        HOST: '127.0.0.1',
        SITE_URL: SITE,
        API_URL: `${API}/graphql`,
      },
      timeout: 60_000,
    },
  ],
});
