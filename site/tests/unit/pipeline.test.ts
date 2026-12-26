// Release rules of the pipeline (.github/workflows/ci-cd.yml, decisions in docs/ci-cd.md):
// who may publish and deploy, permissions, the SITE_URL guard, CHECK_LIVE, pinned actions
// and the digest placeholder in deploy/.env.example. The workflow is read as text with the
// small reader from pipeline-hilfen.ts (helpers in pipeline-workflow.ts), and its conditions are
// evaluated over a matrix of events, refs, actors and repository variables. Here also: publish
// and deploy wait for every check, and the required checks in docs/ci-cd.md. The image cache
// (no-cache-filters of the image build) is checked against the stages of site/Dockerfile, read
// with the instruction reader from pipeline-hilfen.ts; the same stages show that the shipped stage
// runs nginx -t after the last change to its nginx configuration and as the user it runs as.
// The other pipeline tests, split so that vitest runs them in parallel:
// - pipeline-publish.test.ts: the push step of the publish job, in bash with a stubbed docker;
// - pipeline-live-check*.test.ts: the live-site check of the deploy job, with a stubbed curl;
// - pipeline-shards*.test.ts: the browser tests in shards, e2e-result and the browser cache;
// - pipeline-cleanup.test.ts: the cleanup job.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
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
import {
  BASE,
  CANCELLED,
  checkNames,
  FAILED,
  job,
  jobContext,
  jobIf,
  jobs,
  map,
  needs,
  only,
  optionalText,
  read,
  ROOT,
  SKIPPED,
  statusOf,
  stepContext,
  steps,
  SUCCEEDED,
  text,
  usesAction,
  withOf,
  workflow,
  workflowEnv,
  type Scenario,
  type YamlMap,
} from './pipeline-workflow';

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

  it('publish does not run when one of its needs failed or was skipped', () => {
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

// Since 26.12.2026 the image is built next to quality instead of after it, so the browser tests
// start earlier. Nothing unchecked goes out: publish needs quality next to every check of the
// image, deploy and cleanup need publish (docs/ci-cd.md, below the job table).
describe('the image is built next to quality, publish and everything after it still wait for quality', () => {
  /** The checks publish needs; a release goes out only when all of them succeeded. */
  const CHECKS = ['quality', 'e2e', 'e2e-result', 'scan', 'lighthouse'];

  /** Every job a job waits for, directly or through other jobs. */
  function allNeeds(name: string): string[] {
    const found = new Set<string>();
    const visit = (current: string): void => {
      for (const need of needs(current)) {
        if (found.has(need)) continue;
        found.add(need);
        visit(need);
      }
    };
    visit(name);
    return [...found].sort();
  }

  it('quality and image need no other job and have no if:, so both start at once in every run', () => {
    for (const name of ['quality', 'image']) {
      expect(needs(name), name).toEqual([]);
      expect(jobIf(name), name).toBeUndefined();
    }
  });

  it('the browser tests, the scan and Lighthouse wait for the image, never for quality', () => {
    for (const name of ['e2e', 'e2e-result', 'scan', 'lighthouse']) {
      expect(allNeeds(name), name).toContain('image');
      expect(allNeeds(name), name).not.toContain('quality');
    }
  });

  it('publish needs quality, e2e, e2e-result, scan and lighthouse', () => {
    expect(needs('publish')).toEqual(expect.arrayContaining(CHECKS));
  });

  /** Expressions in a YAML value: every ${{ }} and every if:, which needs no ${{ }}. Not prose in run:. */
  function expressions(value: YamlValue | undefined, key = ''): string[] {
    if (value === undefined || value === null) return [];
    if (typeof value === 'string') {
      return key === 'if' ? [value] : [...value.matchAll(/\$\{\{([\s\S]*?)\}\}/g)].map((m) => m[1]);
    }
    if (Array.isArray(value)) return value.flatMap((item) => expressions(item));
    return Object.entries(value).flatMap(([k, v]) => expressions(v, k));
  }

  // Contexts are case-insensitive: secrets.X, secrets['X'], toJSON(secrets), github.token, github['token'].
  const SECRET_OR_TOKEN = /\bsecrets\b|\bgithub\s*(?:\.\s*token\b|\[\s*['"]token['"]\s*\])/i;
  const secretsIn = (value: YamlValue | undefined): string[] =>
    expressions(value).filter((expression) => SECRET_OR_TOKEN.test(expression));

  it('every job that has any write permission, uses an environment or reads a secret or the token waits for all of these checks and does not run after a failed, cancelled or skipped need: its if: calls no function at all, so GitHub puts success() && in front', () => {
    const releasing = Object.keys(jobs).filter((name) => {
      const permissions = job(name).permissions;
      const writes =
        typeof permissions === 'string'
          ? permissions !== 'read-all'
          : permissions !== undefined &&
            permissions !== null &&
            Object.values(map(permissions, `jobs.${name}.permissions`)).includes('write');
      // A secrets: key passes secrets to a called workflow, also as secrets: inherit.
      const secret =
        secretsIn(job(name)).length > 0 || Object.keys(job(name)).some((key) => key.toLowerCase() === 'secrets');
      return writes || job(name).environment !== undefined || secret;
    });
    expect(releasing).toEqual(expect.arrayContaining(['cleanup', 'deploy', 'publish']));
    for (const name of releasing) {
      expect(
        CHECKS.filter((check) => !allNeeds(name).includes(check)),
        `jobs.${name} does not wait for`,
      ).toEqual([]);
      // GitHub puts success() && in front as long as the if: has no status function (success,
      // failure, cancelled, always). Banning every function is deliberately stricter: always(),
      // cancelled(), failure() or success() || <something> (for example a manual start) would let
      // the job run after a failed need. With no status function, runs() is false for every need
      // status without success, so a cross-check with FAILED, CANCELLED and SKIPPED adds nothing.
      expect(calledFunctions(jobIf(name) ?? 'true'), `the if: of jobs.${name} calls`).toEqual([]);
    }
  });

  it('the env of the workflow, which every job gets, holds no secret and no token', () => {
    expect(secretsIn(workflow.env)).toEqual([]);
  });

  it('docs/ci-cd.md says that the image no longer waits for quality and that publish still needs it', () => {
    const docs = read('docs/ci-cd.md').replace(/\s+/g, ' ');
    expect(docs).toContain('„Build Docker image“ wartet nicht auf „Quality“');
    expect(docs).toContain('„Publish image“ braucht „Quality“');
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

// That the if: of publish and deploy calls no function at all is checked with every job that can
// release, in "the image is built next to quality ...".
describe('publish and deploy wait for the browser tests', () => {
  /**
   * Whether publish, deploy and cleanup run in a release when the needs of publish ended so.
   * deploy and cleanup see publish as succeeded or, when it did not run, as skipped; any other
   * need of theirs counts as succeeded.
   */
  function releaseAfter(status: typeof SUCCEEDED): { publish: boolean; deploy: boolean; cleanup: boolean } {
    const publish = publishRuns(BASE, status);
    const after = (name: string): boolean => {
      const results = needs(name).map((n) => (n !== 'publish' ? 'success' : publish ? 'success' : 'skipped'));
      return runs(jobIf(name), jobContext(BASE, statusOf(results)));
    };
    return { publish, deploy: after('deploy'), cleanup: after('cleanup') };
  }

  // Every need of publish: quality since the image no longer waits for it (26.12.2026), the
  // browser tests, the scan and Lighthouse; each one alone failed, cancelled or skipped.
  it.each(
    ['quality', 'e2e', 'e2e-result', 'scan', 'lighthouse'].flatMap((need) =>
      ['failure', 'cancelled', 'skipped'].map((result) => [need, result]),
    ),
  )('a release does not publish or deploy when %s has the result %s', (need, result) => {
    const all = needs('publish');
    expect(all).toContain(need);
    expect(publishRuns(BASE, statusOf(all.map(() => 'success')))).toBe(true);
    expect(releaseAfter(statusOf(all.map(() => 'success')))).toEqual({ publish: true, deploy: true, cleanup: true });
    const status = statusOf(all.map((n) => (n === need ? result : 'success')));
    expect(publishRuns(BASE, status)).toBe(false);
    // publish skipped: deploy is skipped as well.
    expect(runs(jobIf('deploy'), jobContext(BASE, SKIPPED))).toBe(false);
    // Followed through publish: neither deploy nor the cleanup in GHCR runs.
    expect(releaseAfter(status)).toEqual({ publish: false, deploy: false, cleanup: false });
  });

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

  // The ruleset on GitHub (Settings -> Rules) refers to these names; a renamed job would leave a
  // required check that never reports, and every pull request would wait for it.
  it('the five required checks keep their names: quality, image, e2e-result, scan and lighthouse', () => {
    expect(requiredChecks()).toEqual([
      'Quality (format, types, unit tests, build, checks)',
      'Build Docker image',
      'Browser tests against the image',
      'Security scan of the image',
      'Lighthouse against the image',
    ]);
    expect(['quality', 'image', 'e2e-result', 'scan', 'lighthouse'].flatMap(checkNames)).toEqual(requiredChecks());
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
