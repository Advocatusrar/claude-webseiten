// The css-what override in site/package.json (see the css-what override in site/CLAUDE.md):
// css-what below 8.1.0 has the advisories GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942 and
// GHSA-9j36-46c5-8qff, while svgo 4.1.0 (under Astro) declares css-what ^7.0.0 and css-select 7.0.0
// (forced by the css-select override, css-select-override.test.ts) ^8.0.0. The core check is the
// version site/package-lock.json locks and the version svgo and css-select load. The "overrides"
// entry itself is only required while a locked package still admits css-what below 8.1.0; once svgo
// and css-select require 8.1 themselves, the override may go without this test failing. The
// declared ranges are read from the lockfile, so a dependency update shows up here without changing
// the test.
import { describe, expect, it } from 'vitest';
import {
  admitsBelow,
  atLeast,
  claudeMdNamesOverride,
  copiesOf,
  dependentsOf,
  describeDependents as describeDependentsOf,
  installed as installedOf,
  loadedFrom,
  readJson,
  type Dependent,
  type Lock,
  type PackageJson,
} from './paketversionen';

const FIXED = '8.1.0';
const ADVISORIES = 'GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942 and GHSA-9j36-46c5-8qff';
const SEE = 'see the css-what override in site/CLAUDE.md';

// versions and ranges: tests/unit/paketversionen.ts (shared with css-select-override.test.ts)
const atLeastFixed = (version: string | undefined): boolean => atLeast(version, FIXED);
const admitsBelowFixed = (range: string): boolean => admitsBelow(range, FIXED);

// --- lockfile ---

const lock = readJson('package-lock.json') as Lock;
const pkg = readJson('package.json') as PackageJson;

/** Every installed copy of css-what the lockfile pins. */
const cssWhatCopies = () => copiesOf(lock, 'css-what');

/** Every locked package that depends on css-what, with the range it declares. */
const dependents = (): Dependent[] => dependentsOf(lock, 'css-what');

const describeDependents = (list: Dependent[]): string => describeDependentsOf(list, 'css-what');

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
    const installed = installedOf(dependents());
    if (dependents().length > 0) {
      expect(installed.length, `installed packages among: ${describeDependents(dependents())}`).toBeGreaterThan(0);
    }
    // the module css-what resolves to from the dependent's directory, as Node loads it there
    const loaded = installed.map((d) => ({ who: d.name, ...loadedFrom(d.key, 'css-what') }));
    expect(
      loaded.filter((l) => !atLeastFixed(l.version)).map((l) => `${l.who} loads css-what ${l.version} from ${l.dir}`),
      `node_modules does not match the override; run npm ci, ${SEE}`,
    ).toEqual([]);
  });

  it('site/CLAUDE.md explains the override while site/package.json sets it', () => {
    if (pkg.overrides?.['css-what'] === undefined) return;
    expect(
      claudeMdNamesOverride('css-what'),
      'site/CLAUDE.md names the css-what override (the test messages point there)',
    ).toBe(true);
  });
});
