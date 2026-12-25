// The css-select override in site/package.json (see the css-select override in site/CLAUDE.md and
// docs/pakete.md, issue #182): domutils up to 4.0.2 has the advisories GHSA-42h4-gpjh-8xhf,
// GHSA-qx47-vpjg-465w, GHSA-f3vc-4w2g-4762, GHSA-5pwf-qwq7-cwxj, GHSA-pvqx-4ghw-x6gp and
// GHSA-67qx-9g9r-35qr; css-select 6 pulls domutils ^3, and svgo 4.1.0 (under Astro) declares
// css-select ^6.0.0. The core check is the domutils site/package-lock.json locks and the one
// css-select loads. The "overrides" entry itself is only required while a locked package still
// admits css-select below 7; once svgo requires css-select 7 itself, the override may go without
// this test failing. The declared ranges are read from the lockfile (tests/unit/paketversionen.ts,
// shared with css-what-override.test.ts), so a dependency update shows up here without changing
// the test. svgo with css-select 7: the selector kinds svgo 4.1.0's adapter must serve (child
// combinator, :nth-child, :not, attribute operators), through both ways svgo calls css-select
// (selectAll in inlineStyles; is in computeStyle, which only sees selectors without pseudo-classes).
// The CommonJS build of svgo, which requires the ESM-only css-select 7, already runs in
// svgo-css-what.test.ts. Finally, that nothing the site delivers or builds with uses these packages.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { optimize } from 'svgo';
import { describe, expect, it } from 'vitest';
import config from '../../astro.config.mjs';
import {
  admitsBelow,
  atLeast,
  claudeMdNamesOverride,
  copiesOf,
  dependentsOf,
  describeDependents,
  installed,
  loadedFrom,
  readJson,
  SITE,
  type Lock,
  type PackageJson,
} from './paketversionen';
import { byMarker, declarations, elements } from './svgo-ausgabe';

const DOMUTILS_FIXED = '4.1.0';
const CSS_SELECT_FIXED = '7.0.0';
const ADVISORIES =
  'GHSA-42h4-gpjh-8xhf, GHSA-qx47-vpjg-465w, GHSA-f3vc-4w2g-4762, GHSA-5pwf-qwq7-cwxj, GHSA-pvqx-4ghw-x6gp and GHSA-67qx-9g9r-35qr';
const SEE = 'see the css-select override in site/CLAUDE.md and docs/pakete.md';
const KEEP = `Keep "overrides": { "css-select": "${CSS_SELECT_FIXED}" } in site/package.json`;

const lock = readJson('package-lock.json') as Lock;
const pkg = readJson('package.json') as PackageJson;

