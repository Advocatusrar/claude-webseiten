// Browser tests (tests/e2e). By default they run against "astro preview" of the
// built site in dist/. With E2E_BASE_URL they test a running server instead,
// e.g. the Docker image in CI: E2E_BASE_URL=http://127.0.0.1:8080 npx playwright test
// PW_CHROMIUM_PATH points to a locally installed Chromium if Playwright's own is missing.
import { defineConfig, devices } from '@playwright/test';
import { NUR_DESKTOP_DUNKEL, NUR_MOBIL_HELL } from './tests/e2e/projekte';

const extern = process.env.E2E_BASE_URL;
const PORT = 4329;
const executablePath = process.env.PW_CHROMIUM_PATH || undefined;
/** Matches a test carrying the tag (projekte.ts); such a test runs only in the project it names. */
const markiert = (tag: string) => new RegExp(`${tag}(?![\\w-])`);

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: extern ?? `http://127.0.0.1:${PORT}`,
    // CI retries once: record the retry instead of tracing every successful test.
    // Locally there is no retry, so keep the trace of the first failure.
    trace: process.env.CI ? 'on-first-retry' : 'retain-on-failure',
    launchOptions: { executablePath },
  },
  projects: [
    // The two projects differ only in the viewport and the colour scheme. Tests that set the width themselves and
    // measure only layout run in one of them (tags in tests/e2e/projekte.ts, guarded by projekt-gleich.spec.ts).
    {
      name: 'mobil-hell',
      grepInvert: markiert(NUR_DESKTOP_DUNKEL),
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 360, height: 800 },
        colorScheme: 'light',
        launchOptions: { executablePath },
      },
    },
    {
      name: 'desktop-dunkel',
      grepInvert: markiert(NUR_MOBIL_HELL),
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 900 },
        colorScheme: 'dark',
        launchOptions: { executablePath },
      },
    },
  ],
  webServer: extern
    ? undefined
    : {
        command: `npx astro preview --host 127.0.0.1 --port ${PORT} --ignore-lock`,
        url: `http://127.0.0.1:${PORT}`,
        reuseExistingServer: !process.env.CI,
      },
});
