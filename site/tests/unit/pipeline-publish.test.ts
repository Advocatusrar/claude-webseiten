// Publish job of the pipeline (.github/workflows/ci-cd.yml): the push step runs in bash with a
// stubbed docker (pipeline-docker-stub.sh), so nothing reaches a registry. Its output image is the
// pushed ghcr.io digest, which deploy hands to the server and deploy/deploy.sh accepts. Helpers
// shared with the other pipeline tests are in pipeline-workflow.ts.
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  BASE,
  job,
  map,
  read,
  shellOf,
  spawnBudget,
  stepContext,
  steps,
  text,
  type YamlMap,
} from './pipeline-workflow';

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
