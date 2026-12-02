// Lighthouse CI against the built image (operator decisions of 02.12.2026, docs/ci-cd.md,
// section "Lighthouse"): the job in .github/workflows/ci-cd.yml tests the image the image
// job built, is never skipped or continued on error, has read-only permissions, a time
// limit and pinned actions, installs its own lockfile without install scripts, keeps the
// Chrome sandbox and uploads its reports also when it failed; publish (and with it deploy)
// waits for it. tools/lighthouse holds the tool (one exact dependency, registry-only
// lockfile) and lighthouserc.cjs, which is loaded with require as lhci does. The workflow
// and dependabot.yml are read with the YAML reader of pipeline-hilfen.ts. Nothing here needs
// tools/lighthouse/node_modules, so the test also runs in the quality job of the pipeline.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { calledFunctions, parseYaml, runs, stripComment, type ExprContext, type YamlValue } from './pipeline-hilfen';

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

/** Every key and every text value below a YAML node. */
function yamlStrings(value: YamlValue | undefined): string[] {
  if (value === undefined || value === null) return [];
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(yamlStrings);
  return Object.entries(value).flatMap(([key, child]) => [key, ...yamlStrings(child)]);
}

const WORKFLOW_FILE = '.github/workflows/ci-cd.yml';
const workflowSource = read(WORKFLOW_FILE);
const workflow = map(parseYaml(workflowSource), 'workflow');
const jobs = map(workflow.jobs, 'jobs');
const job = (id: string): YamlMap => map(jobs[id], `jobs.${id}`);
const steps = (id: string): YamlMap[] => {
  const value = job(id).steps;
  if (value === undefined || value === null) return [];
  return list(value, `jobs.${id}.steps`).map((step, i) => map(step, `jobs.${id}.steps[${i}]`));
};
const needs = (id: string): string[] => {
  const value = job(id).needs;
  if (value === undefined || value === null) return [];
  if (typeof value === 'string') return [value];
  return list(value, `jobs.${id}.needs`).map((n) => text(n, `jobs.${id}.needs`));
};
const jobIf = (id: string): string | undefined => optionalText(job(id).if, `jobs.${id}.if`);
const envOf = (owner: YamlMap, where: string): YamlMap =>
  owner.env === undefined || owner.env === null ? {} : map(owner.env, `${where}.env`);
/** Removes ./, // and a trailing slash, so two spellings of the same relative path compare equal. */
const cleanPath = (path: string): string => posix.normalize(path).replace(/\/+$/, '');

