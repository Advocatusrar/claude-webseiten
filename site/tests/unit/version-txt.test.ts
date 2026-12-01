// /version.txt names the Git commit of the image (docs/ci-cd.md, "Version der ausgelieferten
// Seite"): the image job passes github.sha as build argument GIT_COMMIT, the Dockerfile writes
// dist/version.txt after the Astro build and runs check-site on it (point h), and nginx serves
// it with Cache-Control: no-cache. check-site always checks the dist/ next to its own
// directory, so it runs as a copy in a temporary project (scripts/check-site.mjs, adresse.mjs
// and a minimal dist/). The RUN step of the Dockerfile runs in such a project with "sh -c", the
// form docker build uses, but with the sh of the test machine (dash on Debian and Ubuntu, other
// shells elsewhere), not with BusyBox ash of the build image (node:*-alpine). It checks the
// logic of the command, not ash-specific behaviour.
import { spawnSync } from 'node:child_process';
import {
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
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { interpolate, parseYaml, type YamlValue } from './pipeline-hilfen';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const read = (path: string): string => readFileSync(join(ROOT, path), 'utf8');

// Synthetic values.
const COMMIT = '4e1243bd22c66e76c2ba9eddc1f91394e57f9f83';
const OTHER = '0123456789abcdef0123456789abcdef01234567';
const ADDRESS = 'https://www.seite.test';

// ---------------------------------------------------------------------------------------
// Temporary project with a copy of check-site

type Files = Record<string, string>;
type Env = Record<string, string | undefined>;

interface Run {
  status: number | null;
  stdout: string;
  stderr: string;
  /** Content of dist/version.txt after the run, null if there is none. */
  version: string | null;
}

/**
 * A dist/ that passes check-site, also with CHECK_LIVE=1: one German page (outside en/, so
 * check-site (c) wants lang="de-DE"), llms.txt, two sitemaps.
 */
function minimalDist(): Files {
  return {
    'index.html':
      '<!doctype html><html lang="de-DE"><head><meta charset="utf-8"><title>Start</title>' +
      '<meta name="description" content="Startseite der Testseite"></head><body><h1>Start</h1></body></html>\n',
    'llms.txt': `# Testseite\n\n- [Start](${ADDRESS}/)\n`,
    'sitemap-index.xml':
      '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      `<sitemap><loc>${ADDRESS}/sitemap-0.xml</loc></sitemap></sitemapindex>\n`,
    'sitemap-0.xml':
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      `<url><loc>${ADDRESS}/</loc></url></urlset>\n`,
  };
}

/**
 * Runs a command in a fresh temporary project and removes it afterwards. The environment holds
 * only PATH, HOME, LANG, SITE_URL and what the test gives, never CHECK_LIVE or GIT_COMMIT
 * from outside; node is the one running the tests.
 */
function inProject(dist: Files, command: string, args: string[], env: Env): Run {
  const dir = mkdtempSync(join(tmpdir(), 'version-txt-'));
  try {
    mkdirSync(join(dir, 'scripts'));
    copyFileSync(join(ROOT, 'site/scripts/check-site.mjs'), join(dir, 'scripts/check-site.mjs'));
    copyFileSync(join(ROOT, 'site/adresse.mjs'), join(dir, 'adresse.mjs'));
    for (const [name, content] of Object.entries(dist)) {
      const file = join(dir, 'dist', name);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, content);
    }
    const environment: Record<string, string> = {
      PATH: [dirname(process.execPath), process.env.PATH ?? '/usr/bin:/bin'].join(delimiter),
      HOME: dir,
      LANG: 'C.UTF-8',
      SITE_URL: ADDRESS,
    };
    for (const [name, value] of Object.entries(env)) if (value !== undefined) environment[name] = value;
    const result = spawnSync(command, args, { cwd: dir, env: environment, encoding: 'utf8', timeout: 30_000 });
    if (result.error) throw result.error;
    const version = join(dir, 'dist/version.txt');
    return {
      status: result.status,
      stdout: result.stdout,
      stderr: result.stderr,
      version: existsSync(version) ? readFileSync(version, 'utf8') : null,
    };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** check-site on the minimal dist/, with version.txt as given (undefined: no file). */
function checkSite(version: string | undefined, env: Env = {}, dist = minimalDist()): Run {
  const files = version === undefined ? dist : { ...dist, 'version.txt': version };
  return inProject(files, process.execPath, ['scripts/check-site.mjs'], env);
}

const describeRun = (run: Run): string => `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}`;

/** check-site checked the temporary dist/ (one page) and found no error, none about version.txt. */
function expectPasses(run: Run): void {
  expect(run.status, describeRun(run)).toBe(0);
  expect(run.stdout, describeRun(run)).toContain('check-site: 1 HTML-Seiten');
  expect(run.stdout, describeRun(run)).toContain('Keine Fehler gefunden');
  expect(run.stderr, describeRun(run)).not.toContain('version.txt');
}

/** Exactly one error, and it is about version.txt (optionally with the given detail). */
function expectVersionError(run: Run, detail?: RegExp): void {
  expect(run.status, describeRun(run)).toBe(1);
  expect(run.stdout, describeRun(run)).toContain('check-site: 1 HTML-Seiten');
  expect(run.stderr, describeRun(run)).toMatch(/^1 Fehler:$/m);
  const errors = run.stderr.split('\n').filter((line) => line.includes('✗'));
  expect(errors, describeRun(run)).toHaveLength(1);
  expect(errors[0]).toMatch(/✗ version\.txt: /);
  if (detail) expect(errors[0]).toMatch(detail);
}

// ---------------------------------------------------------------------------------------
// check-site (h)

describe('check-site (h): version.txt', () => {
  it('the temporary project passes with CHECK_LIVE=1, and check-site really checks it', () => {
    expectPasses(checkSite(`${COMMIT}\n`, { CHECK_LIVE: '1', GIT_COMMIT: COMMIT }));
    const broken = minimalDist();
    broken['index.html'] = broken['index.html'].replace('<h1>', '<a href="/fehlt/">x</a><h1>');
    const run = checkSite(`${COMMIT}\n`, { CHECK_LIVE: '1', GIT_COMMIT: COMMIT }, broken);
    expect(run.status, describeRun(run)).toBe(1);
    expect(run.stderr).toMatch(/✗ index\.html: Link "\/fehlt\/"/);
  });

  it.each([
    ['without CHECK_LIVE', {}],
    ['with CHECK_LIVE=0 (image of a pull request)', { CHECK_LIVE: '0' }],
    ['with an empty GIT_COMMIT (docker build without the build argument)', { CHECK_LIVE: '0', GIT_COMMIT: '' }],
  ])('missing %s: no error (local build)', (_, env) => {
    expectPasses(checkSite(undefined, env));
  });

  it.each([
    ['without GIT_COMMIT', { CHECK_LIVE: '1' }],
    ['with GIT_COMMIT', { CHECK_LIVE: '1', GIT_COMMIT: COMMIT }],
    ['with an empty GIT_COMMIT', { CHECK_LIVE: '1', GIT_COMMIT: '' }],
  ])('missing with CHECK_LIVE=1 %s: error (a release image must name its commit)', (_, env) => {
    expectVersionError(checkSite(undefined, env), /fehlt/);
  });

  it.each([
    ['without CHECK_LIVE and GIT_COMMIT', COMMIT, {}],
    ['with CHECK_LIVE=1', COMMIT, { CHECK_LIVE: '1' }],
    ['with the same GIT_COMMIT', COMMIT, { GIT_COMMIT: COMMIT }],
    ['with CHECK_LIVE=1 and the same GIT_COMMIT', COMMIT, { CHECK_LIVE: '1', GIT_COMMIT: COMMIT }],
    ['with an empty GIT_COMMIT', COMMIT, { GIT_COMMIT: '' }],
    ['digits and letters a to f only', OTHER, { CHECK_LIVE: '1', GIT_COMMIT: OTHER }],
  ])('valid %s: no error', (_, commit, env) => {
    expectPasses(checkSite(`${commit}\n`, env));
  });

  const MALFORMED: [string, string][] = [
    ['without the line break', COMMIT],
    ['with CRLF', `${COMMIT}\r\n`],
    ['with CR only', `${COMMIT}\r`],
    ['in upper case', `${COMMIT.toUpperCase()}\n`],
    ['with one upper-case letter', `${COMMIT.replace('e', 'E')}\n`],
    ['too short (39 characters)', `${COMMIT.slice(0, 39)}\n`],
    ['as short commit (7 characters)', `${COMMIT.slice(0, 7)}\n`],
    ['too long (41 characters)', `${COMMIT}0\n`],
    ['with SHA-256 length (64 characters)', `${COMMIT}${COMMIT.slice(0, 24)}\n`],
    ['with two lines', `${COMMIT}\n${OTHER}\n`],
    ['with the commit twice on one line', `${COMMIT}${COMMIT}\n`],
    ['with an empty second line', `${COMMIT}\n\n`],
    ['with a leading space', ` ${COMMIT}\n`],
    ['with a trailing space', `${COMMIT} \n`],
    ['with a byte order mark', `\uFEFF${COMMIT}\n`],
    ['with a non-hex letter', `g${COMMIT.slice(1)}\n`],
    ['empty', ''],
    ['only a line break', '\n'],
    ['a placeholder', 'unknown\n'],
  ];

  it.each(MALFORMED)('malformed %s: error without CHECK_LIVE and GIT_COMMIT', (_, content) => {
    expectVersionError(checkSite(content), /40 Zeichen/);
  });

  // The Docker build writes GIT_COMMIT and a line break: a malformed GIT_COMMIT must fail
  // even though file and GIT_COMMIT agree.
  it.each(MALFORMED)('malformed %s: error with CHECK_LIVE=1 and the same GIT_COMMIT', (_, content) => {
    expectVersionError(checkSite(content, { CHECK_LIVE: '1', GIT_COMMIT: content.replace(/\n$/, '') }), /40 Zeichen/);
  });

  it.each([
    ['another commit', OTHER, {}],
    ['another commit, with CHECK_LIVE=1', OTHER, { CHECK_LIVE: '1' }],
    ['the same commit in upper case', COMMIT.toUpperCase(), {}],
    ['the short form of the same commit', COMMIT.slice(0, 7), {}],
    ['the same commit with a line break', `${COMMIT}\n`, {}],
    ['the same commit with a space', ` ${COMMIT}`, {}],
  ])('valid, but GIT_COMMIT is %s: error', (_, gitCommit, env) => {
    expectVersionError(checkSite(`${COMMIT}\n`, { ...env, GIT_COMMIT: gitCommit }), /GIT_COMMIT/);
  });
});

// ---------------------------------------------------------------------------------------
// Sitemaps

describe('version.txt in no sitemap', () => {
  it('check-site rejects a page sitemap that lists version.txt', () => {
    const dist = minimalDist();
    dist['sitemap-0.xml'] = dist['sitemap-0.xml'].replace(
      '</urlset>',
      `<url><loc>${ADDRESS}/version.txt</loc></url></urlset>`,
    );
    const run = checkSite(`${COMMIT}\n`, { CHECK_LIVE: '1', GIT_COMMIT: COMMIT }, dist);
    expect(run.status, describeRun(run)).toBe(1);
    expect(run.stderr).toMatch(/✗ sitemap-0\.xml: <loc> \S+\/version\.txt ist keine HTML-Seite/);
  });

  it('check-site rejects a sitemap index that lists version.txt', () => {
    const dist = minimalDist();
    dist['sitemap-index.xml'] = dist['sitemap-index.xml'].replace(
      '</sitemapindex>',
      `<sitemap><loc>${ADDRESS}/version.txt</loc></sitemap></sitemapindex>`,
    );
    const run = checkSite(`${COMMIT}\n`, { CHECK_LIVE: '1', GIT_COMMIT: COMMIT }, dist);
    expect(run.status, describeRun(run)).toBe(1);
    expect(run.stderr).toMatch(/✗ sitemap-index\.xml: <loc> \S+\/version\.txt ist keine Sitemap/);
  });
});

// ---------------------------------------------------------------------------------------
// Dockerfile

interface Instruction {
  keyword: string;
  args: string;
  /** Index of the stage (0 for the first FROM). */
  stage: number;
}

/** Instructions of site/Dockerfile like docker reads them: continuations joined, comments dropped. */
function dockerfile(): Instruction[] {
  const instructions: Instruction[] = [];
  let stage = -1;
  let current = '';
  for (const line of read('site/Dockerfile').split(/\r?\n/)) {
    if (/^\s*#/.test(line) || (current === '' && line.trim() === '')) continue;
    if (line.endsWith('\\')) {
      current += line.slice(0, -1);
      continue;
    }
    current += line;
    const found = /^\s*([A-Za-z]+)\s+([\s\S]*)$/.exec(current);
    if (!found) throw new Error(`unexpected Dockerfile instruction: ${current}`);
    const keyword = found[1].toUpperCase();
    if (keyword === 'FROM') stage += 1;
    if (keyword === 'SHELL' || keyword === 'ONBUILD') throw new Error(`${keyword} is not modelled by this test`);
    instructions.push({ keyword, args: found[2].trim(), stage });
    current = '';
  }
  if (current !== '') throw new Error('Dockerfile ends inside a continuation');
  return instructions;
}

/** The build stage (FROM ... AS build) with the positions this test needs. */
function buildStage() {
  const all = dockerfile();
  const from = all.filter((i) => i.keyword === 'FROM' && /\sAS\s+build$/i.test(i.args));
  expect(from).toHaveLength(1);
  const stage = all.filter((i) => i.stage === from[0].stage);
  const indexOf = (match: (i: Instruction) => boolean): number => {
    const found = stage.map((i, n) => (match(i) ? n : -1)).filter((n) => n !== -1);
    expect(found).toHaveLength(1);
    return found[0];
  };
  const astroBuild = indexOf((i) => i.keyword === 'RUN' && /\bastro\s+build\b/.test(i.args));
  const checkSite = indexOf((i) => i.keyword === 'RUN' && /\bscripts\/check-site\.mjs\b/.test(i.args));
  const gitCommit = indexOf((i) => (i.keyword === 'ARG' || i.keyword === 'ENV') && /\bGIT_COMMIT\b/.test(i.args));
  return { stage, astroBuild, checkSite, gitCommit };
}

/**
 * Runs the RUN instruction with check-site in the temporary project with "sh -c" like docker
 * build, but with the sh of the test machine (e.g. dash), not BusyBox ash of the alpine image.
 */
function runDockerStep(gitCommit: string, checkLive: string, dist = minimalDist()): Run {
  const { stage, checkSite } = buildStage();
  // ARG GIT_COMMIT= is set (possibly empty) in every RUN after it; CHECK_LIVE comes from ENV.
  return inProject(dist, 'sh', ['-c', stage[checkSite].args], {
    GIT_COMMIT: gitCommit,
    CHECK_LIVE: checkLive,
    BASE_PATH: '/',
  });
}

describe('local build: no version.txt', () => {
  // public/version.txt or a route src/pages/version.txt.ts would become /version.txt in every
  // build, also without GIT_COMMIT; locally /version.txt must answer 404.
  it('neither public/ nor src/pages/ makes a /version.txt, so only the Docker build writes one', () => {
    const found = ['site/public', 'site/src/pages'].flatMap((dir) =>
      readdirSync(join(ROOT, dir))
        .filter((name) => /^version\.txt(\.[a-z]+)?$/.test(name))
        .map((name) => `${dir}/${name}`),
    );
    expect(found).toEqual([]);
  });
});

describe('Dockerfile: GIT_COMMIT and dist/version.txt', () => {
  it('RUN npx astro build stays alone in its RUN, so the build layer does not depend on the commit', () => {
    const { stage, astroBuild } = buildStage();
    expect(stage[astroBuild].args).toBe('npx astro build');
  });

  it('declares ARG GIT_COMMIT once, empty by default, after RUN npx astro build and before check-site', () => {
    const { stage, astroBuild, checkSite, gitCommit } = buildStage();
    expect(stage[gitCommit].keyword).toBe('ARG');
    expect(stage[gitCommit].args).toMatch(/^GIT_COMMIT(=|=""|='')?$/);
    expect(gitCommit).toBeGreaterThan(astroBuild);
    expect(gitCommit).toBeLessThan(checkSite);
    // Nothing before the Astro build depends on the commit (cache of the build layer).
    expect(stage.slice(0, astroBuild + 1).filter((i) => /GIT_COMMIT/.test(i.args))).toEqual([]);
  });

  it('writes dist/version.txt in the RUN of check-site, before check-site, and nowhere else', () => {
    const { stage, checkSite } = buildStage();
    const run = stage[checkSite].args;
    const write = run.indexOf('dist/version.txt');
    expect(write, run).toBeGreaterThanOrEqual(0);
    expect(write, run).toBeLessThan(run.indexOf('scripts/check-site.mjs'));
    expect(dockerfile().filter((i) => i.args.includes('version.txt'))).toHaveLength(1);
  });

  it('leaves the CHECK_LIVE lines as they were, before check-site', () => {
    const { stage, checkSite } = buildStage();
    const lines = stage.map((i) => `${i.keyword} ${i.args}`);
    const checkLive = lines.filter((line) => line.includes('CHECK_LIVE'));
    expect(checkLive).toEqual([
      'ARG CHECK_LIVE=0',
      'ENV SITE_URL=$SITE_URL BASE_PATH=$BASE_PATH CHECK_LIVE=$CHECK_LIVE',
    ]);
    expect(lines.indexOf('ENV SITE_URL=$SITE_URL BASE_PATH=$BASE_PATH CHECK_LIVE=$CHECK_LIVE')).toBeLessThan(checkSite);
    expect(dockerfile().filter((i) => i.stage !== stage[0].stage && i.args.includes('CHECK_LIVE'))).toEqual([]);
  });

  it('RUN with a commit: version.txt is the commit and a line break, check-site passes', () => {
    for (const checkLive of ['0', '1']) {
      const run = runDockerStep(COMMIT, checkLive);
      expect(run.status, describeRun(run)).toBe(0);
      expect(run.version).toBe(`${COMMIT}\n`);
      expect(run.stdout, describeRun(run)).toContain('Keine Fehler gefunden');
    }
  });

  it('RUN without a commit and CHECK_LIVE=0: no version.txt, and check-site still runs and passes', () => {
    const run = runDockerStep('', '0');
    expect(run.status, describeRun(run)).toBe(0);
    expect(run.version).toBeNull();
    expect(run.stdout, describeRun(run)).toContain('check-site: 1 HTML-Seiten');
  });

  it('RUN without a commit and CHECK_LIVE=1: the build fails because version.txt is missing', () => {
    const run = runDockerStep('', '1');
    expect(run.status, describeRun(run)).not.toBe(0);
    expect(run.version).toBeNull();
    expect(run.stderr).toMatch(/✗ version\.txt: .*fehlt/);
  });

  it.each([
    ['in upper case', COMMIT.toUpperCase()],
    ['as short commit', COMMIT.slice(0, 7)],
    ['with a trailing space', `${COMMIT} `],
  ])('RUN with a commit %s: the build fails', (_, gitCommit) => {
    for (const checkLive of ['0', '1']) {
      const run = runDockerStep(gitCommit, checkLive);
      expect(run.status, describeRun(run)).not.toBe(0);
      expect(run.stderr).toMatch(/✗ version\.txt: /);
    }
  });

  it('RUN fails when check-site fails for another reason, also with a valid commit', () => {
    const dist = minimalDist();
    delete dist['llms.txt'];
    const run = runDockerStep(COMMIT, '0', dist);
    expect(run.status, describeRun(run)).not.toBe(0);
    expect(run.stderr).toMatch(/✗ llms\.txt: llms\.txt fehlt/);
  });
});

// ---------------------------------------------------------------------------------------
// Workflow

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

const WORKFLOW = '.github/workflows/ci-cd.yml';
const workflow = map(parseYaml(read(WORKFLOW)), 'workflow');
const jobs = map(workflow.jobs, 'jobs');
const steps = (name: string): YamlMap[] =>
  list(map(jobs[name], `jobs.${name}`).steps, `jobs.${name}.steps`).map((s, i) => map(s, `jobs.${name}.steps[${i}]`));

function buildWith(): YamlMap {
  const builds = steps('image').filter((s) => String(s.uses ?? '').startsWith('docker/build-push-action@'));
  expect(builds).toHaveLength(1);
  return map(builds[0].with, 'image build step with');
}

const lines = (value: string): string[] =>
  value
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');

/** Lines of the workflow without comments. */
const workflowLines = (): string[] =>
  read(WORKFLOW)
    .split('\n')
    .filter((line) => !line.trim().startsWith('#'));

/** Every key in the parsed workflow with the given name, as paths. */
function keysNamed(value: YamlValue, name: string, path = 'workflow'): string[] {
  if (value === null || typeof value === 'string') return [];
  if (Array.isArray(value)) return value.flatMap((v, i) => keysNamed(v, name, `${path}[${i}]`));
  return Object.entries(value).flatMap(([k, v]) => [
    ...(k === name ? [`${path}.${k}`] : []),
    ...keysNamed(v, name, `${path}.${k}`),
  ]);
}

describe('workflow: GIT_COMMIT build argument', () => {
  it('the image build gets exactly one GIT_COMMIT, and it is ${{ github.sha }}', () => {
    const args = lines(text(buildWith()['build-args'], 'build-args'));
    const gitCommit = args.filter((line) => /^GIT_COMMIT\s*=/.test(line));
    expect(gitCommit).toEqual(['GIT_COMMIT=${{ github.sha }}']);
    const value = gitCommit[0].slice('GIT_COMMIT='.length);
    expect(interpolate(value, { github: { sha: COMMIT }, vars: {} })).toBe(COMMIT);
    // Nowhere else in the workflow (no second build argument, no env that could differ).
    expect(workflowLines().filter((line) => line.includes('GIT_COMMIT'))).toHaveLength(1);
  });

  it('GIT_COMMIT is the same value as the revision label of the image', () => {
    const labels = lines(text(buildWith().labels, 'labels'));
    expect(labels).toContain('org.opencontainers.image.revision=${{ github.sha }}');
  });

  it('leaves the CHECK_LIVE build argument as it was', () => {
    const args = lines(text(buildWith()['build-args'], 'build-args'));
    expect(args.filter((line) => line.includes('CHECK_LIVE'))).toEqual([
      "CHECK_LIVE=${{ env.RELEASE == 'true' && '1' || '0' }}",
    ]);
    expect(workflowLines().filter((line) => line.includes('CHECK_LIVE'))).toHaveLength(1);
  });

  it('the browser tests against the image see the same commit as GITHUB_SHA: nothing overrides it', () => {
    expect(map(jobs.e2e, 'jobs.e2e').needs).toBe('image');
    expect(keysNamed(workflow, 'GITHUB_SHA')).toEqual([]);
    expect(keysNamed(workflow, 'E2E_COMMIT')).toEqual([]);
  });
});

// ---------------------------------------------------------------------------------------
// nginx

/**
 * Value of $cache_control for a URI, evaluated like nginx evaluates "map $uri $cache_control":
 * exact strings first, then the regular expressions (~ case-sensitive, ~* not) in their
 * order, otherwise default.
 */
function cacheControl(uri: string): string {
  const conf = read('site/docker/nginx.conf');
  const block = /^map \$uri \$cache_control \{\n([\s\S]*?)^\}/m.exec(conf);
  if (!block) throw new Error('map $uri $cache_control not found in site/docker/nginx.conf');
  const entries = block[1]
    .split('\n')
    .filter((line) => line.trim() !== '' && !line.trim().startsWith('#'))
    .map((line) => {
      const found = /^\s*(\S+)\s+"([^"]*)";\s*$/.exec(line);
      if (!found) throw new Error(`map entry not modelled by this test: ${line}`);
      return { key: found[1], value: found[2] };
    });
  const exact = entries.find((e) => e.key !== 'default' && !e.key.startsWith('~') && e.key === uri);
  if (exact) return exact.value;
  for (const e of entries.filter((e) => e.key.startsWith('~'))) {
    const pattern = e.key.startsWith('~*') ? new RegExp(e.key.slice(2), 'i') : new RegExp(e.key.slice(1));
    if (pattern.test(uri)) return e.value;
  }
  const fallback = entries.find((e) => e.key === 'default');
  if (!fallback) throw new Error('map $uri $cache_control has no default');
  return fallback.value;
}

describe('nginx: Cache-Control of /version.txt', () => {
  it('the map reader agrees with the existing caching rules', () => {
    expect(cacheControl('/healthz')).toBe('no-store');
    expect(cacheControl('/_astro/index.abc123.css')).toBe('public, max-age=31536000, immutable');
    expect(cacheControl('/')).toBe('no-cache');
    expect(cacheControl('/blog/feuerstahl/')).toBe('no-cache');
    expect(cacheControl('/404.html')).toBe('no-cache');
    expect(cacheControl('/llms.txt')).toBe('public, max-age=3600');
  });

  it('/version.txt is revalidated on every request (no-cache), as the operator decided', () => {
    expect(cacheControl('/version.txt')).toBe('no-cache');
  });

  it('the header comes from the map, also on error responses', () => {
    expect(read('site/docker/nginx.conf')).toMatch(/^\s*add_header Cache-Control \$cache_control always;$/m);
  });
});
