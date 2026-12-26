// Browser tests in shards (a9b82ca) in .github/workflows/ci-cd.yml: the matrix, the blob reports,
// the merged status e2e-result and its last step in bash with nothing but shell builtins. The
// hardening of the shards (073f6b1: placeholder, report check, retention, time limits) runs the
// placeholder step and the report check in bash in a temporary workspace and walks e2e-result
// step by step with GITHUB_ENV. The browser cache of the shards (c3aa90b) runs the version step in
// bash against a copy of the lock file and the install step with a stubbed npx. Helpers are in
// pipeline-shards.ts and pipeline-workflow.ts; Playwright itself runs in
// pipeline-shards-playwright.test.ts.
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, posix } from 'node:path';
import { describe, expect, it } from 'vitest';
import { calledFunctions, evaluate, interpolate, runs, type ExprContext } from './pipeline-hilfen';
import {
  BASE,
  CANCELLED,
  checkNames,
  errorsIn,
  FAILED,
  job,
  jobContext,
  jobIf,
  jobs,
  map,
  matrixContext,
  needs,
  only,
  optionalText,
  read,
  ROOT,
  shards,
  shellOf,
  spawnBudget,
  stepContext,
  steps,
  SUCCEEDED,
  text,
  usesAction,
  warningsIn,
  withOf,
  workflow,
  type YamlMap,
} from './pipeline-workflow';
import {
  appended,
  blobDownload,
  blobUpload,
  cleanPath,
  describeJobRun,
  describeStepRun,
  envAfter,
  finalStep,
  globMatches,
  htmlUpload,
  keysOf,
  mergeDirectory,
  mergeStep,
  NO_REPORT_FILES,
  placeholderOf,
  placeholdersOf,
  placeholderStep,
  reportCheck,
  reportOf,
  REQUIRED_E2E_CHECK,
  RESULTS,
  retentionOf,
  runFinalAfter,
  runReportCheck,
  runResultJob,
  runStepIn,
  startStep,
  STATUSES,
  STEP_TIMEOUT,
  testOptions,
  testStep,
  uploadedDir,
  workingDirectory,
  type Files,
  type StepRun,
} from './pipeline-shards';

describe('browser tests in shards: the e2e matrix', () => {
  it('is a matrix over exactly the shards 1 to 8, with fail-fast off and nothing added or removed', () => {
    const strategy = map(job('e2e').strategy, 'jobs.e2e.strategy');
    expect(strategy['fail-fast']).toBe('false');
    const matrix = map(strategy.matrix, 'jobs.e2e.strategy.matrix');
    // include or exclude would add or drop shards.
    expect(Object.keys(matrix)).toEqual(['shard']);
    // 8 shards since 26.12.2026 (docs/ci-cd.md, "Browsertests in Shards").
    expect(shards()).toEqual(['1', '2', '3', '4', '5', '6', '7', '8']);
  });

  it('a failing shard fails the e2e job: no continue-on-error on the job or the test step', () => {
    expect(job('e2e')['continue-on-error'] ?? 'false').toBe('false');
    expect(testStep()['continue-on-error'] ?? 'false').toBe('false');
  });

  it('each shard runs its own part: --shard=<shard>/<number of shards>, every part exactly once', () => {
    const values = shards();
    const parts = values.map((shard) => {
      const option = testOptions(shard).get('--shard') ?? [];
      expect(option).toHaveLength(1);
      const found = /^(\d+)\/(\d+)$/.exec(option[0]);
      if (!found) throw new Error(`--shard=${option[0]} is not <current>/<total>`);
      expect(Number(found[2]), `total in --shard=${option[0]}`).toBe(values.length);
      return Number(found[1]);
    });
    expect(parts).toEqual(values.map((_, i) => i + 1));
  });

  it('the reporters on the command line are list (for the log) and blob (for the merge)', () => {
    for (const shard of shards()) {
      const reporter = testOptions(shard).get('--reporter') ?? [];
      expect(reporter).toHaveLength(1);
      expect(reporter[0].split(',')).toEqual(expect.arrayContaining(['list', 'blob']));
    }
  });

  it('the tests run against E2E_BASE_URL http://127.0.0.1:8080, where the image is published and checked', () => {
    const base = text(map(testStep().env, 'e2e test env').E2E_BASE_URL, 'E2E_BASE_URL');
    expect(base).toBe('http://127.0.0.1:8080');
    const { hostname, port } = new URL(base);
    const start = text(startStep().run, 'start run');
    expect(start).toMatch(new RegExp(`--publish\\s+(${hostname.replace(/\./g, '\\.')}:)?${port}:\\d+\\b`));
    expect(start).toContain(`${base}/healthz`);
  });

  it('every shard downloads the tested image and starts it before its tests, nothing skips a shard', () => {
    expect(needs('e2e')).toContain('image');
    const all = steps('e2e');
    const download = all.findIndex(
      (s) => usesAction(s, 'actions/download-artifact') && withOf(s, 'download').name === 'website-image',
    );
    const start = all.indexOf(startStep());
    const tests = all.indexOf(testStep());
    expect(download).toBeGreaterThan(-1);
    expect(start).toBeGreaterThan(download);
    expect(tests).toBeGreaterThan(start);
    // The image job uploads the tar as website-image; the download puts it where IMAGE_TAR points.
    const tar = text(map(workflow.env, 'env').IMAGE_TAR, 'IMAGE_TAR');
    const upload = steps('image').filter(
      (s) => usesAction(s, 'actions/upload-artifact') && withOf(s, 'upload').name === 'website-image',
    );
    expect(upload).toHaveLength(1);
    expect(withOf(upload[0], 'upload').path).toBe('${{ env.IMAGE_TAR }}');
    expect(posix.join(text(withOf(all[download], 'download').path, 'path'), posix.basename(tar))).toBe(tar);
    const run = text(all[start].run, 'start run');
    expect(run).toMatch(/\bdocker load --input "\$IMAGE_TAR"/);
    expect(run).toMatch(/\bdocker run\b[^\n]*"\$IMAGE_LOCAL"/);
    expect(runs(jobIf('e2e'), jobContext(BASE))).toBe(true);
    for (const shard of shards()) {
      for (const step of all.slice(0, tests + 1)) {
        const ctx = { ...stepContext(BASE, 'e2e', step, { matrix: { shard } }), status: SUCCEEDED };
        expect(runs(optionalText(step.if, 'e2e step if'), ctx), `shard ${shard}`).toBe(true);
        expect(step['continue-on-error'] ?? 'false').toBe('false');
      }
    }
  });

  it('the shard jobs have distinct names with their number and the total, none is the required check', () => {
    const names = checkNames('e2e');
    expect(new Set(names).size).toBe(shards().length);
    names.forEach((name, i) => {
      expect(name).not.toBe(REQUIRED_E2E_CHECK);
      expect(name).toContain(`${i + 1}/${shards().length}`);
    });
  });
});