/** A run step that calls Lighthouse CI itself. */
const LHCI = /(^|[\s;&|(])lhci\s+(autorun|collect)\b/m;
const runsLhci = (step: YamlMap): boolean => typeof step.run === 'string' && LHCI.test(step.run);

/** Id of the job that runs Lighthouse CI; there must be exactly one. */
function lighthouseId(): string {
  const found = Object.keys(jobs).filter((id) => steps(id).some(runsLhci));
  if (found.length !== 1) {
    throw new Error(`expected exactly one job that runs lhci, found: ${found.join(', ') || 'none'}`);
  }
  return found[0];
}

function lhciStep(): { step: YamlMap; index: number } {
  const all = steps(lighthouseId());
  const indices = all.flatMap((step, i) => (runsLhci(step) ? [i] : []));
  expect(indices, 'steps that call lhci').toHaveLength(1);
  return { step: all[indices[0]], index: indices[0] };
}

/** Directory a run step runs in, relative to the workspace: step, job default, workflow default. */
function workingDirectory(id: string, step: YamlMap): string {
  const fromDefaults = (owner: YamlMap, where: string): string | undefined => {
    if (owner.defaults === undefined || owner.defaults === null) return undefined;
    const run = map(owner.defaults, `${where}.defaults`).run;
    if (run === undefined || run === null) return undefined;
    return optionalText(map(run, `${where}.defaults.run`)['working-directory'], `${where}.defaults.run`);
  };
  return cleanPath(
    optionalText(step['working-directory'], `jobs.${id} step working-directory`) ??
      fromDefaults(job(id), `jobs.${id}`) ??
      fromDefaults(workflow, 'workflow') ??
      '.',
  );
}

/** Source lines of a job in ci-cd.yml (from its key to the next job), without comment lines. */
function jobLines(id: string): string[] {
  const lines = workflowSource.split('\n');
  const start = lines.findIndex((line) => line.replace(/\s+#.*$/, '').trimEnd() === `  ${id}:`);
  if (start === -1) throw new Error(`no line "  ${id}:" in ${WORKFLOW_FILE}`);
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^ {0,2}\S/.test(lines[i]) && !lines[i].trim().startsWith('#')) {
      end = i;
      break;
    }
  }
  return lines.slice(start + 1, end).filter((line) => !line.trim().startsWith('#'));
}

/** The workflow without YAML comments (comment lines and trailing comments). */
const workflowCode = (): string =>
  workflowSource
    .split('\n')
    .filter((line) => !line.trim().startsWith('#'))
    .map(stripComment)
    .join('\n');

const PINNED = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(\/[A-Za-z0-9_./-]+)?@[0-9a-f]{40}$/;

// ---------------------------------------------------------------------------------------
// Scenarios for job conditions

const SUCCEEDED = { success: true, failure: false, cancelled: false };
const FAILED = { success: false, failure: true, cancelled: false };
const SKIPPED = { success: false, failure: false, cancelled: false };
const statusOf = (results: string[]): typeof SUCCEEDED => ({
  success: results.every((r) => r === 'success'),
  failure: results.includes('failure'),
  cancelled: results.includes('cancelled'),
});

interface Scenario {
  event: string;
  ref: string;
  actor: string;
  publish?: string;
  deploy?: string;
}

function context(s: Scenario, status = SUCCEEDED): ExprContext {
  const vars: Record<string, string> = {};
  if (s.publish !== undefined) vars.PUBLISH_ENABLED = s.publish;
  if (s.deploy !== undefined) vars.DEPLOY_ENABLED = s.deploy;
  return { github: { event_name: s.event, ref: s.ref, actor: s.actor }, vars, status };
}

/** Release on main with both switches on: publish and deploy run when every need succeeded. */
const RELEASE: Scenario = {
  event: 'push',
  ref: 'refs/heads/main',
  actor: 'maintainer-example',
  publish: 'true',
  deploy: 'true',
};

/** Pull requests (any ref) and runs on main (push, manual start), by people and Dependabot. */
const PR_AND_MAIN: Scenario[] = [];
for (const actor of ['maintainer-example', 'dependabot[bot]'])
  for (const [publish, deploy] of [
    [undefined, undefined],
    ['true', undefined],
    [undefined, 'true'],
    ['true', 'true'],
    ['false', 'false'],
  ]) {
    for (const ref of ['refs/pull/7/merge', 'refs/heads/feature/neuer-artikel', 'refs/heads/main'])
      PR_AND_MAIN.push({ event: 'pull_request', ref, actor, publish, deploy });
    for (const event of ['push', 'workflow_dispatch'])
      PR_AND_MAIN.push({ event, ref: 'refs/heads/main', actor, publish, deploy });
  }

// ---------------------------------------------------------------------------------------
// tools/lighthouse

const TOOL_DIR = 'tools/lighthouse';
const RC_FILE = `${TOOL_DIR}/lighthouserc.cjs`;
const nodeRequire = createRequire(import.meta.url);

type Obj = Record<string, unknown>;

function obj(value: unknown, where: string): Obj {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error(`${where} is not an object`);
  return value as Obj;
}

/** Every key and every string value below a JavaScript value. */
function jsStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(jsStrings);
  if (typeof value === 'object' && value !== null) {
    return Object.entries(value).flatMap(([key, child]) => [key, ...jsStrings(child)]);
  }
  return [];
}

/**
 * Loads lighthouserc.cjs with require, as lhci does, with the given environment variables
 * set (undefined = unset) and restores the environment afterwards.
 */
function loadConfig(env: Record<string, string | undefined>): Obj {
  const file = nodeRequire.resolve(join(ROOT, RC_FILE));
  const saved = Object.keys(env).map((name) => [name, process.env[name]] as const);
  const set = (name: string, value: string | undefined): void => {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  };
  try {
    for (const [name, value] of Object.entries(env)) set(name, value);
    delete nodeRequire.cache[file];
    return obj(nodeRequire(file), 'module.exports of lighthouserc.cjs');
  } finally {
    delete nodeRequire.cache[file];
    for (const [name, value] of saved) set(name, value);
  }
}

