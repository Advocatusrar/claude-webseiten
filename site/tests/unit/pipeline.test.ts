// Release rules of the pipeline (.github/workflows/ci-cd.yml, decisions in docs/ci-cd.md):
// who may publish and deploy, permissions, the SITE_URL guard, CHECK_LIVE, pinned actions
// and the digest placeholder in deploy/.env.example. The workflow is read as text with the
// small reader from pipeline-hilfen.ts, and its conditions are evaluated over a matrix of
// events, refs, actors and repository variables. The push step of the publish job runs in
// bash with a stubbed docker (pipeline-docker-stub.sh), so nothing reaches a registry; the
// live-site check of the deploy job runs with a stubbed curl (pipeline-curl-stub.sh) and a
// fake sleep, so nothing reaches the network. The browser tests in shards (matrix, blob
// reports, the merged status e2e-result and the required checks in docs/ci-cd.md) are read
// the same way; the last step of e2e-result runs in bash with nothing but shell builtins.
// The hardening of the shards (073f6b1: placeholder, report check, retention, time limits)
// runs the placeholder step and the report check in bash in a temporary workspace, walks
// e2e-result step by step with GITHUB_ENV, and runs Playwright itself (blob reporter and
// merge-reports) on a trivial test, without a browser. The image cache (no-cache-filters of the
// image build) is checked against the stages of site/Dockerfile, read with the instruction
// reader from pipeline-hilfen.ts; the same stages show that the shipped stage runs nginx -t
// after the last change to its nginx configuration and as the user it runs as. The browser
// cache of the shards (c3aa90b) runs the version step in bash against a copy of the lock file
// and the install step with a stubbed npx.
import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  calledFunctions,
  dockerInstructions,
  evaluate,
  guardExitCode,
  interpolate,
  parseYaml,
  runs,
  type DockerInstruction,
  type ExprContext,
  type YamlValue,
} from './pipeline-hilfen';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const read = (path: string): string => readFileSync(join(ROOT, path), 'utf8');

type YamlMap = { [key: string]: YamlValue };

function map(value: YamlValue | undefined, where: string): YamlMap {
  if (value === null || value === undefined || typeof value === 'string' || Array.isArray(value)) {
    throw new Error(`${where} is not a mapping`);
  }
  return value;
}

function list(value: YamlValue | undefined, where: string): YamlValue[] {
  if (!Array.isArray(value)) throw new Error(`${where} is not a list`);
  return value;
}

function text(value: YamlValue | undefined, where: string): string {
  if (typeof value !== 'string') throw new Error(`${where} is not a text value`);
  return value;
}

function optionalText(value: YamlValue | undefined, where: string): string | undefined {
  return value === undefined || value === null ? undefined : text(value, where);
}

const workflow = map(parseYaml(read('.github/workflows/ci-cd.yml')), 'workflow');
const jobs = map(workflow.jobs, 'jobs');
const job = (name: string): YamlMap => map(jobs[name], `jobs.${name}`);
const steps = (name: string): YamlMap[] =>
  list(job(name).steps, `jobs.${name}.steps`).map((step, i) => map(step, `jobs.${name}.steps[${i}]`));
const needs = (name: string): string[] => {
  const value = job(name).needs;
  if (value === undefined || value === null) return [];
  if (typeof value === 'string') return [value];
  return list(value, `jobs.${name}.needs`).map((n) => text(n, `jobs.${name}.needs`));
};
const jobIf = (name: string): string | undefined => optionalText(job(name).if, `jobs.${name}.if`);

