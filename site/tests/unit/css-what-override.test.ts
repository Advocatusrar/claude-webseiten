// The css-what override in site/package.json (see the css-what override in site/CLAUDE.md):
// css-what below 8.1.0 has the advisories GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942 and
// GHSA-9j36-46c5-8qff, while svgo 4.1.0 and css-select 6.0.0 (both under Astro) declare css-what
// ^7.0.0. The core check is the version site/package-lock.json locks and the version svgo and
// css-select load. The "overrides" entry itself is only required while a locked package still
// admits css-what below 8.1.0; once svgo and css-select require 8.1 themselves, the override may
// go without this test failing. The declared ranges are read from the lockfile, so a dependency
// update shows up here without changing the test.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const SITE = fileURLToPath(new URL('../../', import.meta.url));
const readJsonAt = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'));
const readJson = (path: string): unknown => readJsonAt(join(SITE, path));

const FIXED = '8.1.0';
const ADVISORIES = 'GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942 and GHSA-9j36-46c5-8qff';
const SEE = 'see the css-what override in site/CLAUDE.md';

type Deps = Record<string, string>;
type LockPackage = {
  version?: string;
  dependencies?: Deps;
  optionalDependencies?: Deps;
  peerDependencies?: Deps;
};
type Lock = { lockfileVersion?: number; packages?: Record<string, LockPackage> };
type PackageJson = { overrides?: Record<string, unknown> };

// --- versions and ranges (only the npm range forms needed here; anything else counts as "may admit below") ---

type Version = { parts: [number, number, number]; pre: string | null };

