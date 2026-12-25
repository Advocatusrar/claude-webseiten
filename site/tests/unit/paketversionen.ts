// Helpers for the override tests (tests/unit/css-what-override.test.ts, tests/unit/css-select-override.test.ts):
// versions and npm ranges (only the forms needed there; anything else counts as "may admit below"),
// the packages site/package-lock.json locks, the version Node loads from a package's directory and
// the line in site/CLAUDE.md that names an override.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect } from 'vitest';

export const SITE = fileURLToPath(new URL('../../', import.meta.url));
const readJsonAt = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'));
export const readJson = (path: string): unknown => readJsonAt(join(SITE, path));

type Deps = Record<string, string>;
export type LockPackage = {
  version?: string;
  dependencies?: Deps;
  optionalDependencies?: Deps;
  peerDependencies?: Deps;
};
export type Lock = { lockfileVersion?: number; packages?: Record<string, LockPackage> };
export type PackageJson = { overrides?: Record<string, unknown> };

// --- versions and ranges ---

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

function fixedVersion(fixed: string): Version {
  const parsed = parseVersion(fixed);
  if (parsed === null) throw new Error(`not a version: "${fixed}"`);
  return parsed;
}

/** Whether `version` (a locked or installed version) is at least `fixed`; a missing or unreadable version is not. */
export function atLeast(version: string | undefined, fixed: string): boolean {
  const parsed = version === undefined ? null : parseVersion(version);
  return parsed !== null && compare(parsed, fixedVersion(fixed)) >= 0;
}

/**
 * Whether an npm range admits a version below `fixed`. Per alternative (`||`) the lowest admitted
 * version is the highest lower bound of its comparators (^, ~, >, >=, =, bare, x-ranges, the
 * left side of a hyphen range); `<` and `<=` add no lower bound.
 * A form this function does not understand (git URL, alias, tag) counts as admitting below.
 */
export function admitsBelow(range: string, fixed: string): boolean {
  const limit = fixedVersion(fixed);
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
    // `>v` with v below `fixed` still admits versions between v and `fixed`, so it needs no special case
    return compare(lowest, limit) < 0;
  });
}

// --- lockfile ---

/** "node_modules/a/node_modules/@s/b" -> "@s/b". */
const nameOf = (key: string): string => key.slice(key.lastIndexOf('node_modules/') + 'node_modules/'.length);

function lockPackages(lock: Lock): [string, LockPackage][] {
  expect(lock.lockfileVersion, 'site/package-lock.json lockfileVersion').toBeGreaterThanOrEqual(2);
  expect(lock.packages, 'site/package-lock.json has "packages"').toBeTypeOf('object');
  return Object.entries(lock.packages ?? {}).filter(([key]) => key !== '');
}

export type Copy = { key: string; version: string | undefined };
export type Dependent = { key: string; name: string; version: string | undefined; range: string };

/** Every installed copy of `name` the lockfile pins. */
export const copiesOf = (lock: Lock, name: string): Copy[] =>
  lockPackages(lock)
    .filter(([key]) => nameOf(key) === name)
    .map(([key, entry]) => ({ key, version: entry.version }));

/** Every locked package that depends on `name`, with the range it declares. */
export const dependentsOf = (lock: Lock, name: string): Dependent[] =>
  lockPackages(lock).flatMap(([key, entry]) => {
    const range = entry.dependencies?.[name] ?? entry.optionalDependencies?.[name] ?? entry.peerDependencies?.[name];
    return range === undefined ? [] : [{ key, name: nameOf(key), version: entry.version, range }];
  });

export const describeDependents = (list: Dependent[], name: string): string =>
  list.map((d) => `${d.name} ${d.version ?? '?'} (${d.key}) declares ${name} ${d.range}`).join('; ');

/** The dependents that are installed in site/node_modules. */
export const installed = (list: Dependent[]): Dependent[] =>
  list.filter((d) => existsSync(join(SITE, d.key, 'package.json')));

/** Directory and version of the package `name` as Node loads it from the directory of the dependent `key`. */
export function loadedFrom(key: string, name: string): { dir: string; version: string | undefined } {
  let dir = dirname(createRequire(join(SITE, key, 'package.json')).resolve(name));
  const manifest = (): { name?: string; version?: string } | null =>
    existsSync(join(dir, 'package.json'))
      ? (readJsonAt(join(dir, 'package.json')) as { name?: string; version?: string })
      : null;
  while (manifest()?.name !== name) {
    const parent = dirname(dir);
    if (parent === dir) throw new Error(`no package.json of ${name} above the module ${nameOf(key)} loads`);
    dir = parent;
  }
  return { dir, version: manifest()?.version };
}

// --- site/CLAUDE.md ---

/** Whether one line of site/CLAUDE.md names an override together with `name`. */
export const claudeMdNamesOverride = (name: string): boolean =>
  readFileSync(join(SITE, 'CLAUDE.md'), 'utf8')
    .split('\n')
    .some((line) => /override/i.test(line) && line.includes(name));
