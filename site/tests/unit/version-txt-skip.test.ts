// When the /version.txt browser tests (tests/e2e/server.spec.ts) may skip
// (tests/e2e/version-txt.ts): locally against an image built without --build-arg GIT_COMMIT,
// which answers 404 (docs/ci-cd.md, "Version der ausgelieferten Seite", item "Lokal"), they
// skip with a clear reason; in the CI (CI or GITHUB_SHA set) and with an expected commit they
// never skip, whatever the server answers.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { erwarteterCommit, inCi, versionTxtSkipGrund, type Umgebung } from '../e2e/version-txt';

// Synthetic values.
const COMMIT = '4e1243bd22c66e76c2ba9eddc1f91394e57f9f83';
const OTHER = '0123456789abcdef0123456789abcdef01234567';
/** Statuses an image or a broken server can answer for /version.txt. */
const STATUSES = [200, 204, 301, 302, 304, 403, 404, 410, 500, 502, 503];

describe('expected commit and CI detection', () => {
  it('takes E2E_COMMIT before GITHUB_SHA, empty values count as unset', () => {
    expect(erwarteterCommit({})).toBe('');
    expect(erwarteterCommit({ GITHUB_SHA: COMMIT })).toBe(COMMIT);
    expect(erwarteterCommit({ E2E_COMMIT: OTHER, GITHUB_SHA: COMMIT })).toBe(OTHER);
    expect(erwarteterCommit({ E2E_COMMIT: '', GITHUB_SHA: COMMIT })).toBe(COMMIT);
    expect(erwarteterCommit({ E2E_COMMIT: '', GITHUB_SHA: '' })).toBe('');
    expect(erwarteterCommit({ CI: 'true' })).toBe('');
  });

  it('counts as CI with any non-empty CI or GITHUB_SHA, also CI=false or CI=0', () => {
    for (const env of [{ CI: 'true' }, { CI: '1' }, { CI: 'false' }, { CI: '0' }, { GITHUB_SHA: COMMIT }]) {
      expect(inCi(env), JSON.stringify(env)).toBe(true);
    }
    for (const env of [{}, { CI: '' }, { GITHUB_SHA: '' }, { E2E_COMMIT: COMMIT }]) {
      expect(inCi(env), JSON.stringify(env)).toBe(false);
    }
  });
});

describe('skip decision of the /version.txt browser tests', () => {
  const STRICT: [string, Umgebung][] = [
    ['GitHub Actions (CI=true and GITHUB_SHA)', { CI: 'true', GITHUB_SHA: COMMIT }],
    ['CI=true without a commit', { CI: 'true' }],
    ['CI=1', { CI: '1' }],
    ['CI=false (any non-empty value)', { CI: 'false' }],
    ['only GITHUB_SHA', { GITHUB_SHA: COMMIT }],
    ['only E2E_COMMIT (local check of an image with GIT_COMMIT)', { E2E_COMMIT: COMMIT }],
    ['E2E_COMMIT and an empty CI', { CI: '', E2E_COMMIT: COMMIT }],
  ];

  it.each(STRICT)('never skips with %s, whatever the server answers', (_name, env) => {
    for (const status of STATUSES) expect(versionTxtSkipGrund(env, status), `HTTP ${status}`).toBeUndefined();
  });

  it.each([
    ['nothing set', {}],
    ['all three empty', { CI: '', GITHUB_SHA: '', E2E_COMMIT: '' }],
  ])('skips locally (%s) exactly when the server answers 404', (_name, env: Umgebung) => {
    for (const status of STATUSES.filter((s) => s !== 404)) {
      expect(versionTxtSkipGrund(env, status), `HTTP ${status}`).toBeUndefined();
    }
    expect(versionTxtSkipGrund(env, 404)).toEqual(expect.any(String));
  });

  it('gives a clear reason: the 404, the missing commit and how to check it', () => {
    const grund = versionTxtSkipGrund({}, 404) ?? '';
    expect(grund).toContain('404');
    for (const name of ['CI', 'GITHUB_SHA', 'E2E_COMMIT', 'GIT_COMMIT', 'docs/ci-cd.md']) expect(grund).toContain(name);
    expect(grund.length).toBeLessThan(400);
  });
});

