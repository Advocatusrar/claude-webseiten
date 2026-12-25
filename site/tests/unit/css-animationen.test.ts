// CSS animations of the site, read as source. Until 25 December 2026 eleven sparks of the start page below 48rem ran a
// second transform animation (a gravity drop, "funkenfall") beside their flight, meant to be added by
// "animation-composite: add". That property does not exist (the real one is animation-composition), so the browser
// dropped it, the flight replaced the drop and nothing of it was ever seen; still the browser recalculated the styles of
// those sparks in every frame for as long as the page was open (approved fix of the operator, 25 December 2026: the drop
// is gone with its keyframes, the wrong property and what only it used). So: every animation property is one that
// exists; no list of animations (one element runs one list) holds two that animate the same property, transform in
// particular; every animation names keyframes that exist, and all keyframes are used; every custom property the
// global styles declare is read somewhere. That the sparks look as before is checked in the browser
// (tests/e2e/hero-funken*.spec.ts, pixel-funken.spec.ts); the hero styles themselves: hero-css.test.ts.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const SRC = fileURLToPath(new URL('../../src/', import.meta.url));

function dateien(ordner: string): string[] {
  return readdirSync(ordner).flatMap((name) => {
    const pfad = join(ordner, name);
    return statSync(pfad).isDirectory() ? dateien(pfad) : [pfad];
  });
}
const ALLE = dateien(SRC);
const lesen = (pfad: string) => readFileSync(pfad, 'utf8');
/** Comments become a space, so declarations next to them are still found. */
const ohneKommentare = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, ' ');

const GLOBAL = ohneKommentare(lesen(join(SRC, 'styles/global.css')));
/** Every style sheet of the site: the CSS files and the <style> blocks of components, pages and SVG files. */
const STILE: { datei: string; css: string }[] = ALLE.flatMap((pfad) => {
  const datei = pfad.slice(SRC.length);
  if (pfad.endsWith('.css')) return [{ datei, css: ohneKommentare(lesen(pfad)) }];
  if (!/\.(astro|svg)$/.test(pfad)) return [];
  return [...lesen(pfad).matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => ({
    datei,
    css: ohneKommentare(m[1]),
  }));
});
const ALLES_CSS = STILE.map((s) => s.css).join('\n');

/**
 * The animation properties of CSS: CSS Animations Level 1, animation-composition (Level 2) and those of scroll-driven
 * animations. Written out, so a misspelt one (such as "animation-composite") fails here instead of being dropped by the
 * browser without a word.
 */
const ANIMATIONS_EIGENSCHAFTEN = [
  'animation',
  'animation-name',
  'animation-duration',
  'animation-timing-function',
  'animation-delay',
  'animation-iteration-count',
  'animation-direction',
  'animation-fill-mode',
  'animation-play-state',
  'animation-composition',
  'animation-timeline',
  'animation-range',
  'animation-range-start',
  'animation-range-end',
];
/** Declarations inside keyframes that are not animated (the easing of a keyframe and how it composes). */
const KEIN_ANIMIERTER_WERT = ['animation-timing-function', 'animation-composition'];

