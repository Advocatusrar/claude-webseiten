// Retention of the image in GHCR: the job "cleanup" of .github/workflows/ci-cd.yml (decisions in
// docs/ci-cd.md, "Aufräumen in GHCR"). The structure of the job is read with the YAML reader
// from pipeline-hilfen.ts. The step "Prune" runs in bash with a stubbed gh
// (pipeline-gh-stub.sh), a fake timeout that records the limit of every call and a fake sleep,
// so nothing reaches GitHub and nothing waits. The versions are synthetic: ids that do not
// follow the creation time, several pages, shuffled, so only the creation time can order them.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parseYaml, type YamlValue } from './pipeline-hilfen';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));

type YamlMap = { [key: string]: YamlValue };

function map(value: YamlValue | undefined, where: string): YamlMap {
  if (value === null || value === undefined || typeof value === 'string' || Array.isArray(value)) {
    throw new Error(`${where} is not a mapping`);
  }
  return value;
}

function text(value: YamlValue | undefined, where: string): string {
  if (typeof value !== 'string') throw new Error(`${where} is not a text value`);
  return value;
}

const workflow = map(parseYaml(readFileSync(join(ROOT, '.github/workflows/ci-cd.yml'), 'utf8')), 'workflow');
const jobs = map(workflow.jobs, 'jobs');
const cleanup = (): YamlMap => map(jobs.cleanup, 'jobs.cleanup');
const cleanupSteps = (): YamlMap[] => {
  const value = cleanup().steps;
  if (!Array.isArray(value)) throw new Error('jobs.cleanup.steps is not a list');
  return value.map((step, i) => map(step, `jobs.cleanup.steps[${i}]`));
};
const needsOf = (job: YamlMap): string[] => {
  const value = job.needs;
  if (value === undefined || value === null) return [];
  if (typeof value === 'string') return [value];
  if (!Array.isArray(value)) throw new Error('needs is neither text nor a list');
  return value.map((n) => text(n, 'needs'));
};

/** The one run step that talks to the package API. */
function pruneStep(): YamlMap {
  const found = cleanupSteps().filter((s) => String(s.run ?? '').includes('packages/container'));
  expect(found).toHaveLength(1);
  return found[0];
}

const stepEnv = (): YamlMap => map(pruneStep().env, 'prune step env');

describe('cleanup job: structure', () => {
  it('runs after publish and only after publish succeeded: needs publish, no if: on the job or its steps', () => {
    expect(needsOf(cleanup())).toEqual(['publish']);
    // Without if: GitHub applies success(): skipped when publish failed, was cancelled or skipped.
    expect(cleanup().if).toBeUndefined();
    expect(cleanupSteps().map((s) => s.if)).toEqual(cleanupSteps().map(() => undefined));
  });

  it('nothing waits for it, so it can never hold back or fail deploy', () => {
    const waiting = Object.keys(jobs).filter((name) => needsOf(map(jobs[name], `jobs.${name}`)).includes('cleanup'));
    expect(waiting).toEqual([]);
  });

  it('has exactly the permission packages: write', () => {
    expect(cleanup().permissions).toEqual({ packages: 'write' });
  });

  it('uses no action and has no continue-on-error, on the job or a step', () => {
    expect(cleanup()['continue-on-error']).toBeUndefined();
    const steps = cleanupSteps();
    expect(steps.length).toBeGreaterThan(0);
    for (const step of steps) {
      expect(step.uses).toBeUndefined();
      expect(step['continue-on-error']).toBeUndefined();
      expect(typeof step.run).toBe('string');
    }
  });

  it('has its own time limit of at most 10 minutes', () => {
    const minutes = Number(text(cleanup()['timeout-minutes'], 'jobs.cleanup.timeout-minutes'));
    expect(minutes).toBeGreaterThan(0);
    expect(minutes).toBeLessThanOrEqual(10);
  });

  it('gets the digest from publish, the run token, KEEP 30 and MAX_DELETE 100', () => {
    const env = stepEnv();
    expect(text(env.IMAGE, 'IMAGE').trim()).toBe('${{ needs.publish.outputs.image }}');
    expect(text(env.GH_TOKEN, 'GH_TOKEN').trim()).toMatch(/^\$\{\{ (github\.token|secrets\.GITHUB_TOKEN) \}\}$/);
    expect(env.KEEP).toBe('30');
    expect(env.MAX_DELETE).toBe('100');
  });
});

