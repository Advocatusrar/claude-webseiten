// Helpers of the tests of the browser tests in shards (pipeline-shards.test.ts and
// pipeline-shards-playwright.test.ts); the workflow and the contexts come from pipeline-workflow.ts.
//
// Browser tests in shards (a9b82ca). The e2e job is a matrix over Playwright shards; each
// shard starts the image itself and uploads a blob report. e2e-result merges the reports
// and is the single status of the browser tests for the ruleset and for publish.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, posix } from 'node:path';
import { expect } from 'vitest';
import { interpolate, runs, type ExprContext, type YamlValue } from './pipeline-hilfen';
import {
  BASE,
  CANCELLED,
  defineLazy,
  FAILED,
  job,
  jobContext,
  map,
  matrixContext,
  only,
  optionalText,
  shellOf,
  SKIPPED,
  stepContext,
  steps,
  SUCCEEDED,
  text,
  usesAction,
  withOf,
  workflow,
  type JobInputs,
  type YamlMap,
} from './pipeline-workflow';

/** Name of the required check of the browser tests (ruleset in docs/ci-cd.md). */
export const REQUIRED_E2E_CHECK = 'Browser tests against the image';
/** Possible values of needs.<job>.result (docs: Contexts -> needs context). */
export const RESULTS = ['success', 'failure', 'cancelled', 'skipped'];
/** Status functions of a job or step whose needs (or previous steps) ended so. */
export const STATUSES = { succeeded: SUCCEEDED, failed: FAILED, 'were skipped': SKIPPED, 'were cancelled': CANCELLED };
/** Removes ./, // and a trailing slash, so two spellings of the same relative path compare equal. */
export const cleanPath = (path: string): string => posix.normalize(path).replace(/\/+$/, '');
export const keysOf = (value: YamlValue | undefined, where: string): string[] =>
  value === undefined || value === null ? [] : Object.keys(map(value, where));

/** Directory a run step runs in, relative to the workspace: step, job default, workflow default. */
export function workingDirectory(jobName: string, step: YamlMap): string {
  const fromDefaults = (owner: YamlMap, where: string): string | undefined => {
    if (owner.defaults === undefined || owner.defaults === null) return undefined;
    const run = map(owner.defaults, `${where}.defaults`).run;
    if (run === undefined || run === null) return undefined;
    return optionalText(map(run, `${where}.defaults.run`)['working-directory'], `${where}.defaults.run`);
  };
  return (
    optionalText(step['working-directory'], `jobs.${jobName} step working-directory`) ??
    fromDefaults(job(jobName), `jobs.${jobName}`) ??
    fromDefaults(workflow, 'workflow') ??
    '.'
  );
}

/** Whether an artifact name matches a download pattern (only * and ? are modelled). */
export function globMatches(pattern: string, name: string): boolean {
  if (/[[\]{}!]|\*\*/.test(pattern)) throw new Error(`artifact pattern ${pattern} is not modelled`);
  const source = pattern
    .replace(/[.+^$()|\\/]/g, '\\$&')
    .replace(/\*/g, '[^/]*')
    .replace(/\?/g, '[^/]');
  return new RegExp(`^${source}$`).test(name);
}

export const testStep = (): YamlMap =>
  only(
    steps('e2e').filter((s) => /\bplaywright\s+test\b/.test(String(s.run ?? ''))),
    'step with "playwright test" in jobs.e2e',
  );
export const startStep = (): YamlMap =>
  only(
    steps('e2e').filter((s) => /\bdocker\s+run\b/.test(String(s.run ?? ''))),
    'step with "docker run" in jobs.e2e',
  );
export const blobUpload = (): YamlMap =>
  only(
    steps('e2e').filter(
      (s) => usesAction(s, 'actions/upload-artifact') && String(withOf(s, 'upload').path).includes('blob-report'),
    ),
    'upload of the blob report in jobs.e2e',
  );
export const blobDownload = (): YamlMap =>
  only(
    steps('e2e-result').filter((s) => usesAction(s, 'actions/download-artifact')),
    'download in jobs.e2e-result',
  );