describe('domutils stays at 4.1.0 or later through the css-select override', () => {
  it('the range reading used below decides like npm for css-select 7', () => {
    const cases: [string, boolean][] = [
      ['^6.0.0', true],
      ['^6', true],
      ['~6.0.0', true],
      ['>=6.0.0 <8', true],
      ['>6.9.9', true],
      ['^6.0.0 || ^7.0.0', true],
      ['^7.0.0-rc.1', true],
      ['6.x', true],
      ['*', true],
      ['github:fb55/css-select', true],
      ['^7.0.0', false],
      ['7.0.0', false],
      ['~7.0.0', false],
      ['>=7.0.0', false],
      ['7', false],
      ['7.x', false],
      ['>=7.0.0 <8.0.0', false],
      ['7.0.0 - 8', false],
      ['^8.0.0', false],
    ];
    for (const [range, expected] of cases) expect(admitsBelow(range, CSS_SELECT_FIXED), `"${range}"`).toBe(expected);
  });

  it('every domutils in site/package-lock.json and every domutils css-select loads is at least 4.1.0', () => {
    const dependents = dependentsOf(lock, 'domutils');
    const copies = copiesOf(lock, 'domutils');
    if (dependents.length > 0) {
      expect(
        copies.length,
        `locked packages depend on domutils (${describeDependents(dependents, 'domutils')})`,
      ).toBeGreaterThan(0);
    }
    expect(
      copies
        .filter((copy) => !atLeast(copy.version, DOMUTILS_FIXED))
        .map((c) => `${c.key} ${c.version ?? '(no version)'}`),
      `domutils below ${DOMUTILS_FIXED} in site/package-lock.json; ${DOMUTILS_FIXED} fixes ${ADVISORIES}. ` +
        `${KEEP} and run npm install, ${SEE}`,
    ).toEqual([]);

    const present = installed(dependents);
    if (dependents.length > 0) {
      expect(present.length, `installed packages among: ${describeDependents(dependents, 'domutils')}`).toBeGreaterThan(
        0,
      );
    }
    // the module domutils resolves to from the dependent's directory, as Node loads it there
    const loaded = present.map((d) => ({ who: d.name, ...loadedFrom(d.key, 'domutils') }));
    expect(
      loaded
        .filter((l) => !atLeast(l.version, DOMUTILS_FIXED))
        .map((l) => `${l.who} loads domutils ${l.version} from ${l.dir}`),
      `node_modules does not match the override; run npm ci, ${SEE}`,
    ).toEqual([]);
  });

  it('site/package.json overrides css-select while a locked package still admits a version below 7', () => {
    const needing = dependentsOf(lock, 'css-select').filter((d) => admitsBelow(d.range, CSS_SELECT_FIXED));
    if (needing.length === 0) return; // svgo requires css-select 7 itself: the override may go
    const override = pkg.overrides?.['css-select'];
    const why =
      `${describeDependents(needing, 'css-select')}; css-select below ${CSS_SELECT_FIXED} pulls domutils below ` +
      `${DOMUTILS_FIXED} (${ADVISORIES}). ${KEEP} until these packages require css-select >=${CSS_SELECT_FIXED} themselves, ${SEE}`;
    expect(override, why).toBeTypeOf('string');
    expect(
      admitsBelow(String(override), CSS_SELECT_FIXED),
      `override "${String(override)}" admits css-select below ${CSS_SELECT_FIXED}; ${why}`,
    ).toBe(false);
  });

  it('site/CLAUDE.md explains the override while site/package.json sets it', () => {
    if (pkg.overrides?.['css-select'] === undefined) return;
    expect(
      claudeMdNamesOverride('css-select'),
      'site/CLAUDE.md names the css-select override (the test messages point there)',
    ).toBe(true);
  });
});

