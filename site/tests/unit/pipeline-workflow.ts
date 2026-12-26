// Helpers shared by the pipeline tests (tests/unit/pipeline*.test.ts): .github/workflows/ci-cd.yml
// read with the YAML reader from pipeline-hilfen.ts, its jobs and steps, the shell GitHub uses for a
// run step, the contexts of jobs and steps for a scenario (event, ref, actor, repository variables),
// the results of needed jobs, the names of the check runs and the annotations of a step. Each test
// file loads this module on its own (vitest isolates the files), so nothing is shared between files.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { interpolate, parseYaml, type ExprContext, type YamlValue } from './pipeline-hilfen';

export const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
export const read = (path: string): string => readFileSync(join(ROOT, path), 'utf8');

export type YamlMap = { [key: string]: YamlValue };

export function map(value: YamlValue | undefined, where: string): YamlMap {
  if (value === null || value === undefined || typeof value === 'string' || Array.isArray(value)) {
    throw new Error(`${where} is not a mapping`);
  }
  return value;
}

export function list(value: YamlValue | undefined, where: string): YamlValue[] {
  if (!Array.isArray(value)) throw new Error(`${where} is not a list`);
  return value;
}

export function text(value: YamlValue | undefined, where: string): string {
  if (typeof value !== 'string') throw new Error(`${where} is not a text value`);
  return value;
}

export function optionalText(value: YamlValue | undefined, where: string): string | undefined {
  return value === undefined || value === null ? undefined : text(value, where);
}

export const workflow = map(parseYaml(read('.github/workflows/ci-cd.yml')), 'workflow');
export const jobs = map(workflow.jobs, 'jobs');
export const job = (name: string): YamlMap => map(jobs[name], `jobs.${name}`);
export const steps = (name: string): YamlMap[] =>
  list(job(name).steps, `jobs.${name}.steps`).map((step, i) => map(step, `jobs.${name}.steps[${i}]`));
export const needs = (name: string): string[] => {
  const value = job(name).needs;
  if (value === undefined || value === null) return [];
  if (typeof value === 'string') return [value];
  return list(value, `jobs.${name}.needs`).map((n) => text(n, `jobs.${name}.needs`));
};
export const jobIf = (name: string): string | undefined => optionalText(job(name).if, `jobs.${name}.if`);

/** Command line GitHub uses for a run step of a job on Linux (docs: Workflow syntax -> shell). */
export function shellOf(jobName: string, step: YamlMap): string[] {
  const fromDefaults = (owner: YamlMap, where: string): string | undefined => {
    if (owner.defaults === undefined || owner.defaults === null) return undefined;
    const run = map(owner.defaults, `${where}.defaults`).run;
    if (run === undefined || run === null) return undefined;
    return optionalText(map(run, `${where}.defaults.run`).shell, `${where}.defaults.run.shell`);
  };
  const shell =
    optionalText(step.shell, `jobs.${jobName} step shell`) ??
    fromDefaults(job(jobName), `jobs.${jobName}`) ??
    fromDefaults(workflow, 'workflow');
  if (shell === undefined) return ['bash', '-e'];
  if (shell === 'bash') return ['bash', '--noprofile', '--norc', '-eo', 'pipefail'];
  throw new Error(`shell "${shell}" of a step in jobs.${jobName} is not modelled by this test`);
}

/**
 * Test timeout for tests that run steps with spawnSync: the spawnSync timeout of one run times
 * the most runs one test makes. vitest's default of 5 s is shorter than a single spawnSync
 * timeout, so under machine load tests failed although every run stayed inside its own limit.
 * A hanging step still fails, at its spawnSync timeout (ETIMEDOUT).
 */
export const spawnBudget = (runs: number, timeout: number): number => runs * timeout;

// ---------------------------------------------------------------------------------------
// Scenarios

export interface Scenario {
  event: string;
  ref: string;
  actor: string;
  publish?: string;
  deploy?: string;
  siteUrl?: string;
}

export const SUCCEEDED = { success: true, failure: false, cancelled: false };
export const FAILED = { success: false, failure: true, cancelled: false };
export const SKIPPED = { success: false, failure: false, cancelled: false };

function vars(s: Scenario): Record<string, string> {
  const result: Record<string, string> = {};
  if (s.publish !== undefined) result.PUBLISH_ENABLED = s.publish;
  if (s.deploy !== undefined) result.DEPLOY_ENABLED = s.deploy;
  if (s.siteUrl !== undefined) result.SITE_URL = s.siteUrl;
  return result;
}

/** Matrix values and results of the needed jobs, for jobs and steps that read them. */
export type JobInputs = Pick<ExprContext, 'matrix' | 'needs'>;

/** Context of jobs.<id>.if and of the workflow env: no env context. */
export function jobContext(s: Scenario, status = SUCCEEDED, inputs: JobInputs = {}): ExprContext {
  return { github: { event_name: s.event, ref: s.ref, actor: s.actor }, vars: vars(s), status, ...inputs };
}