export const mergeStep = (): YamlMap =>
  only(
    steps('e2e-result').filter((s) => /\bplaywright\s+merge-reports\b/.test(String(s.run ?? ''))),
    'step with "playwright merge-reports" in jobs.e2e-result',
  );
export const htmlUpload = (): YamlMap =>
  only(
    steps('e2e-result').filter((s) => usesAction(s, 'actions/upload-artifact')),
    'upload in jobs.e2e-result',
  );
export const finalStep = (): YamlMap => {
  const all = steps('e2e-result');
  return all[all.length - 1];
};

/** Options of the "npx playwright test" line of one shard. Anything that could filter tests throws. */
export function testOptions(shard: string): Map<string, string[]> {
  const run = text(testStep().run, 'e2e test run').trim();
  if (run.includes('\n')) throw new Error(`the test step has more than one line, not modelled:\n${run}`);
  const words = interpolate(run, matrixContext({ shard })).split(/\s+/);
  expect(words.slice(0, 3)).toEqual(['npx', 'playwright', 'test']);
  const options = new Map<string, string[]>();
  for (let i = 3; i < words.length; i++) {
    const word = words[i];
    const eq = word.indexOf('=');
    const name = eq === -1 ? word : word.slice(0, eq);
    // Positional arguments (files), --grep, --project, --last-failed, --only-changed, -x and
    // the like would run fewer tests than the shard owns.
    if (!['--shard', '--reporter'].includes(name)) {
      throw new Error(`argument "${word}" of the test step is not modelled (it could filter tests)`);
    }
    const value = eq === -1 ? words[++i] : word.slice(eq + 1);
    options.set(name, [...(options.get(name) ?? []), value ?? '']);
  }
  return options;
}

/** The directory argument of "npx playwright merge-reports". */
export function mergeDirectory(): string {
  const run = text(mergeStep().run, 'merge run').trim();
  if (run.includes('\n')) throw new Error(`the merge step has more than one line, not modelled:\n${run}`);
  const words = run.split(/\s+/);
  expect(words.slice(0, 3)).toEqual(['npx', 'playwright', 'merge-reports']);
  const positional: string[] = [];
  for (let i = 3; i < words.length; i++) {
    if (words[i].startsWith('--reporter=')) continue;
    if (words[i] === '--reporter') i++;
    else if (words[i].startsWith('-')) throw new Error(`option ${words[i]} of merge-reports is not modelled`);
    else positional.push(words[i]);
  }
  expect(positional).toHaveLength(1);
  return positional[0];
}

// ---------------------------------------------------------------------------------------
// Hardening of the shards (073f6b1). Before anything can fail, every attempt of a shard
// writes a placeholder into blob-report, so its upload always replaces the artifact of an
// earlier attempt. e2e-result checks for .zip reports before the merge; without one it warns,
// appends NO_REPORTS=true to GITHUB_ENV and skips the merge and the HTML upload. The last step
// fails when a shard did not pass, and since 3bb6894 also when every shard passed but no report
// arrived, with exactly one ::error either way. Retention of the artifacts, time limits of the
// jobs and docs/ci-cd.md are checked against the workflow.

export const BASH_BIN = spawnSync('bash', ['-c', 'command -v bash'], { encoding: 'utf8' }).stdout.trim();
/** spawnSync timeout of one step run by runStepIn. */
export const STEP_TIMEOUT = 60_000;
/** Message of Playwright's merge-reports for a directory without .zip (quoted in docs/ci-cd.md). */
export const NO_REPORT_FILES = 'No report files found';
/** What an earlier step left in GITHUB_ENV; a step that overwrites the file instead of appending loses it. */
export const EARLIER_ENTRY = 'EARLIER_STEP=kept\n';
/** An empty zip archive (only the end of central directory record), for the shell check. */
export const FAKE_ZIP = Buffer.from([0x50, 0x4b, 0x05, 0x06, ...Array<number>(18).fill(0)]);