/** Names of the declarations in a piece of CSS: the word before a colon that starts a declaration. */
const eigenschaften = (css: string) => [...css.matchAll(/(?<=[{;]\s*)(-?-?[a-zA-Z][\w-]*)\s*:/g)].map((m) => m[1]);

/** Splits at commas outside parentheses ("a 1s cubic-bezier(0, 0, 1, 1), b 2s" -> two parts). */
function teile(wert: string): string[] {
  const liste: string[] = [];
  let tiefe = 0;
  let anfang = 0;
  for (let i = 0; i < wert.length; i++) {
    if (wert[i] === '(') tiefe++;
    else if (wert[i] === ')') tiefe--;
    else if (wert[i] === ',' && tiefe === 0) {
      liste.push(wert.slice(anfang, i).trim());
      anfang = i + 1;
    }
  }
  liste.push(wert.slice(anfang).trim());
  return liste;
}

/** Every @keyframes block: its name and the properties it animates. */
function keyframes(css: string): Map<string, Set<string>> {
  const liste = new Map<string, Set<string>>();
  for (const m of css.matchAll(/@keyframes\s+([\w-]+)\s*\{/g)) {
    let tiefe = 1;
    let i = m.index + m[0].length;
    for (; i < css.length && tiefe > 0; i++) {
      if (css[i] === '{') tiefe++;
      else if (css[i] === '}') tiefe--;
    }
    if (tiefe > 0) throw new Error(`@keyframes ${m[1]} is not closed`);
    const animiert = eigenschaften(css.slice(m.index + m[0].length, i)).filter(
      (e) => !KEIN_ANIMIERTER_WERT.includes(e),
    );
    if (liste.has(m[1])) throw new Error(`@keyframes ${m[1]} twice`);
    liste.set(m[1], new Set(animiert));
  }
  return liste;
}
const KEYFRAMES = keyframes(ALLES_CSS);

/**
 * Every list of animations an element can run: the value of each animation-name, and of each animation shorthand the
 * keyframes it names (the part that is the name of a @keyframes block; a part naming none is kept as "?" + its text).
 */
function animationslisten(css: string): { deklaration: string; namen: string[] }[] {
  const listen = [...css.matchAll(/(?<=[{;]\s*)animation-name\s*:\s*([^;}]+)/g)].map((m) => ({
    deklaration: `animation-name: ${m[1].trim()}`,
    namen: teile(m[1]),
  }));
  for (const m of css.matchAll(/(?<=[{;]\s*)animation\s*:\s*([^;}]+)/g)) {
    const namen = teile(m[1]).map((teil) => {
      if (teil === 'none') return 'none';
      return teil.split(/\s+/).find((wort) => KEYFRAMES.has(wort)) ?? `?${teil}`;
    });
    listen.push({ deklaration: `animation: ${m[1].trim()}`, namen });
  }
  return listen;
}
const LISTEN = animationslisten(ALLES_CSS);

describe('CSS animations', () => {
  it('are read from the styles (control of the parser above)', () => {
    expect(STILE.map((s) => s.datei)).toContain('styles/global.css');
    // the flight, the fade and the arc of the sparks, the gradient of the hero and the sections sliding in
    expect([...KEYFRAMES.keys()]).toEqual(
      expect.arrayContaining(['funkenflug', 'funkenspritzer', 'funkenblende', 'funkenbogen', 'verlauf', 'einblenden']),
    );
    expect(KEYFRAMES.get('funkenflug')).toEqual(new Set(['transform']));
    expect(KEYFRAMES.get('funkenblende')).toEqual(new Set(['opacity']));
    expect(KEYFRAMES.get('einblenden')).toEqual(new Set(['opacity', 'transform']));
    expect(LISTEN).toContainEqual({
      deklaration: 'animation-name: funkenflug, funkenblende',
      namen: ['funkenflug', 'funkenblende'],
    });
    expect(LISTEN).toContainEqual({
      deklaration: 'animation: verlauf 24s ease-in-out infinite alternate',
      namen: ['verlauf'],
    });
    expect(eigenschaften('a { animation-name: x; --b: 1 } c{d:e}')).toEqual(['animation-name', '--b', 'd']);
  });

  it('use only animation properties that exist', () => {
    const fremd = STILE.flatMap(({ datei, css }) =>
      eigenschaften(css)
        .filter((e) => /^(?:-\w+-)?animation/.test(e) && !ANIMATIONS_EIGENSCHAFTEN.includes(e))
        .map((e) => `${datei}: ${e}`),
    );
    expect(fremd).toEqual([]);
  });

  it('never let one element run two animations of the same property, so no spark runs two transform animations', () => {
    const doppelt = LISTEN.flatMap(({ deklaration, namen }) => {
      const gesehen = new Map<string, string>();
      const funde: string[] = [];
      for (const name of namen) {
        for (const eigenschaft of KEYFRAMES.get(name) ?? []) {
          const vorher = gesehen.get(eigenschaft);
          if (vorher) funde.push(`${deklaration}: ${vorher} and ${name} both animate ${eigenschaft}`);
          else gesehen.set(eigenschaft, name);
        }
      }
      return funde;
    });
    expect(doppelt).toEqual([]);
  });

  it('name only keyframes that exist, and every @keyframes block is used', () => {
    const genannt = new Set(LISTEN.flatMap((l) => l.namen));
    expect(
      LISTEN.flatMap(({ deklaration, namen }) =>
        namen.filter((n) => n !== 'none' && !KEYFRAMES.has(n)).map((n) => `${deklaration}: ${n}`),
      ),
      'animations without keyframes',
    ).toEqual([]);
    expect(
      [...KEYFRAMES.keys()].filter((n) => !genannt.has(n)),
      'keyframes no animation names',
    ).toEqual([]);
  });

  it('read every custom property the global styles declare', () => {
    // Read where it is used: var() in any style sheet, component, page or script of the site (a script setting one on an
    // element counts as declaring it, not as reading it).
    const gelesen = new Set(
      ALLE.filter((p) => /\.(css|astro|ts|js|mjs|svg)$/.test(p)).flatMap((p) =>
        [...lesen(p).matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1]),
      ),
    );
    const deklariert = new Set(eigenschaften(GLOBAL).filter((e) => e.startsWith('--')));
    expect(deklariert.size, 'custom properties declared (control)').toBeGreaterThan(20);
    expect([...deklariert].filter((d) => !gelesen.has(d))).toEqual([]);
  });
});