describe('browser tests in shards: blob reports', () => {
  it('every shard uploads its blob report after the tests, also when they failed, not when the run was cancelled', () => {
    const all = steps('e2e');
    const upload = blobUpload();
    expect(all.indexOf(upload)).toBeGreaterThan(all.indexOf(testStep()));
    const condition = optionalText(upload.if, 'blob upload if');
    for (const shard of shards()) {
      const at = (status: typeof SUCCEEDED): boolean =>
        runs(condition, { ...stepContext(BASE, 'e2e', upload, { matrix: { shard } }), status });
      expect(at(SUCCEEDED)).toBe(true);
      expect(at(FAILED)).toBe(true);
      expect(at(CANCELLED)).toBe(false);
    }
  });

  it('uploads blob-report in the working directory of the tests, where Playwright writes it', () => {
    const dir = workingDirectory('e2e', testStep());
    expect(cleanPath(text(withOf(blobUpload(), 'blob upload').path, 'path'))).toBe(posix.join(dir, 'blob-report'));
    // Playwright writes blob-report next to the package.json of the config's directory.
    expect(existsSync(join(ROOT, dir, 'playwright.config.ts'))).toBe(true);
    expect(existsSync(join(ROOT, dir, 'package.json'))).toBe(true);
    // Nothing moves or renames the blob report (PLAYWRIGHT_BLOB_OUTPUT_DIR, _FILE, _NAME).
    const names = [
      ...keysOf(workflow.env, 'env'),
      ...keysOf(job('e2e').env, 'jobs.e2e.env'),
      ...keysOf(testStep().env, 'e2e test env'),
    ];
    expect(names.filter((name) => name.startsWith('PLAYWRIGHT_'))).toEqual([]);
  });

  it('the artifact names are distinct per shard and all match the download pattern of e2e-result, no other artifact does', () => {
    const raw = text(withOf(blobUpload(), 'blob upload').name, 'blob upload name');
    const names = shards().map((shard) => interpolate(raw, matrixContext({ shard })));
    expect(new Set(names).size).toBe(names.length);
    const download = withOf(blobDownload(), 'blob download');
    expect(download.name).toBeUndefined();
    const pattern = text(download.pattern, 'download pattern');
    for (const name of names) expect(globMatches(pattern, name), `${name} ~ ${pattern}`).toBe(true);
    const others: string[] = [];
    for (const id of Object.keys(jobs)) {
      if (job(id).steps === undefined) continue;
      for (const step of steps(id)) {
        if (!usesAction(step, 'actions/upload-artifact') || step === blobUpload()) continue;
        others.push(text(withOf(step, `jobs.${id} upload`).name, `jobs.${id} upload name`));
      }
    }
    expect(others).toEqual(expect.arrayContaining(['website-image', 'playwright-report']));
    for (const name of others) expect(globMatches(pattern, name), `${name} ~ ${pattern}`).toBe(false);
    // All reports in one directory, as merge-reports expects them (one zip per shard).
    expect(download['merge-multiple']).toBe('true');
  });

  it('merge-reports reads the directory the reports were downloaded to (relative to its working directory)', () => {
    const downloadPath = cleanPath(text(withOf(blobDownload(), 'blob download').path, 'download path'));
    const dir = workingDirectory('e2e-result', mergeStep());
    expect(posix.join(dir, mergeDirectory())).toBe(downloadPath);
    const all = steps('e2e-result');
    expect(all.indexOf(mergeStep())).toBeGreaterThan(all.indexOf(blobDownload()));
  });

  it('the HTML report is written by merge-reports in its working directory and uploaded from there', () => {
    const run = text(mergeStep().run, 'merge run');
    expect(run).toMatch(/--reporter[= ]html\b/);
    const dir = workingDirectory('e2e-result', mergeStep());
    expect(cleanPath(text(withOf(htmlUpload(), 'html upload').path, 'html upload path'))).toBe(
      posix.join(dir, 'playwright-report'),
    );
    const all = steps('e2e-result');
    expect(all.indexOf(htmlUpload())).toBeGreaterThan(all.indexOf(mergeStep()));
    const names = [...keysOf(job('e2e-result').env, 'jobs.e2e-result.env'), ...keysOf(mergeStep().env, 'merge env')];
    expect(names.filter((name) => name.startsWith('PLAYWRIGHT_'))).toEqual([]);
  });
});

/** spawnSync timeout of one run of the last step of e2e-result. */
const FINAL_STEP_TIMEOUT = 10_000;
/** Test timeout: at most one run of the last step per test. */
const FINAL_LIMIT = { timeout: spawnBudget(1, FINAL_STEP_TIMEOUT) };

