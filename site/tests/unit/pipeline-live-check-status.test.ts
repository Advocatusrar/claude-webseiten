// Live-site check of the deploy job (runner, stubs and the list of the test files by topic in
// pipeline-live-check.ts): / and /healthz must answer exactly 200, a missing strict-transport-security
// header has its own message, SITE_URL must be an https URL, and the /healthz body is shown only
// short and sanitized (review findings, d96d327).
import { describe, expect, it } from 'vitest';
import {
  CHECK_LIMIT,
  describeRun,
  errors,
  expectFailed,
  expectPassed,
  HEALTHZ,
  HSTS,
  ROOT_URL,
  runCheck,
} from './pipeline-live-check';

describe('deploy job: the live-site check waits for the certificate and keeps TLS verification on', CHECK_LIMIT, () => {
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
});
