// Helpers of the tests of the live-site check of the deploy job (pipeline-live-check*.test.ts).
// Traefik requests the Let's Encrypt certificate on the first request after the deploy, so
// the first checks can fail TLS verification (curl exit 60). The step runs in bash with a
// stubbed curl (pipeline-curl-stub.sh) and a fake sleep: no network, no real waiting.
// Since 6b5ac71 it also requires /version.txt to be exactly GITHUB_SHA plus a newline.
// runCheck runs the step for one plan of answers and keeps the run for the other tests of the same
// test file. The tests are split by topic, so that vitest runs them in parallel:
// - pipeline-live-check.test.ts: order, TLS verification, retries, strict-transport-security,
//   SITE_URL with a trailing slash, the temporary directory and the time limits;
// - pipeline-live-check-status.test.ts: a status other than 200, the checks of SITE_URL and the
//   /healthz body (review findings, d96d327);
// - pipeline-live-check-version.test.ts: the content of /version.txt (6b5ac71);
// - pipeline-live-check-version-retry.test.ts: errors on /version.txt, which attempt is reported,
//   when /version.txt is requested and how its body is shown.
import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect } from 'vitest';
import { BASE, errorsIn, shellOf, spawnBudget, stepContext, steps, text, type YamlMap } from './pipeline-workflow';

/** spawnSync timeout of one run of the live-site check. */
export const LIVE_CHECK_TIMEOUT = 20_000;
/** Test timeout: at most five runs of the check per test ("every curl call uses --fail ..."). */
export const CHECK_LIMIT = { timeout: spawnBudget(5, LIVE_CHECK_TIMEOUT) };

export const SITE = 'https://www.feuerstahl.example';
export const HEALTHZ = `${SITE}/healthz`;
export const ROOT_URL = `${SITE}/`;
export const VERSION = `${SITE}/version.txt`;
/** The URLs of one complete attempt, in the order the step must request them. */
export const ORDER = [HEALTHZ, ROOT_URL, VERSION];
// Synthetic commits: SHA is GITHUB_SHA of the run, OLD the commit of the previous deploy.
export const SHA = '9d4f6b2a1c3e5f7081928374655647382910abcd';
export const OLD = '1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d';
export const ATTEMPTS = 18;
export const HSTS = 'strict-transport-security=max-age=63072000;includeSubDomains';
const CURL_STUB = fileURLToPath(new URL('./pipeline-curl-stub.sh', import.meta.url));
const SLEEP_STUB = `#!/usr/bin/env bash\n(\n  IFS=$'\\t'\n  printf 'sleep\\t%s\\n' "$*"\n) >>"$STUB_LOG"\n`;
/** Variables that make curl trust other certificates or read a curlrc; the stub refuses them. */
export const CURL_TRUST_ENV = ['CURL_CA_BUNDLE', 'SSL_CERT_FILE', 'SSL_CERT_DIR', 'CURL_HOME'];
const LONG: Record<string, string> = {
  '-f': '--fail',
  '-s': '--silent',
  '-S': '--show-error',
  '-m': '--max-time',
  '-o': '--output',
  '-D': '--dump-header',
  '-w': '--write-out',
};

export interface Plans {
  /** Answers for <site>/healthz, one per call; the last one repeats (see the stub). */
  healthz: string[];
  /** Answers for <site>/. */
  root: string[];
  /** Answers for <site>/version.txt (default: ok, with versionBody). */
  version?: string[];
  /** Raw body of a successful /healthz answer instead of "ok". */
  healthzBody?: string;
  /** Raw body of every /version.txt answer below 400 (default: the commit plus a newline). */
  versionBody?: string;
  /** Named raw bodies for one answer: "ok <NAME>" in a plan line (see the stub). */
  bodies?: Record<string, string>;
  /** GITHUB_SHA the runner sets for the step (default SHA). */
  sha?: string;
}