// ---------------------------------------------------------------------------------------
// The step against a fake gh

const OWNER = 'Example-Owner';
// Mixed case on purpose: the package name is the lower-cased repository name.
const REPOSITORY = `${OWNER}/Claude-Webseiten`;
const PACKAGE_PATH = 'packages/container/claude-webseiten%2Fwebsite/versions';
const SHA = '9d4f6b2a1c3e5f7081928374655647382910abcd';
const OLD_SHA = '1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d';
const REPO_REF = 'ghcr.io/example-owner/claude-webseiten/website';
const GH_STUB = fileURLToPath(new URL('./pipeline-gh-stub.sh', import.meta.url));
const TIMEOUT_STUB = `#!/bin/sh
printf 'timeout\\t%s\\n' "$1" >>"$STUB_LOG"
case "$1" in '' | *[!0-9]*) printf 'refused\\ttimeout without a plain limit: %s\\n' "$1" >>"$STUB_LOG"; exit 64 ;; esac
shift
exec "$@"
`;
const SLEEP_STUB = `#!/bin/sh\nprintf 'sleep\\t%s\\n' "$*" >>"$STUB_LOG"\n`;
/** spawnSync timeout of one run of the step. */
const RUN_TIMEOUT = 20_000;

interface Version {
  id: number;
  name: string;
  url: string;
  created_at: string;
  updated_at: string;
  metadata: { package_type: string; container: { tags: string[] } } | string;
}

const digestOf = (i: number): string => `sha256:${createHash('sha256').update(`version ${i}`).digest('hex')}`;

/**
 * n versions, index 0 is the oldest, one hour apart. The ids are a permutation that does not
 * follow the age (37 is coprime to every n used here), so sorting by id gives a wrong cut.
 */
function versions(n: number, tags: Record<number, string[]> = {}): Version[] {
  return Array.from({ length: n }, (_, i) => {
    const created = new Date(Date.UTC(2026, 0, 1) + i * 3_600_000).toISOString().replace('.000Z', 'Z');
    const id = 7000 + ((i * 37) % n);
    return {
      id,
      name: digestOf(i),
      url: `https://api.github.com/users/${OWNER}/${PACKAGE_PATH}/${id}`,
      created_at: created,
      updated_at: created,
      metadata: { package_type: 'container', container: { tags: tags[i] ?? [] } },
    };
  });
}

/** What gh --paginate prints: the pages one after the other, in a shuffled order. */
function pages(all: Version[], size = 25): string {
  const shuffled = all.map((v, i) => ({ v, key: (i * 13) % all.length })).sort((a, b) => a.key - b.key);
  const out: string[] = [];
  for (let i = 0; i < shuffled.length; i += size) {
    out.push(JSON.stringify(shuffled.slice(i, i + size).map((x) => x.v)));
  }
  return out.join('');
}

interface Plans {
  /** Full image reference the publish job hands over (IMAGE). */
  image: string;
  /** Plan lines of the stub (see pipeline-gh-stub.sh). */
  owner?: string[];
  list?: string[];
  delete?: string[];
  /** Files the plan lines name with "ok FILE". */
  files?: Record<string, string>;
}

interface PruneRun {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
  readonly calls: readonly string[][];
  /** Ids of the DELETE calls that the fake gh answered with success, in order. */
  readonly deleted: readonly number[];
  /** Ids of all DELETE calls, in order. */
  readonly deleteCalls: readonly number[];
  readonly warnings: readonly string[];
  readonly errors: readonly string[];
}

const describeRun = (run: PruneRun): string =>
  `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}\ncalls:\n${run.calls.map((c) => c.join(' ')).join('\n')}`;