/** Command line GitHub uses for a run step of a job on Linux (docs: Workflow syntax -> shell). */
function shellOf(jobName: string, step: YamlMap): string[] {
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
const spawnBudget = (runs: number, timeout: number): number => runs * timeout;

// ---------------------------------------------------------------------------------------
// Scenarios

interface Scenario {
  event: string;
  ref: string;
  actor: string;
  publish?: string;
  deploy?: string;
  siteUrl?: string;
}

const SUCCEEDED = { success: true, failure: false, cancelled: false };
const FAILED = { success: false, failure: true, cancelled: false };
const SKIPPED = { success: false, failure: false, cancelled: false };

function vars(s: Scenario): Record<string, string> {
  const result: Record<string, string> = {};
  if (s.publish !== undefined) result.PUBLISH_ENABLED = s.publish;
  if (s.deploy !== undefined) result.DEPLOY_ENABLED = s.deploy;
  if (s.siteUrl !== undefined) result.SITE_URL = s.siteUrl;
  return result;
}

/** Matrix values and results of the needed jobs, for jobs and steps that read them. */
type JobInputs = Pick<ExprContext, 'matrix' | 'needs'>;

/** Context of jobs.<id>.if and of the workflow env: no env context. */
function jobContext(s: Scenario, status = SUCCEEDED, inputs: JobInputs = {}): ExprContext {
  return { github: { event_name: s.event, ref: s.ref, actor: s.actor }, vars: vars(s), status, ...inputs };
}

/**
 * Adds an env entry that is computed on first access. Entries no condition reads are never
 * evaluated, so a new env value with contexts the scenarios do not model (github.sha,
 * secrets.X, needs.*) does not break the tests; a condition that reads it still fails loudly.
 * Never spread or list these objects (that would compute every entry).
 */
function defineLazy(target: Record<string, string>, name: string, compute: () => string): void {
  let cached: string | undefined;
  Object.defineProperty(target, name, {
    enumerable: true,
    configurable: true,
    get: () => (cached ??= compute()),
  });
}

/** The workflow env as GitHub computes it for a scenario (values are text, computed lazily). */
function workflowEnv(s: Scenario): Record<string, string> {
  const ctx = jobContext(s);
  const result: Record<string, string> = {};
  for (const [name, value] of Object.entries(map(workflow.env, 'env'))) {
    defineLazy(result, name, () => interpolate(text(value, `env.${name}`), ctx));
  }
  return result;
}

/** Context of a step: workflow env, then job env, then step env (each layer lazy). */
function stepContext(s: Scenario, jobName: string, step?: YamlMap, inputs: JobInputs = {}): ExprContext {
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

const releaseEnv = (s: Scenario): string => workflowEnv(s).RELEASE;
const publishRuns = (s: Scenario, needsStatus = SUCCEEDED): boolean =>
  runs(jobIf('publish'), jobContext(s, needsStatus));
const deployRuns = (s: Scenario): boolean => runs(jobIf('deploy'), jobContext(s, publishRuns(s) ? SUCCEEDED : SKIPPED));

/** Expected by the operator: push or manual start on main, not by Dependabot, one switch on. */
function shouldRelease(s: Scenario): boolean {
  return (
    (s.event === 'push' || s.event === 'workflow_dispatch') &&
    s.ref === 'refs/heads/main' &&
    s.actor !== 'dependabot[bot]' &&
    (s.publish === 'true' || s.deploy === 'true')
  );
}

const shouldDeploy = (s: Scenario): boolean => shouldRelease(s) && s.deploy === 'true';

const EVENTS = [
  'push',
  'workflow_dispatch',
  'pull_request',
  'pull_request_target',
  'merge_group',
  'schedule',
  'workflow_run',
  'repository_dispatch',
  'release',
];
const REFS = [
  'refs/heads/main',
  'refs/heads/main-alt',
  'refs/heads/feature/neuer-artikel',
  'refs/heads/staging',
  'refs/heads/dependabot/npm_and_yarn/site/astro-7.4.13',
  'refs/heads/gh-readonly-queue/main/pr-7-0123abc',
  'refs/pull/7/merge',
  'refs/tags/v1.0.0',
];
const ACTORS = ['maintainer-example', 'dependabot[bot]', 'github-actions[bot]', 'renovate[bot]'];
const SWITCHES = [undefined, '', 'true', 'false', '1', 'yes'];

const MATRIX: Scenario[] = [];
for (const event of EVENTS)
  for (const ref of REFS)
    for (const actor of ACTORS)
      for (const publish of SWITCHES)
        for (const deploy of SWITCHES) MATRIX.push({ event, ref, actor, publish, deploy });

const show = (value: string | undefined): string => (value === undefined ? '(unset)' : `'${value}'`);
const describeScenario = (s: Scenario): string =>
  `${s.event} ${s.ref} by ${s.actor}, PUBLISH_ENABLED=${show(s.publish)}, DEPLOY_ENABLED=${show(s.deploy)}` +
  (s.siteUrl === undefined && !('siteUrl' in s) ? '' : `, SITE_URL=${show(s.siteUrl)}`);

/** Lists the scenarios where got differs from expected (count and the first ten). */
function mismatches(
  scenarios: Scenario[],
  got: (s: Scenario) => unknown,
  expected: (s: Scenario) => unknown,
): { count: number; first: string[] } {
  const wrong = scenarios.filter((s) => got(s) !== expected(s));
  return {
    count: wrong.length,
    first: wrong.slice(0, 10).map((s) => `${describeScenario(s)}: got ${String(got(s))}`),
  };
}

const NONE = { count: 0, first: [] };

// One dimension changed against a release on main.
const BASE: Scenario = {
  event: 'push',
  ref: 'refs/heads/main',
  actor: 'maintainer-example',
  publish: 'true',
  deploy: 'true',
};

// ---------------------------------------------------------------------------------------

describe('test helpers', () => {
  it('read mappings, lists, flow lists, block text, quotes and comments', () => {
    const yaml = [
      '# comment',
      'top:',
      "  quoted: 'it''s' # trailing comment",
      '  plain: a # b',
      '  list: [one, two]',
      '  empty:',
      '  steps:',
      '    - name: first',
      '      run: |',
      '        echo "# not a comment"',
      '        exit 1',
      '    - uses: owner/repo@abc # v1',
      '  same-indent-list:',
      '  - x',
    ].join('\n');
    expect(parseYaml(yaml)).toEqual({
      top: {
        quoted: "it's",
        plain: 'a',
        list: ['one', 'two'],
        empty: null,
        steps: [{ name: 'first', run: 'echo "# not a comment"\nexit 1\n' }, { uses: 'owner/repo@abc' }],
        'same-indent-list': ['x'],
      },
    });
  });

  it('refuse YAML outside the supported subset instead of guessing', () => {
    expect(() => parseYaml('a:\n\tb: 1')).toThrow(/tab/);
    expect(() => parseYaml('a: {b: 1}')).toThrow(/unsupported/);
    expect(() => parseYaml('a: 1\na: 2')).toThrow(/duplicate/);
    expect(() => parseYaml('a: &anchor 1')).toThrow(/unsupported/);
  });

  it('evaluate expressions like GitHub: case-insensitive strings, operands from && and ||, unset vars', () => {
    const ctx: ExprContext = { github: { ref: 'refs/heads/main' }, vars: { ON: 'true' }, env: { RELEASE: 'false' } };
    expect(evaluate("'ABC' == 'abc'", ctx)).toBe(true);
    expect(evaluate("github.ref != 'refs/heads/main'", ctx)).toBe(false);
    expect(evaluate("vars.UNSET == ''", ctx)).toBe(true);
    expect(evaluate("vars.ON == 'true' && '1' || '0'", ctx)).toBe('1');
    expect(evaluate("env.RELEASE == 'true' && '1' || '0'", ctx)).toBe('0');
    expect(evaluate("vars.UNSET && 'x'", ctx)).toBe('');
    expect(evaluate('true || false && false', ctx)).toBe(true);
    expect(evaluate('(true || false) && false', ctx)).toBe(false);
    expect(evaluate("!(vars.ON == 'true')", ctx)).toBe(false);
    expect(evaluate("true == 'true'", ctx)).toBe(false);
    expect(interpolate("a-${{ vars.ON }}-${{ vars.UNSET == '' }}", ctx)).toBe('a-true-true');
  });

  it('fail loudly on contexts, properties and functions the scenarios do not model', () => {
    const ctx: ExprContext = { github: {}, vars: {} };
    expect(() => evaluate("github.triggering_actor == 'x'", ctx)).toThrow(/not modelled/);
    expect(() => evaluate("env.RELEASE == 'true'", ctx)).toThrow(/env context missing/);
    expect(() => evaluate("startsWith(github.ref, 'refs/heads/')", ctx)).toThrow(/not modelled/);
    expect(() => evaluate("inputs.x == 'y'", ctx)).toThrow(/not modelled/);
    expect(() => evaluate("github.ref >= 'a'", ctx)).toThrow(/unsupported/);
    expect(calledFunctions("always() && !cancelled() && vars.X == 'y'")).toEqual(['always', 'cancelled']);
  });

  it('evaluate needs.<job>.result and matrix.<key> only when the test gives them, otherwise fail loudly', () => {
    const ctx: ExprContext = { github: {}, vars: {}, matrix: { shard: '3' }, needs: { e2e: { result: 'failure' } } };
    expect(evaluate("needs.e2e.result == 'failure'", ctx)).toBe(true);
    expect(evaluate("needs.e2e.result == 'success' || needs.e2e.result == 'FAILURE'", ctx)).toBe(true);
    expect(interpolate('${{ needs.e2e.result }}', ctx)).toBe('failure');
    expect(interpolate('shard ${{ matrix.shard }}/4', ctx)).toBe('shard 3/4');
    expect(() => evaluate("needs.e2e.result == 'failure'", { github: {}, vars: {} })).toThrow(/not modelled/);
    expect(() => evaluate('matrix.shard', { github: {}, vars: {} })).toThrow(/not modelled/);
    expect(() => evaluate("needs.image.result == 'success'", ctx)).toThrow(/not a job in needs/);
    expect(() => evaluate("needs.e2e.outputs == 'x'", ctx)).toThrow(/not modelled/);
    expect(() => evaluate('needs.e2e', ctx)).toThrow(/not modelled/);
    expect(() => evaluate('needs.publish.outputs.image', ctx)).toThrow(/references are supported/);
    expect(() => evaluate('github.event.action', ctx)).toThrow(/references are supported/);
    expect(() => evaluate('matrix.os', ctx)).toThrow(/not a key of the matrix/);
  });

  it('read guard scripts like bash: exact string comparison, || and && from left to right', () => {
    const guard = (condition: string): string => `if ${condition}; then\n  echo "stop $X"\n  exit 3\nfi\n`;
    const env = { X: 'Main', Y: 'b' };
    expect(guardExitCode(guard('[ "$X" != "main" ]'), env)).toBe(3);
    expect(guardExitCode(guard('[ "$X" = "Main" ]'), env)).toBe(3);
    expect(guardExitCode(guard('[ "$X" = "main" ]'), env)).toBe(0);
    expect(guardExitCode(guard('[ "$X" != "Main" ]'), env)).toBe(0);
    expect(guardExitCode(guard('[ "${X,,}" != "main" ]'), env)).toBe(0);
    expect(guardExitCode(guard('[ "${X^^}" == \'MAIN\' ]'), env)).toBe(3);
    expect(guardExitCode(guard('[ "$X" = "main" ] || [ "$Y" = "b" ]'), env)).toBe(3);
    expect(guardExitCode(guard('[ "$X" = "Main" ] && [ "$Y" = "c" ]'), env)).toBe(0);
    expect(guardExitCode(guard('false || true'), env)).toBe(3);
    expect(guardExitCode(guard('! [ "$UNSET" = "" ]'), env)).toBe(0);
  });

  it('refuse guard scripts outside the supported form instead of running them', () => {
    const guard = (condition: string, body = 'exit 1'): string => `if ${condition}; then\n  ${body}\nfi\n`;
    expect(() => guardExitCode(guard('[[ $X == main ]]'), {})).toThrow(/unquoted|unsupported/);
    expect(() => guardExitCode(guard('[ $X = main ]'), {})).toThrow(/unquoted/);
    expect(() => guardExitCode(guard('[ "$(id -u)" = 0 ]'), {})).toThrow(/unsupported/);
    expect(() => guardExitCode(guard('[ "$X" = dependabot[bot] ]'), {})).toThrow(/glob/);
    expect(() => guardExitCode(guard('true', 'docker push x'), {})).toThrow(/unsupported command/);
    expect(() => guardExitCode(guard('true', 'echo no exit'), {})).toThrow(/no exit/);
    expect(() => guardExitCode('docker push x\n', {})).toThrow(/form/);
  });

  it('add the implicit success() to conditions without a status function', () => {
    const ctx = (status: typeof SUCCEEDED): ExprContext => ({ github: {}, vars: {}, status });
    expect(runs("'x' == 'x'", ctx(SUCCEEDED))).toBe(true);
    expect(runs("'x' == 'x'", ctx(SKIPPED))).toBe(false);
    expect(runs(undefined, ctx(FAILED))).toBe(false);
    expect(runs('always()', ctx(SKIPPED))).toBe(true);
    expect(runs('failure()', ctx(FAILED))).toBe(true);
  });
});

describe('release condition: only push or manual start on main, never Dependabot, one switch on', () => {
  const cases: [string, Scenario, boolean][] = [
    ['push to main with PUBLISH_ENABLED only', { ...BASE, deploy: undefined }, true],
    ['push to main with DEPLOY_ENABLED only', { ...BASE, publish: undefined }, true],
    ['push to main with both switches', BASE, true],
    [
      'manual start on main with PUBLISH_ENABLED only',
      { ...BASE, event: 'workflow_dispatch', deploy: undefined },
      true,
    ],
    [
      'manual start on main with DEPLOY_ENABLED only',
      { ...BASE, event: 'workflow_dispatch', publish: undefined },
      true,
    ],
    ['push to main with both switches unset', { ...BASE, publish: undefined, deploy: undefined }, false],
    ['push to main with both switches "false"', { ...BASE, publish: 'false', deploy: 'false' }, false],
    ['push to main with switches "yes" and "1"', { ...BASE, publish: 'yes', deploy: '1' }, false],
    ['pull request (even with ref main)', { ...BASE, event: 'pull_request' }, false],
    ['pull_request_target (ref is the base branch main)', { ...BASE, event: 'pull_request_target' }, false],
    ['merge queue', { ...BASE, event: 'merge_group' }, false],
    ['schedule (runs on the default branch main)', { ...BASE, event: 'schedule' }, false],
    ['workflow_run', { ...BASE, event: 'workflow_run' }, false],
    ['push to main by dependabot[bot]', { ...BASE, actor: 'dependabot[bot]' }, false],
    ['manual start by dependabot[bot]', { ...BASE, event: 'workflow_dispatch', actor: 'dependabot[bot]' }, false],
    ['push to another branch', { ...BASE, ref: 'refs/heads/feature/neuer-artikel' }, false],
    ['push to a branch that starts with main', { ...BASE, ref: 'refs/heads/main-alt' }, false],
    [
      'manual start on another branch',
      { ...BASE, event: 'workflow_dispatch', ref: 'refs/heads/feature/neuer-artikel' },
      false,
    ],
    ['tag push', { ...BASE, ref: 'refs/tags/v1.0.0' }, false],
  ];

  const rows = cases.map(([name, scenario, expected]) => [name, expected, scenario] as const);
  it.each(rows)('%s -> release %s (RELEASE and publish job)', (_, expected, scenario) => {
    expect(releaseEnv(scenario)).toBe(String(expected));
    expect(publishRuns(scenario)).toBe(expected);
  });

  it('RELEASE matches the decision in every scenario of the matrix', () => {
    expect(mismatches(MATRIX, (s) => releaseEnv(s) === 'true', shouldRelease)).toEqual(NONE);
    expect(MATRIX.some(shouldRelease) && !MATRIX.every(shouldRelease)).toBe(true);
  });

  it('the publish job runs exactly in the scenarios of the decision', () => {
    expect(mismatches(MATRIX, (s) => publishRuns(s), shouldRelease)).toEqual(NONE);
  });
});

describe('RELEASE and the condition of the publish job stay equivalent', () => {
  const variants: Scenario[] = [
    { ...BASE, actor: 'Dependabot[bot]' },
    { ...BASE, publish: 'TRUE', deploy: undefined },
    { ...BASE, publish: undefined, deploy: 'True' },
    { ...BASE, event: 'PUSH' },
  ];

  it('agree on every scenario, also on unusual spellings', () => {
    const all = [...MATRIX, ...variants];
    expect(mismatches(all, (s) => releaseEnv(s) === 'true', publishRuns)).toEqual(NONE);
    const values = new Set(all.map(releaseEnv));
    expect([...values].sort()).toEqual(['false', 'true']);
  });
});

describe('deploy job', () => {
  it('needs the publish job', () => {
    expect(needs('deploy')).toContain('publish');
  });

  it('runs in the environment production', () => {
    const environment = job('deploy').environment;
    const name =
      typeof environment === 'string'
        ? environment
        : text(map(environment, 'jobs.deploy.environment').name, 'environment.name');
    expect(name).toBe('production');
  });

  it('is never allowed to run unless DEPLOY_ENABLED is "true", even when publish succeeded', () => {
    const offDeploy = MATRIX.filter((s) => s.deploy !== 'true');
    expect(
      mismatches(
        offDeploy,
        (s) => runs(jobIf('deploy'), jobContext(s, SUCCEEDED)),
        () => false,
      ),
    ).toEqual(NONE);
  });

  it('runs exactly after a release with DEPLOY_ENABLED "true"', () => {
    expect(mismatches(MATRIX, deployRuns, shouldDeploy)).toEqual(NONE);
    expect(MATRIX.some(shouldDeploy)).toBe(true);
  });

  it.each([
    ['unset', undefined],
    ["''", ''],
    ["'false'", 'false'],
  ])('PUBLISH_ENABLED alone (DEPLOY_ENABLED %s) publishes but never deploys', (_, deploy) => {
    const scenario = { ...BASE, deploy };
    expect(publishRuns(scenario)).toBe(true);
    expect(deployRuns(scenario)).toBe(false);
  });

  it('does not run when publish failed', () => {
    expect(runs(jobIf('deploy'), jobContext(BASE, FAILED))).toBe(false);
  });
});

describe('case-sensitive guard in publish and deploy', () => {
  // GitHub compares strings in expressions ignoring case (docs: Actions -> Expressions,
  // "GitHub ignores case when comparing strings"), so the if: of publish also lets a manual
  // start on a branch "Main" through. A shell step compares exactly and stops such runs.
  const JOBS = ['publish', 'deploy'];
  const CASE_VARIANTS = ['refs/heads/Main', 'refs/heads/MAIN'];

  const isGuard = (step: YamlMap): boolean => typeof step.run === 'string' && /\$\{?GITHUB_REF\b/.test(step.run);

  function guardOf(jobName: string): { step: YamlMap; index: number } {
    const all = steps(jobName);
    const index = all.findIndex(isGuard);
    if (index === -1) throw new Error(`jobs.${jobName} has no step that checks GITHUB_REF`);
    return { step: all[index], index };
  }

  /** Whether the guard of the job fails the step. GITHUB_* cannot be overridden by env. */
  function guardRejects(jobName: string, s: Scenario): boolean {
    const { step } = guardOf(jobName);
    const env = stepContext(s, jobName, step).env as Record<string, string>;
    const defaults = { GITHUB_REF: s.ref, GITHUB_ACTOR: s.actor, GITHUB_EVENT_NAME: s.event };
    for (const [name, value] of Object.entries(defaults)) {
      Object.defineProperty(env, name, { value, enumerable: true, configurable: true });
    }
    return guardExitCode(text(step.run, `jobs.${jobName} guard run`), env) !== 0;
  }

  /** Variables the condition of the guard reads, e.g. GITHUB_REF and GITHUB_ACTOR. */
  function guardVariables(jobName: string): string[] {
    const script = text(guardOf(jobName).step.run, `jobs.${jobName} guard run`);
    const head = script.split('\n').find((line) => line.trim().startsWith('if ')) ?? '';
    return [...head.matchAll(/\$\{?([A-Za-z_][A-Za-z0-9_]*)/g)].map((m) => m[1]);
  }

  /** Shell of a step: step shell, else defaults.run.shell of the job, else of the workflow. */
  function effectiveShell(jobName: string, step: YamlMap): string {
    const fromDefaults = (owner: YamlMap, where: string): string | undefined => {
      if (owner.defaults === undefined || owner.defaults === null) return undefined;
      const run = map(owner.defaults, `${where}.defaults`).run;
      if (run === undefined || run === null) return undefined;
      return optionalText(map(run, `${where}.defaults.run`).shell, `${where}.defaults.run.shell`);
    };
    return (
      optionalText(step.shell, 'step.shell') ??
      fromDefaults(job(jobName), `jobs.${jobName}`) ??
      fromDefaults(workflow, 'workflow') ??
      'bash'
    );
  }

  it.each(JOBS)('%s starts with the guard, which is neither skipped nor continued on error', (name) => {
    const { step, index } = guardOf(name);
    expect(index).toBe(0);
    expect(step.uses).toBeUndefined();
    expect(step['continue-on-error'] ?? 'false').toBe('false');
    expect(effectiveShell(name, step)).toMatch(/^bash\b/);
    for (const scenario of [BASE, ...CASE_VARIANTS.map((ref) => ({ ...BASE, event: 'workflow_dispatch', ref }))]) {
      const ctx = { ...stepContext(scenario, name, step), status: SUCCEEDED };
      expect(runs(optionalText(step.if, 'guard.if'), ctx)).toBe(true);
    }
  });

  it.each(JOBS)('%s: no env sets GITHUB_* for the guard or the variables its condition reads', (name) => {
    const step = guardOf(name).step;
    const keys = (value: YamlValue | undefined, where: string): string[] =>
      value === undefined || value === null ? [] : Object.keys(map(value, where));
    expect(keys(step.env, 'guard env').filter((key) => key.startsWith('GITHUB_'))).toEqual([]);
    const guardReads = guardVariables(name);
    expect(guardReads).toEqual(expect.arrayContaining(['GITHUB_REF', 'GITHUB_ACTOR']));
    const outer = [...keys(workflow.env, 'env'), ...keys(job(name).env, `jobs.${name}.env`)];
    expect(outer.filter((key) => guardReads.includes(key))).toEqual([]);
  });

  it.each(JOBS.flatMap((name) => CASE_VARIANTS.map((ref) => [name, ref])))(
    '%s: the guard stops a manual start on %s',
    (name, ref) => {
      expect(guardRejects(name, { ...BASE, event: 'workflow_dispatch', ref })).toBe(true);
      expect(guardRejects(name, { ...BASE, ref })).toBe(true);
    },
  );

  it.each(JOBS)('%s: the guard lets push and manual start on refs/heads/main by a person pass', (name) => {
    expect(guardRejects(name, BASE)).toBe(false);
    expect(guardRejects(name, { ...BASE, event: 'workflow_dispatch' })).toBe(false);
  });

  it.each(JOBS)('%s: the guard stops dependabot[bot] on refs/heads/main', (name) => {
    expect(guardRejects(name, { ...BASE, actor: 'dependabot[bot]' })).toBe(true);
    expect(guardRejects(name, { ...BASE, event: 'workflow_dispatch', actor: 'dependabot[bot]' })).toBe(true);
  });

  it.each(JOBS)('%s: the guard stops every other ref', (name) => {
    const refs = ['refs/heads/main-alt', 'refs/heads/main/', 'refs/heads/feature/neuer-artikel', 'refs/pull/7/merge'];
    for (const ref of [...refs, 'refs/tags/v1.0.0', 'main', '']) {
      expect(guardRejects(name, { ...BASE, ref }), ref).toBe(true);
    }
  });

  it('publish: the guard comes before the GHCR login and the push', () => {
    const all = steps('publish');
    const guard = guardOf('publish').index;
    const login = all.findIndex((s) => String(s.uses ?? '').startsWith('docker/login-action@'));
    const push = all.findIndex((s) => /\bdocker push\b/.test(String(s.run ?? '')));
    expect(login).toBeGreaterThan(guard);
    expect(push).toBeGreaterThan(guard);
  });

  it('deploy: the guard comes before the SSH step', () => {
    const all = steps('deploy');
    const ssh = all.findIndex((s) => /(^|\s)ssh\s/m.test(String(s.run ?? '')));
    expect(ssh).toBeGreaterThan(guardOf('deploy').index);
  });

  it('if: and guard together let publish and deploy through exactly as decided, also for case variants', () => {
    const variants: Scenario[] = [];
    for (const event of ['push', 'workflow_dispatch'])
      for (const ref of [...CASE_VARIANTS, 'refs/heads/main'])
        for (const actor of ['maintainer-example', 'dependabot[bot]'])
          for (const [publish, deploy] of [
            ['true', undefined],
            [undefined, 'true'],
            ['true', 'true'],
          ])
            variants.push({ event, ref, actor, publish, deploy });
    const all = [...MATRIX, ...variants];
    const publishes = (s: Scenario): boolean => publishRuns(s) && !guardRejects('publish', s);
    const deploys = (s: Scenario): boolean => {
      const publishResult = publishes(s) ? SUCCEEDED : publishRuns(s) ? FAILED : SKIPPED;
      return runs(jobIf('deploy'), jobContext(s, publishResult)) && !guardRejects('deploy', s);
    };
    expect(mismatches(all, publishes, shouldRelease)).toEqual(NONE);
    expect(mismatches(all, deploys, shouldDeploy)).toEqual(NONE);
    expect(variants.some(shouldDeploy)).toBe(true);
  });
});

describe('permissions and order of the jobs', () => {
  it('top-level permissions are exactly contents: read', () => {
    expect(workflow.permissions).toEqual({ contents: 'read' });
  });

  it('publish needs quality, e2e and scan and does not run when one of them failed', () => {
    expect(needs('publish')).toEqual(expect.arrayContaining(['quality', 'e2e', 'scan']));
    expect(publishRuns(BASE, SUCCEEDED)).toBe(true);
    expect(publishRuns(BASE, FAILED)).toBe(false);
    expect(publishRuns(BASE, SKIPPED)).toBe(false);
  });

  it('only publish and cleanup may write packages, cleanup with nothing but packages: write', () => {
    const writers: string[] = [];
    for (const name of Object.keys(jobs)) {
      const permissions = job(name).permissions;
      if (permissions === undefined || permissions === null) continue;
      if (typeof permissions === 'string') {
        if (permissions === 'write-all') writers.push(`${name}: write-all`);
        continue;
      }
      if (map(permissions, `jobs.${name}.permissions`).packages === 'write') writers.push(name);
    }
    expect(writers.sort()).toEqual(['cleanup', 'publish']);
    // The cleanup job (pipeline-cleanup.test.ts) needs no checkout and no other right.
    expect(job('cleanup').permissions).toEqual({ packages: 'write' });
  });
});

describe('SITE_URL guard', () => {
  const guard = (): YamlMap => steps('image')[0];
  const SITE_URLS = [undefined, '', 'https://www.meine-domain.de'];

  it('is the first step of the image job, before the build, and fails the job', () => {
    const step = guard();
    expect(step.uses).toBeUndefined();
    expect(text(step.run, 'guard.run')).toMatch(/\bexit\s+[1-9]\d*\b/);
    expect(step['continue-on-error'] ?? 'false').toBe('false');
    const build = steps('image').findIndex((s) => String(s.uses ?? '').startsWith('docker/build-push-action@'));
    expect(build).toBeGreaterThan(0);
  });

  it('fires exactly when a release would run without SITE_URL', () => {
    const scenarios = MATRIX.flatMap((s) => SITE_URLS.map((siteUrl) => ({ ...s, siteUrl })));
    const step = guard();
    const fires = (s: Scenario): boolean =>
      runs(optionalText(step.if, 'guard.if'), { ...stepContext(s, 'image', step), status: SUCCEEDED });
    expect(mismatches(scenarios, fires, (s) => shouldRelease(s) && !s.siteUrl)).toEqual(NONE);
    expect(scenarios.some(fires)).toBe(true);
  });
});

describe('CHECK_LIVE build argument', () => {
  const buildArg = (name: string): string => {
    const build = steps('image').find((s) => String(s.uses ?? '').startsWith('docker/build-push-action@'));
    const args = text(map(build?.with, 'build step with')['build-args'], 'build-args').split('\n');
    const lines = args.filter((line) => line.trim().startsWith(`${name}=`));
    expect(lines).toHaveLength(1);
    return lines[0].trim().slice(name.length + 1);
  };

  it('is "1" exactly for a release, otherwise "0"', () => {
    const value = buildArg('CHECK_LIVE');
    const got = (s: Scenario): string => interpolate(value, stepContext(s, 'image'));
    expect(mismatches(MATRIX, got, (s) => (shouldRelease(s) ? '1' : '0'))).toEqual(NONE);
  });

  it('a release builds with the configured SITE_URL', () => {
    const scenario = { ...BASE, siteUrl: 'https://www.meine-domain.de' };
    expect(interpolate(buildArg('SITE_URL'), stepContext(scenario, 'image'))).toBe('https://www.meine-domain.de');
  });

  it('is declared in the Dockerfile and handed to the build', () => {
    const dockerfile = read('site/Dockerfile');
    expect(dockerfile).toMatch(/^ARG CHECK_LIVE(=0)?\s*$/m);
    expect(dockerfile).toMatch(/^ENV\b.*\bCHECK_LIVE=\$\{?CHECK_LIVE\}?(\s|$)/m);
  });
});

describe('image reference on the server', () => {
  it('deploy/.env.example has WEBSITE_IMAGE as digest placeholder, never a tag like :latest', () => {
    const lines = read('deploy/.env.example')
      .split('\n')
      .filter((line) => /^\s*WEBSITE_IMAGE\s*=/.test(line));
    expect(lines).toHaveLength(1);
    const value = lines[0]
      .slice(lines[0].indexOf('=') + 1)
      .trim()
      .replace(/^(['"])(.*)\1$/, '$2');
    expect(value).toMatch(/^[^\s@]+@sha256:\S+$/);
    expect(value.split('@')[0].split('/').pop()).not.toContain(':');
    expect(value).not.toMatch(/:latest\b/i);
  });

  it('deploy/compose.yml takes the website image only from WEBSITE_IMAGE, without a fallback tag', () => {
    const compose = read('deploy/compose.yml');
    const website = map(map(map(parseYaml(compose), 'compose').services, 'services').website, 'website');
    expect(text(website.image, 'website.image')).toMatch(/^\$\{WEBSITE_IMAGE(:?\?[^}]*)?\}$/);
    expect(compose).not.toMatch(/:latest\b/i);
  });
});

/** spawnSync timeout of one run of the push step. */
const PUSH_TIMEOUT = 10_000;
/** Test timeout: at most two runs of the push step per test. */
const PUSH_LIMIT = { timeout: spawnBudget(2, PUSH_TIMEOUT) };

describe('publish job: the image output is the pushed ghcr.io digest that deploy accepts', PUSH_LIMIT, () => {
  // Synthetic values. docker load from the tar leaves "website@sha256:..." (the local name
  // website:ci) in RepoDigests next to the entry of the registry (run 46268768638).
  const A = '0123456789abcdef'.repeat(4);
  const B = 'fedcba9876543210'.repeat(4);
  const COMMIT = '4e1243bd22c66e76c2ba9eddc1f91394e57f9f83';
  const REPOSITORY = 'Advocatusrar/claude-webseiten';
  const GHCR = 'ghcr.io/advocatusrar/claude-webseiten/website';
  const LOCAL = `website@sha256:${A}`;
  const STUB = fileURLToPath(new URL('./pipeline-docker-stub.sh', import.meta.url));
  const ERROR = /^::error( [^\n]*)?::/m;

  interface PushRun {
    status: number | null;
    stdout: string;
    stderr: string;
    /** Content of $GITHUB_OUTPUT after the step. */
    output: string;
    /** docker calls in order, each as its list of arguments. */
    calls: string[][];
  }

  function pushStep(): YamlMap {
    const found = steps('publish').filter((s) => s.id === 'push');
    expect(found).toHaveLength(1);
    return found[0];
  }

  /** Runs the push step with RepoDigests as given; STUB_FAIL lets one docker subcommand fail. */
  function runPush(digests: string[], options: { repository?: string; fail?: string } = {}): PushRun {
    const step = pushStep();
    const script = text(step.run, 'push.run');
    // The stub only catches a bare "docker" from PATH.
    if (/[/\\]docker\b|\bsudo\b/.test(script)) throw new Error(`push step calls docker in a way the stub misses`);
    const dir = mkdtempSync(join(tmpdir(), 'publish-push-'));
    try {
      const bin = join(dir, 'bin');
      mkdirSync(bin);
      copyFileSync(STUB, join(bin, 'docker'));
      chmodSync(join(bin, 'docker'), 0o755);
      const file = (name: string, content: string): string => {
        writeFileSync(join(dir, name), content);
        return join(dir, name);
      };
      const output = file('github-output', '');
      const log = file('docker-calls', '');
      const env: Record<string, string> = {
        PATH: `${bin}:${process.env.PATH ?? '/usr/bin:/bin'}`,
        HOME: dir,
        LANG: 'C.UTF-8',
        GITHUB_REPOSITORY: options.repository ?? REPOSITORY,
        GITHUB_SHA: COMMIT,
        GITHUB_OUTPUT: output,
        STUB_LOG: log,
        STUB_DIGESTS: file('repo-digests', digests.map((d) => `${d}\n`).join('')),
      };
      if (options.fail !== undefined) env.STUB_FAIL = options.fail;
      // Workflow, job and step env, only the names the script reads (computed lazily).
      const stepEnv = stepContext(BASE, 'publish', step).env ?? {};
      for (const name of Object.keys(stepEnv)) {
        if (new RegExp(`\\$\\{?${name}\\b`).test(script)) env[name] = stepEnv[name];
      }
      const [command, ...flags] = shellOf('publish', step);
      const result = spawnSync(command, [...flags, file('step.sh', script)], {
        cwd: dir,
        env,
        encoding: 'utf8',
        timeout: PUSH_TIMEOUT,
      });
      if (result.error) throw result.error;
      const calls = readFileSync(log, 'utf8')
        .split('\n')
        .filter((line) => line !== '')
        .map((line) => line.split('\t'));
      return {
        status: result.status,
        stdout: result.stdout,
        stderr: result.stderr,
        output: readFileSync(output, 'utf8'),
        calls,
      };
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }

  const describeRun = (run: PushRun): string =>
    `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}\noutput: ${run.output}`;

  function expectImage(run: PushRun, image: string): void {
    expect(run.status, describeRun(run)).toBe(0);
    expect(run.output, describeRun(run)).toBe(`image=${image}\n`);
    expect(run.stdout).not.toMatch(ERROR);
  }

  function expectRejected(run: PushRun): void {
    expect(run.status, describeRun(run)).not.toBe(0);
    expect(run.stdout, describeRun(run)).toMatch(ERROR);
    expect(run.output, describeRun(run)).not.toMatch(/^image\b/m);
  }

  /** The image pattern of deploy/deploy.sh, read from the file. */
  function deployPattern(): string {
    const lines = read('deploy/deploy.sh')
      .split('\n')
      .filter((line) => /\s=~\s/.test(line) && !line.trim().startsWith('#'));
    expect(lines).toHaveLength(1);
    const found = /\[\[\s+!\s+"\$NEU"\s+=~\s+(\S+)\s+\]\]/.exec(lines[0]);
    if (!found) throw new Error(`unexpected image check in deploy/deploy.sh: ${lines[0]}`);
    return found[1];
  }

  /**
   * Whether deploy.sh's pattern accepts the value, evaluated by bash like in deploy.sh. Only
   * exit 0 (match) and 1 (no match) are answers: a timeout (ETIMEDOUT, status null), a signal
   * or exit 2 (invalid pattern) throws, so it can never pass as "refused".
   */
  function deployAccepts(value: string): boolean {
    const result = spawnSync('bash', ['-c', '[[ $1 =~ $2 ]]', 'deploy-pattern', value, deployPattern()], {
      encoding: 'utf8',
      timeout: PUSH_TIMEOUT,
    });
    if (result.error) throw result.error;
    if (result.status !== 0 && result.status !== 1) {
      throw new Error(
        `bash cannot evaluate the pattern (exit ${result.status}, signal ${result.signal}): ${result.stderr}`,
      );
    }
    return result.status === 0;
  }

  it('the job output image comes from the push step, and deploy hands exactly it to the server', () => {
    expect(pushStep().id).toBe('push');
    const outputs = map(job('publish').outputs, 'jobs.publish.outputs');
    expect(text(outputs.image, 'jobs.publish.outputs.image').trim()).toBe('${{ steps.push.outputs.image }}');
    const ssh = steps('deploy').filter((s) => /(^|\s)ssh\s/m.test(String(s.run ?? '')));
    expect(ssh).toHaveLength(1);
    const env = map(ssh[0].env, 'deploy ssh env');
    expect(text(env.IMAGE, 'deploy ssh env IMAGE').trim()).toBe('${{ needs.publish.outputs.image }}');
    expect(text(ssh[0].run, 'deploy ssh run')).toMatch(/\bssh\b.*\s"\$IMAGE"\s*$/m);
  });

  it('picks the ghcr.io entry when docker load left a registry-less entry first', () => {
    expectImage(runPush([LOCAL, `${GHCR}@sha256:${A}`]), `${GHCR}@sha256:${A}`);
  });

  it('picks the ghcr.io entry in any order and next to other registry-less entries', () => {
    expectImage(runPush([`${GHCR}@sha256:${A}`, LOCAL]), `${GHCR}@sha256:${A}`);
    expectImage(runPush([`website@sha256:${B}`, LOCAL, `${GHCR}@sha256:${A}`]), `${GHCR}@sha256:${A}`);
  });

  it('only a registry-less entry: fails with ::error:: and writes no image output', () => {
    expectRejected(runPush([LOCAL]));
  });

  it('no RepoDigests at all, or docker inspect fails: fails with ::error:: and writes no image output', () => {
    expectRejected(runPush([]));
    expectRejected(runPush([LOCAL, `${GHCR}@sha256:${A}`], { fail: 'inspect' }));
  });

  it.each([
    ['digest with 63 hex digits', `${GHCR}@sha256:${A.slice(1)}`],
    ['digest with 65 hex digits', `${GHCR}@sha256:${A}0`],
    ['digest in upper case', `${GHCR}@sha256:${A.toUpperCase()}`],
    ['digest with a trailing space', `${GHCR}@sha256:${A} `],
    ['other algorithm', `${GHCR}@sha512:${A}${A}`],
    ['tag instead of digest (latest)', `${GHCR}:latest`],
    ['tag instead of digest (sha-<commit>)', `${GHCR}:sha-${COMMIT}`],
    ['tag and digest', `${GHCR}:latest@sha256:${A}`],
    ['other owner', `ghcr.io/someone-else/claude-webseiten/website@sha256:${A}`],
    ['other image name', `${GHCR}-old@sha256:${A}`],
    ['other registry', `docker.io/advocatusrar/claude-webseiten/website@sha256:${A}`],
    ['the repository only inside another path', `ghcr.io/mirror/${GHCR}@sha256:${A}`],
    ['the repository only after another registry', `registry.example.org/${GHCR}@sha256:${A}`],
  ])('rejects %s', (_name, entry) => {
    expectRejected(runPush([LOCAL, entry]));
    expectRejected(runPush([entry]));
  });

  it('never takes the digest of another repository (fork or renamed repository)', () => {
    expectRejected(runPush([LOCAL, `${GHCR}@sha256:${A}`], { repository: 'someone-else/claude-webseiten' }));
  });

  it.each(['push', `push ${GHCR}:sha-${COMMIT}`, `push ${GHCR}:latest`])(
    'a failed docker call (%s) fails the step without image output',
    (fail) => {
      const run = runPush([LOCAL, `${GHCR}@sha256:${A}`], { fail });
      expect(run.stderr).toContain('failed (STUB_FAIL)');
      expect(run.status, describeRun(run)).not.toBe(0);
      expect(run.output, describeRun(run)).toBe('');
    },
  );

  // One push run and three runs of bash for the pattern, each with PUSH_TIMEOUT.
  it(
    'the published reference passes the image check of deploy/deploy.sh, the registry-less one does not',
    () => {
      const run = runPush([LOCAL, `${GHCR}@sha256:${A}`]);
      expect(run.status, describeRun(run)).toBe(0);
      const image = run.output.replace(/^image=/, '').replace(/\n$/, '');
      expect(image).toBe(`${GHCR}@sha256:${A}`);
      expect(deployAccepts(image)).toBe(true);
      // The pattern really is a check: it refuses the value that broke deploy and an empty one.
      expect(deployAccepts(LOCAL)).toBe(false);
      expect(deployAccepts('')).toBe(false);
    },
    spawnBudget(4, PUSH_TIMEOUT),
  );

  it('lowercases a mixed-case GITHUB_REPOSITORY and inspects the tag it just pushed', () => {
    expect(REPOSITORY).not.toBe(REPOSITORY.toLowerCase());
    const run = runPush([LOCAL, `${GHCR}@sha256:${A}`], { repository: REPOSITORY });
    expectImage(run, `${GHCR}@sha256:${A}`);
    const refs = run.calls.filter((call) => ['tag', 'push', 'inspect'].includes(call[0])).map((call) => call.at(-1));
    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) expect(ref).toMatch(new RegExp(`^${GHCR.replace(/[.]/g, '\\.')}:`));
    const pushed = run.calls.filter((call) => call[0] === 'push').map((call) => call[1]);
    expect(pushed).toEqual(expect.arrayContaining([`${GHCR}:sha-${COMMIT}`, `${GHCR}:latest`]));
    const inspect = run.calls.findIndex((call) => call[0] === 'inspect');
    expect(run.calls[inspect].at(-1)).toBe(`${GHCR}:sha-${COMMIT}`);
    const pushOfCommit = run.calls.findIndex((call) => call[0] === 'push' && call[1] === `${GHCR}:sha-${COMMIT}`);
    expect(pushOfCommit).toBeGreaterThan(-1);
    expect(pushOfCommit).toBeLessThan(inspect);
    // docker never reports the owner in mixed case; such an entry is not taken either.
    expectRejected(runPush([LOCAL, `ghcr.io/${REPOSITORY}/website@sha256:${A}`], { repository: REPOSITORY }));
  });
});

/** spawnSync timeout of one run of the live-site check. */
const LIVE_CHECK_TIMEOUT = 20_000;
/** Test timeout: at most five runs of the check per test ("every curl call uses --fail ..."). */
const CHECK_LIMIT = { timeout: spawnBudget(5, LIVE_CHECK_TIMEOUT) };

describe('deploy job: the live-site check waits for the certificate and keeps TLS verification on', CHECK_LIMIT, () => {
  // Traefik requests the Let's Encrypt certificate on the first request after the deploy, so
  // the first checks can fail TLS verification (curl exit 60). The step runs in bash with a
  // stubbed curl (pipeline-curl-stub.sh) and a fake sleep: no network, no real waiting.
  // Since 6b5ac71 it also requires /version.txt to be exactly GITHUB_SHA plus a newline.
  const SITE = 'https://www.feuerstahl.example';
  const HEALTHZ = `${SITE}/healthz`;
  const ROOT_URL = `${SITE}/`;
  const VERSION = `${SITE}/version.txt`;
  /** The URLs of one complete attempt, in the order the step must request them. */
  const ORDER = [HEALTHZ, ROOT_URL, VERSION];
  // Synthetic commits: SHA is GITHUB_SHA of the run, OLD the commit of the previous deploy.
  const SHA = '9d4f6b2a1c3e5f7081928374655647382910abcd';
  const OLD = '1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d';
  const ATTEMPTS = 18;
  const HSTS = 'strict-transport-security=max-age=63072000;includeSubDomains';
  const CURL_STUB = fileURLToPath(new URL('./pipeline-curl-stub.sh', import.meta.url));
  const SLEEP_STUB = `#!/usr/bin/env bash\n(\n  IFS=$'\\t'\n  printf 'sleep\\t%s\\n' "$*"\n) >>"$STUB_LOG"\n`;
  const ERROR_LINE = /^::error( [^\n]*)?::.*$/gm;
  /** Variables that make curl trust other certificates or read a curlrc; the stub refuses them. */
  const CURL_TRUST_ENV = ['CURL_CA_BUNDLE', 'SSL_CERT_FILE', 'SSL_CERT_DIR', 'CURL_HOME'];
  const LONG: Record<string, string> = {
    '-f': '--fail',
    '-s': '--silent',
    '-S': '--show-error',
    '-m': '--max-time',
    '-o': '--output',
    '-D': '--dump-header',
    '-w': '--write-out',
  };

  interface Plans {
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
  interface CheckRun {
    readonly status: number | null;
    readonly stdout: string;
    readonly stderr: string;
    /** curl and sleep calls in order: the command, then its arguments. */
    readonly calls: readonly (readonly string[])[];
    /** Entries the step left in its TMPDIR. */
    readonly leftovers: readonly string[];
  }

  function checkStep(): YamlMap {
    const found = steps('deploy').filter((s) => {
      const run = String(s.run ?? '');
      return /(^|[\s;&|(])curl\s/m.test(run) && run.includes('/healthz');
    });
    expect(found).toHaveLength(1);
    return found[0];
  }

  const describeRun = (run: CheckRun): string =>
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

  function runCheck(plans: Plans, siteUrl = SITE): CheckRun {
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

  const curlArgs = (run: CheckRun): string[][] =>
    run.calls.filter((call) => call[0] === 'curl').map((call) => call.slice(1).map((arg) => LONG[arg] ?? arg));

  function urlOf(args: string[]): string {
    const urls = args.filter((arg) => /^[a-z]+:\/\//i.test(arg));
    expect(urls, args.join(' ')).toHaveLength(1);
    return urls[0];
  }

  /** The URLs requested in each attempt; attempts are separated by the calls of sleep. */
  function attempts(run: CheckRun): string[][] {
    const rounds: string[][] = [[]];
    for (const call of run.calls) {
      if (call[0] === 'sleep') rounds.push([]);
      else if (call[0] === 'curl') rounds[rounds.length - 1].push(urlOf(call.slice(1)));
    }
    return rounds;
  }

  const sleeps = (run: CheckRun): string[] =>
    run.calls.filter((call) => call[0] === 'sleep').map((c) => c.slice(1).join(' '));
  const errors = (run: CheckRun): string[] => run.stdout.match(ERROR_LINE) ?? [];

  /** Every attempt requests a non-empty start of /healthz, /, /version.txt, in this order. */
  function expectOrder(run: CheckRun): void {
    for (const round of attempts(run)) {
      expect(round.length, describeRun(run)).toBeGreaterThan(0);
      expect(round, describeRun(run)).toEqual(ORDER.slice(0, round.length));
    }
  }

  function expectPassed(run: CheckRun, rounds: number): void {
    expect(run.status, describeRun(run)).toBe(0);
    expect(errors(run), describeRun(run)).toEqual([]);
    const got = attempts(run);
    expect(got, describeRun(run)).toHaveLength(rounds);
    expect(got[got.length - 1], describeRun(run)).toEqual(ORDER);
    expectOrder(run);
    expect(sleeps(run), describeRun(run)).toEqual(Array(rounds - 1).fill('10'));
  }

  /** Failed after all attempts with exactly one ::error:: line, which is returned. */
  function expectFailed(run: CheckRun): string {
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

  it('comes after the SSH deploy step, runs when the deploy succeeded and is not continued on error', () => {
    const all = steps('deploy');
    const step = checkStep();
    const ssh = all.findIndex((s) => /(^|\s)ssh\s/m.test(String(s.run ?? '')));
    expect(ssh).toBeGreaterThan(0);
    expect(all.indexOf(step)).toBeGreaterThan(ssh);
    expect(step.uses).toBeUndefined();
    expect(step['continue-on-error'] ?? 'false').toBe('false');
    const ctx = { ...stepContext(BASE, 'deploy', step), status: SUCCEEDED };
    expect(runs(optionalText(step.if, 'live check if'), ctx)).toBe(true);
  });

  it('never switches TLS verification off: no such option, CA override or curlrc in the step or its env', () => {
    const step = checkStep();
    const code = text(step.run, 'live check run')
      .split('\n')
      .filter((line) => !line.trim().startsWith('#'))
      .join('\n');
    expect(code).not.toMatch(/--(proxy-|doh-)?insecure\b|--cacert\b|--capath\b|--config\b|curlrc|CURL_HOME/);
    expect(code).not.toMatch(/CURL_CA_BUNDLE|SSL_CERT_(FILE|DIR)/);
    expect(code).not.toMatch(/(^|\s)-[A-Za-z]*k[A-Za-z]*(?=\s|$)/m);
    const names = [workflow.env, job('deploy').env, step.env].flatMap((env) =>
      env === undefined || env === null ? [] : Object.keys(map(env, 'env')),
    );
    expect(names.filter((name) => CURL_TRUST_ENV.includes(name))).toEqual([]);
  });

  it('every curl call uses --fail --silent --show-error and a positive --max-time, never an insecure option (--write-out only for the status code)', () => {
    const all = [
      runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`] }),
      runCheck({ healthz: ['exit 60', 'http 502', 'ok'], root: ['ok', `ok ${HSTS}`] }),
      runCheck({ healthz: ['ok'], root: ['exit 60'] }),
      runCheck({
        healthz: ['ok'],
        root: [`ok ${HSTS}`],
        version: ['http 404', 'http 302', 'ok <old>', 'ok'],
        bodies: { old: `${OLD}\n` },
      }),
      runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`], version: ['exit 28'] }),
    ].flatMap(curlArgs);
    expect(all.length).toBeGreaterThan(ATTEMPTS);
    expect(all.filter((args) => urlOf(args) === VERSION).length).toBeGreaterThan(ATTEMPTS);
    for (const args of all) {
      expect(args).toEqual(expect.arrayContaining(['--fail', '--silent', '--show-error', '--max-time']));
      const maxTime = Number(args[args.indexOf('--max-time') + 1]);
      expect(Number.isFinite(maxTime) && maxTime > 0, args.join(' ')).toBe(true);
      expect(args.filter((arg) => /^--(proxy-|doh-)?insecure$|^-[A-Za-z]*k/.test(arg))).toEqual([]);
      if (args.includes('--write-out')) expect(args[args.indexOf('--write-out') + 1]).toBe('%{http_code}');
    }
  });

  it('first attempt OK: exit 0 after exactly one request per URL (/healthz, /, /version.txt in this order), no waiting', () => {
    const run = runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`] });
    expectPassed(run, 1);
    expect(curlArgs(run).map(urlOf)).toEqual(ORDER);
  });

  it('retries after curl exit 60 (certificate not ready) and an HTTP 502 (exit 22), then passes', () => {
    expectPassed(runCheck({ healthz: ['exit 60', 'exit 60', 'exit 60', 'http 502', 'ok'], root: [`ok ${HSTS}`] }), 5);
  });

  it('retries when / fails TLS verification after /healthz already worked, then passes', () => {
    const run = runCheck({ healthz: ['exit 60', 'ok'], root: ['exit 60', 'exit 60', `ok ${HSTS}`] });
    expect(run.status, describeRun(run)).toBe(0);
    expect(errors(run)).toEqual([]);
    expect(attempts(run).length).toBeGreaterThan(2);
    expect(attempts(run).length).toBeLessThan(ATTEMPTS);
  });

  it('passes when only the last of 18 attempts succeeds, after 17 waits of 10 s', () => {
    expectPassed(runCheck({ healthz: [...Array(ATTEMPTS - 1).fill('exit 60'), 'ok'], root: [`ok ${HSTS}`] }), ATTEMPTS);
  });

  it('always failing: exactly 18 attempts, exit non-zero, one ::error:: with the URL and the last curl exit', () => {
    const error = expectFailed(
      runCheck({ healthz: [...Array(ATTEMPTS - 1).fill('exit 60'), 'http 502'], root: ['ok'] }),
    );
    expect(error).toContain(HEALTHZ);
    expect(error).toMatch(/\b22\b/);
    // curl's own message "curl: (22) ..." alone is not enough: the exit of the earlier
    // attempts must not be reported as the last one.
    expect(error).not.toMatch(/\b60\b/);
  });

  it('the ::error:: reports the last attempt, not an earlier one with another URL and exit', () => {
    // Attempts 1 to 17: /healthz OK, / times out (28). Attempt 18: /healthz cannot connect (7).
    const error = expectFailed(runCheck({ healthz: [...Array(ATTEMPTS - 1).fill('ok'), 'exit 7'], root: ['exit 28'] }));
    expect(error).toContain(HEALTHZ);
    expect(error).toMatch(/\b7\b/);
    expect(error).not.toMatch(/\b28\b/);
  });

  it('only / keeps failing: the ::error:: names / (not /healthz) and its curl exit', () => {
    const error = expectFailed(runCheck({ healthz: ['ok'], root: ['exit 28'] }));
    expect(error).toContain(ROOT_URL);
    expect(error).not.toContain('/healthz');
    expect(error).toMatch(/\b28\b/);
  });

  it('/ without strict-transport-security: keeps retrying, then fails with an ::error:: about the header', () => {
    const run = runCheck({ healthz: ['ok'], root: ['ok'] });
    const error = expectFailed(run);
    for (const round of attempts(run)) expect(round).toContain(ROOT_URL);
    expect(error).toMatch(/strict-transport-security/i);
    expect(error).toContain(ROOT_URL);
  });

  it('passes once strict-transport-security appears on /', () => {
    expectPassed(runCheck({ healthz: ['ok'], root: ['ok', 'ok', `ok ${HSTS}`] }), 3);
  });

  it.each([
    ['HTTP/1.1 spelling', 'ok Strict-Transport-Security=max-age=63072000'],
    ['upper case', 'ok STRICT-TRANSPORT-SECURITY=max-age=63072000'],
    ['next to other headers', `ok x-frame-options=DENY ${HSTS} content-security-policy=default-src`],
  ])('accepts the header on / in %s', (_name, answer) => {
    expectPassed(runCheck({ healthz: ['ok'], root: [answer] }), 1);
  });

  it.each([
    [
      'only inside the value of another header',
      { healthz: ['ok'], root: ['ok x-note=strict-transport-security:max-age=1'] },
    ],
    ['only on /healthz', { healthz: [`ok ${HSTS}`], root: ['ok'] }],
    ['only on an HTTP 502 error page of /', { healthz: ['ok'], root: [`http 502 ${HSTS}`] }],
  ])('does not count strict-transport-security %s', (_name, plans) => {
    expectFailed(runCheck(plans));
  });

  it('a trailing slash in SITE_URL gives the same URLs, never //healthz', () => {
    const passed = runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`] }, `${SITE}/`);
    expectPassed(passed, 1);
    expect(curlArgs(passed).map(urlOf)).toEqual(ORDER);
    const failed = runCheck({ healthz: ['exit 60'], root: [`ok ${HSTS}`] }, `${SITE}/`);
    const error = expectFailed(failed);
    expect(error).toContain(HEALTHZ);
    for (const url of curlArgs(failed).map(urlOf)) expect(url.replace(/^https:\/\//, '')).not.toContain('//');
    expect(failed.stdout).not.toContain('//healthz');
    const wrong = runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`], versionBody: `${OLD}\n` }, `${SITE}/`);
    expect(expectFailed(wrong)).toContain(VERSION);
    for (const url of curlArgs(wrong).map(urlOf)) expect(url.replace(/^https:\/\//, '')).not.toContain('//');
    expect(wrong.stdout).not.toContain('//version.txt');
  });

  // Review findings, implemented in d96d327: / must answer exactly 200, a missing HSTS
  // header and a wrong status get their own message, the /healthz body is shown only
  // sanitized, and SITE_URL must be an https URL before anything is requested.

  it.each(['301', '302', '308', '204'])(
    '/ answering HTTP %s (even with strict-transport-security) is retried and reported as not 200',
    (code) => {
      const failed = runCheck({ healthz: ['ok'], root: [`http ${code} ${HSTS}`] });
      const error = expectFailed(failed);
      expect(error).toContain(ROOT_URL);
      expect(error).toContain(`HTTP ${code} instead of 200`);
      expect(failed.stdout).not.toMatch(/curl exit 0\b/);
      expectPassed(runCheck({ healthz: ['ok'], root: [`http ${code} ${HSTS}`, `http ${code}`, `ok ${HSTS}`] }), 3);
    },
  );

  // curl --fail only rejects 400 and above, so a redirect on /healthz used to count as
  // healthy (fixed in 2ea7265).
  it.each(['301', '302', '204'])('/healthz answering HTTP %s is retried and reported as not 200', (code) => {
    const failed = runCheck({ healthz: [`http ${code}`], root: [`ok ${HSTS}`] });
    const error = expectFailed(failed);
    expect(failed.status).toBe(1);
    expect(error).toContain(HEALTHZ);
    expect(error).toContain(`HTTP ${code} instead of 200`);
    expect(failed.stdout).not.toMatch(/curl exit 0\b/);
    expectPassed(runCheck({ healthz: [`http ${code}`, `http ${code}`, 'ok'], root: [`ok ${HSTS}`] }), 3);
  });

  it('a missing strict-transport-security header is reported as such, never as "curl exit 0"', () => {
    const run = runCheck({ healthz: ['ok'], root: ['ok'] });
    const error = expectFailed(run);
    expect(error).toContain(ROOT_URL);
    expect(error).toContain('HTTP 200 but no strict-transport-security header');
    expect(run.stdout).not.toMatch(/curl exit 0\b/);
  });

  it.each([
    ['empty (variable not set)', ''],
    ['http://', 'http://www.feuerstahl.example'],
    ['without a scheme', 'www.feuerstahl.example'],
    ['https:// without a host', 'https://'],
    ['https:/// without a host', 'https:///'],
    ['another scheme', 'ftp://www.feuerstahl.example'],
  ])('SITE_URL %s: fails at once with one ::error::, no curl call, no waiting', (_name, siteUrl) => {
    const run = runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`] }, siteUrl);
    expect(run.status, describeRun(run)).toBe(1);
    expect(run.calls, describeRun(run)).toEqual([]);
    const found = errors(run);
    expect(found, describeRun(run)).toHaveLength(1);
    expect(found[0]).toContain('SITE_URL');
    expect(found[0]).toContain('https://');
  });

  it('SITE_URL with line breaks, control characters and excess length cannot forge workflow commands', () => {
    const siteUrl = `http://www.feuerstahl.example\n::warning title=forged::injected\r\u001b[31m\u0007${'z'.repeat(500)}`;
    const run = runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`] }, siteUrl);
    expect(run.status, describeRun(run)).toBe(1);
    expect(run.calls).toEqual([]);
    expect(run.stdout.split('\n').filter((line) => line.startsWith('::'))).toHaveLength(1);
    expect(errors(run)).toHaveLength(1);
    expect(run.stdout).not.toMatch(/[\u0000-\u0009\u000b-\u001f\u007f]/);
    expect(run.stdout).not.toContain('z'.repeat(101));
  });

  it('shows a short /healthz body as it is', () => {
    const run = runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`], healthzBody: 'healthy-7' });
    expectPassed(run, 1);
    expect(run.stdout).toContain('healthy-7');
  });

  it('shows at most 20 characters of a long /healthz body', () => {
    const run = runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`], healthzBody: 'x'.repeat(5000) });
    expectPassed(run, 1);
    expect(run.stdout).not.toContain('x'.repeat(21));
  });

  it('strips control characters from the /healthz body, so it cannot forge workflow commands', () => {
    const body = `ok\r\n::error title=forged::boom\n\u001b[31m\u0000\u0007\u007f::warning::x`;
    const run = runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`], healthzBody: body });
    expectPassed(run, 1);
    expect(run.stdout.split('\n').filter((line) => line.startsWith('::'))).toEqual([]);
    expect(run.stdout).not.toMatch(/[\u0000-\u0009\u000b-\u001f\u007f]/);
  });

  it('removes its temporary directory after success and after failure', () => {
    // Runs from the cache are enough here: leftovers is read from the TMPDIR of the real run,
    // after the step ended and before runCheck removes its own directory.
    const passed = runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`] });
    expect(passed.status).toBe(0);
    expect(passed.leftovers).toEqual([]);
    const failed = runCheck({ healthz: ['ok'], root: ['exit 60'] });
    expect(failed.status).not.toBe(0);
    expect(failed.leftovers).toEqual([]);
    const wrongVersion = runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`], versionBody: `${OLD}\n` });
    expect(wrongVersion.status).not.toBe(0);
    expect(wrongVersion.leftovers).toEqual([]);
  });

  it('timeout-minutes leaves room for all attempts even when every curl call runs into its --max-time', () => {
    const step = checkStep();
    // Measured from a run: --max-time of each call of one attempt and the pause between attempts.
    const run = runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`] });
    // A complete attempt has three calls since /version.txt is checked (6b5ac71).
    expect(curlArgs(run).map(urlOf)).toEqual(ORDER);
    const perAttempt = curlArgs(run).reduce((sum, args) => sum + Number(args[args.indexOf('--max-time') + 1]), 0);
    const pause = Number(sleeps(runCheck({ healthz: ['exit 60', 'ok'], root: [`ok ${HSTS}`] }))[0]);
    const worstCase = ATTEMPTS * perAttempt + (ATTEMPTS - 1) * pause;
    expect(worstCase).toBeGreaterThan(0);
    // Without timeout-minutes GitHub stops a job after 360 minutes.
    const minutes = (value: YamlValue | undefined): number =>
      value === undefined || value === null ? 360 : Number(value);
    for (const limit of [minutes(step['timeout-minutes']), minutes(job('deploy')['timeout-minutes'])]) {
      expect(limit * 60).toBeGreaterThan(worstCase);
    }
  });

  it('the step timeout is 13 minutes: the worst case of 710 s plus at least one minute for the shell, as documented', () => {
    const step = checkStep();
    const run = runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`] });
    const perAttempt = curlArgs(run).reduce((sum, args) => sum + Number(args[args.indexOf('--max-time') + 1]), 0);
    const pause = Number(sleeps(runCheck({ healthz: ['exit 60', 'ok'], root: [`ok ${HSTS}`] }))[0]);
    const worstCase = ATTEMPTS * perAttempt + (ATTEMPTS - 1) * pause;
    // 18 x 3 x 10 s + 17 x 10 s (header comment of the step and docs/ci-cd.md).
    expect(worstCase).toBe(710);
    const limit = Number(step['timeout-minutes']);
    expect(limit).toBe(13);
    // 12 minutes (720 s) would leave 10 s for bash, mktemp and connection setup beyond --max-time.
    expect(limit * 60 - worstCase).toBeGreaterThanOrEqual(60);
    expect(read('docs/ci-cd.md').replace(/\s+/g, ' ')).toContain(`der Schritt wird nach ${limit} Minuten abgebrochen`);
  });

  // /version.txt must be exactly GITHUB_SHA plus a newline (6b5ac71). Right after the deploy
  // the old container can still answer, so anything else is a failed attempt and is retried.

  /** The ::error:: line without the URLs and commits, so numbers in it can be matched. */
  const reasonOf = (error: string): string =>
    error.replaceAll(VERSION, '<url>').replaceAll(SITE, '<site>').replaceAll(SHA, '<sha>').replaceAll(OLD, '<old>');

  it.each([
    ['another commit (the old container)', `${OLD}\n`],
    ['the commit without the newline', SHA],
    ['the commit with CRLF', `${SHA}\r\n`],
    ['empty', ''],
    ['the commit and an empty line', `${SHA}\n\n`],
    ['the commit in upper case', `${SHA.toUpperCase()}\n`],
    ['the short commit', `${SHA.slice(0, 7)}\n`],
    ['the commit after a space', ` ${SHA}\n`],
    ['the commit after a byte order mark', `\uFEFF${SHA}\n`],
    ['the commit followed by more text', `${SHA}\nextra\n`],
    ['the HTML start page (fallback for a missing file)', '<!doctype html><title>Start</title>'],
  ])(
    '/version.txt with HTTP 200 and %s: every attempt fails, the ::error:: names /version.txt, the commit and both lengths',
    (_name, body) => {
      const run = runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`], versionBody: body });
      const error = expectFailed(run);
      for (const round of attempts(run)) expect(round, describeRun(run)).toEqual(ORDER);
      expect(error).toContain(VERSION);
      // The reason: the content is not the deployed commit, which is named.
      expect(error).toContain(SHA);
      expect(error).toMatch(/\bcommit\b/i);
      const reason = reasonOf(error);
      expect(reason, error).toMatch(new RegExp(`\\b${Buffer.byteLength(body)}\\b`));
      expect(reason, error).toMatch(/\b41\b/);
      expect(reason).not.toMatch(/instead of 200|curl exit/);
      expect(run.stdout).not.toMatch(/curl exit 0\b/);
    },
  );

  it('a wrong commit is shown in the ::error::, so the log tells which version still answers', () => {
    const error = expectFailed(runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`], versionBody: `${OLD}\n` }));
    expect(error).toContain(OLD);
  });

  it.each([
    ['404', '404'],
    ['502', '502'],
  ])(
    '/version.txt answering HTTP %s (curl exit 22) is retried, then the ::error:: names /version.txt, exit 22 and the status',
    (_name, code) => {
      const run = runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`], version: [`http ${code}`] });
      const error = expectFailed(run);
      for (const round of attempts(run)) expect(round, describeRun(run)).toEqual(ORDER);
      expect(error).toContain(VERSION);
      expect(error).toMatch(/\b22\b/);
      expect(error).toContain(code);
      expectPassed(
        runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`], version: [`http ${code}`, `http ${code}`, 'ok'] }),
        3,
      );
    },
  );

  it.each(['301', '302', '308', '204'])(
    '/version.txt answering HTTP %s is retried and reported as not 200, even when the body is the right commit',
    (code) => {
      // The default body of every /version.txt answer below 400 is the right commit plus a newline.
      const run = runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`], version: [`http ${code}`] });
      const error = expectFailed(run);
      expect(run.status).toBe(1);
      expect(error).toContain(VERSION);
      expect(error).toContain(`HTTP ${code} instead of 200`);
      expect(run.stdout).not.toMatch(/curl exit 0\b/);
      expectPassed(runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`], version: [`http ${code}`, 'ok'] }), 2);
    },
  );

  it('/version.txt timing out (curl exit 28) is retried, then the ::error:: names /version.txt and exit 28', () => {
    const error = expectFailed(runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`], version: ['exit 28'] }));
    expect(error).toContain(VERSION);
    expect(error).toMatch(/\b28\b/);
  });

  it('first the old commit, then the deployed one: retried until it appears, then passes', () => {
    const old = 'ok <old>';
    const run = runCheck({
      healthz: ['ok'],
      root: [`ok ${HSTS}`],
      version: [old, old, old, 'ok'],
      bodies: { old: `${OLD}\n` },
    });
    expectPassed(run, 4);
    for (const round of attempts(run)) expect(round, describeRun(run)).toEqual(ORDER);
    const failedLines = run.stdout.split('\n').filter((line) => /^Attempt \d+\/18 failed/.test(line));
    expect(failedLines, describeRun(run)).toHaveLength(3);
    for (const line of failedLines) expect(line).toContain(VERSION);
  });

  it('passes when the deployed commit appears only on the last of 18 attempts', () => {
    const run = runCheck({
      healthz: ['ok'],
      root: [`ok ${HSTS}`],
      version: [...Array(ATTEMPTS - 1).fill('ok <old>'), 'ok'],
      bodies: { old: `${OLD}\n` },
    });
    expectPassed(run, ATTEMPTS);
  });

  it('the ::error:: reports the last attempt: a wrong commit after earlier /version.txt timeouts', () => {
    const error = expectFailed(
      runCheck({
        healthz: ['ok'],
        root: [`ok ${HSTS}`],
        version: [...Array(ATTEMPTS - 1).fill('exit 60'), 'ok <old>'],
        bodies: { old: `${OLD}\n` },
      }),
    );
    expect(error).toContain(VERSION);
    expect(error).toContain(OLD);
    expect(error).not.toMatch(/\b60\b|curl exit/);
  });

  it('the ::error:: reports the last attempt: a connection error on /version.txt after earlier wrong commits', () => {
    const error = expectFailed(
      runCheck({
        healthz: ['ok'],
        root: [`ok ${HSTS}`],
        version: [...Array(ATTEMPTS - 1).fill('ok <old>'), 'exit 7'],
        bodies: { old: `${OLD}\n` },
      }),
    );
    expect(error).toContain(VERSION);
    expect(error).toMatch(/\b7\b/);
    expect(error).not.toContain(OLD);
  });

  it('the ::error:: reports the last attempt: /healthz failing last after earlier wrong commits names /healthz', () => {
    const error = expectFailed(
      runCheck({
        healthz: [...Array(ATTEMPTS - 1).fill('ok'), 'exit 7'],
        root: [`ok ${HSTS}`],
        versionBody: `${OLD}\n`,
      }),
    );
    expect(error).toContain(HEALTHZ);
    expect(error).not.toContain('version.txt');
    expect(error).not.toContain(OLD);
  });

  it.each([
    ['/healthz has no certificate yet (exit 60)', { healthz: ['exit 60'], root: [`ok ${HSTS}`] }],
    ['/healthz answers HTTP 302', { healthz: ['http 302'], root: [`ok ${HSTS}`] }],
    ['/ times out (exit 28)', { healthz: ['ok'], root: ['exit 28'] }],
    ['/ answers HTTP 301', { healthz: ['ok'], root: [`http 301 ${HSTS}`] }],
    ['/ has no strict-transport-security header', { healthz: ['ok'], root: ['ok'] }],
  ])('never requests /version.txt in an attempt where %s, and does not report it', (_name, plans) => {
    const run = runCheck(plans);
    const error = expectFailed(run);
    expect(curlArgs(run).map(urlOf)).not.toContain(VERSION);
    expect(error).not.toContain('version.txt');
  });

  it('requests /version.txt only in the attempts where /healthz and / passed', () => {
    const run = runCheck({
      // Each plan counts the calls of its own URL: / is first called in attempt 2.
      healthz: ['exit 60', 'ok'],
      root: [`ok ${HSTS}`, 'ok', `ok ${HSTS}`],
      version: ['http 404', 'ok'],
    });
    expectPassed(run, 4);
    // Attempt 1: /healthz fails. 2: /version.txt 404. 3: no HSTS on /. 4: everything passes.
    expect(attempts(run)).toEqual([[HEALTHZ], ORDER, [HEALTHZ, ROOT_URL], ORDER]);
  });

  it('shows at most 100 characters of a long /version.txt body', () => {
    const run = runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`], versionBody: 'x'.repeat(5000) });
    const error = expectFailed(run);
    expect(error).toContain(VERSION);
    expect(run.stdout).not.toContain('x'.repeat(101));
  });

  it('strips control characters from the /version.txt body, so it cannot forge workflow commands', () => {
    const body = `${OLD}\r\n::error title=forged::boom\n\u001b[31m\u0000\u0007\u007f\u0085\u009b::warning::x`;
    const run = runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`], versionBody: body });
    const error = expectFailed(run);
    expect(error).toContain(VERSION);
    expect(error).not.toContain('forged');
    expect(run.stdout.split('\n').filter((line) => line.startsWith('::'))).toEqual([error]);
    expect(run.stdout).not.toMatch(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f]/);
  });

  it('compares with GITHUB_SHA of the run: no env of workflow, job or step replaces it, and another commit changes the result', () => {
    const step = checkStep();
    const names = [workflow.env, job('deploy').env, step.env].flatMap((env) =>
      env === undefined || env === null ? [] : Object.keys(map(env, 'env')),
    );
    expect(names.filter((name) => name.toUpperCase() === 'GITHUB_SHA')).toEqual([]);
    const other = 'abcdef0123456789abcdef0123456789abcdef01';
    const passed = runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`], sha: other, versionBody: `${other}\n` });
    expectPassed(passed, 1);
    expect(passed.stdout).toContain(other);
    const failed = runCheck({ healthz: ['ok'], root: [`ok ${HSTS}`], sha: other, versionBody: `${SHA}\n` });
    const error = expectFailed(failed);
    expect(error).toContain(VERSION);
    expect(error).toContain(other);
  });
});