describe('server.spec.ts takes the decision from versionTxtSkipGrund and nowhere else', () => {
  // A spec that skips on every 404 by itself would skip in the CI too, and a skipped test
  // leaves the job green. The browser run cannot see that, so the wiring is checked here.
  const spec = readFileSync(new URL('../e2e/server.spec.ts', import.meta.url), 'utf8');
  const STRICT_TESTS = [
    'serves the full commit of the image as /version.txt',
    'revalidates /version.txt on every request',
  ];
  const GET_VERSION = /request\s*\.\s*get\(\s*(['"`])\/?version\.txt\1/g;
  const SKIP_LIKE = /\btest\s*(\.\s*describe\s*)?\.\s*(skip|fixme|fail|only)\b|\bdescribe\s*\.\s*configure\b/g;

  /** Top-level test(...) blocks of the spec by title. */
  function testBlocks(): Map<string, string> {
    const blocks = new Map<string, string>();
    for (const part of spec.split(/\n(?=test\()/).slice(1)) {
      const title = /^test\((['"`])(.*?)\1/.exec(part);
      if (title) blocks.set(title[2], part);
    }
    return blocks;
  }

  function helperBlock(): string {
    const found = /\nasync function versionTxt\([\s\S]*?\n\}\n/.exec(spec);
    expect(found, 'async function versionTxt(...) in server.spec.ts').not.toBeNull();
    return found![0];
  }

  it('the helper skips exactly when versionTxtSkipGrund gives a reason, and is the only direct GET of /version.txt', () => {
    const helper = helperBlock();
    expect(helper).toMatch(
      /const grund = versionTxtSkipGrund\(process\.env, antwort\.status\(\)\);\s*test\.skip\(grund !== undefined, grund\);/,
    );
    expect(helper.match(SKIP_LIKE)).toHaveLength(1);
    expect(helper.match(GET_VERSION)).toHaveLength(1);
    expect(spec.match(GET_VERSION)).toHaveLength(1);
  });

  it.each(STRICT_TESTS)('"%s" fetches /version.txt through the helper and never skips by itself', (title) => {
    const block = testBlocks().get(title);
    expect(block, `test '${title}' in server.spec.ts`).toBeDefined();
    expect(block).toContain('await versionTxt(request)');
    expect(block!.match(SKIP_LIKE)).toBeNull();
  });

  it('the commit test requires an expected commit in the CI, before anything can skip', () => {
    const block = testBlocks().get(STRICT_TESTS[0]) ?? '';
    const guard = block.search(/if \(inCi\(process\.env\)\) expect\(commit\b[^;]*\)\.not\.toBe\(''\);/);
    expect(guard, block).toBeGreaterThan(-1);
    expect(guard).toBeLessThan(block.indexOf('await versionTxt(request)'));
  });

  it('has no other skip that could hit the /version.txt tests: only E2E_BASE_URL, the asset test and the helper', () => {
    const calls = [...spec.matchAll(/\btest\s*\.\s*skip\s*\([^\n]*\);/g)].map((m) => m[0]);
    expect(calls).toEqual([
      "test.skip(!process.env.E2E_BASE_URL, 'nur gegen den Webserver im Docker-Image');",
      "test.skip(!asset, 'keine Assets unter /_astro/');",
      'test.skip(grund !== undefined, grund);',
    ]);
    // Also no multi-line skip, fixme, fail, only or describe.configure anywhere.
    expect(spec.match(SKIP_LIKE)).toHaveLength(calls.length);
    expect(testBlocks().get('caches fingerprinted assets for a long time and pages not')).toContain(calls[1]);
  });
});