/**
 * Adds an env entry that is computed on first access. Entries no condition reads are never
 * evaluated, so a new env value with contexts the scenarios do not model (github.sha,
 * secrets.X, needs.*) does not break the tests; a condition that reads it still fails loudly.
 * Never spread or list these objects (that would compute every entry).
 */
export function defineLazy(target: Record<string, string>, name: string, compute: () => string): void {
  let cached: string | undefined;
  Object.defineProperty(target, name, {
    enumerable: true,
    configurable: true,
    get: () => (cached ??= compute()),
  });
}

/** The workflow env as GitHub computes it for a scenario (values are text, computed lazily). */
export function workflowEnv(s: Scenario): Record<string, string> {
  const ctx = jobContext(s);
  const result: Record<string, string> = {};
  for (const [name, value] of Object.entries(map(workflow.env, 'env'))) {
    defineLazy(result, name, () => interpolate(text(value, `env.${name}`), ctx));
  }
  return result;
}

/** Context of a step: workflow env, then job env, then step env (each layer lazy). */
export function stepContext(s: Scenario, jobName: string, step?: YamlMap, inputs: JobInputs = {}): ExprContext {
  const ctx = jobContext(s, SUCCEEDED, inputs);
  let env = workflowEnv(s);
  for (const extra of [job(jobName).env, step?.env]) {
    if (extra === undefined || extra === null) continue;
    const previous = env;
    const layer: Record<string, string> = {};
    for (const name of Object.keys(previous)) defineLazy(layer, name, () => previous[name]);
    for (const [name, value] of Object.entries(map(extra, 'env'))) {
      defineLazy(layer, name, () => interpolate(text(value, `env.${name}`), { ...ctx, env: previous }));
    }
    env = layer;
  }
  return { ...ctx, env };
}

// One dimension changed against a release on main.
export const BASE: Scenario = {
  event: 'push',
  ref: 'refs/heads/main',
  actor: 'maintainer-example',
  publish: 'true',
  deploy: 'true',
};

/** Results of needed jobs and the names of their check runs (browser tests in shards, a9b82ca). */
export const CANCELLED = { success: false, failure: false, cancelled: true };
/** Needs ended with these results: success() only if all succeeded (docs: Expressions). */
export const statusOf = (results: string[]): typeof SUCCEEDED => ({
  success: results.every((r) => r === 'success'),
  failure: results.includes('failure'),
  cancelled: results.includes('cancelled'),
});
/** Context for job names and run lines that only read the matrix. */
export const matrixContext = (matrix: Record<string, string>): ExprContext => ({ github: {}, vars: {}, matrix });

/** Values of the only matrix key of a job. Matrices with more keys are not modelled. */
export function matrixOf(name: string): { key: string; values: string[] } {
  const strategy = map(job(name).strategy, `jobs.${name}.strategy`);
  const matrix = map(strategy.matrix, `jobs.${name}.strategy.matrix`);
  const keys = Object.keys(matrix);
  if (keys.length !== 1) throw new Error(`jobs.${name}: a matrix with the keys ${keys.join(', ')} is not modelled`);
  const values = list(matrix[keys[0]], `jobs.${name}.strategy.matrix.${keys[0]}`);
  return { key: keys[0], values: values.map((v) => text(v, `jobs.${name}.strategy.matrix.${keys[0]}`)) };
}

export const shards = (): string[] => matrixOf('e2e').values;

/**
 * Names of the check runs of a job as GitHub shows them: the name (or the id), for a matrix
 * job once per value, with the matrix value appended in parentheses unless the name uses it.
 */
export function checkNames(id: string): string[] {
  const raw = optionalText(job(id).name, `jobs.${id}.name`) ?? id;
  if (job(id).strategy === undefined || job(id).strategy === null) return [interpolate(raw, matrixContext({}))];
  const { key, values } = matrixOf(id);
  return values.map((value) =>
    /\bmatrix\./.test(raw) ? interpolate(raw, matrixContext({ [key]: value })) : `${raw} (${value})`,
  );
}

export const usesAction = (step: YamlMap, action: string): boolean => String(step.uses ?? '').startsWith(`${action}@`);
export const withOf = (step: YamlMap, where: string): YamlMap => map(step.with, `${where} with`);

export function only(found: YamlMap[], what: string): YamlMap {
  if (found.length !== 1) throw new Error(`expected exactly one ${what}, found ${found.length}`);
  return found[0];
}

/** Annotations a run step prints (workflow commands). */
export const WARNING_LINE = /^::warning( [^\n]*)?::.*$/gm;
export const ERROR_LINE = /^::error( [^\n]*)?::.*$/gm;
export const warningsIn = (stdout: string): string[] => stdout.match(WARNING_LINE) ?? [];
export const errorsIn = (stdout: string): string[] => stdout.match(ERROR_LINE) ?? [];
