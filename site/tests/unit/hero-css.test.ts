// Styles of the start page hero (src/styles/global.css), read as source. The line above the heading (.hero-kicker,
// "Unabhängig. Ohne Werbung. Mit Quellen.") is gone, with its rules. On small screens the float beside the upper lines
// of the heading leaves --wort for the widest word of the heading, now "vergleichen,"; a container query has to repeat
// that number, as a query cannot read a custom property, so both are checked to be in step, and the comments name the
// current word and number. The subheading (.hero-unter) uses only the design tokens of :root and no font of its own,
// and the styles load no fonts and nothing from other servers.
// The browser tests in tests/e2e/hero-wortlaut.spec.ts measure the widths in the fonts the heading falls back to.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const CSS = readFileSync(new URL('../../src/styles/global.css', import.meta.url), 'utf8');
const STARTSEITE = readFileSync(new URL('../../src/pages/index.astro', import.meta.url), 'utf8');

/** The hero part of the styles: from its section marker to the next one (or the end). */
function heroTeil(css: string): string {
  const marke = '/* ---------- Start page: hero and motion ---------- */';
  const anfang = css.indexOf(marke);
  if (anfang < 0) throw new Error('section marker of the hero not found in global.css');
  const ende = css.indexOf('/* ----------', anfang + marke.length);
  return css.slice(anfang, ende < 0 ? undefined : ende);
}

/** The declarations of the first rule with exactly this selector. */
function regel(css: string, selektor: string): string {
  const treffer = new RegExp(`(?:^|[}\\s])${selektor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{([^}]*)\\}`).exec(
    css,
  );
  if (!treffer) throw new Error(`no rule for ${selektor}`);
  return treffer[1];
}

/** Custom properties declared in the first :root block (the design tokens). */
function tokens(css: string): Set<string> {
  return new Set([...regel(css, ':root').matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
}

const HERO = heroTeil(CSS);

describe('start page hero styles', () => {
  it('have no rule and no mention of the removed kicker line, and the page has no such element', () => {
    expect(CSS).not.toMatch(/hero-kicker/);
    expect(STARTSEITE).not.toMatch(/hero-kicker/);
    expect(STARTSEITE).not.toMatch(/Unabhängig\.\s*Ohne Werbung\.\s*Mit Quellen\./i);
  });

  it('set --wort once and repeat the same number in the container query and its comment', () => {
    const wort = [...HERO.matchAll(/--wort:\s*([\d.]+)(em)\s*;/g)];
    const abfrage = [...HERO.matchAll(/@container\s*\(\s*width\s*>=\s*([\d.]+)(em)\s*\)/g)];
    expect(
      wort.map((m) => m[0]),
      '--wort declarations',
    ).toHaveLength(1);
    expect(
      abfrage.map((m) => m[0]),
      'container queries on the width',
    ).toHaveLength(1);
    expect(abfrage[0][1], 'number in the container query').toBe(wort[0][1]);
    // The comment that tells to keep both in step names the same number.
    const kommentar = /The ([\d.]+)em in the query is --wort/.exec(HERO);
    expect(kommentar, 'comment on the query').not.toBeNull();
    expect(kommentar![1]).toBe(wort[0][1]);
  });

  it('name the current widest word of the heading in the comments, not the old one', () => {
    expect(HERO).toMatch(/"vergleichen,"/);
    expect(HERO).not.toMatch(/unabhängig/i);
    expect(HERO).not.toMatch(/\b6\.7em\b/);
  });

  it('style the subheading with design tokens only and no font of its own', () => {
    const unter = regel(HERO, '.hero-unter');
    const definiert = tokens(CSS);
    const benutzt = [...unter.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1]);
    expect(benutzt.length, 'tokens used by .hero-unter').toBeGreaterThan(0);
    expect(
      benutzt.filter((t) => !definiert.has(t)),
      'tokens not defined in :root',
    ).toEqual([]);
    expect(unter).not.toMatch(/font-family|font\s*:|url\(/);
    // No colour literal: the colour comes from a token.
    expect(unter).not.toMatch(/#[0-9a-f]{3,8}\b|rgb|hsl|oklch/i);
  });

  it('load no fonts and nothing from other servers', () => {
    expect(CSS).not.toMatch(/@font-face/);
    expect(CSS).not.toMatch(/@import/);
    expect([...CSS.matchAll(/url\(\s*['"]?([^'")]+)/g)].map((m) => m[1]).filter((u) => !u.startsWith('#'))).toEqual([]);
  });
});