/** The run step of jobs.e2e besides the tests that writes into blob-report. */
export const placeholderStep = (): YamlMap =>
  only(
    steps('e2e').filter((s) => s !== testStep() && /\bblob-report\b/.test(String(s.run ?? ''))),
    'run step besides the tests that writes into blob-report in jobs.e2e',
  );
/** The run step of jobs.e2e-result that writes GITHUB_ENV: the check for .zip reports. */
export const reportCheck = (): YamlMap =>
  only(
    steps('e2e-result').filter((s) => /\$\{?GITHUB_ENV\b/.test(String(s.run ?? ''))),
    'run step that writes GITHUB_ENV in jobs.e2e-result',
  );
/** Directory the blob upload of jobs.e2e takes, relative to the workspace. */
export const uploadedDir = (): string => text(withOf(blobUpload(), 'blob upload').path, 'blob upload path');
/** Directory the download of e2e-result puts all blob reports into, relative to the workspace. */
export const downloadDir = (): string => text(withOf(blobDownload(), 'blob download').path, 'blob download path');
export const retentionOf = (step: YamlMap, where: string): string => text(withOf(step, where)['retention-days'], where);

/** Files of an artifact or a directory, by path relative to it. */
export type Files = Record<string, Buffer>;

export interface StepRun {
  status: number | null;
  stdout: string;
  stderr: string;
  /** GITHUB_ENV after the step; before, it held EARLIER_ENTRY. */
  githubEnv: string;
}

export const describeStepRun = (run: StepRun): string =>
  `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}\nGITHUB_ENV: ${JSON.stringify(run.githubEnv)}`;

/**
 * Runs a run step in bash like GitHub: ${{ }} replaced from ctx, in <workspace>/<working
 * directory>, with the env names the script reads from ctx.env and GITHUB_ENV pointing to a
 * file that holds EARLIER_ENTRY. PATH is the one of this process unless given; builtinsOnly
 * makes it an empty directory.
 */
export function runStepIn(
  workspace: string,
  jobName: string,
  step: YamlMap,
  ctx: ExprContext,
  options: { builtinsOnly?: boolean; path?: string; env?: Record<string, string> } = {},
): StepRun {
  const script = interpolate(text(step.run, `jobs.${jobName} run`), ctx);
  const runner = mkdtempSync(join(tmpdir(), 'runner-'));
  try {
    const bin = join(runner, 'bin');
    mkdirSync(bin);
    const githubEnv = join(runner, 'github-env');
    writeFileSync(githubEnv, EARLIER_ENTRY);
    writeFileSync(join(runner, 'step.sh'), script);
    const cwd = join(workspace, workingDirectory(jobName, step));
    mkdirSync(cwd, { recursive: true });
    const env: Record<string, string> = {
      PATH: options.builtinsOnly ? bin : (options.path ?? process.env.PATH ?? '/usr/bin:/bin'),
      HOME: runner,
      LANG: 'C.UTF-8',
      GITHUB_ENV: githubEnv,
      ...options.env,
    };
    // Workflow, job and step env (computed lazily), only the names the script reads.
    const stepEnv = ctx.env ?? {};
    for (const name of Object.keys(stepEnv)) {
      if (new RegExp(`\\$\\{?${name}\\b`).test(script)) env[name] = stepEnv[name];
    }
    const [command, ...flags] = shellOf(jobName, step);
    expect(command).toBe('bash');
    const run = spawnSync(BASH_BIN, [...flags, join(runner, 'step.sh')], {
      cwd,
      env,
      encoding: 'utf8',
      timeout: STEP_TIMEOUT,
    });
    if (run.error) throw run.error;
    return { status: run.status, stdout: run.stdout, stderr: run.stderr, githubEnv: readFileSync(githubEnv, 'utf8') };
  } finally {
    rmSync(runner, { recursive: true, force: true });
  }
}

/** Entries a step appended to GITHUB_ENV (NAME=value lines; the heredoc form is not modelled). */
export function appended(run: StepRun): Record<string, string> {
  expect(run.githubEnv.startsWith(EARLIER_ENTRY), `GITHUB_ENV lost an earlier entry:\n${describeStepRun(run)}`).toBe(
    true,
  );
  const entries: Record<string, string> = {};
  for (const line of run.githubEnv.slice(EARLIER_ENTRY.length).split('\n')) {
    if (line === '') continue;
    const found = /^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/.exec(line);
    if (!found) throw new Error(`GITHUB_ENV line is not modelled: ${line}`);
    entries[found[1]] = found[2];
  }
  return entries;
}

/** Writes files into a directory, creating it and the subdirectories of the files. */
export function writeFiles(dir: string, files: Files): void {
  mkdirSync(dir, { recursive: true });
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), content);
  }
}

