// Live-site check of the deploy job (runner, stubs and the list of the test files by topic in
// pipeline-live-check.ts): order of the requests, TLS verification, retries after curl errors,
// strict-transport-security on /, SITE_URL with a trailing slash, the temporary directory and the
// time limits.
import { describe, expect, it } from 'vitest';
import { runs, type YamlValue } from './pipeline-hilfen';
import { BASE, job, map, optionalText, read, stepContext, steps, SUCCEEDED, text, workflow } from './pipeline-workflow';
import {
  ATTEMPTS,
  attempts,
  CHECK_LIMIT,
  checkStep,
  CURL_TRUST_ENV,
  curlArgs,
  describeRun,
  errors,
  expectFailed,
  expectPassed,
  HEALTHZ,
  HSTS,
  OLD,
  ORDER,
  ROOT_URL,
  runCheck,
  SITE,
  sleeps,
  urlOf,
  VERSION,
} from './pipeline-live-check';

describe('deploy job: the live-site check waits for the certificate and keeps TLS verification on', CHECK_LIMIT, () => {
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
});
