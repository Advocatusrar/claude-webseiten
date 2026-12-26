// Live-site check of the deploy job (runner, stubs and the list of the test files by topic in
// pipeline-live-check.ts): /version.txt must be exactly GITHUB_SHA of the run plus a newline
// (6b5ac71); every other content fails each attempt and is named in the ::error::.
import { describe, expect, it } from 'vitest';
import { job, map, workflow } from './pipeline-workflow';
import {
  attempts,
  CHECK_LIMIT,
  checkStep,
  describeRun,
  expectFailed,
  expectPassed,
  HSTS,
  OLD,
  ORDER,
  runCheck,
  SHA,
  SITE,
  VERSION,
} from './pipeline-live-check';

describe('deploy job: the live-site check waits for the certificate and keeps TLS verification on', CHECK_LIMIT, () => {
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
