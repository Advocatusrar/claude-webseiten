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
  // Shards in the CI (--shard=k/4): Playwright cuts the list of tests into equal counts, not durations. The list runs
  // project by project (mobil-hell, then desktop-dunkel); within a project the files come in alphabetical order, but
  // those with a worker fixture of their own (crawl.ts: email, ich-form, schriftgroesse-alle-seiten, seitenname; then
  // sprachen.spec.ts) come after all the others. So the names of the long spark files decide how long each shard runs.
  // To check the split: CI=1 E2E_BASE_URL=http://127.0.0.1:8080 npx playwright test --list --shard=k/4 (without
  // E2E_BASE_URL server.spec.ts is skipped and drops out of the count, and the split differs from the CI).
  // To estimate the run time: take the logs of the four shard jobs (gh api repos/<owner>/<repo>/actions/jobs/<id>/logs;
  // the list reporter prints every test with its duration), sum the durations per shard and halve them (2 workers):
  // that matched the test step of each shard within 6 % (two CI runs, 2 December 2026; on 7 December 2026 within 3 %
  // for the three long shards and 8 % for the short second one, runs 47791510845 and 47791711336). The runners
  // differ in speed, the long hero tests up to 1.9 times between two runs (the first shard 1.3 times on 7 December
  // 2026), so average two runs or measure locally with 2 workers against that same split (set the tests the CI skips,
  // such as fonts it lacks, to 0); then assign the durations to the new order of the files and sum each block of a
  // quarter of the tests. Estimated on 7 December 2026, after the spark measurement got faster (vermessen in
  // tests/e2e/hero-funken.ts), from those two runs scaled by local measurements before and after: the longest shard
  // (the first) about 4.9 min on a normal runner and 6.4 min on a slow one, the others 1.9 to 4.7 min.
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