/** The files directly in a directory, {} if it does not exist (a subdirectory fails loudly). */
export function filesIn(dir: string): Files {
  const files: Files = {};
  if (!existsSync(dir)) return files;
  for (const name of readdirSync(dir)) files[name] = readFileSync(join(dir, name));
  return files;
}

/**
 * What download-artifact leaves with merge-multiple: true, the files of all artifacts in one
 * directory. undefined: nothing was downloaded, not even the directory.
 */
export function download(workspace: string, artifacts: Files[] | undefined): void {
  if (artifacts === undefined) return;
  mkdirSync(join(workspace, downloadDir()), { recursive: true });
  for (const files of artifacts) writeFiles(join(workspace, downloadDir()), files);
}

/** What the placeholder step of one shard leaves in the uploaded directory of a fresh workspace. */
export function placeholderOf(shard: string): { run: StepRun; files: Files } {
  const workspace = mkdtempSync(join(tmpdir(), `e2e-shard-${shard}-`));
  try {
    const step = placeholderStep();
    const run = runStepIn(workspace, 'e2e', step, stepContext(BASE, 'e2e', step, { matrix: { shard } }));
    return { run, files: filesIn(join(workspace, uploadedDir())) };
  } finally {
    rmSync(workspace, { recursive: true, force: true });
  }
}

/** The artifacts of the shards that failed before their tests: only their placeholders. */
export const placeholdersOf = (list: string[]): Files[] => list.map((shard) => placeholderOf(shard).files);
/** The artifact of a shard that ran its tests, for the shell check (the merge is not run). */
export const reportOf = (shard: string): Files => ({ [`report-${shard}.zip`]: FAKE_ZIP });

/** Runs the report check of e2e-result on what the download left. */
export function runReportCheck(artifacts: Files[] | undefined, result = 'failure'): StepRun {
  const workspace = mkdtempSync(join(tmpdir(), 'e2e-result-check-'));
  try {
    download(workspace, artifacts);
    const step = reportCheck();
    return runStepIn(
      workspace,
      'e2e-result',
      step,
      stepContext(BASE, 'e2e-result', step, { needs: { e2e: { result } } }),
    );
  } finally {
    rmSync(workspace, { recursive: true, force: true });
  }
}

/**
 * Env of a step of e2e-result after earlier steps wrote GITHUB_ENV, modelled after the
 * runner: entries from GITHUB_ENV replace workflow and job env for every later step, the env
 * of the step itself still wins (docs: Variables, the most specific variable is used).
 */
export function envAfter(step: YamlMap, inputs: JobInputs, fromFile: Record<string, string>): Record<string, string> {
  const jobEnv = stepContext(BASE, 'e2e-result', undefined, inputs).env ?? {};
  const layer: Record<string, string> = {};
  for (const name of Object.keys(jobEnv)) defineLazy(layer, name, () => jobEnv[name]);
  for (const [name, value] of Object.entries(fromFile)) defineLazy(layer, name, () => value);
  if (step.env === undefined || step.env === null) return layer;
  const ctx = { ...jobContext(BASE, SUCCEEDED, inputs), env: layer };
  const own: Record<string, string> = {};
  for (const name of Object.keys(layer)) defineLazy(own, name, () => layer[name]);
  for (const [name, value] of Object.entries(map(step.env, 'step env'))) {
    defineLazy(own, name, () => interpolate(text(value, `env.${name}`), ctx));
  }
  return own;
}