/** Result of one run; read-only, because runCheck hands the same object to every test of a plan. */
export interface CheckRun {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
  /** curl and sleep calls in order: the command, then its arguments. */
  readonly calls: readonly (readonly string[])[];
  /** Entries the step left in its TMPDIR. */
  readonly leftovers: readonly string[];
}

export function checkStep(): YamlMap {
  const found = steps('deploy').filter((s) => {
    const run = String(s.run ?? '');
    return /(^|[\s;&|(])curl\s/m.test(run) && run.includes('/healthz');
  });
  expect(found).toHaveLength(1);
  return found[0];
}

export const describeRun = (run: CheckRun): string =>
  `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}\ncalls:\n${run.calls.map((c) => c.join(' ')).join('\n')}`;

/**
 * Runs of the step that passed every check in runFreshCheck, by plans and SITE_URL. The step
 * is a fixed script with stubbed curl and sleep, so the same input gives the same run, and
 * several tests repeat a run another test already made. A run that throws is not stored: the
 * next test with that plan runs the step again and fails on its own (refused curl call,
 * spawnSync timeout), with its own error object, because vitest rewrites expected and actual
 * of a reported assertion error to strings.
 */
const checkRuns = new Map<string, CheckRun>();

export function runCheck(plans: Plans, siteUrl = SITE): CheckRun {
  // Plans hold only strings, lists and records of strings, so JSON names each input once.
  const key = JSON.stringify([siteUrl, plans]);
  const cached = checkRuns.get(key);
  if (cached) return cached;
  const run = runFreshCheck(plans, siteUrl);
  // Frozen, so a test that changes its run fails with a TypeError instead of changing what
  // later tests read (test modules run in strict mode).
  for (const call of run.calls) Object.freeze(call);
  Object.freeze(run.calls);
  Object.freeze(run.leftovers);
  checkRuns.set(key, Object.freeze(run));
  return run;
}

function runFreshCheck(plans: Plans, siteUrl: string): CheckRun {
  const step = checkStep();
  const script = text(step.run, 'live check run');
  // The stubs only catch a bare "curl" and "sleep" from PATH.
  if (/[/\\](curl|sleep)\b|\bsudo\b|\bwget\b|\/dev\/(tcp|udp)\/|\bcommand\s+-p\b|\benv\s+-i\b/.test(script)) {
    throw new Error('the live check calls curl or sleep in a way the stubs miss, or opens connections itself');
  }
  const dir = mkdtempSync(join(tmpdir(), 'deploy-live-check-'));
  try {
    const sub = (name: string): string => {
      mkdirSync(join(dir, name));
      return join(dir, name);
    };
    const bin = sub('bin');
    const plansDir = sub('plans');
    const tmp = sub('tmp');
    copyFileSync(CURL_STUB, join(bin, 'curl'));
    chmodSync(join(bin, 'curl'), 0o755);
    writeFileSync(join(bin, 'sleep'), SLEEP_STUB, { mode: 0o755 });
    writeFileSync(join(plansDir, 'healthz'), plans.healthz.map((line) => `${line}\n`).join(''));
    writeFileSync(join(plansDir, 'root'), plans.root.map((line) => `${line}\n`).join(''));
    writeFileSync(join(plansDir, 'version'), (plans.version ?? ['ok']).map((line) => `${line}\n`).join(''));
    if (plans.healthzBody !== undefined) writeFileSync(join(plansDir, 'healthz.body'), plans.healthzBody);
    writeFileSync(join(plansDir, 'version.body'), plans.versionBody ?? `${plans.sha ?? SHA}\n`);
    for (const [name, body] of Object.entries(plans.bodies ?? {})) {
      if (!/^[a-z][a-z0-9-]*$/.test(name)) throw new Error(`body name ${name} could clash with a plan file`);
      writeFileSync(join(plansDir, name), body);
    }
    const log = join(dir, 'calls');
    writeFileSync(log, '');
    writeFileSync(join(dir, 'step.sh'), script);
    const env: Record<string, string> = {
      PATH: `${bin}:${process.env.PATH ?? '/usr/bin:/bin'}`,
      HOME: sub('home'),
      TMPDIR: tmp,
      LANG: 'C.UTF-8',
      STUB_LOG: log,
      STUB_PLANS: plansDir,
      // Default variable the runner sets in every step (the commit of the run).
      GITHUB_SHA: plans.sha ?? SHA,
    };
    // Workflow, job and step env (computed lazily): the names the script reads, and the
    // ones curl reads by itself, so the stub sees a swapped CA store.
    const stepEnv = stepContext({ ...BASE, siteUrl }, 'deploy', step).env ?? {};
    for (const name of Object.keys(stepEnv)) {
      if (new RegExp(`\\$\\{?${name}\\b`).test(script) || CURL_TRUST_ENV.includes(name)) env[name] = stepEnv[name];
    }
    const [command, ...flags] = shellOf('deploy', step);
    const result = spawnSync(command, [...flags, join(dir, 'step.sh')], {
      cwd: dir,
      env,
      encoding: 'utf8',
      timeout: LIVE_CHECK_TIMEOUT,
    });
    if (result.error) throw result.error;
    const calls = readFileSync(log, 'utf8')
      .split('\n')
      .filter((line) => line !== '')
      .map((line) => line.split('\t'));
    const leftovers = readdirSync(tmp);
    const run = { status: result.status, stdout: result.stdout, stderr: result.stderr, calls, leftovers };
    expect(
      calls.filter((call) => call[0] === 'refused'),
      describeRun(run),
    ).toEqual([]);
    return run;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export const curlArgs = (run: CheckRun): string[][] =>
  run.calls.filter((call) => call[0] === 'curl').map((call) => call.slice(1).map((arg) => LONG[arg] ?? arg));

export function urlOf(args: string[]): string {
  const urls = args.filter((arg) => /^[a-z]+:\/\//i.test(arg));
  expect(urls, args.join(' ')).toHaveLength(1);
  return urls[0];
}

/** The URLs requested in each attempt; attempts are separated by the calls of sleep. */
export function attempts(run: CheckRun): string[][] {
  const rounds: string[][] = [[]];
  for (const call of run.calls) {
    if (call[0] === 'sleep') rounds.push([]);
    else if (call[0] === 'curl') rounds[rounds.length - 1].push(urlOf(call.slice(1)));
  }
  return rounds;
}

export const sleeps = (run: CheckRun): string[] =>
  run.calls.filter((call) => call[0] === 'sleep').map((c) => c.slice(1).join(' '));
export const errors = (run: CheckRun): string[] => errorsIn(run.stdout);

/** Every attempt requests a non-empty start of /healthz, /, /version.txt, in this order. */
export function expectOrder(run: CheckRun): void {
  for (const round of attempts(run)) {
    expect(round.length, describeRun(run)).toBeGreaterThan(0);
    expect(round, describeRun(run)).toEqual(ORDER.slice(0, round.length));
  }
}

export function expectPassed(run: CheckRun, rounds: number): void {
  expect(run.status, describeRun(run)).toBe(0);
  expect(errors(run), describeRun(run)).toEqual([]);
  const got = attempts(run);
  expect(got, describeRun(run)).toHaveLength(rounds);
  expect(got[got.length - 1], describeRun(run)).toEqual(ORDER);
  expectOrder(run);
  expect(sleeps(run), describeRun(run)).toEqual(Array(rounds - 1).fill('10'));
}

/** Failed after all attempts with exactly one ::error:: line, which is returned. */
export function expectFailed(run: CheckRun): string {
  expect(run.status, describeRun(run)).not.toBe(0);
  const got = attempts(run);
  expect(got, describeRun(run)).toHaveLength(ATTEMPTS);
  for (const round of got) expect(round.length, describeRun(run)).toBeGreaterThan(0);
  expectOrder(run);
  expect(sleeps(run), describeRun(run)).toEqual(Array(ATTEMPTS - 1).fill('10'));
  const found = errors(run);
  expect(found, describeRun(run)).toHaveLength(1);
  return found[0];
}
