// Live-site check of the deploy job (runner, stubs and the list of the test files by topic in
// pipeline-live-check.ts): errors on /version.txt are retried, the ::error:: reports the last
// attempt, /version.txt is requested only after /healthz and / passed, and its body is shown only
// short and sanitized (6b5ac71).
import { describe, expect, it } from 'vitest';
import {
  ATTEMPTS,
  attempts,
  CHECK_LIMIT,
  curlArgs,
  describeRun,
  expectFailed,
  expectPassed,
  HEALTHZ,
  HSTS,
  OLD,
  ORDER,
  ROOT_URL,
  runCheck,
  urlOf,
  VERSION,
} from './pipeline-live-check';

describe('deploy job: the live-site check waits for the certificate and keeps TLS verification on', CHECK_LIMIT, () => {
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
});