/** Short name of a step of e2e-result; a step the job run does not model fails loudly. */
export function resultStepName(step: YamlMap): string {
  if (step === blobDownload()) return 'download';
  if (step === reportCheck()) return 'check';
  if (step === mergeStep()) return 'merge';
  if (step === htmlUpload()) return 'html upload';
  if (step === finalStep()) return 'final';
  if (usesAction(step, 'actions/checkout')) return 'checkout';
  if (usesAction(step, 'actions/setup-node')) return 'setup-node';
  if (/^npm ci\s*$/.test(String(step.run ?? ''))) return 'npm ci';
  throw new Error(`step of jobs.e2e-result is not modelled by the job run: ${JSON.stringify(step)}`);
}

export interface ResultJobRun {
  /** The steps that ran, in order. */
  ran: string[];
  /** stdout of the steps that ran in bash (the check and the last step). */
  stdout: string;
  final?: StepRun;
  /** Steps that failed without continue-on-error: the job is red if there is one. */
  failed: string[];
}

/**
 * Walks e2e-result step by step for one result of e2e: if: with the job status so far and the
 * env after GITHUB_ENV, the check and the last step in bash. download "fails" is a failed
 * download step, otherwise the artifacts it leaves. The merge is modelled like Playwright's
 * merge-reports, which needs a .zip at the top of the directory (run for real in pipeline-shards-playwright.test.ts).
 */
export function runResultJob(result: string, artifacts: Files[] | undefined | 'fails'): ResultJobRun {
  const workspace = mkdtempSync(join(tmpdir(), 'e2e-result-job-'));
  try {
    const inputs = { needs: { e2e: { result } } };
    const fromFile: Record<string, string> = {};
    const run: ResultJobRun = { ran: [], stdout: '', failed: [] };
    for (const step of steps('e2e-result')) {
      const name = resultStepName(step);
      const status = run.failed.length === 0 ? SUCCEEDED : FAILED;
      const ctx: ExprContext = { ...jobContext(BASE, status, inputs), env: envAfter(step, inputs, fromFile) };
      if (!runs(optionalText(step.if, `e2e-result ${name} if`), ctx)) continue;
      run.ran.push(name);
      let ok = true;
      if (name === 'download') {
        if (artifacts === 'fails') ok = false;
        else download(workspace, artifacts);
      } else if (name === 'check' || name === 'final') {
        const shell = runStepIn(workspace, 'e2e-result', step, ctx, { builtinsOnly: name === 'final' });
        run.stdout += shell.stdout;
        if (name === 'final') run.final = shell;
        Object.assign(fromFile, appended(shell));
        ok = shell.status === 0;
      } else if (name === 'merge') {
        const dir = join(workspace, workingDirectory('e2e-result', step), mergeDirectory());
        ok = existsSync(dir) && readdirSync(dir).some((file) => file.endsWith('.zip'));
      }
      const continued = optionalText(step['continue-on-error'], `e2e-result ${name} continue-on-error`) ?? 'false';
      if (!['true', 'false'].includes(continued)) throw new Error(`continue-on-error: ${continued} is not modelled`);
      if (!ok && continued === 'false') run.failed.push(name);
    }
    return run;
  } finally {
    rmSync(workspace, { recursive: true, force: true });
  }
}

export const describeJobRun = (run: ResultJobRun): string =>
  `ran: ${run.ran.join(', ')}\nfailed: ${run.failed.join(', ')}\nstdout: ${run.stdout}`;

/** Runs the last step of e2e-result in bash for one result of e2e, after GITHUB_ENV got fromFile. */
export function runFinalAfter(result: string, fromFile: Record<string, string>): StepRun {
  const workspace = mkdtempSync(join(tmpdir(), 'e2e-result-final-'));
  try {
    const step = finalStep();
    const inputs = { needs: { e2e: { result } } };
    const ctx = { ...jobContext(BASE, SUCCEEDED, inputs), env: envAfter(step, inputs, fromFile) };
    return runStepIn(workspace, 'e2e-result', step, ctx, { builtinsOnly: true });
  } finally {
    rmSync(workspace, { recursive: true, force: true });
  }
}