describe('browser tests in shards: e2e-result is the single status', FINAL_LIMIT, () => {
  const BASH = spawnSync('bash', ['-c', 'command -v bash'], { encoding: 'utf8' }).stdout.trim();
  const ERROR = /^::error( [^\n]*)?::.*$/gm;

  /** Runs the last step of e2e-result in bash for one result of the e2e job. */
  function runFinalStep(result: string): { status: number | null; stdout: string; stderr: string } {
    const step = finalStep();
    const script = text(step.run, 'e2e-result final run');
    const dir = mkdtempSync(join(tmpdir(), 'e2e-result-'));
    try {
      // PATH is an empty directory: the step may only use shell builtins (echo, [, exit).
      const bin = join(dir, 'bin');
      mkdirSync(bin);
      writeFileSync(join(dir, 'step.sh'), script);
      const env: Record<string, string> = { PATH: bin, HOME: dir, LANG: 'C.UTF-8' };
      // Workflow, job and step env with needs.e2e.result, only the names the script reads.
      const stepEnv = stepContext(BASE, 'e2e-result', step, { needs: { e2e: { result } } }).env ?? {};
      for (const name of Object.keys(stepEnv)) {
        if (new RegExp(`\\$\\{?${name}\\b`).test(script)) env[name] = stepEnv[name];
      }
      const [command, ...flags] = shellOf('e2e-result', step);
      expect(command).toBe('bash');
      const run = spawnSync(BASH, [...flags, join(dir, 'step.sh')], {
        cwd: dir,
        env,
        encoding: 'utf8',
        timeout: FINAL_STEP_TIMEOUT,
      });
      if (run.error) throw run.error;
      return { status: run.status, stdout: run.stdout, stderr: run.stderr };
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }

  it('is the only job named "Browser tests against the image"', () => {
    const named = Object.keys(jobs).filter((id) => checkNames(id).includes(REQUIRED_E2E_CHECK));
    expect(named).toEqual(['e2e-result']);
    expect(checkNames('e2e-result')).toEqual([REQUIRED_E2E_CHECK]);
  });

  it.each(Object.entries(STATUSES))('needs e2e and runs when its needs %s (if: always())', (_name, status) => {
    expect(needs('e2e-result')).toContain('e2e');
    expect(runs(jobIf('e2e-result'), jobContext(BASE, status))).toBe(true);
    expect(runs(jobIf('e2e-result'), jobContext({ ...BASE, event: 'pull_request' }, status))).toBe(true);
    expect(job('e2e-result')['continue-on-error'] ?? 'false').toBe('false');
  });

  it.each(Object.entries(STATUSES))('its last step runs also when earlier steps %s', (_name, status) => {
    const step = finalStep();
    expect(step.uses).toBeUndefined();
    expect(step['continue-on-error'] ?? 'false').toBe('false');
    for (const result of RESULTS) {
      const ctx = { ...stepContext(BASE, 'e2e-result', step, { needs: { e2e: { result } } }), status };
      expect(runs(optionalText(step.if, 'final step if'), ctx), result).toBe(true);
    }
  });

  it('its last step exits 0 when every shard passed (needs.e2e.result success), without ::error::', () => {
    const run = runFinalStep('success');
    expect(run.status, `${run.stdout}\n${run.stderr}`).toBe(0);
    expect(run.stdout.match(ERROR) ?? []).toEqual([]);
  });

  it.each(RESULTS.filter((r) => r !== 'success'))(
    'its last step fails when the result of e2e is %s, with one ::error:: naming the result',
    (result) => {
      const run = runFinalStep(result);
      expect(run.status, `${run.stdout}\n${run.stderr}`).toBe(1);
      const errors = run.stdout.match(ERROR) ?? [];
      expect(errors, run.stdout).toHaveLength(1);
      expect(errors[0]).toContain(result);
      expect(run.stderr).not.toMatch(/command not found/);
    },
  );

  it.each(RESULTS)(
    'e2e %s: checkout, npm ci, download and merge run exactly when the shards ran to the end, the HTML report is uploaded only on failure',
    (result) => {
      const all = steps('e2e-result');
      const ctx = (step: YamlMap): ExprContext => ({
        ...stepContext(BASE, 'e2e-result', step, { needs: { e2e: { result } } }),
        status: SUCCEEDED,
      });
      const ran = result === 'success' || result === 'failure';
      const merge = all.indexOf(mergeStep());
      // The merge needs the checkout, node and npm ci before it, whenever it runs.
      for (const step of all.slice(0, merge + 1)) {
        expect(runs(optionalText(step.if, 'e2e-result step if'), ctx(step)), JSON.stringify(step)).toBe(ran);
      }
      expect(
        all.slice(0, merge).some((s) => usesAction(s, 'actions/checkout')) &&
          all.slice(0, merge).some((s) => /^npm ci\b/.test(String(s.run ?? ''))),
      ).toBe(true);
      const upload = htmlUpload();
      expect(runs(optionalText(upload.if, 'html upload if'), ctx(upload))).toBe(result === 'failure');
    },
  );
});

/** Test timeout: at most one step per shard and test, the placeholder step of each shard. */
const PLACEHOLDER_LIMIT = { timeout: spawnBudget(shards().length, STEP_TIMEOUT) };

describe('browser tests in shards: every attempt replaces its blob report (073f6b1)', PLACEHOLDER_LIMIT, () => {
  it('the placeholder step comes right after the checkout, before node, the image, npm ci, the Playwright install and the tests', () => {
    const all = steps('e2e');
    const at = all.indexOf(placeholderStep());
    // Before it only the checkout, which creates the working directory site/. Every later
    // step can fail before the tests.
    expect(at).toBe(1);
    expect(usesAction(all[0], 'actions/checkout')).toBe(true);
    const later = [
      all.findIndex((s) => usesAction(s, 'actions/setup-node')),
      all.findIndex((s) => usesAction(s, 'actions/download-artifact')),
      all.indexOf(startStep()),
      all.findIndex((s) => /^npm ci\b/.test(String(s.run ?? ''))),
      all.findIndex((s) => /\bplaywright\s+install\b/.test(String(s.run ?? ''))),
      all.indexOf(testStep()),
    ];
    for (const index of later) expect(index).toBeGreaterThan(at);
  });

  it('runs in every shard whenever the job runs: a run step without if and without continue-on-error', () => {
    const step = placeholderStep();
    expect(step.uses).toBeUndefined();
    expect(step.if).toBeUndefined();
    expect(step['continue-on-error']).toBeUndefined();
  });

  it('writes placeholder-shard-<shard>.txt, no .zip, into exactly the directory the upload of the shard takes', () => {
    const names: string[] = [];
    for (const shard of shards()) {
      const { run, files } = placeholderOf(shard);
      expect(run.status, describeStepRun(run)).toBe(0);
      expect(errorsIn(run.stdout)).toEqual([]);
      expect(Object.keys(files), `shard ${shard}`).toEqual([`placeholder-shard-${shard}.txt`]);
      names.push(...Object.keys(files));
    }
    // The download puts the artifacts of all shards into one directory: no name repeats, and
    // no placeholder is taken for a report.
    expect(new Set(names).size).toBe(shards().length);
    expect(names.filter((name) => name.endsWith('.zip'))).toEqual([]);
  });

  it.each([
    ['blob report of each shard', blobUpload],
    ['HTML report of e2e-result', htmlUpload],
  ])('the upload of the %s replaces the artifact of an earlier attempt (overwrite: true)', (_name, step) => {
    expect(withOf(step(), 'upload').overwrite).toBe('true');
  });

  it('the blob reports are kept 3 days, as long as the image a re-run of a shard needs, the HTML report 7 days', () => {
    const image = only(
      steps('image').filter((s) => usesAction(s, 'actions/upload-artifact')),
      'upload of the image in jobs.image',
    );
    expect(withOf(image, 'image upload').name).toBe('website-image');
    expect(retentionOf(image, 'image upload')).toBe('3');
    expect(retentionOf(blobUpload(), 'blob upload')).toBe(retentionOf(image, 'image upload'));
    expect(retentionOf(htmlUpload(), 'html upload')).toBe('7');
  });

  it('time limits on the jobs: 30 minutes for each shard, 10 for e2e-result', () => {
    expect(job('e2e')['timeout-minutes']).toBe('30');
    expect(job('e2e-result')['timeout-minutes']).toBe('10');
  });

  it('continue-on-error appears exactly once in the workflow: on the download of the blob reports in e2e-result', () => {
    const found: string[] = [];
    for (const id of Object.keys(jobs)) {
      if (job(id)['continue-on-error'] !== undefined) found.push(`jobs.${id}`);
      if (job(id).steps === undefined) continue;
      steps(id).forEach((step, i) => {
        if (step['continue-on-error'] !== undefined) found.push(`jobs.${id}.steps[${i}]`);
      });
    }
    expect(found).toEqual([`jobs.e2e-result.steps[${steps('e2e-result').indexOf(blobDownload())}]`]);
    expect(blobDownload()['continue-on-error']).toBe('true');
    // The line scan sees the same: the YAML reader missed none.
    expect(read('.github/workflows/ci-cd.yml').match(/^\s*(-\s+)?continue-on-error\s*:/gm)).toHaveLength(1);
  });
});

/** Test timeout: at most the placeholders of all shards, the check and the last step per test. */
const RESULT_LIMIT = { timeout: spawnBudget(shards().length + 2, STEP_TIMEOUT) };

describe('browser tests in shards: e2e-result skips the merge without shard reports (073f6b1)', RESULT_LIMIT, () => {
  const RAN_TO_THE_CHECK = ['checkout', 'setup-node', 'npm ci', 'download', 'check'];

  it('the check comes after the download and before the merge, runs exactly when the download runs and is not continued on error', () => {
    const all = steps('e2e-result');
    const check = all.indexOf(reportCheck());
    expect(check).toBeGreaterThan(all.indexOf(blobDownload()));
    expect(check).toBeLessThan(all.indexOf(mergeStep()));
    expect(reportCheck().uses).toBeUndefined();
    expect(reportCheck()['continue-on-error']).toBeUndefined();
    for (const result of RESULTS) {
      const at = (step: YamlMap): boolean =>
        runs(optionalText(step.if, 'e2e-result step if'), {
          ...stepContext(BASE, 'e2e-result', step, { needs: { e2e: { result } } }),
          status: SUCCEEDED,
        });
      expect(at(reportCheck()), result).toBe(at(blobDownload()));
    }
  });

  it.each([
    ['nothing arrived, not even the directory', (): Files[] | undefined => undefined],
    ['an empty directory', (): Files[] | undefined => []],
    [
      'only the placeholders of all shards (each failed before its tests)',
      (): Files[] | undefined => placeholdersOf(shards()),
    ],
  ])(
    'no .zip report, %s: one ::warning "No shard reports", NO_REPORTS=true appended to GITHUB_ENV, exit 0',
    (_name, artifacts) => {
      const run = runReportCheck(artifacts());
      expect(run.status, describeStepRun(run)).toBe(0);
      const warnings = warningsIn(run.stdout);
      expect(warnings, describeStepRun(run)).toHaveLength(1);
      expect(warnings[0]).toMatch(/^::warning title=No shard reports::\S/);
      expect(errorsIn(run.stdout)).toEqual([]);
      expect(appended(run)).toEqual({ NO_REPORTS: 'true' });
    },
  );

  it.each([
    [
      'the report of shard 1 next to the placeholders of the other shards',
      (): Files[] => [reportOf('1'), ...placeholdersOf(shards().slice(1))],
    ],
    ['the reports of all shards', (): Files[] => shards().map(reportOf)],
  ])('.zip reports, %s: no warning, nothing appended to GITHUB_ENV, exit 0', (_name, artifacts) => {
    const run = runReportCheck(artifacts());
    expect(run.status, describeStepRun(run)).toBe(0);
    expect(warningsIn(run.stdout), describeStepRun(run)).toEqual([]);
    expect(errorsIn(run.stdout)).toEqual([]);
    expect(appended(run)).toEqual({});
  });

  it.each(RESULTS)(
    'e2e %s: with NO_REPORTS=true from GITHUB_ENV merge and HTML upload are skipped, without it they run as before, the last step always',
    (result) => {
      const inputs = { needs: { e2e: { result } } };
      const at = (step: YamlMap, fromFile: Record<string, string>): boolean =>
        runs(optionalText(step.if, 'e2e-result step if'), {
          ...jobContext(BASE, SUCCEEDED, inputs),
          env: envAfter(step, inputs, fromFile),
        });
      const ran = result === 'success' || result === 'failure';
      expect(at(mergeStep(), {})).toBe(ran);
      expect(at(htmlUpload(), {})).toBe(result === 'failure');
      expect(at(mergeStep(), { NO_REPORTS: 'true' })).toBe(false);
      expect(at(htmlUpload(), { NO_REPORTS: 'true' })).toBe(false);
      expect(at(finalStep(), { NO_REPORTS: 'true' })).toBe(true);
    },
  );

  it('no step after the check sets NO_REPORTS in its own env, which would hide the value from GITHUB_ENV', () => {
    const all = steps('e2e-result');
    const later = all.slice(all.indexOf(reportCheck()) + 1);
    expect(later.filter((step) => keysOf(step.env, 'step env').includes('NO_REPORTS'))).toEqual([]);
  });

  it.each([
    ['every shard failed before its tests (only placeholders)', (): Files[] | 'fails' => placeholdersOf(shards())],
    ['the download failed', (): Files[] | 'fails' => 'fails'],
  ])(
    'job run, e2e failure, %s: merge and upload skipped, one ::warning, the last step exits 1 with exactly one ::error naming the shard result',
    (_name, artifacts) => {
      const run = runResultJob('failure', artifacts());
      expect(run.ran, describeJobRun(run)).toEqual([...RAN_TO_THE_CHECK, 'final']);
      expect(warningsIn(run.stdout), describeJobRun(run)).toHaveLength(1);
      expect(run.final?.status, describeJobRun(run)).toBe(1);
      const errors = errorsIn(run.stdout);
      expect(errors, describeJobRun(run)).toHaveLength(1);
      expect(errorsIn(run.final?.stdout ?? '')).toEqual(errors);
      // The failed shard is the cause; the missing reports stay a warning.
      expect(errors[0]).toContain('(result: failure)');
      expect(errors[0]).not.toContain('No shard reports');
      expect(run.failed).toEqual(['final']);
    },
  );

  it('job run, e2e failure, one shard left its report: merge and HTML upload run, no warning, red through the last step', () => {
    const run = runResultJob('failure', [reportOf('1'), ...placeholdersOf(shards().slice(1))]);
    expect(run.ran, describeJobRun(run)).toEqual([...RAN_TO_THE_CHECK, 'merge', 'html upload', 'final']);
    expect(warningsIn(run.stdout)).toEqual([]);
    expect(run.final?.status).toBe(1);
    expect(errorsIn(run.stdout)).toHaveLength(1);
    expect(run.failed).toEqual(['final']);
  });

  it('job run, every shard passed with its report: merge, no HTML upload, no warning or error, green', () => {
    const run = runResultJob('success', shards().map(reportOf));
    expect(run.ran, describeJobRun(run)).toEqual([...RAN_TO_THE_CHECK, 'merge', 'final']);
    expect(warningsIn(run.stdout)).toEqual([]);
    expect(errorsIn(run.stdout)).toEqual([]);
    expect(run.final?.status).toBe(0);
    expect(run.failed).toEqual([]);
  });

  it.each(['cancelled', 'skipped'])(
    'job run, e2e %s: only the last step runs, exit 1 with exactly one ::error',
    (result) => {
      const run = runResultJob(result, 'fails');
      expect(run.ran, describeJobRun(run)).toEqual(['final']);
      expect(run.final?.status).toBe(1);
      expect(errorsIn(run.stdout)).toHaveLength(1);
      expect(warningsIn(run.stdout)).toEqual([]);
    },
  );

  // Without reports the merge did not run, so a green status would hide a broken download.
  it.each([
    ['the download failed', (): Files[] | undefined | 'fails' => 'fails'],
    ['nothing arrived, for example because the artifacts expired', (): Files[] | undefined | 'fails' => undefined],
  ])(
    'job run, every shard passed but no report arrived (%s): merge and upload skipped, one ::warning, the last step exits 1 with exactly one ::error "No shard reports"',
    (_name, artifacts) => {
      const run = runResultJob('success', artifacts());
      expect(run.ran, describeJobRun(run)).toEqual([...RAN_TO_THE_CHECK, 'final']);
      expect(warningsIn(run.stdout), describeJobRun(run)).toHaveLength(1);
      expect(run.final?.status, describeJobRun(run)).toBe(1);
      const errors = errorsIn(run.stdout);
      expect(errors, describeJobRun(run)).toHaveLength(1);
      expect(errors[0]).toMatch(/^::error title=No shard reports::\S/);
      expect(run.failed).toEqual(['final']);
    },
  );

  it.each(RESULTS.flatMap((result) => [true, false].map((noReports) => [result, noReports] as const)))(
    'last step in bash, e2e %s, NO_REPORTS from the check %s: exit and exactly one ::error as decided',
    (result, noReports) => {
      // false: the check found reports and left the job default.
      const run = runFinalAfter(result, noReports ? { NO_REPORTS: 'true' } : {});
      const errors = errorsIn(run.stdout);
      expect(run.stderr, describeStepRun(run)).not.toMatch(/command not found/);
      if (result === 'success' && !noReports) {
        expect(run.status, describeStepRun(run)).toBe(0);
        expect(errors, describeStepRun(run)).toEqual([]);
        return;
      }
      expect(run.status, describeStepRun(run)).toBe(1);
      expect(errors, describeStepRun(run)).toHaveLength(1);
      if (result === 'success') {
        expect(errors[0]).toMatch(/^::error title=No shard reports::\S/);
      } else {
        // A shard that did not pass is the cause and is named; missing reports add nothing.
        expect(errors[0]).toContain(`(result: ${result})`);
        expect(errors[0]).not.toContain('No shard reports');
      }
    },
  );
});

/** Test timeout: at most one step per test. */
const ONE_STEP_LIMIT = { timeout: spawnBudget(1, STEP_TIMEOUT) };

describe('docs/ci-cd.md on the hardened shards (073f6b1)', ONE_STEP_LIMIT, () => {
  const docs = (): string => read('docs/ci-cd.md').replace(/\s+/g, ' ');
  const MONTHS = 'Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember';
  const DATE = new RegExp(`\\b(?:Stand|Gemessen am) \\d{1,2}\\. (?:${MONTHS}) \\d{4}\\b`);

  it('explains why e2e-result has if: always() and not !cancelled(): a cancelled pull request run shows it red', () => {
    const condition = jobIf('e2e-result') ?? '';
    expect(calledFunctions(condition)).toEqual(['always']);
    const pullRequest = { ...BASE, event: 'pull_request', ref: 'refs/pull/7/merge' };
    // A new commit cancels the run of a pull request, never a run on main.
    const cancel = text(map(workflow.concurrency, 'concurrency')['cancel-in-progress'], 'cancel-in-progress');
    expect(evaluate(cancel, jobContext(pullRequest))).toBe(true);
    expect(evaluate(cancel, jobContext(BASE))).toBe(false);
    // Cancelled: always() runs e2e-result (and its last step fails), !cancelled() would skip it.
    expect(runs(condition, jobContext(pullRequest, CANCELLED))).toBe(true);
    expect(runs('!cancelled()', jobContext(pullRequest, CANCELLED))).toBe(false);
    const content = docs();
    expect(content).toContain('`cancel-in-progress`');
    expect(content).toContain('`if: always()` statt `!cancelled()`');
    expect(content).toContain('Ein übersprungener Check zählt im Ruleset als bestanden');
  });

  it('every figure on the number of tests and the length of the shards carries its date (Stand or Gemessen am <day>. <month> <year>)', () => {
    // Paragraphs, and each list item on its own: the date of one item does not cover another.
    // A wrapped line that starts with a date ("26. Dezember 2026 ...") is no numbered item.
    const item = new RegExp(`\\n(?=[ \\t]*(?:[-*+]|\\d+\\.(?! (?:${MONTHS})\\b)) )`);
    const blocks = read('docs/ci-cd.md')
      .split(/\n\s*\n/)
      .flatMap((block) => block.split(item))
      .map((block) => block.replace(/\s+/g, ' '));
    // "1415 Tests", "rund 177 Tests"; lengths as "1,1 bis 2,7 min" or "3,2 min".
    const figures = { tests: /\b\d+ Tests\b/, length: /\b\d+(?:,\d+)? min\b/ };
    for (const [what, figure] of Object.entries(figures)) {
      const found = blocks.filter((block) => figure.test(block));
      expect(found.length, `no ${what} figure in docs/ci-cd.md`).toBeGreaterThan(0);
      for (const block of found) expect(block, `${what} figure without a date`).toMatch(DATE);
    }
  });

  it('says how the job ends without reports: red through the shard result, or with exactly one error when every shard passed', () => {
    const content = docs();
    const error = errorsIn(runFinalAfter('success', { NO_REPORTS: 'true' }).stdout);
    expect(error).toHaveLength(1);
    const title = /^::error title=([^:,]+)::/.exec(error[0])?.[1];
    expect(title, error[0]).toBeDefined();
    expect(content).toContain(`endet der Job rot mit genau einer Fehlermeldung („${title}“)`);
    expect(content).toContain('Ist ein Shard rot, nennt die eine Fehlermeldung dessen Ergebnis');
    // When the blob reporter empties blob-report: at the end of the run (Playwright itself shows
    // it in pipeline-shards-playwright.test.ts, the placeholder is still there while the tests run).
    expect(content).toContain(
      'Der Blob-Reporter leert das Verzeichnis erst, wenn er am Ende des Laufs den Bericht schreibt',
    );
  });

  it('names the time limits, the retention, the placeholder directory, the artifacts and the warning as the workflow has them', () => {
    const content = docs();
    const limit = (name: string): string => text(job(name)['timeout-minutes'], `jobs.${name}.timeout-minutes`);
    expect(content).toContain(
      `Jeder Shard bricht nach ${limit('e2e')} Minuten ab, der zusammenfassende Job nach ${limit('e2e-result')}.`,
    );
    expect(content).toContain(
      `Die Blob-Artefakte bleiben ${retentionOf(blobUpload(), 'blob upload')} Tage, wie das Image (\`website-image\`).`,
    );
    expect(content).toContain(
      `Der HTML-Bericht (\`playwright-report\`, nur bei Fehlern) bleibt ${retentionOf(htmlUpload(), 'html upload')} Tage.`,
    );
    expect(content).toContain(`Platzhalterdatei in \`${uploadedDir()}/\``);
    const name = text(withOf(blobUpload(), 'blob upload').name, 'blob upload name');
    const first = interpolate(name, matrixContext({ shard: shards()[0] }));
    expect(content).toContain(`\`${first}\` bis \`-${shards()[shards().length - 1]}\``);
    expect(content).toContain(`„${NO_REPORT_FILES}“`);
    const warning = warningsIn(runReportCheck(undefined).stdout)[0] ?? '';
    const title = /^::warning title=([^:,]+)::/.exec(warning)?.[1];
    expect(title, warning).toBeDefined();
    expect(content).toContain(`(„${title}“)`);
  });
});

// ---------------------------------------------------------------------------------------
// Browser cache of the shards (c3aa90b): a run step reads the Playwright version from the
// lock file, actions/cache keys ~/.cache/ms-playwright by runner OS, architecture and that
// version, and the install step installs only the system packages on a hit. The version step
// runs in bash against a copy of the lock file, the install step with a stubbed npx.

describe('browser tests in shards: Playwright browser cache (c3aa90b)', ONE_STEP_LIMIT, () => {
  const PACKAGE = 'node_modules/@playwright/test';
  /** What an earlier step left in GITHUB_OUTPUT; a step that overwrites the file loses it. */
  const EARLIER_OUTPUT = 'earlier=kept\n';
  const lockFile = (): { packages: Record<string, { version?: string }> } => JSON.parse(read('site/package-lock.json'));

  const versionStep = (): YamlMap =>
    only(
      steps('e2e').filter(
        (s) => /\bpackage-lock\.json\b/.test(String(s.run ?? '')) && /\$\{?GITHUB_OUTPUT\b/.test(String(s.run ?? '')),
      ),
      'run step that writes the version from package-lock.json to GITHUB_OUTPUT in jobs.e2e',
    );
  const cacheStep = (): YamlMap =>
    only(
      steps('e2e').filter((s) => usesAction(s, 'actions/cache')),
      'actions/cache in jobs.e2e',
    );
  const installStep = (): YamlMap =>
    only(
      steps('e2e').filter((s) => /\bplaywright\s+install\b/.test(String(s.run ?? ''))),
      'step with "playwright install" in jobs.e2e',
    );
  const idOf = (step: YamlMap, where: string): string => text(step.id, `${where} id`);

  /** Replaces every ${{ }} of a value; only the given expressions are modelled, any other one throws. */
  function fill(value: string, known: Record<string, string>): string {
    return value.replace(/\$\{\{([\s\S]*?)\}\}/g, (_, expression: string) => {
      const name = expression.trim();
      if (!Object.hasOwn(known, name)) throw new Error(`\${{ ${name} }} is not modelled by this test`);
      return known[name];
    });
  }

  /** The cache key GitHub computes for a runner and the output of the version step. */
  const keyOf = (os: string, arch: string, version: string): string =>
    fill(text(withOf(cacheStep(), 'cache').key, 'cache key'), {
      'runner.os': os,
      'runner.arch': arch,
      [`steps.${idOf(versionStep(), 'version step')}.outputs.version`]: version,
    });

  /** Runs the version step in bash with this lock file in the working directory; GITHUB_OUTPUT afterwards. */
  function readVersion(lock: string): { run: StepRun; output: string } {
    const workspace = mkdtempSync(join(tmpdir(), 'lock-'));
    try {
      const step = versionStep();
      const dir = join(workspace, workingDirectory('e2e', step));
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, 'package-lock.json'), lock);
      const output = join(workspace, 'github-output');
      writeFileSync(output, EARLIER_OUTPUT);
      const run = runStepIn(
        workspace,
        'e2e',
        step,
        { github: {}, vars: {}, env: {} },
        { env: { GITHUB_OUTPUT: output } },
      );
      return { run, output: readFileSync(output, 'utf8') };
    } finally {
      rmSync(workspace, { recursive: true, force: true });
    }
  }

  /** Runs the install step in bash with CACHE_HIT from the cache output and a stubbed npx; the npx calls. */
  function install(cacheHit: string, npxExit = 0): { run: StepRun; calls: string[] } {
    const step = installStep();
    const raw = text(map(step.env, 'install step env').CACHE_HIT, 'install step env CACHE_HIT');
    const env = { CACHE_HIT: fill(raw, { [`steps.${idOf(cacheStep(), 'cache step')}.outputs.cache-hit`]: cacheHit }) };
    const workspace = mkdtempSync(join(tmpdir(), 'install-'));
    try {
      const bin = join(workspace, 'bin');
      mkdirSync(bin);
      const log = join(workspace, 'npx.log');
      writeFileSync(join(bin, 'npx'), '#!/bin/sh\nprintf \'%s\\n\' "$*" >> "$NPX_LOG"\nexit "$NPX_EXIT"\n');
      chmodSync(join(bin, 'npx'), 0o755);
      const run = runStepIn(
        workspace,
        'e2e',
        step,
        { github: {}, vars: {}, env },
        { path: bin, env: { NPX_LOG: log, NPX_EXIT: String(npxExit) } },
      );
      const calls = existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean) : [];
      return { run, calls };
    } finally {
      rmSync(workspace, { recursive: true, force: true });
    }
  }

  it('order: node and npm ci, then the version, the cache and the install, all before playwright test', () => {
    const all = steps('e2e');
    const node = all.findIndex((s) => usesAction(s, 'actions/setup-node'));
    const npmCi = all.findIndex((s) => /^npm ci\b/.test(String(s.run ?? '')));
    const version = all.indexOf(versionStep());
    const cache = all.indexOf(cacheStep());
    const setup = all.indexOf(installStep());
    const tests = all.indexOf(testStep());
    expect(node).toBeGreaterThan(-1);
    expect(npmCi).toBeGreaterThan(-1);
    expect(version, 'the version step needs node').toBeGreaterThan(node);
    expect(cache, 'the cache key needs the version').toBeGreaterThan(version);
    expect(setup, 'the install needs the cache result').toBeGreaterThan(cache);
    expect(setup, 'npx playwright needs node_modules from npm ci').toBeGreaterThan(npmCi);
    expect(tests, 'the tests need the browsers').toBeGreaterThan(setup);
  });

  it('the version step writes version=<version of @playwright/test in the lock file> to GITHUB_OUTPUT', () => {
    const lock = lockFile();
    const version = lock.packages[PACKAGE]?.version ?? '';
    expect(version).toMatch(/^\d+\.\d+\.\d+$/);
    const { run, output } = readVersion(read('site/package-lock.json'));
    expect(run.status, describeStepRun(run)).toBe(0);
    expect(output).toBe(`${EARLIER_OUTPUT}version=${version}\n`);
  });

  it('a changed version in the lock file (a Dependabot update) gives that version and a new cache key', () => {
    const lock = lockFile();
    const current = lock.packages[PACKAGE]?.version ?? '';
    const changed = '1.99.3';
    expect(changed).not.toBe(current);
    lock.packages[PACKAGE] = { ...lock.packages[PACKAGE], version: changed };
    const { run, output } = readVersion(JSON.stringify(lock, null, 2));
    expect(run.status, describeStepRun(run)).toBe(0);
    expect(output).toBe(`${EARLIER_OUTPUT}version=${changed}\n`);
    expect(keyOf('Linux', 'X64', changed)).not.toBe(keyOf('Linux', 'X64', current));
  });

  // Without a version the key would be the same for every Playwright release and restore an
  // old browser build; the step stops instead (e4ab0b1).
  it('a lock file without @playwright/test stops the step and writes nothing to GITHUB_OUTPUT', () => {
    const lock = lockFile();
    delete lock.packages[PACKAGE];
    const { run, output } = readVersion(JSON.stringify(lock, null, 2));
    expect(run.status, describeStepRun(run)).not.toBe(0);
    expect(output).toBe(EARLIER_OUTPUT);
  });

  it.each([
    ['without a version', {}],
    ['with an empty version', { version: '' }],
  ])(
    '@playwright/test %s in the lock file: exit 1, exactly one ::error::, nothing in GITHUB_OUTPUT',
    (_case, entry) => {
      const lock = lockFile();
      lock.packages[PACKAGE] = entry;
      const { run, output } = readVersion(JSON.stringify(lock, null, 2));
      expect(run.status, describeStepRun(run)).toBe(1);
      expect(errorsIn(run.stdout), describeStepRun(run)).toEqual([
        '::error::Playwright version not found in site/package-lock.json',
      ]);
      expect(output).toBe(EARLIER_OUTPUT);
    },
  );

  it('the version in the key decides the browser build: @playwright/test, playwright and playwright-core agree in the lock file', () => {
    const { packages } = lockFile();
    const version = packages[PACKAGE]?.version;
    for (const name of ['node_modules/playwright', 'node_modules/playwright-core']) {
      expect(packages[name]?.version, `${name} in site/package-lock.json`).toBe(version);
    }
  });

  it('the key is playwright-<runner OS>-<runner architecture>-<version>, each part changes it', () => {
    expect(keyOf('Linux', 'X64', '1.65.1')).toBe('playwright-Linux-X64-1.65.1');
    expect(keyOf('macOS', 'ARM64', '2.0.0')).toBe('playwright-macOS-ARM64-2.0.0');
    const base = keyOf('Linux', 'X64', '1.65.1');
    expect(keyOf('Windows', 'X64', '1.65.1')).not.toBe(base);
    expect(keyOf('Linux', 'ARM64', '1.65.1')).not.toBe(base);
    expect(keyOf('Linux', 'X64', '1.65.2')).not.toBe(base);
  });

  it('caches exactly ~/.cache/ms-playwright, where Playwright keeps its browsers, without restore-keys', () => {
    const options = withOf(cacheStep(), 'cache');
    expect(options['restore-keys'], 'restore-keys would restore the browsers of an older Playwright').toBeUndefined();
    expect(Object.keys(options).sort()).toEqual(['key', 'path']);
    expect(options.path).toBe('~/.cache/ms-playwright');
    // Playwright's own location for the browsers unless PLAYWRIGHT_BROWSERS_PATH moves them.
    expect(read('.github/workflows/ci-cd.yml')).not.toMatch(/PLAYWRIGHT_BROWSERS_PATH/);
  });

  it.each([
    ['a cache hit', 'playwright install-deps chromium', 'true'],
    ['a cache miss', 'playwright install --with-deps chromium', 'false'],
    ['an empty cache output', 'playwright install --with-deps chromium', ''],
  ])('on %s the install step runs only "npx %s"', (_case, command, cacheHit) => {
    const { run, calls } = install(cacheHit);
    expect(run.status, describeStepRun(run)).toBe(0);
    expect(calls).toEqual([command]);
  });

  it.each(['true', 'false'])('a failing npx fails the install step (CACHE_HIT=%s)', (cacheHit) => {
    const { run, calls } = install(cacheHit, 3);
    expect(calls).toHaveLength(1);
    expect(run.status, describeStepRun(run)).not.toBe(0);
  });
});
