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
  // Shards in the CI (--shard=k/8): Playwright cuts the list of tests into equal counts, not durations. The list runs
  // project by project (mobil-hell, then desktop-dunkel). Within a project the tests with the same worker fixtures stay
  // together, and inside such a group the files come in alphabetical order. The group of the first file comes first: in
  // mobil-hell the tests without a worker fixture, then those with the crawl (crawl.ts), then sprachen.spec.ts; in
  // desktop-dunkel the crawl comes first, because artikel.spec.ts uses it. So the names of the long spark files decide
  // how long each shard runs.
  // To check the split: CI=1 E2E_BASE_URL=http://127.0.0.1:8080 npx playwright test --list --shard=k/8 (without
  // E2E_BASE_URL server.spec.ts is skipped and drops out of the count, and the split differs from the CI).
  // To estimate the run time: take the logs of all shard jobs (gh api repos/<owner>/<repo>/actions/jobs/<id>/logs; the
  // list reporter prints every test with its duration), assign the durations to the new order of the tests, sum each
  // block of an eighth of the tests and halve it (2 workers). The runners differ in speed, so average two runs if you
  // can. Estimated that way on 26 December 2026 from run 51914408692 (still 4 shards; the same sums for that split
  // matched its measured test steps within 0.2 min): 2.5, 2.2, 0.9, 1.7, 1.5, 2.4, 3.3 and 1.9 min for shards 1 to 8.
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