describe('svgo selects with the forced css-select', () => {
  // Positions among the element children: in <g> circle 1, g1 2, g2 3, g3 4, a 5; in <a> deep 1;
  // in <svg> style 1, g 2, top 3. g1 to g3 are children of <g>, deep a grandchild (through <a>).
  const shapes = `<g data-t="g">
      <circle data-t="c" cx="1" cy="1" r="1"/>
      <rect data-t="g1" data-kind="spark" width="1" height="1"/>
      <rect data-t="g2" data-kind="steel" width="1" height="1"/>
      <rect data-t="g3" width="1" height="1"/>
      <a data-t="a"><rect data-t="deep" data-kind="sparkle" width="1" height="1"/></a>
    </g>
    <rect data-t="top" width="1" height="1"/>`;
  const svg = (css: string): string =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 10"><style>${css}</style>${shapes}</svg>`;

  it('inlineStyles (selectAll) puts each rule on exactly the elements it selects', () => {
    const out = optimize(
      svg(`
        g > rect { fill: #f00 }
        rect:nth-child(2n+1) { stroke: #0f0 }
        rect:nth-last-child(2) { stroke-opacity: .5 }
        rect:not(g > rect) { opacity: .5 }
        rect[data-kind^="sp"] { stroke-width: 2 }
        rect[data-kind$="el"] { stroke-linecap: round }
        g > rect:not([data-kind^="sp"]):nth-child(even) { stroke-dasharray: 1 }
      `),
      // every match, not only rules that match once, so each rule shows the whole set it selects
      { plugins: [{ name: 'inlineStyles', params: { onlyMatchedOnce: false } }] },
    ).data;

    const expected: Record<string, Record<string, string>> = {
      // a child of <g>, but no rect
      c: {},
      // child of <g>, position 2, "spark"
      g1: { fill: '#f00', 'stroke-width': '2' },
      // child of <g>, position 3, "steel"
      g2: { fill: '#f00', stroke: '#0f0', 'stroke-linecap': 'round' },
      // child of <g>, position 4 and second to last, no data-kind
      g3: { fill: '#f00', 'stroke-opacity': '.5', 'stroke-dasharray': '1' },
      // grandchild of <g>, position 1 and last in <a>, "sparkle"
      deep: { stroke: '#0f0', opacity: '.5', 'stroke-width': '2' },
      // child of <svg>, position 3 and last
      top: { stroke: '#0f0', opacity: '.5' },
    };
    for (const [marker, style] of Object.entries(expected)) {
      expect(declarations(byMarker(out, marker).attrs.style), marker).toEqual(style);
    }
    // every rule matched, so inlineStyles removed them all and the <style> element with them
    expect(out).not.toContain('<style');
  });

  it('removeHiddenElems (is, through computeStyle) removes exactly the elements a hiding rule selects', () => {
    // computeStyle counts a rule with a pseudo-class as dynamic and matches it without its pseudo-classes
    // (parseRule in node_modules/svgo/lib/style.js), so this way only sees combinators and attributes
    const out = optimize(
      svg(`
        g > rect[data-kind$="el"] { opacity: 0 }
        g > a > [data-kind^="sp"] { display: none }
      `),
      { plugins: ['removeHiddenElems'] },
    ).data;
    // opacity 0: g2 alone (child of <g>, "steel"); display none: deep alone ("sparkle" in <a> in <g>), not g1
    // ("spark", but a child of <g>)
    const markers = elements(out)
      .map((el) => el.attrs['data-t'])
      .filter((marker) => marker !== undefined);
    expect(markers).toEqual(['g', 'c', 'g1', 'g3', 'a', 'top']);
  });
});

describe('no file of the built site needs svgo, css-select or domutils', () => {
  const PACKAGES = ['svgo', 'css-select', 'css-what', 'domutils'];

  it('Astro runs no SVG optimizer: experimental.svgOptimizer in astro.config.mjs is off', () => {
    // Astro imports svgo only inside the optimizer of astro/config (svgoOptimizer, loaded lazily) and calls
    // an optimizer only if experimental.svgOptimizer is set (node_modules/astro/dist/assets/svg/utils.js)
    expect(
      config.experimental?.svgOptimizer,
      `experimental.svgOptimizer is set: svgo with css-select now processes the site's SVGs at build time. ` +
        `Read docs/pakete.md first (stack overflow on deeply nested selectors) and adjust this test, ${SEE}`,
    ).toBeFalsy();
  });

  it('no source in src/ imports svgo, css-select, css-what or domutils', () => {
    const files = (dir: string): string[] =>
      readdirSync(dir).flatMap((name) => {
        const path = join(dir, name);
        return statSync(path).isDirectory() ? files(path) : /\.(astro|[cm]?[jt]s|mdx?)$/.test(name) ? [path] : [];
      });
    const specifier = /\b(?:from|import|require)\s*\(?\s*['"]([^'"]+)['"]/g;
    const found = files(join(SITE, 'src')).flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(specifier)]
        .map((m) => m[1])
        .filter((spec) => PACKAGES.some((name) => spec === name || spec.startsWith(`${name}/`)))
        .map((spec) => `${relative(SITE, file)} imports ${spec}`),
    );
    expect(
      found,
      `the delivered site only holds its own JavaScript from src/ (docs/pakete.md); ask the operator first, ${SEE}`,
    ).toEqual([]);
  });
});