describe('actions', () => {
  const PINNED = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(\/[A-Za-z0-9_./-]+)?@[0-9a-f]{40}$/;

  it('every uses: in every workflow is pinned to a full 40-character commit SHA', () => {
    const dir = '.github/workflows';
    const files = readdirSync(join(ROOT, dir)).filter((f) => /\.ya?ml$/.test(f));
    expect(files).toContain('ci-cd.yml');
    const unpinned: string[] = [];
    let count = 0;
    for (const file of files) {
      const content = read(`${dir}/${file}`);
      const code = content
        .split('\n')
        .filter((line) => !line.trim().startsWith('#'))
        .join('\n');
      const refs = [...code.matchAll(/^\s*(?:-\s+)?uses:\s*(.*)$/gm)].map((m) =>
        m[1]
          .replace(/\s+#.*$/, '')
          .trim()
          .replace(/^(['"])(.*)\1$/, '$2'),
      );
      // Every "uses:" must be found by the line pattern, nothing hides in other syntax.
      expect(refs.length).toBe((code.match(/\buses\s*:/g) ?? []).length);
      count += refs.length;
      unpinned.push(...refs.filter((ref) => !PINNED.test(ref)).map((ref) => `${file}: ${ref}`));
    }
    expect(unpinned).toEqual([]);
    expect(count).toBeGreaterThan(0);
  });

  it('the line scan sees every uses: of ci-cd.yml that the YAML reader sees', () => {
    let fromYaml = 0;
    for (const name of Object.keys(jobs)) {
      if (job(name).uses !== undefined) fromYaml++;
      if (job(name).steps === undefined) continue;
      for (const step of steps(name)) if (step.uses !== undefined) fromYaml++;
    }
    const fromLines = (read('.github/workflows/ci-cd.yml').match(/^\s*(?:-\s+)?uses:/gm) ?? []).length;
    expect(fromYaml).toBe(fromLines);
    expect(fromYaml).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------------------
// Browser tests in shards (a9b82ca). The e2e job is a matrix over Playwright shards; each
// shard starts the image itself and uploads a blob report. e2e-result merges the reports
// and is the single status of the browser tests for the ruleset and for publish.

/** Name of the required check of the browser tests (ruleset in docs/ci-cd.md). */
const REQUIRED_E2E_CHECK = 'Browser tests against the image';
const CANCELLED = { success: false, failure: false, cancelled: true };
/** Possible values of needs.<job>.result (docs: Contexts -> needs context). */
const RESULTS = ['success', 'failure', 'cancelled', 'skipped'];
/** Status functions of a job or step whose needs (or previous steps) ended so. */
const STATUSES = { succeeded: SUCCEEDED, failed: FAILED, 'were skipped': SKIPPED, 'were cancelled': CANCELLED };
/** Needs ended with these results: success() only if all succeeded (docs: Expressions). */
const statusOf = (results: string[]): typeof SUCCEEDED => ({
  success: results.every((r) => r === 'success'),
  failure: results.includes('failure'),
  cancelled: results.includes('cancelled'),
});
/** Context for job names and run lines that only read the matrix. */
const matrixContext = (matrix: Record<string, string>): ExprContext => ({ github: {}, vars: {}, matrix });
/** Removes ./, // and a trailing slash, so two spellings of the same relative path compare equal. */
const cleanPath = (path: string): string => posix.normalize(path).replace(/\/+$/, '');
const keysOf = (value: YamlValue | undefined, where: string): string[] =>
  value === undefined || value === null ? [] : Object.keys(map(value, where));

/** Values of the only matrix key of a job. Matrices with more keys are not modelled. */
function matrixOf(name: string): { key: string; values: string[] } {
  const strategy = map(job(name).strategy, `jobs.${name}.strategy`);
  const matrix = map(strategy.matrix, `jobs.${name}.strategy.matrix`);
  const keys = Object.keys(matrix);
  if (keys.length !== 1) throw new Error(`jobs.${name}: a matrix with the keys ${keys.join(', ')} is not modelled`);
  const values = list(matrix[keys[0]], `jobs.${name}.strategy.matrix.${keys[0]}`);
  return { key: keys[0], values: values.map((v) => text(v, `jobs.${name}.strategy.matrix.${keys[0]}`)) };
}

const shards = (): string[] => matrixOf('e2e').values;

/**
 * Names of the check runs of a job as GitHub shows them: the name (or the id), for a matrix
 * job once per value, with the matrix value appended in parentheses unless the name uses it.
 */
function checkNames(id: string): string[] {
  const raw = optionalText(job(id).name, `jobs.${id}.name`) ?? id;
  if (job(id).strategy === undefined || job(id).strategy === null) return [interpolate(raw, matrixContext({}))];
  const { key, values } = matrixOf(id);
  return values.map((value) =>
    /\bmatrix\./.test(raw) ? interpolate(raw, matrixContext({ [key]: value })) : `${raw} (${value})`,
  );
}

/** Directory a run step runs in, relative to the workspace: step, job default, workflow default. */
function workingDirectory(jobName: string, step: YamlMap): string {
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
function globMatches(pattern: string, name: string): boolean {
  if (/[[\]{}!]|\*\*/.test(pattern)) throw new Error(`artifact pattern ${pattern} is not modelled`);
  const source = pattern
    .replace(/[.+^$()|\\/]/g, '\\$&')
    .replace(/\*/g, '[^/]*')
    .replace(/\?/g, '[^/]');
  return new RegExp(`^${source}$`).test(name);
}

const usesAction = (step: YamlMap, action: string): boolean => String(step.uses ?? '').startsWith(`${action}@`);
const withOf = (step: YamlMap, where: string): YamlMap => map(step.with, `${where} with`);

function only(found: YamlMap[], what: string): YamlMap {
  if (found.length !== 1) throw new Error(`expected exactly one ${what}, found ${found.length}`);
  return found[0];
}

const testStep = (): YamlMap =>
  only(
    steps('e2e').filter((s) => /\bplaywright\s+test\b/.test(String(s.run ?? ''))),
    'step with "playwright test" in jobs.e2e',
  );
const startStep = (): YamlMap =>
  only(
    steps('e2e').filter((s) => /\bdocker\s+run\b/.test(String(s.run ?? ''))),
    'step with "docker run" in jobs.e2e',
  );
const blobUpload = (): YamlMap =>
  only(
    steps('e2e').filter(
      (s) => usesAction(s, 'actions/upload-artifact') && String(withOf(s, 'upload').path).includes('blob-report'),
    ),
    'upload of the blob report in jobs.e2e',
  );
const blobDownload = (): YamlMap =>
  only(
    steps('e2e-result').filter((s) => usesAction(s, 'actions/download-artifact')),
    'download in jobs.e2e-result',
  );
const mergeStep = (): YamlMap =>
  only(
    steps('e2e-result').filter((s) => /\bplaywright\s+merge-reports\b/.test(String(s.run ?? ''))),
    'step with "playwright merge-reports" in jobs.e2e-result',
  );
const htmlUpload = (): YamlMap =>
  only(
    steps('e2e-result').filter((s) => usesAction(s, 'actions/upload-artifact')),
    'upload in jobs.e2e-result',
  );
const finalStep = (): YamlMap => {
  const all = steps('e2e-result');
  return all[all.length - 1];
};

/** Options of the "npx playwright test" line of one shard. Anything that could filter tests throws. */
function testOptions(shard: string): Map<string, string[]> {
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
function mergeDirectory(): string {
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

describe('browser tests in shards: the e2e matrix', () => {
  it('is a matrix over exactly the shards 1, 2, 3, 4, with fail-fast off and nothing added or removed', () => {
    const strategy = map(job('e2e').strategy, 'jobs.e2e.strategy');
    expect(strategy['fail-fast']).toBe('false');
    const matrix = map(strategy.matrix, 'jobs.e2e.strategy.matrix');
    // include or exclude would add or drop shards.
    expect(Object.keys(matrix)).toEqual(['shard']);
    expect(shards()).toEqual(['1', '2', '3', '4']);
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

// ---------------------------------------------------------------------------------------
// Hardening of the shards (073f6b1). Before anything can fail, every attempt of a shard
// writes a placeholder into blob-report, so its upload always replaces the artifact of an
// earlier attempt. e2e-result checks for .zip reports before the merge; without one it warns,
// appends NO_REPORTS=true to GITHUB_ENV and skips the merge and the HTML upload. The last step
// fails when a shard did not pass, and since 3bb6894 also when every shard passed but no report
// arrived, with exactly one ::error either way. Retention of the artifacts, time limits of the
// jobs and docs/ci-cd.md are checked against the workflow.

const BASH_BIN = spawnSync('bash', ['-c', 'command -v bash'], { encoding: 'utf8' }).stdout.trim();
/** spawnSync timeout of one step run by runStepIn. */
const STEP_TIMEOUT = 60_000;
const WARNING_LINE = /^::warning( [^\n]*)?::.*$/gm;
const ERROR_LINE = /^::error( [^\n]*)?::.*$/gm;
const warningsIn = (stdout: string): string[] => stdout.match(WARNING_LINE) ?? [];
const errorsIn = (stdout: string): string[] => stdout.match(ERROR_LINE) ?? [];
/** Message of Playwright's merge-reports for a directory without .zip (quoted in docs/ci-cd.md). */
const NO_REPORT_FILES = 'No report files found';
/** What an earlier step left in GITHUB_ENV; a step that overwrites the file instead of appending loses it. */
const EARLIER_ENTRY = 'EARLIER_STEP=kept\n';
/** An empty zip archive (only the end of central directory record), for the shell check. */
const FAKE_ZIP = Buffer.from([0x50, 0x4b, 0x05, 0x06, ...Array<number>(18).fill(0)]);

/** The run step of jobs.e2e besides the tests that writes into blob-report. */
const placeholderStep = (): YamlMap =>
  only(
    steps('e2e').filter((s) => s !== testStep() && /\bblob-report\b/.test(String(s.run ?? ''))),
    'run step besides the tests that writes into blob-report in jobs.e2e',
  );
/** The run step of jobs.e2e-result that writes GITHUB_ENV: the check for .zip reports. */
const reportCheck = (): YamlMap =>
  only(
    steps('e2e-result').filter((s) => /\$\{?GITHUB_ENV\b/.test(String(s.run ?? ''))),
    'run step that writes GITHUB_ENV in jobs.e2e-result',
  );
/** Directory the blob upload of jobs.e2e takes, relative to the workspace. */
const uploadedDir = (): string => text(withOf(blobUpload(), 'blob upload').path, 'blob upload path');
/** Directory the download of e2e-result puts all blob reports into, relative to the workspace. */
const downloadDir = (): string => text(withOf(blobDownload(), 'blob download').path, 'blob download path');
const retentionOf = (step: YamlMap, where: string): string => text(withOf(step, where)['retention-days'], where);

/** Files of an artifact or a directory, by path relative to it. */
type Files = Record<string, Buffer>;

interface StepRun {
  status: number | null;
  stdout: string;
  stderr: string;
  /** GITHUB_ENV after the step; before, it held EARLIER_ENTRY. */
  githubEnv: string;
}

const describeStepRun = (run: StepRun): string =>
  `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}\nGITHUB_ENV: ${JSON.stringify(run.githubEnv)}`;

/**
 * Runs a run step in bash like GitHub: ${{ }} replaced from ctx, in <workspace>/<working
 * directory>, with the env names the script reads from ctx.env and GITHUB_ENV pointing to a
 * file that holds EARLIER_ENTRY. PATH is the one of this process unless given; builtinsOnly
 * makes it an empty directory.
 */
function runStepIn(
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
function appended(run: StepRun): Record<string, string> {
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
function writeFiles(dir: string, files: Files): void {
  mkdirSync(dir, { recursive: true });
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), content);
  }
}

/** The files directly in a directory, {} if it does not exist (a subdirectory fails loudly). */
function filesIn(dir: string): Files {
  const files: Files = {};
  if (!existsSync(dir)) return files;
  for (const name of readdirSync(dir)) files[name] = readFileSync(join(dir, name));
  return files;
}

/**
 * What download-artifact leaves with merge-multiple: true, the files of all artifacts in one
 * directory. undefined: nothing was downloaded, not even the directory.
 */
function download(workspace: string, artifacts: Files[] | undefined): void {
  if (artifacts === undefined) return;
  mkdirSync(join(workspace, downloadDir()), { recursive: true });
  for (const files of artifacts) writeFiles(join(workspace, downloadDir()), files);
}

/** What the placeholder step of one shard leaves in the uploaded directory of a fresh workspace. */
function placeholderOf(shard: string): { run: StepRun; files: Files } {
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
const placeholdersOf = (list: string[]): Files[] => list.map((shard) => placeholderOf(shard).files);
/** The artifact of a shard that ran its tests, for the shell check (the merge is not run). */
const reportOf = (shard: string): Files => ({ [`report-${shard}.zip`]: FAKE_ZIP });

/** Runs the report check of e2e-result on what the download left. */
function runReportCheck(artifacts: Files[] | undefined, result = 'failure'): StepRun {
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
function envAfter(step: YamlMap, inputs: JobInputs, fromFile: Record<string, string>): Record<string, string> {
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
function resultStepName(step: YamlMap): string {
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

interface ResultJobRun {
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
 * merge-reports, which needs a .zip at the top of the directory (run for real further below).
 */
function runResultJob(result: string, artifacts: Files[] | undefined | 'fails'): ResultJobRun {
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

const describeJobRun = (run: ResultJobRun): string =>
  `ran: ${run.ran.join(', ')}\nfailed: ${run.failed.join(', ')}\nstdout: ${run.stdout}`;

/** Runs the last step of e2e-result in bash for one result of e2e, after GITHUB_ENV got fromFile. */
function runFinalAfter(result: string, fromFile: Record<string, string>): StepRun {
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

/** Test timeout: at most four steps per test, the placeholder step of each shard. */
const PLACEHOLDER_LIMIT = { timeout: spawnBudget(4, STEP_TIMEOUT) };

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

/** Test timeout: at most six steps per test, the placeholders of four shards, the check and the last step. */
const RESULT_LIMIT = { timeout: spawnBudget(6, STEP_TIMEOUT) };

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

describe('browser tests in shards: placeholder, blob reporter and merge-reports with Playwright itself (073f6b1)', () => {
  // Playwright runs a trivial test without a browser in a temporary workspace: the steps of
  // the workflow (placeholder, tests, check, merge) run in bash, npx is a stub that starts the
  // installed Playwright.
  const MODULES = join(ROOT, 'site', 'node_modules');
  const CLI = join(MODULES, '@playwright', 'test', 'cli.js');
  const NPX_STUB = [
    '#!/bin/sh',
    '# Stands in for npx: only "npx playwright ..." is modelled, with the installed Playwright.',
    'if [ "$1" != playwright ]; then echo "npx stub: not modelled: $*" >&2; exit 127; fi',
    'shift',
    'exec "$STUB_NODE" "$STUB_PLAYWRIGHT_CLI" "$@"',
    '',
  ].join('\n');
  // package.json as in site/: Playwright puts blob-report and playwright-report next to it.
  const PACKAGE: Files = { 'package.json': Buffer.from('{ "private": true }\n') };
  // The test writes down what blob-report holds while the tests run (null: no directory).
  const SEEN = 'seen-during-run.json';
  const PROJECT: Files = {
    ...PACKAGE,
    'playwright.config.cjs': Buffer.from("module.exports = { testDir: '.', testMatch: /trivial\\.check\\.cjs$/ };\n"),
    'trivial.check.cjs': Buffer.from(
      [
        "const { test } = require('@playwright/test');",
        "const fs = require('fs');",
        "const path = require('path');",
        "test('passes', () => {",
        "  const dir = path.join(__dirname, 'blob-report');",
        `  fs.writeFileSync(path.join(__dirname, '${SEEN}'), JSON.stringify(fs.existsSync(dir) ? fs.readdirSync(dir) : null));`,
        '});',
        '',
      ].join('\n'),
    ),
  };
  // At most seven steps per test: placeholder and tests of shard 1, the placeholders of the
  // other three shards, then the check and the merge.
  const LIMIT = spawnBudget(7, STEP_TIMEOUT);

  function withPlaywright(workspace: string, jobName: string, step: YamlMap, ctx: ExprContext): StepRun {
    const tools = mkdtempSync(join(tmpdir(), 'npx-stub-'));
    try {
      writeFileSync(join(tools, 'npx'), NPX_STUB, { mode: 0o755 });
      return runStepIn(workspace, jobName, step, ctx, {
        path: `${tools}:${process.env.PATH ?? '/usr/bin:/bin'}`,
        env: { STUB_NODE: process.execPath, STUB_PLAYWRIGHT_CLI: CLI, NODE_PATH: MODULES },
      });
    } finally {
      rmSync(tools, { recursive: true, force: true });
    }
  }

  /**
   * Shard 1 with its tests: placeholder step, then the test step; the files its upload takes
   * and what blob-report held while the tests ran.
   */
  type ShardRun = { placeholder: StepRun; tests: StepRun; files: Files; seen: unknown };
  let shardRun: ShardRun | undefined;
  function shardWithTests(): ShardRun {
    if (shardRun) return shardRun;
    const shard = shards()[0];
    const workspace = mkdtempSync(join(tmpdir(), `e2e-shard-${shard}-tests-`));
    try {
      writeFiles(join(workspace, workingDirectory('e2e', testStep())), PROJECT);
      const matrix = { matrix: { shard } };
      const placeholder = runStepIn(
        workspace,
        'e2e',
        placeholderStep(),
        stepContext(BASE, 'e2e', placeholderStep(), matrix),
      );
      const tests = withPlaywright(workspace, 'e2e', testStep(), stepContext(BASE, 'e2e', testStep(), matrix));
      const seenFile = join(workspace, workingDirectory('e2e', testStep()), SEEN);
      const seen: unknown = existsSync(seenFile) ? JSON.parse(readFileSync(seenFile, 'utf8')) : '(not written)';
      shardRun = { placeholder, tests, files: filesIn(join(workspace, uploadedDir())), seen };
      return shardRun;
    } finally {
      rmSync(workspace, { recursive: true, force: true });
    }
  }

  /** e2e-result on what the download left: the check, then the merge step (always, to compare). */
  function checkAndMerge(artifacts: Files[] | undefined): { check: StepRun; merge: StepRun; html: boolean } {
    const workspace = mkdtempSync(join(tmpdir(), 'e2e-result-merge-'));
    try {
      writeFiles(join(workspace, workingDirectory('e2e-result', mergeStep())), PACKAGE);
      download(workspace, artifacts);
      const inputs = { needs: { e2e: { result: 'failure' } } };
      const check = runStepIn(
        workspace,
        'e2e-result',
        reportCheck(),
        stepContext(BASE, 'e2e-result', reportCheck(), inputs),
      );
      const merge = withPlaywright(
        workspace,
        'e2e-result',
        mergeStep(),
        stepContext(BASE, 'e2e-result', mergeStep(), inputs),
      );
      const report = join(workspace, text(withOf(htmlUpload(), 'html upload').path, 'html upload path'), 'index.html');
      return { check, merge, html: existsSync(report) };
    } finally {
      rmSync(workspace, { recursive: true, force: true });
    }
  }

  it(
    'a shard that ran its tests uploads only its blob report: the blob reporter replaced the placeholder',
    () => {
      const { placeholder, tests, files } = shardWithTests();
      expect(placeholder.status, describeStepRun(placeholder)).toBe(0);
      expect(tests.status, describeStepRun(tests)).toBe(0);
      expect(tests.stdout).toMatch(/\b1 passed\b/);
      const names = Object.keys(files);
      expect(names, describeStepRun(tests)).toHaveLength(1);
      expect(names[0]).toMatch(/\.zip$/);
    },
    LIMIT,
  );

  it(
    'while the tests run the placeholder is still in blob-report: the blob reporter empties it only at the end of the run',
    () => {
      // So a run that breaks off before its end still leaves the placeholder for the upload.
      const { tests, seen } = shardWithTests();
      expect(tests.status, describeStepRun(tests)).toBe(0);
      expect(seen).toEqual([`placeholder-shard-${shards()[0]}.txt`]);
    },
    LIMIT,
  );

  it(
    'merge-reports reads that report next to the placeholders of the other shards and writes the HTML report, the check lets it through',
    () => {
      const run = checkAndMerge([shardWithTests().files, ...placeholdersOf(shards().slice(1))]);
      expect(warningsIn(run.check.stdout), describeStepRun(run.check)).toEqual([]);
      expect(appended(run.check)).toEqual({});
      expect(run.merge.status, describeStepRun(run.merge)).toBe(0);
      expect(run.html).toBe(true);
    },
    LIMIT,
  );

  it(
    'with only placeholders merge-reports stops with "No report files found", so the check has to skip it, and does',
    () => {
      const run = checkAndMerge(placeholdersOf(shards()));
      expect(run.merge.status, describeStepRun(run.merge)).not.toBe(0);
      expect(`${run.merge.stdout}\n${run.merge.stderr}`).toContain(NO_REPORT_FILES);
      expect(run.html).toBe(false);
      expect(appended(run.check)).toEqual({ NO_REPORTS: 'true' });
    },
    LIMIT,
  );

  it.each([
    ['nothing arrived, not even the directory', (): Files[] | undefined => undefined],
    ['a .zip only in a subdirectory', (): Files[] | undefined => [{ 'blob-report-1/report-1.zip': FAKE_ZIP }]],
    ['.zip only inside a file name', (): Files[] | undefined => [{ 'report-1.zip.txt': FAKE_ZIP }]],
  ])(
    'the check agrees with merge-reports on what counts as a report: %s is none',
    (_name, artifacts) => {
      const run = checkAndMerge(artifacts());
      expect(run.merge.status, describeStepRun(run.merge)).not.toBe(0);
      expect(appended(run.check)).toEqual({ NO_REPORTS: 'true' });
    },
    LIMIT,
  );
});

/** Test timeout: at most one step per test. */
const ONE_STEP_LIMIT = { timeout: spawnBudget(1, STEP_TIMEOUT) };

describe('docs/ci-cd.md on the hardened shards (073f6b1)', ONE_STEP_LIMIT, () => {
  const docs = (): string => read('docs/ci-cd.md').replace(/\s+/g, ' ');
  const DATE =
    /\bStand \d{1,2}\. (Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember) \d{4}\b/;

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

  it('every figure on the number of tests and the length of the shards carries its date (Stand <day>. <month> <year>)', () => {
    const paragraphs = read('docs/ci-cd.md')
      .split(/\n\s*\n/)
      .map((p) => p.replace(/\s+/g, ' '));
    const figures = paragraphs.filter((p) => /\b\d+ Tests\b|\b\d+,\d+-mal\b/.test(p));
    expect(figures.length).toBeGreaterThanOrEqual(2);
    for (const paragraph of figures) expect(paragraph).toMatch(DATE);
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
    // it above, the placeholder is still there while the tests run).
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

describe('publish and deploy wait for the browser tests', () => {
  it('publish needs e2e and e2e-result next to quality and scan', () => {
    expect(needs('publish')).toEqual(expect.arrayContaining(['quality', 'e2e', 'e2e-result', 'scan']));
  });

  it('deploy still needs publish', () => {
    expect(needs('deploy')).toContain('publish');
  });

  it.each(['publish', 'deploy'])(
    'the if: of %s has no always(), cancelled() or failure() that would let it run after a failed need',
    (name) => {
      const condition = jobIf(name) ?? 'success()';
      expect(calledFunctions(condition).filter((f) => f !== 'success')).toEqual([]);
    },
  );

  it.each(['e2e', 'e2e-result'].flatMap((need) => ['failure', 'cancelled', 'skipped'].map((result) => [need, result])))(
    'a release does not publish or deploy when %s has the result %s',
    (need, result) => {
      const all = needs('publish');
      expect(all).toContain(need);
      expect(publishRuns(BASE, statusOf(all.map(() => 'success')))).toBe(true);
      const status = statusOf(all.map((n) => (n === need ? result : 'success')));
      expect(publishRuns(BASE, status)).toBe(false);
      // publish skipped: deploy is skipped as well.
      expect(runs(jobIf('deploy'), jobContext(BASE, SKIPPED))).toBe(false);
    },
  );

  it('deploy does not run when publish failed, was cancelled or skipped', () => {
    for (const status of [FAILED, CANCELLED, SKIPPED]) {
      expect(runs(jobIf('deploy'), jobContext(BASE, status))).toBe(false);
    }
    expect(runs(jobIf('deploy'), jobContext(BASE, SUCCEEDED))).toBe(true);
  });
});

describe('required checks in docs/ci-cd.md', () => {
  /** The checks listed under "Require status checks to pass" in the ruleset section. */
  function requiredChecks(): string[] {
    const lines = read('docs/ci-cd.md').split('\n');
    const start = lines.findIndex((line) => line.includes('**Require status checks to pass**'));
    expect(start).toBeGreaterThan(-1);
    const checks: string[] = [];
    for (const line of lines.slice(start + 1)) {
      const found = /^\s+-\s+`([^`]+)`\s*$/.exec(line);
      if (!found) break;
      checks.push(found[1]);
    }
    expect(checks.length).toBeGreaterThan(0);
    return checks;
  }

  const allCheckNames = (): string[] => Object.keys(jobs).flatMap(checkNames);

  it('every required check is the name of a job in ci-cd.yml', () => {
    const names = allCheckNames();
    expect(requiredChecks().filter((check) => !names.includes(check))).toEqual([]);
  });

  it('the browser tests are required through e2e-result, the shard jobs are not required', () => {
    const checks = requiredChecks();
    expect(checks).toContain(checkNames('e2e-result')[0]);
    expect(checks.filter((check) => checkNames('e2e').includes(check))).toEqual([]);
  });

  it('the shard names the docs say not to add are the real names of the shard jobs', () => {
    const docs = read('docs/ci-cd.md');
    const mentioned = [...docs.matchAll(/`(Browser tests against the image, shard [^`]*)`/g)].map((m) => m[1]);
    expect(mentioned.length).toBeGreaterThan(0);
    for (const name of mentioned) expect(checkNames('e2e')).toContain(name);
  });
});

// ---------------------------------------------------------------------------------------
// Image cache. The image job builds with the GitHub Actions cache (cache-from: type=gha). A
// cached "RUN apk upgrade" layer kept old Alpine packages (OpenSSL) in the image after Alpine
// had shipped the fix, and the security scan failed. no-cache-filters rebuilds the shipped
// stage, the one with apk upgrade, on every build; the build stage (npm ci, astro build)
// still comes from the cache.

interface DockerStage {
  /** Name after AS, undefined for a stage without a name. */
  name: string | undefined;
  /** Arguments of the FROM line. */
  from: string;
  instructions: DockerInstruction[];
}

/** Stages of site/Dockerfile in order. Without target, docker build delivers the last one. */
function dockerStages(): DockerStage[] {
  const stages: DockerStage[] = [];
  for (const instruction of dockerInstructions(read('site/Dockerfile'))) {
    if (instruction.keyword === 'FROM') {
      const found = /^(?:--\S+\s+)*\S+(?:\s+AS\s+(\S+))?$/i.exec(instruction.args);
      if (!found) throw new Error(`site/Dockerfile: "FROM ${instruction.args}" is not FROM [--option] image [AS name]`);
      stages.push({ name: found[1], from: instruction.args, instructions: [] });
    } else if (instruction.stage >= 0) {
      stages[instruction.stage].instructions.push(instruction);
    }
  }
  if (stages.length === 0) throw new Error('site/Dockerfile has no FROM');
  return stages;
}

const APK_UPGRADE = /\bapk(?:\s+-{1,2}\S+)*\s+upgrade\b/;
const BUILD_COMMANDS = /\bnpm\s+ci\b|\bastro\s+build\b/;
const runsInStage = (stage: DockerStage, command: RegExp): boolean =>
  stage.instructions.some((i) => i.keyword === 'RUN' && command.test(i.args));
const stageNames = (stages: DockerStage[]): string[] => stages.flatMap((s) => (s.name === undefined ? [] : [s.name]));

const imageBuild = (): YamlMap =>
  only(
    steps('image').filter((s) => usesAction(s, 'docker/build-push-action')),
    'docker/build-push-action step in jobs.image',
  );

/** Entries of no-cache-filters as docker/build-push-action reads them (one per line or comma-separated). */
function noCacheFilters(): string[] {
  const value = withOf(imageBuild(), 'image build')['no-cache-filters'];
  if (value === undefined || value === null) {
    throw new Error(
      'the docker/build-push-action step of jobs.image has no no-cache-filters: the stage with apk upgrade comes from the cache and can ship outdated Alpine packages',
    );
  }
  return text(value, 'no-cache-filters')
    .split(/[\n,]/)
    .map((entry) => entry.trim())
    .filter((entry) => entry !== '');
}

describe('image cache: the shipped stage with apk upgrade is rebuilt on every build', () => {
  it('every entry of no-cache-filters is a stage name of site/Dockerfile', () => {
    const names = stageNames(dockerStages());
    const filters = noCacheFilters();
    expect(filters.length, 'no-cache-filters of the image build is empty').toBeGreaterThan(0);
    for (const filter of filters) {
      expect(
        names,
        `no-cache-filters in .github/workflows/ci-cd.yml names the stage "${filter}", but site/Dockerfile only has the stages ${names.map((n) => `"${n}"`).join(', ')}; rename the stage in both files`,
      ).toContain(filter);
    }
  });

  it('no-cache-filters is exactly the last stage, the image the build delivers', () => {
    const stages = dockerStages();
    const last = stages[stages.length - 1];
    expect(last.name, `the last stage of site/Dockerfile (FROM ${last.from}) needs a name (AS <name>)`).toBeDefined();
    const target = optionalText(withOf(imageBuild(), 'image build').target, 'image build target');
    expect(target ?? last.name, 'the image build sets a target other than the last stage').toBe(last.name);
    expect(noCacheFilters()).toEqual([last.name]);
  });

  it('the stage in no-cache-filters runs apk upgrade itself', () => {
    const stages = dockerStages();
    for (const filter of noCacheFilters()) {
      const stage = stages.find((s) => s.name === filter);
      expect(stage, `no stage "${filter}" in site/Dockerfile`).toBeDefined();
      expect(
        runsInStage(stage as DockerStage, APK_UPGRADE),
        `stage "${filter}" of site/Dockerfile has no RUN with apk upgrade`,
      ).toBe(true);
    }
  });

  // A fresh apk upgrade replaced the nginx.org nginx of the base image by Alpine's nginx with
  // the same version; its nginx.conf includes conf.d outside http {} and the image did not
  // start (55429cf). apk upgrade --ignore leaves the packages named on the command line alone.
  it('every apk upgrade of the shipped stage leaves nginx alone (--ignore nginx)', () => {
    const stages = dockerStages();
    const last = stages[stages.length - 1];
    const upgrades = last.instructions
      .filter((i) => i.keyword === 'RUN')
      .flatMap((i) => i.args.split(/&&|\|\||;|\|/))
      .filter((command) => APK_UPGRADE.test(command))
      .map((command) => command.trim().split(/\s+/));
    expect(upgrades.length, `the last stage of site/Dockerfile has no apk upgrade`).toBeGreaterThan(0);
    for (const words of upgrades) {
      const packages = words.slice(words.indexOf('upgrade') + 1).filter((word) => !word.startsWith('-'));
      expect(
        words.includes('--ignore') && packages.includes('nginx'),
        `"${words.join(' ')}" may replace the nginx.org nginx by Alpine's nginx; add --ignore nginx`,
      ).toBe(true);
    }
  });

  it('the build stage (npm ci, astro build) is not in no-cache-filters and keeps the GitHub Actions cache', () => {
    const build = dockerStages().filter((s) => runsInStage(s, BUILD_COMMANDS));
    expect(build.length, 'site/Dockerfile has no stage with RUN npm ci or astro build').toBeGreaterThan(0);
    const filters = noCacheFilters();
    for (const stage of build) {
      expect(filters, `the build stage "${stage.name}" is in no-cache-filters`).not.toContain(stage.name);
    }
    const options = withOf(imageBuild(), 'image build');
    expect(optionalText(options['no-cache'], 'no-cache') ?? 'false', 'no-cache rebuilds every stage').toBe('false');
    for (const option of ['cache-from', 'cache-to']) {
      expect(
        optionalText(options[option], option) ?? '',
        `the image build has no ${option}: type=gha, so the build stage is not cached`,
      ).toMatch(/^type=gha(,|$)/m);
    }
  });

  it('docs/ci-cd.md names the stage that is rebuilt on every build', () => {
    const name = text(job('image').name, 'jobs.image.name');
    const rows = read('docs/ci-cd.md')
      .split('\n')
      .filter((line) => line.startsWith('|') && line.split('|')[1].trim() === name);
    expect(rows, `row "${name}" in the job table of docs/ci-cd.md`).toHaveLength(1);
    expect(rows[0]).toContain('no-cache-filters');
    for (const filter of noCacheFilters()) {
      expect(rows[0], `docs/ci-cd.md does not name the stage \`${filter}\``).toContain(`\`${filter}\``);
    }
  });
});

// ---------------------------------------------------------------------------------------
// nginx -t in the image build. A broken nginx configuration used to show only when the
// container did not start in the browser tests. RUN nginx -t in the shipped stage fails the
// image build instead, but only if it checks what runs: the package nginx.conf after the sed
// patches (pid and temp paths in /tmp) of the RUN with apk upgrade, docker/nginx.conf as
// conf.d/default.conf, and the user the container runs as (101), who has to be able to open
// the pid, temp and log paths. nginx -t opens all of them, like a real start.

const SITE_CONF = '/etc/nginx/conf.d/default.conf';
const IN_ETC_NGINX = /^\/etc\/nginx(?:\/|$)/;
/** Shell operators that can hide the exit status of nginx -t; a plain && list keeps it. */
const HIDES_EXIT = /\||;|(?<!&)&(?!&)|\n/;
/** nginx with nothing but -t, -T and -q: no -c, -g or -p that would check another configuration. */
const NGINX_FLAGS_ONLY = /^nginx(?:\s+-[tTq]+)+$/;
const NGINX_TEST_FLAG = /\s-[tTq]*[tT]/;

/** Command of a RUN without its options (--mount, --network, ...); exec form joined with spaces. */
function runCommand(args: string): string {
  if (args.startsWith('[')) return (JSON.parse(args) as string[]).join(' ');
  return args.replace(/^(?:--\S+\s+)*/, '');
}

/** A RUN that runs nginx -t so that a failed check fails the RUN, and with it the build. */
function checksNginx(instruction: DockerInstruction): boolean {
  if (instruction.keyword !== 'RUN') return false;
  const command = runCommand(instruction.args);
  if (HIDES_EXIT.test(command)) return false;
  return command
    .split('&&')
    .map((part) => part.trim())
    .some((part) => NGINX_FLAGS_ONLY.test(part) && NGINX_TEST_FLAG.test(part));
}

/** Destination of a COPY or ADD: the last word (exec form: the last array entry). */
function copyDestination(instruction: DockerInstruction): string {
  const words = instruction.args.startsWith('[')
    ? (JSON.parse(instruction.args) as string[])
    : instruction.args.split(/\s+/);
  return words[words.length - 1];
}

/** USER in effect for the instruction at index; undefined is the user of the base image (root). */
function userAt(stage: DockerStage, index: number): string | undefined {
  return stage.instructions.slice(0, index).findLast((i) => i.keyword === 'USER')?.args;
}

const shippedStage = (): DockerStage => {
  const stages = dockerStages();
  return stages[stages.length - 1];
};
const shortly = (i: DockerInstruction): string =>
  `"${i.keyword} ${i.args.length > 90 ? `${i.args.slice(0, 90)}...` : i.args}"`;

/** Index of the last nginx -t in the shipped stage; fails the test if there is none. */
function lastCheck(stage: DockerStage): number {
  const check = stage.instructions.findLastIndex(checksNginx);
  expect(check, `the shipped stage "${stage.name}" of site/Dockerfile has no RUN nginx -t`).toBeGreaterThanOrEqual(0);
  return check;
}

describe('image build: nginx -t checks the configuration the shipped stage runs, as its user', () => {
  it('the shipped stage runs nginx -t in a RUN that fails when the check fails', () => {
    const stages = dockerStages();
    const shipped = stages[stages.length - 1];
    const elsewhere = stages
      .slice(0, -1)
      .filter((s) => s.instructions.some(checksNginx))
      .map((s) => `"${s.name ?? s.from}"`);
    const rejected = shipped.instructions.filter(
      (i) => i.keyword === 'RUN' && /\bnginx\s+-/.test(i.args) && !checksNginx(i),
    );
    expect(
      shipped.instructions.some(checksNginx),
      [
        `the shipped stage "${shipped.name}" of site/Dockerfile has no RUN nginx -t, so a broken nginx configuration passes the image build`,
        ...(elsewhere.length > 0
          ? [`nginx -t only runs in the stage ${elsewhere.join(', ')}, which does not ship`]
          : []),
        ...rejected.map(
          (i) =>
            `${shortly(i)} does not count: only nginx with -t, -T or -q in a plain && list fails the build on a broken configuration and checks the one that runs`,
        ),
      ].join('; '),
    ).toBe(true);
  });

  it(`nginx -t runs after the site configuration is copied to ${SITE_CONF}`, () => {
    const shipped = shippedStage();
    const check = lastCheck(shipped);
    const copies = shipped.instructions
      .map((i, index) => ({ i, index }))
      .filter(({ i }) => (i.keyword === 'COPY' || i.keyword === 'ADD') && IN_ETC_NGINX.test(copyDestination(i)));
    expect(
      copies.filter(({ i }) => copyDestination(i) === SITE_CONF).map(({ i }) => i.args.split(/\s+/).at(-2)),
      `the shipped stage does not copy docker/nginx.conf to ${SITE_CONF}`,
    ).toContain('docker/nginx.conf');
    for (const { i, index } of copies) {
      expect(
        check,
        `${shortly(i)} comes after the last RUN nginx -t, so the build checks a configuration without it`,
      ).toBeGreaterThan(index);
    }
  });

  it('nginx -t runs after the sed patches of /etc/nginx/nginx.conf and after apk upgrade', () => {
    const shipped = shippedStage();
    const check = lastCheck(shipped);
    const runs = shipped.instructions
      .map((i, index) => ({ i, index }))
      .filter(({ i }) => i.keyword === 'RUN' && !checksNginx(i));
    expect(
      runs.filter(({ i }) => /\bsed\b/.test(i.args) && i.args.includes('/etc/nginx/nginx.conf')).length,
      'the shipped stage no longer patches /etc/nginx/nginx.conf with sed (pid and temp paths in /tmp); nginx -t has to run after whatever sets them now',
    ).toBeGreaterThan(0);
    expect(
      runs.filter(({ i }) => APK_UPGRADE.test(i.args)).length,
      'the shipped stage has no RUN with apk upgrade',
    ).toBeGreaterThan(0);
    // Every RUN that touches /etc/nginx or runs apk (which can replace nginx, its modules and
    // its nginx.conf, see --ignore nginx above) changes what nginx -t has to check.
    for (const { i, index } of runs.filter(({ i }) => /\/etc\/nginx\b/.test(i.args) || /\bapk\b/.test(i.args))) {
      expect(
        check,
        `${shortly(i)} comes after the last RUN nginx -t, so the build checks nginx before this change`,
      ).toBeGreaterThan(index);
    }
  });

  it('nginx -t runs as user 101, the user the image runs as', () => {
    const shipped = shippedStage();
    const check = lastCheck(shipped);
    const runtimeUser = userAt(shipped, shipped.instructions.length);
    expect(
      runtimeUser ?? 'root (no USER)',
      `the shipped stage runs as ${runtimeUser ?? 'root (no USER)'}, not as nginx (101)`,
    ).toMatch(/^(?:101|nginx)(?::|$)/);
    expect(
      userAt(shipped, check) ?? 'root (no USER before it)',
      `RUN nginx -t runs as another user than the image (USER ${runtimeUser}), so it does not show whether that user can open the pid, temp and log paths`,
    ).toBe(runtimeUser);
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