/** "8.1.0", "8.1", "8", "v8.1.0-rc.1"; x or * parts count as 0, i.e. the lowest version they admit. */
function parseVersion(text: string): Version | null {
  const m = /^v?(\d+|[xX*])(?:\.(\d+|[xX*]))?(?:\.(\d+|[xX*]))?(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(
    text.trim(),
  );
  if (!m) return null;
  const num = (part: string | undefined): number => (part === undefined || /^[xX*]$/.test(part) ? 0 : Number(part));
  return { parts: [num(m[1]), num(m[2]), num(m[3])], pre: m[4] ?? null };
}

/** Semver order; a prerelease comes before its release. */
function compare(a: Version, b: Version): number {
  for (let i = 0; i < 3; i++) if (a.parts[i] !== b.parts[i]) return a.parts[i] - b.parts[i];
  if (a.pre === b.pre) return 0;
  if (a.pre === null) return 1;
  if (b.pre === null) return -1;
  return a.pre < b.pre ? -1 : 1;
}

const FIXED_VERSION = parseVersion(FIXED) as Version;
const atLeastFixed = (version: string | undefined): boolean => {
  const parsed = version === undefined ? null : parseVersion(version);
  return parsed !== null && compare(parsed, FIXED_VERSION) >= 0;
};

/**
 * Whether an npm range admits a version below 8.1.0. Per alternative (`||`) the lowest admitted
 * version is the highest lower bound of its comparators (^, ~, >, >=, =, bare, x-ranges, the
 * left side of a hyphen range); `<` and `<=` add no lower bound.
 * A form this function does not understand (git URL, alias, tag) counts as admitting below.
 */
function admitsBelowFixed(range: string): boolean {
  return range.split('||').some((alternative) => {
    const text = alternative.trim().replace(/(\^|~|>=|<=|>|<|=)\s+/g, '$1');
    if (text === '' || text === '*' || /^[xX]$/.test(text)) return true;
    const hyphen = /^(\S+)\s+-\s+\S+$/.exec(text);
    const comparators = hyphen ? [hyphen[1]] : text.split(/\s+/);
    let lowest: Version = { parts: [0, 0, 0], pre: '0' };
    for (const comparator of comparators) {
      const m = /^(\^|~|>=|>|<=|<|=)?(.+)$/.exec(comparator);
      const version = m ? parseVersion(m[2]) : null;
      if (!m || !version) return true;
      if (m[1] === '<' || m[1] === '<=') continue;
      if (compare(version, lowest) > 0) lowest = version;
    }
    // `>v` with v below 8.1.0 still admits versions between v and 8.1.0, so it needs no special case
    return compare(lowest, FIXED_VERSION) < 0;
  });
}

// --- lockfile ---

const lock = readJson('package-lock.json') as Lock;
const pkg = readJson('package.json') as PackageJson;

/** "node_modules/a/node_modules/@s/b" -> "@s/b". */
const nameOf = (key: string): string => key.slice(key.lastIndexOf('node_modules/') + 'node_modules/'.length);

const lockPackages = (): [string, LockPackage][] => {
  expect(lock.lockfileVersion, 'site/package-lock.json lockfileVersion').toBeGreaterThanOrEqual(2);
  expect(lock.packages, 'site/package-lock.json has "packages"').toBeTypeOf('object');
  return Object.entries(lock.packages ?? {}).filter(([key]) => key !== '');
};

/** Every installed copy of css-what the lockfile pins. */
const cssWhatCopies = (): { key: string; version: string | undefined }[] =>
  lockPackages()
    .filter(([key]) => nameOf(key) === 'css-what')
    .map(([key, entry]) => ({ key, version: entry.version }));

/** Every locked package that depends on css-what, with the range it declares. */
const dependents = (): { key: string; name: string; version: string | undefined; range: string }[] =>
  lockPackages().flatMap(([key, entry]) => {
    const range =
      entry.dependencies?.['css-what'] ??
      entry.optionalDependencies?.['css-what'] ??
      entry.peerDependencies?.['css-what'];
    return range === undefined ? [] : [{ key, name: nameOf(key), version: entry.version, range }];
  });

const describeDependents = (list: ReturnType<typeof dependents>): string =>
  list.map((d) => `${d.name} ${d.version ?? '?'} (${d.key}) declares css-what ${d.range}`).join('; ');

describe('css-what stays at 8.1.0 or later', () => {
  it('the range reading used below decides like npm for the forms in question', () => {
    const cases: [string, boolean][] = [
      ['^7.0.0', true],
      ['^7', true],
      ['^8.0.0', true],
      ['~8.0.5', true],
      ['>=7.0.0 <9', true],
      ['^7.0.0 || ^8.1.0', true],
      ['^8.1.0-rc.1', true],
      ['*', true],
      ['', true],
      ['>8.0.0', true],
      ['github:fb55/css-what', true],
      ['^8.1.0', false],
      ['~8.1.0', false],
      ['>=8.1.0', false],
      ['8.1.0', false],
      ['>=8.1.0 <9.0.0', false],
      ['8.1.0 - 9', false],
      ['^9.0.0', false],
      ['>8.1.0', false],
    ];
    for (const [range, expected] of cases) expect(admitsBelowFixed(range), `"${range}"`).toBe(expected);
  });

  it('every css-what in site/package-lock.json is at least 8.1.0', () => {
    const copies = cssWhatCopies();
    if (dependents().length > 0) {
      expect(copies.length, `locked packages depend on css-what (${describeDependents(dependents())})`).toBeGreaterThan(
        0,
      );
    }
    const below = copies.filter((copy) => !atLeastFixed(copy.version));
    expect(
      below.map((copy) => `${copy.key} ${copy.version ?? '(no version)'}`),
      `css-what below ${FIXED} in site/package-lock.json; ${FIXED} fixes ${ADVISORIES}. ` +
        `Keep "overrides": { "css-what": "${FIXED}" } in site/package.json and run npm install, ${SEE}`,
    ).toEqual([]);
  });

  it('site/package.json overrides css-what while a locked package still admits a version below 8.1.0', () => {
    const needing = dependents().filter((d) => admitsBelowFixed(d.range));
    if (needing.length === 0) return; // svgo and css-select require 8.1 themselves: the override may go
    const override = pkg.overrides?.['css-what'];
    const why = `${describeDependents(needing)}; css-what below ${FIXED} has ${ADVISORIES}. Keep "overrides": { "css-what": "${FIXED}" } in site/package.json until these packages require css-what >=${FIXED} themselves, ${SEE}`;
    expect(override, why).toBeTypeOf('string');
    expect(
      admitsBelowFixed(String(override)),
      `override "${String(override)}" admits css-what below ${FIXED}; ${why}`,
    ).toBe(false);
  });

  it('the css-what that svgo and css-select load at run time is at least 8.1.0', () => {
    const installed = dependents().filter((d) => existsSync(join(SITE, d.key, 'package.json')));
    if (dependents().length > 0) {
      expect(installed.length, `installed packages among: ${describeDependents(dependents())}`).toBeGreaterThan(0);
    }
    const loaded = installed.map((d) => {
      // the module css-what resolves to from the dependent's directory, as Node loads it there
      let dir = dirname(createRequire(join(SITE, d.key, 'package.json')).resolve('css-what'));
      const manifest = (): { name?: string; version?: string } | null =>
        existsSync(join(dir, 'package.json'))
          ? (readJsonAt(join(dir, 'package.json')) as { name?: string; version?: string })
          : null;
      while (manifest()?.name !== 'css-what') {
        const parent = dirname(dir);
        if (parent === dir) throw new Error(`no package.json of css-what above the module ${d.name} loads`);
        dir = parent;
      }
      const version = manifest()?.version;
      return { who: d.name, dir, version };
    });
    expect(
      loaded.filter((l) => !atLeastFixed(l.version)).map((l) => `${l.who} loads css-what ${l.version} from ${l.dir}`),
      `node_modules does not match the override; run npm ci, ${SEE}`,
    ).toEqual([]);
  });

  it('site/CLAUDE.md explains the override while site/package.json sets it', () => {
    if (pkg.overrides?.['css-what'] === undefined) return;
    const lines = readFileSync(join(SITE, 'CLAUDE.md'), 'utf8').split('\n');
    expect(
      lines.some((line) => /override/i.test(line) && line.includes('css-what')),
      'site/CLAUDE.md names the css-what override (the test messages point there)',
    ).toBe(true);
  });
});