/** The variable the lhci step sets to the address of the image (job or step env). */
function baseUrlVariable(): { name: string; value: string } {
  const id = lighthouseId();
  const env = { ...envOf(job(id), `jobs.${id}`), ...envOf(lhciStep().step, 'lhci step') };
  const urls = Object.entries(env).filter(([, value]) => typeof value === 'string' && /^https?:\/\//.test(value));
  expect(
    urls.map(([name]) => name),
    'variables of the lhci step with a URL',
  ).toHaveLength(1);
  return { name: urls[0][0], value: text(urls[0][1], urls[0][0]) };
}

/** The whole config, loaded with the base URL variable of the workflow unset unless given. */
const rawConfig = (baseUrl?: string): Obj => loadConfig({ [baseUrlVariable().name]: baseUrl });
/** ci of the config, loaded with the base URL variable of the workflow unset unless given. */
const ciConfig = (baseUrl?: string): Obj => obj(rawConfig(baseUrl).ci, 'ci');

function urlsOf(ci: Obj): string[] {
  const value = obj(ci.collect, 'ci.collect').url;
  const urls = typeof value === 'string' ? [value] : value;
  if (!Array.isArray(urls) || urls.some((u) => typeof u !== 'string')) throw new Error('ci.collect.url is not text');
  return urls as string[];
}

/** Assertions with "." in keys read as ":", as lhci does. */
function assertionsOf(ci: Obj): Obj {
  const raw = obj(obj(ci.assert, 'ci.assert').assertions, 'ci.assert.assertions');
  return Object.fromEntries(Object.entries(raw).map(([key, value]) => [key.replace(/\./g, ':'), value]));
}

function assertionOf(ci: Obj, key: string): { level: unknown; minScore: unknown } {
  const entry = assertionsOf(ci)[key];
  if (typeof entry === 'string') return { level: entry, minScore: undefined };
  if (!Array.isArray(entry)) throw new Error(`assertion ${key} is missing or not ["level", { options }]`);
  return { level: entry[0], minScore: entry[1] === undefined ? undefined : obj(entry[1], `${key} options`).minScore };
}

/** Host port the lighthouse job publishes the image on (docker run --publish HOST:CONTAINER). */
function publishedPort(): string {
  const all = steps(lighthouseId());
  const ports = all.flatMap((step) =>
    [...String(step.run ?? '').matchAll(/\bdocker\s+run\b[^\n]*?\s(?:--publish|-p)[\s=](?:[\d.]+:)?(\d+):\d+/g)].map(
      (m) => m[1],
    ),
  );
  expect(ports, 'host ports of docker run in the Lighthouse job').toHaveLength(1);
  return ports[0];
}

const LOCAL_ADDRESSES = (port: string): string[] => [`http://127.0.0.1:${port}`, `http://localhost:${port}`];

/** Slugs of published articles: blog files not starting with _, without draft: true. */
function publishedArticles(): string[] {
  const dir = join(ROOT, 'site/src/content/blog');
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.md') && !posix.basename(file).startsWith('_'))
    .flatMap((file) => {
      const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(dir, file), 'utf8'))?.[1];
      if (front === undefined || /^draft:\s*true\s*(#.*)?$/m.test(front)) return [];
      const slug = /^slug:\s*['"]?([^'"\s#]+)/m.exec(front)?.[1];
      return [slug ?? file.replace(/\.md$/, '')];
    });
}

/** Whether src/pages has a page for the path (index.astro in the folder or <path>.astro). */
function pageExists(path: string): boolean {
  const pages = join(ROOT, 'site/src/pages');
  const trimmed = path.replace(/^\/|\/$/g, '');
  return (
    existsSync(join(pages, trimmed, 'index.astro')) || (trimmed !== '' && existsSync(join(pages, `${trimmed}.astro`)))
  );
}

/** The config file without JavaScript comments. */
const configCode = (): string =>
  read(RC_FILE)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .filter((line) => !line.trim().startsWith('//'))
    .join('\n');

/** File names lhci autorun looks for in its working directory (@lhci/utils 0.16.1, src/lighthouserc.js). */
const RC_FILE_NAMES = [
  '.lighthouserc.cjs',
  'lighthouserc.cjs',
  '.lighthouserc.mjs',
  'lighthouserc.mjs',
  '.lighthouserc.js',
  'lighthouserc.js',
  '.lighthouserc.json',
  'lighthouserc.json',
  '.lighthouserc.yml',
  'lighthouserc.yml',
  '.lighthouserc.yaml',
  'lighthouserc.yaml',
];

// ---------------------------------------------------------------------------------------

describe('Lighthouse job in ci-cd.yml', () => {
  it('exactly one job runs Lighthouse CI, in exactly one step', () => {
    expect(lighthouseId()).toBeTruthy();
    expect(lhciStep().index).toBeGreaterThan(-1);
  });

  it('needs the image job', () => {
    expect(needs(lighthouseId())).toContain('image');
  });

  it('tests the built image: downloads the artifact of the image job, loads and starts it, then runs Lighthouse', () => {
    const id = lighthouseId();
    const all = steps(id);
    const upload = steps('image').filter((s) => String(s.uses ?? '').startsWith('actions/upload-artifact@'));
    expect(upload).toHaveLength(1);
    const artifact = text(map(upload[0].with, 'image upload with').name, 'image upload name');
    const download = all.findIndex(
      (s) =>
        String(s.uses ?? '').startsWith('actions/download-artifact@') &&
        s.with !== undefined &&
        map(s.with, 'download with').name === artifact,
    );
    expect(download, `download of the artifact ${artifact}`).toBeGreaterThan(-1);
    // The tar lands where docker load reads it ($IMAGE_TAR of the workflow env).
    const tar = text(map(workflow.env, 'env').IMAGE_TAR, 'env.IMAGE_TAR');
    const downloadPath = text(map(all[download].with, 'download with').path, 'download path');
    expect(posix.join(downloadPath, posix.basename(tar))).toBe(tar);
    const load = all.findIndex((s) => /\bdocker\s+load\b[^\n]*"?\$\{?IMAGE_TAR\b/.test(String(s.run ?? '')));
    const start = all.findIndex((s) => /\bdocker\s+run\b/.test(String(s.run ?? '')));
    expect(load).toBeGreaterThan(download);
    expect(start).toBeGreaterThanOrEqual(load);
    expect(lhciStep().index).toBeGreaterThan(start);
    // Lighthouse is pointed at the port the image is published on.
    expect(LOCAL_ADDRESSES(publishedPort())).toContain(baseUrlVariable().value.replace(/\/+$/, ''));
  });

  it('is never skipped on pull requests or on main: the job and every step up to Lighthouse run', () => {
    const id = lighthouseId();
    const skipped = PR_AND_MAIN.filter((s) => !runs(jobIf(id), context(s)));
    expect(skipped).toEqual([]);
    const { index } = lhciStep();
    for (const [i, step] of steps(id)
      .slice(0, index + 1)
      .entries()) {
      const condition = optionalText(step.if, `jobs.${id}.steps[${i}].if`);
      const off = PR_AND_MAIN.filter((s) => !runs(condition, context(s)));
      expect(off, `jobs.${id}.steps[${i}] with if: ${condition}`).toEqual([]);
    }
  });

  it('has no continue-on-error, neither on the job nor on a step (YAML and line scan)', () => {
    const id = lighthouseId();
    const found: string[] = [];
    if (job(id)['continue-on-error'] !== undefined) found.push(`jobs.${id}`);
    steps(id).forEach((step, i) => {
      if (step['continue-on-error'] !== undefined) found.push(`jobs.${id}.steps[${i}]`);
    });
    expect(found).toEqual([]);
    expect(jobLines(id).filter((line) => /continue-on-error/.test(line))).toEqual([]);
  });

  it('a failing lhci fails the step: lhci is its last command and nothing turns a failure into success', () => {
    const script = text(lhciStep().step.run, 'lhci step run');
    const commands = script
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line !== '' && !line.startsWith('#'));
    const last = commands[commands.length - 1];
    expect(last).toMatch(LHCI);
    // With lhci last, its exit code is the exit code of the step; no ||, &&, ; or pipe after it.
    expect(last).not.toMatch(/\|\||&&|;|\||&\s*$/);
    expect(optionalText(lhciStep().step.shell, 'lhci step shell') ?? 'bash').toMatch(/^bash\b/);
  });

  it('permissions are exactly contents: read', () => {
    expect(job(lighthouseId()).permissions).toEqual({ contents: 'read' });
  });

  it('has a timeout-minutes below the GitHub default of 360', () => {
    const limit = text(job(lighthouseId())['timeout-minutes'], 'timeout-minutes');
    expect(limit).toMatch(/^[1-9]\d*$/);
    expect(Number(limit)).toBeLessThan(360);
  });

  it('every uses: of the job is pinned to a full 40-character commit SHA', () => {
    const id = lighthouseId();
    const refs = [job(id).uses, ...steps(id).map((s) => s.uses)].filter((u) => u !== undefined && u !== null);
    expect(refs.length).toBeGreaterThan(0);
    expect(refs.filter((ref) => !PINNED.test(text(ref, 'uses')))).toEqual([]);
    // The line scan sees the same number: nothing hides in syntax the YAML reader skips.
    expect(jobLines(id).filter((line) => /\buses\s*:/.test(line))).toHaveLength(refs.length);
  });

  it('installs the tool only with npm ci --ignore-scripts in tools/lighthouse, before Lighthouse runs from it', () => {
    const id = lighthouseId();
    const install = /\b(?:npm|pnpm|yarn|bun)\s+(?:ci|install|i|add|update|up)\b|\bnpx\s+(?:-y|--yes)\b/;
    const installs = steps(id).flatMap((step, index) =>
      String(step.run ?? '')
        .split('\n')
        .filter((line) => install.test(line))
        .map((line) => ({ line: line.trim(), index, dir: workingDirectory(id, step) })),
    );
    expect(installs.length).toBeGreaterThan(0);
    for (const found of installs) {
      expect(found.line).toMatch(/^npm\s+ci\b/);
      expect(found.line.split(/\s+/)).toContain('--ignore-scripts');
      expect(found.dir).toBe(TOOL_DIR);
    }
    const { step, index } = lhciStep();
    expect(Math.min(...installs.map((found) => found.index))).toBeLessThan(index);
    // lhci comes from that install: same directory, and npx may never fetch a package.
    expect(workingDirectory(id, step)).toBe(TOOL_DIR);
    for (const m of text(step.run, 'lhci step run').matchAll(/\bnpx\b([^\n]*?)\blhci\b/g)) {
      expect(m[1].split(/\s+/).filter((flag) => flag === '--no' || flag === '--no-install')).toHaveLength(1);
    }
  });

  it('lhci autorun finds the config in its working directory', () => {
    const { step } = lhciStep();
    const dir = workingDirectory(lighthouseId(), step);
    const flag = /--config[=\s]+("?)([^\s"]+)\1/.exec(text(step.run, 'lhci step run'));
    const file = flag ? cleanPath(posix.join(dir, flag[2])) : RC_FILE;
    if (!flag) expect(RC_FILE_NAMES).toContain(posix.basename(RC_FILE));
    expect(file).toBe(RC_FILE);
    expect(posix.dirname(file)).toBe(dir);
    expect(existsSync(join(ROOT, file))).toBe(true);
  });

  it('uploads the reports as an artifact also when Lighthouse failed, from the directory the config writes to', () => {
    const id = lighthouseId();
    const all = steps(id);
    const { step: lhci, index } = lhciStep();
    const uploads = all
      .map((step, i) => ({ step, i }))
      .filter(({ step }) => String(step.uses ?? '').startsWith('actions/upload-artifact@'));
    expect(uploads).toHaveLength(1);
    const { step, i } = uploads[0];
    expect(i).toBeGreaterThan(index);
    const condition = optionalText(step.if, 'report upload if');
    expect(condition, 'the upload needs an if with !cancelled() or always()').toBeDefined();
    expect(calledFunctions(condition ?? '').some((f) => f === 'always' || f === 'cancelled')).toBe(true);
    for (const status of [FAILED, SUCCEEDED]) {
      expect(runs(condition, { github: {}, vars: {}, status }), JSON.stringify(status)).toBe(true);
    }
    const outputDir = obj(ciConfig().upload, 'ci.upload').outputDir;
    expect(typeof outputDir).toBe('string');
    const reports = cleanPath(posix.join(workingDirectory(id, lhci), outputDir as string));
    const paths = text(map(step.with, 'report upload with').path, 'report upload path')
      .split('\n')
      .map((p) => p.trim())
      .filter((p) => p !== '')
      .map(cleanPath);
    expect(paths).toContain(reports);
  });

  it('never uses --no-sandbox: not in the job, the workflow env or the Lighthouse config', () => {
    const id = lighthouseId();
    const sandboxOff = /no-?sandbox/i;
    expect(yamlStrings(job(id)).filter((s) => sandboxOff.test(s))).toEqual([]);
    expect(yamlStrings(workflow.env).filter((s) => sandboxOff.test(s))).toEqual([]);
    expect(jsStrings(rawConfig()).filter((s) => sandboxOff.test(s))).toEqual([]);
    expect(configCode()).not.toMatch(sandboxOff);
  });

  it('gets no secret and no token', () => {
    const id = lighthouseId();
    expect(yamlStrings(job(id)).filter((s) => /\bsecrets\.|\bgithub\.token\b|GITHUB_TOKEN|LHCI_/i.test(s))).toEqual([]);
  });
});

describe('publish and deploy wait for Lighthouse', () => {
  it('publish needs the Lighthouse job and still quality, e2e, e2e-result and scan', () => {
    expect(needs('publish')).toEqual(expect.arrayContaining(['quality', 'e2e', 'e2e-result', 'scan', lighthouseId()]));
  });

  it.each(['failure', 'cancelled', 'skipped'])(
    'a release neither publishes nor deploys when the Lighthouse job has the result %s',
    (result) => {
      const id = lighthouseId();
      const all = needs('publish');
      expect(all).toContain(id);
      expect(runs(jobIf('publish'), context(RELEASE, statusOf(all.map(() => 'success'))))).toBe(true);
      const status = statusOf(all.map((need) => (need === id ? result : 'success')));
      expect(runs(jobIf('publish'), context(RELEASE, status))).toBe(false);
      // publish skipped: deploy needs publish and is skipped as well.
      expect(needs('deploy')).toContain('publish');
      expect(runs(jobIf('deploy'), context(RELEASE, SKIPPED))).toBe(false);
    },
  );
});

describe('tools/lighthouse/package.json and package-lock.json', () => {
  const pkg = (): Obj => obj(JSON.parse(read(`${TOOL_DIR}/package.json`)), 'package.json');
  const lock = (): Obj => obj(JSON.parse(read(`${TOOL_DIR}/package-lock.json`)), 'package-lock.json');

  it('is private and has @lhci/cli as its only dependency, at an exact version', () => {
    const p = pkg();
    expect(p.private).toBe(true);
    const deps = obj(p.dependencies, 'dependencies');
    expect(Object.keys(deps)).toEqual(['@lhci/cli']);
    for (const field of ['devDependencies', 'optionalDependencies', 'peerDependencies', 'bundleDependencies']) {
      expect(p[field], field).toBeUndefined();
    }
    expect(p.bundledDependencies).toBeUndefined();
    expect(deps['@lhci/cli']).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('the lockfile matches package.json and pins exactly that version of @lhci/cli', () => {
    const l = lock();
    expect(Number(l.lockfileVersion)).toBeGreaterThanOrEqual(2);
    const packages = obj(l.packages, 'packages');
    const root = obj(packages[''], 'packages[""]');
    expect(root.dependencies).toEqual(pkg().dependencies);
    expect(root.devDependencies).toBeUndefined();
    expect(obj(packages['node_modules/@lhci/cli'], '@lhci/cli').version).toBe(
      obj(pkg().dependencies, 'dependencies')['@lhci/cli'],
    );
  });

  it('every package comes from https://registry.npmjs.org/ with an integrity hash, none has an install script', () => {
    const packages = Object.entries(obj(lock().packages, 'packages')).filter(([name]) => name !== '');
    expect(packages.length).toBeGreaterThan(0);
    const wrong: string[] = [];
    for (const [name, value] of packages) {
      const entry = obj(value, name);
      if (typeof entry.resolved !== 'string' || !entry.resolved.startsWith('https://registry.npmjs.org/')) {
        wrong.push(`${name}: resolved ${String(entry.resolved)}`);
      }
      if (typeof entry.integrity !== 'string' || !/^sha512-/.test(entry.integrity)) wrong.push(`${name}: integrity`);
      if (entry.hasInstallScript !== undefined) wrong.push(`${name}: hasInstallScript`);
      if (entry.link !== undefined) wrong.push(`${name}: link`);
    }
    expect(wrong).toEqual([]);
    // Older lockfile sections or nested entries: every resolved anywhere, no install script anywhere.
    const source = read(`${TOOL_DIR}/package-lock.json`);
    const resolved = [...source.matchAll(/"resolved":\s*"([^"]*)"/g)].map((m) => m[1]);
    expect(resolved.filter((url) => !url.startsWith('https://registry.npmjs.org/'))).toEqual([]);
    expect(source).not.toMatch(/"hasInstallScript"/);
  });
});

describe('tools/lighthouse/lighthouserc.cjs', () => {
  it('reads the base URL from the variable the workflow sets, the workflow sets the address of the image', () => {
    const { name, value } = baseUrlVariable();
    expect(LOCAL_ADDRESSES(publishedPort())).toContain(value.replace(/\/+$/, ''));
    for (const base of ['http://127.0.0.1:4417', 'http://127.0.0.1:4417/', 'http://localhost:9999']) {
      const urls = urlsOf(obj(loadConfig({ [name]: base }).ci, 'ci'));
      expect(urls.length).toBeGreaterThan(0);
      const origin = base.replace(/\/+$/, '');
      for (const url of urls) {
        expect(url.startsWith(`${origin}/`), url).toBe(true);
        expect(url.slice(origin.length), url).not.toMatch(/^\/\//);
      }
    }
  });

  it('without the variable, every URL points to the local image address', () => {
    const local = LOCAL_ADDRESSES(publishedPort());
    const urls = urlsOf(ciConfig(undefined));
    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) expect(local, url).toContain(new URL(url).origin);
  });

  it('covers /, /vergleichstest/, /en/ and a published blog article; every URL is a page of the site with a trailing slash', () => {
    const urls = urlsOf(ciConfig());
    const paths = urls.map((url) => {
      const parsed = new URL(url);
      expect(parsed.search + parsed.hash, url).toBe('');
      return parsed.pathname;
    });
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths).toEqual(expect.arrayContaining(['/', '/vergleichstest/', '/en/']));
    const published = publishedArticles();
    expect(published.length).toBeGreaterThan(0);
    const articles = paths.filter((path) => /^\/blog\/[^/]+\/$/.test(path) && path !== '/blog/zielgruppe/');
    expect(articles.length, 'blog articles among the URLs').toBeGreaterThan(0);
    for (const path of articles) expect(published, path).toContain(path.split('/')[2]);
    for (const path of paths) {
      expect(path.endsWith('/'), path).toBe(true);
      expect(articles.includes(path) || pageExists(path), `${path} is no page and no published article`).toBe(true);
    }
  });

  it('runs every page at least 3 times', () => {
    const runsPerPage = obj(ciConfig().collect, 'ci.collect').numberOfRuns;
    expect(Number.isInteger(runsPerPage)).toBe(true);
    expect(runsPerPage as number).toBeGreaterThanOrEqual(3);
  });

  it.each(['accessibility', 'best-practices', 'seo'])(
    'categories:%s is an error below a minScore of at least 0.9',
    (category) => {
      const { level, minScore } = assertionOf(ciConfig(), `categories:${category}`);
      expect(level).toBe('error');
      expect(typeof minScore).toBe('number');
      expect(minScore as number).toBeGreaterThanOrEqual(0.9);
      expect(minScore as number).toBeLessThanOrEqual(1);
    },
  );

  it('categories:performance only warns, at minScore 0.9, and is never an error', () => {
    expect(assertionOf(ciConfig(), 'categories:performance')).toEqual({ level: 'warn', minScore: 0.9 });
  });

  it('nothing else blocks: no preset, no assertMatrix, no budgets, errors only for the three categories', () => {
    const ci = ciConfig();
    const assert = obj(ci.assert, 'ci.assert');
    for (const key of ['preset', 'assertMatrix', 'budgetsFile', 'budgetFile']) expect(assert[key], key).toBeUndefined();
    const errors = Object.entries(assertionsOf(ci))
      .filter(([, entry]) => entry === 'error' || (Array.isArray(entry) && entry[0] === 'error'))
      .map(([key]) => key)
      .sort();
    expect(errors).toEqual(['categories:accessibility', 'categories:best-practices', 'categories:seo']);
  });

  it('collects from the served image only: no staticDistDir, no startServerCommand', () => {
    const collect = obj(ciConfig().collect, 'ci.collect');
    expect(collect.staticDistDir).toBeUndefined();
    expect(collect.startServerCommand).toBeUndefined();
  });

  it('upload target is exactly filesystem; no server URL, token or foreign URL anywhere in the config', () => {
    const ci = ciConfig();
    expect(obj(ci.upload, 'ci.upload').target).toBe('filesystem');
    const keys = jsStrings(rawConfig()).filter((s) =>
      /^(serverBaseUrl|token|basicAuth|githubToken|githubAppToken)$/i.test(s),
    );
    expect(keys).toEqual([]);
    const local = LOCAL_ADDRESSES(publishedPort());
    const foreign = jsStrings(rawConfig())
      .filter((s) => /^[a-z]+:\/\//i.test(s))
      .filter((s) => !local.includes(new URL(s).origin));
    expect(foreign).toEqual([]);
  });

  it('temporary-public-storage, an LHCI server and tokens appear nowhere in the config or the workflow (comments aside)', () => {
    const forbidden =
      /temporary-public-storage|serverBaseUrl|server-base-url|\bLHCI_[A-Z_]+|upload\.token|--token\b|githubAppToken|githubToken|basicAuth/i;
    expect(configCode()).not.toMatch(forbidden);
    expect(configCode()).not.toMatch(/\btoken\b/i);
    expect(JSON.stringify(rawConfig())).not.toMatch(forbidden);
    expect(workflowCode()).not.toMatch(forbidden);
  });
});

describe('.github/dependabot.yml', () => {
  it('has an npm entry for /tools/lighthouse with a schedule', () => {
    const updates = list(map(parseYaml(read('.github/dependabot.yml')), 'dependabot').updates, 'updates').map((u, i) =>
      map(u, `updates[${i}]`),
    );
    const entries = updates.filter((u) => {
      const dirs = u.directories === undefined ? [u.directory] : list(u.directories, 'directories');
      return (
        u['package-ecosystem'] === 'npm' &&
        dirs.some((d) => typeof d === 'string' && cleanPath(d) === '/tools/lighthouse')
      );
    });
    expect(entries).toHaveLength(1);
    expect(text(map(entries[0].schedule, 'schedule').interval, 'schedule.interval')).toMatch(
      /^(daily|weekly|monthly)$/,
    );
  });
});

describe('docs/ci-cd.md on the Lighthouse job', () => {
  const docs = (): string => read('docs/ci-cd.md');
  const jobName = (): string => optionalText(job(lighthouseId()).name, 'lighthouse job name') ?? lighthouseId();

  /** The checks listed under "Require status checks to pass" in the ruleset section. */
  function requiredChecks(): string[] {
    const lines = docs().split('\n');
    for (const [i, line] of lines.entries()) {
      if (!line.includes('**Require status checks to pass**')) continue;
      const checks: string[] = [];
      for (const next of lines.slice(i + 1)) {
        const found = /^\s+-\s+`([^`]+)`\s*$/.exec(next);
        if (!found) break;
        checks.push(found[1]);
      }
      if (checks.length > 0) return checks;
    }
    throw new Error('no list of required checks under **Require status checks to pass**');
  }

  /** The section "### Lighthouse" up to the next heading, whitespace collapsed. */
  function section(): string {
    const lines = docs().split('\n');
    const start = lines.findIndex((line) => /^###\s+Lighthouse\s*$/.test(line));
    expect(start, 'section ### Lighthouse').toBeGreaterThan(-1);
    const end = lines.findIndex((line, i) => i > start && /^#{2,3}\s/.test(line));
    return lines
      .slice(start + 1, end === -1 ? undefined : end)
      .join(' ')
      .replace(/\s+/g, ' ');
  }

  it('the required checks of the ruleset contain exactly the name: of the Lighthouse job', () => {
    expect(requiredChecks()).toContain(jobName());
  });

  it('every place that names the job uses exactly that name: required checks, operator step, job table, section', () => {
    const content = docs();
    const flat = content.replace(/\s+/g, ' ');
    const named = {
      required: requiredChecks().filter((check) => /lighthouse/i.test(check)),
      operator: [...flat.matchAll(/\bden Check `([^`]+)`/g)].map((m) => m[1]).filter((n) => /lighthouse/i.test(n)),
      table: content
        .split('\n')
        .filter((line) => line.startsWith('|'))
        .map((line) => line.split('|')[1].trim())
        .filter((cell) => /lighthouse/i.test(cell)),
      section: [...section().matchAll(/\bJob „([^“]+)“/g)].map((m) => m[1]).filter((n) => /lighthouse/i.test(n)),
      backticks: [...flat.matchAll(/`(Lighthouse [^`]*)`/g)].map((m) => m[1]),
    };
    for (const [where, names] of Object.entries(named)) {
      if (where !== 'backticks') expect(names.length, `${where} names the job`).toBeGreaterThan(0);
      expect(
        names.filter((n) => n !== jobName()),
        where,
      ).toEqual([]);
    }
  });

  it('the section names the thresholds of the config: the three error categories and the performance warning', () => {
    const ci = ciConfig();
    const german = (score: unknown): string => String(score).replace('.', ',');
    const sentences = section().split(/(?<=[.!?])\s+/);
    const errors = sentences.filter((s) => s.includes('`accessibility`'));
    expect(errors.length).toBeGreaterThan(0);
    for (const category of ['accessibility', 'best-practices', 'seo']) {
      expect(errors[0]).toContain(`\`${category}\``);
      expect(errors[0]).toContain(german(assertionOf(ci, `categories:${category}`).minScore));
    }
    expect(errors[0]).toMatch(/\brot\b/);
    const performance = sentences.filter((s) => /^Performance\b|\bPerformance unter\b/.test(s));
    expect(performance.length).toBeGreaterThan(0);
    expect(performance[0]).toContain(german(assertionOf(ci, 'categories:performance').minScore));
    expect(performance[0]).toMatch(/\bWarnung\b/);
  });
});