function prune(plans: Plans, owner = OWNER): PruneRun {
  const step = pruneStep();
  const script = text(step.run, 'prune run');
  // The stubs only catch a bare gh, timeout and sleep from PATH.
  if (
    /[/\\](gh|timeout|sleep)\b|\bcurl\b|\bwget\b|\bsudo\b|\/dev\/(tcp|udp)\/|\bcommand\s+-p\b|\benv\s+-i\b/.test(script)
  ) {
    throw new Error('the prune step calls gh, timeout or sleep in a way the stubs miss, or opens connections itself');
  }
  // GitHub runs a step without shell: as "bash -e {0}" (docs: Workflow syntax -> shell).
  if (step.shell !== undefined || cleanup().defaults !== undefined || workflow.defaults !== undefined) {
    throw new Error('a shell setting of the cleanup job is not modelled by this test');
  }
  const dir = mkdtempSync(join(tmpdir(), 'ghcr-cleanup-'));
  try {
    const sub = (name: string): string => {
      mkdirSync(join(dir, name));
      return join(dir, name);
    };
    const bin = sub('bin');
    const plansDir = sub('plans');
    copyFileSync(GH_STUB, join(bin, 'gh'));
    chmodSync(join(bin, 'gh'), 0o755);
    writeFileSync(join(bin, 'timeout'), TIMEOUT_STUB, { mode: 0o755 });
    writeFileSync(join(bin, 'sleep'), SLEEP_STUB, { mode: 0o755 });
    const plan = (name: string, lines: string[]): void =>
      writeFileSync(join(plansDir, name), lines.map((line) => `${line}\n`).join(''));
    plan('owner', plans.owner ?? ['text User']);
    plan('list', plans.list ?? ['ok list.json']);
    plan('delete', plans.delete ?? ['ok']);
    for (const [name, body] of Object.entries(plans.files ?? {})) {
      if (!/^[a-z][a-z0-9-]*\.json$/.test(name)) throw new Error(`file name ${name} could clash with a plan file`);
      writeFileSync(join(plansDir, name), body);
    }
    const log = join(dir, 'calls');
    writeFileSync(log, '');
    writeFileSync(join(dir, 'step.sh'), script);
    const env = stepEnv();
    const result = spawnSync('bash', ['-e', join(dir, 'step.sh')], {
      cwd: dir,
      encoding: 'utf8',
      timeout: RUN_TIMEOUT,
      env: {
        PATH: `${bin}:${process.env.PATH ?? '/usr/bin:/bin'}`,
        HOME: sub('home'),
        TMPDIR: sub('tmp'),
        LANG: 'C.UTF-8',
        STUB_LOG: log,
        STUB_PLANS: plansDir,
        // Default variables of the runner.
        GITHUB_SHA: SHA,
        GITHUB_REPOSITORY: REPOSITORY.replace(OWNER, owner),
        GITHUB_REPOSITORY_OWNER: owner,
        // Step env: the token is a placeholder, KEEP and MAX_DELETE are the workflow values.
        GH_TOKEN: 'placeholder-token',
        IMAGE: plans.image,
        KEEP: text(env.KEEP, 'KEEP'),
        MAX_DELETE: text(env.MAX_DELETE, 'MAX_DELETE'),
      },
    });
    if (result.error) throw result.error;
    const calls = readFileSync(log, 'utf8')
      .split('\n')
      .filter((line) => line !== '')
      .map((line) => line.split('\t'));
    const idOf = (call: string[]): number => Number(call[call.length - 1].split('/').pop());
    const deleteCalls = calls.filter((c) => c[0] === 'gh' && c[2] === '--method' && c[3] === 'DELETE').map(idOf);
    const lines = result.stdout.split('\n');
    const run: PruneRun = {
      status: result.status,
      stdout: result.stdout,
      stderr: result.stderr,
      calls,
      deleteCalls,
      deleted: [...result.stdout.matchAll(/^Deleted version (\d+) /gm)].map((m) => Number(m[1])),
      // The runner reads the properties up to the next "::", a single colon in a title is fine.
      warnings: lines.filter((line) => /^::warning( .*?)?::/.test(line)),
      errors: lines.filter((line) => /^::error\b/.test(line)),
    };
    expect(
      calls.filter((c) => c[0] === 'refused'),
      describeRun(run),
    ).toEqual([]);
    return run;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Runs shared by several tests are made once, on first use. */
function once<T>(make: () => T): () => T {
  let value: T | undefined;
  return () => (value ??= make());
}

const idsOf = (all: Version[], indexes: number[]): number[] => indexes.map((i) => all[i].id);
const range = (from: number, to: number): number[] => Array.from({ length: to - from }, (_, k) => from + k);
const listFile = (all: Version[]): Pick<Plans, 'list' | 'files'> => ({
  list: ['ok list.json'],
  files: { 'list.json': pages(all) },
});

/** Exit 0 and a warning, nothing deleted, no error annotation. */
function expectSkipped(run: PruneRun): void {
  expect(run.status, describeRun(run)).toBe(0);
  expect(run.warnings.length, describeRun(run)).toBeGreaterThan(0);
  expect(run.deleted, describeRun(run)).toEqual([]);
  expect(run.errors, describeRun(run)).toEqual([]);
}

const LIMIT = { timeout: 2 * RUN_TIMEOUT };

describe('cleanup job: the Prune step against a fake gh', LIMIT, () => {
  // 41 versions, the newest is the one just published and carries latest and sha-<commit>.
  const V41 = versions(41, { 40: ['latest', `sha-${SHA}`] });
  const normal = once(() => prune({ image: `${REPO_REF}@${V41[40].name}`, ...listFile(V41) }));

  it('of 41 versions keeps exactly the newest 30 and deletes the 11 oldest, oldest first', () => {
    const run = normal();
    expect(run.status, describeRun(run)).toBe(0);
    expect(run.deleteCalls).toEqual(idsOf(V41, range(0, 11)));
    expect(run.deleted).toEqual(idsOf(V41, range(0, 11)));
    expect(run.warnings).toEqual([]);
    expect(run.errors).toEqual([]);
  });

  it('reads and deletes in the lower-cased package of the user account, every gh call with its own time limit', () => {
    const run = normal();
    const versionsPath = `users/${OWNER}/${PACKAGE_PATH}`;
    const gh = run.calls.filter((c) => c[0] === 'gh');
    expect(gh[0]).toEqual(['gh', 'api', `users/${OWNER}`, '--jq', '.type']);
    expect(gh[1]).toEqual(['gh', 'api', '--paginate', `${versionsPath}?per_page=100`]);
    expect(gh.slice(2)).toEqual(
      idsOf(V41, range(0, 11)).map((id) => ['gh', 'api', '--method', 'DELETE', `${versionsPath}/${id}`]),
    );
    // The fake timeout writes its line right before the call it wraps.
    const limits = run.calls.flatMap((c, i) => (c[0] === 'gh' ? [run.calls[i - 1]] : []));
    expect(limits.every((c) => c?.[0] === 'timeout')).toBe(true);
    const longest = Math.max(...limits.map((c) => Number(c[1])));
    // The step stops starting deletions after a number of seconds; that plus one hanging call
    // must end before the job limit, or the job turns red instead of warning.
    const stop = Number(/\$SECONDS"?\s+-gt\s+"?(\d+)/.exec(text(pruneStep().run, 'prune run'))?.[1]);
    expect(stop).toBeGreaterThan(0);
    const jobLimit = Number(text(cleanup()['timeout-minutes'], 'timeout-minutes')) * 60;
    expect(stop + longest).toBeLessThan(jobLimit);
  });

  it('uses the organisation path for an organisation account', () => {
    const run = prune(
      { image: `${REPO_REF}@${V41[40].name}`, owner: ['text Organization'], ...listFile(V41) },
      'Example-Org',
    );
    expect(run.status, describeRun(run)).toBe(0);
    const versionsPath = `orgs/Example-Org/${PACKAGE_PATH}`;
    expect(run.calls.filter((c) => c[0] === 'gh').slice(1)).toEqual([
      ['gh', 'api', '--paginate', `${versionsPath}?per_page=100`],
      ...idsOf(V41, range(0, 11)).map((id) => ['gh', 'api', '--method', 'DELETE', `${versionsPath}/${id}`]),
    ]);
  });

  describe('protected versions', () => {
    // Published digest re-pushed with its old creation date (index 3), latest (5) and
    // sha-<this commit> (7) on old versions; tags of other commits (8, 9) protect nothing.
    const V = versions(41, { 5: ['latest'], 7: [`sha-${SHA}`], 8: [`sha-${OLD_SHA}`], 9: ['latest-2025', `${SHA}`] });
    const protectedRun = once(() => prune({ image: `${REPO_REF}@${V[3].name}`, ...listFile(V) }));

    it('an old digest that was just published again stays', () => {
      expect(protectedRun().deleteCalls).not.toContain(V[3].id);
    });

    it('the versions with latest and sha-<this commit> stay', () => {
      expect(protectedRun().deleteCalls).not.toContain(V[5].id);
      expect(protectedRun().deleteCalls).not.toContain(V[7].id);
    });

    it('everything else older than the newest 30 goes, also with tags of other commits', () => {
      const run = protectedRun();
      expect(run.status, describeRun(run)).toBe(0);
      expect(run.deleted).toEqual(idsOf(V, [0, 1, 2, 4, 6, 8, 9, 10]));
      expect(run.warnings).toEqual([]);
    });
  });

  it('deletes at most MAX_DELETE (100) per run, the oldest first', () => {
    // 135 versions: 105 are older than the newest 30.
    const V = versions(135, { 134: ['latest', `sha-${SHA}`] });
    const run = prune({ image: `${REPO_REF}@${V[134].name}`, ...listFile(V) });
    expect(run.status, describeRun(run)).toBe(0);
    expect(run.deleteCalls).toEqual(idsOf(V, range(0, 100)));
    expect(run.errors).toEqual([]);
  });

  describe('every problem ends in a warning and exit 0 and deletes nothing', () => {
    const digest = V41[40].name;

    it.each([
      ['empty', ''],
      ['a tag instead of a digest', `${REPO_REF}:latest`],
      ['upper-case hex', `${REPO_REF}@sha256:${'A'.repeat(64)}`],
      ['63 hex digits', `${REPO_REF}@sha256:${'a'.repeat(63)}`],
      ['65 hex digits', `${REPO_REF}@${digest}a`],
      ['a second line', `${REPO_REF}@${digest}\nrm`],
      ['another algorithm', `${REPO_REF}@sha512:${'a'.repeat(64)}`],
    ])('invalid digest from publish: %s', (_, image) => {
      // The list holds a version with exactly that value, so the check of the list cannot
      // stand in for the check of the digest.
      const listed = versions(41, { 40: ['latest', `sha-${SHA}`] });
      listed[40].name = image.slice(image.lastIndexOf('@') + 1);
      const run = prune({ image, ...listFile(listed) });
      expectSkipped(run);
      expect(run.deleteCalls).toEqual([]);
    });

    it('the digest just published is not in the list (after retries, without real waiting)', () => {
      const run = prune({ image: `${REPO_REF}@${digestOf(999)}`, ...listFile(V41) });
      expectSkipped(run);
      expect(run.deleteCalls).toEqual([]);
      expect(run.warnings.some((w) => w.includes(digestOf(999)))).toBe(true);
    });

    it.each([
      ['403', { list: ['fail 1 Resource not accessible by integration (HTTP 403)'] }],
      ['404', { list: ['fail 1 Not Found (HTTP 404)'] }],
      ['broken JSON', { list: ['ok broken.json'], files: { 'broken.json': '[{"id": 7000, "name": ' } }],
      [
        'an object instead of a list',
        { list: ['ok object.json'], files: { 'object.json': '{"message": "Not Found"}' } },
      ],
    ])('the version list cannot be read: %s', (_, plans) => {
      const run = prune({ image: `${REPO_REF}@${digest}`, ...plans });
      expectSkipped(run);
      expect(run.deleteCalls).toEqual([]);
    });

    it.each([
      ['the lookup fails', ['fail 1 Not Found (HTTP 404)']],
      ['an unknown type', ['text Bot']],
    ])('owner type: %s', (_, owner) => {
      const run = prune({ image: `${REPO_REF}@${digest}`, owner, ...listFile(V41) });
      expectSkipped(run);
      expect(run.deleteCalls).toEqual([]);
    });

    it('every DELETE answers 403: warnings, exit 0, gives up after a few attempts', () => {
      const run = prune({
        image: `${REPO_REF}@${digest}`,
        delete: ['fail 1 Resource not accessible by integration (HTTP 403)'],
        ...listFile(V41),
      });
      expectSkipped(run);
      expect(run.warnings.some((w) => w.includes('HTTP 403'))).toBe(true);
      expect(run.deleteCalls.length).toBeGreaterThan(0);
      expect(run.deleteCalls.length).toBeLessThanOrEqual(3);
    });

    it('an unexpected error of the script (a malformed version) is caught as well', () => {
      const broken = versions(41, { 40: ['latest', `sha-${SHA}`] });
      broken[0].metadata = 'broken';
      const run = prune({ image: `${REPO_REF}@${broken[40].name}`, ...listFile(broken) });
      expectSkipped(run);
      expect(run.deleteCalls).toEqual([]);
    });
  });
});
