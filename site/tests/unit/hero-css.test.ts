// Styles of the start page hero (src/styles/global.css), read as source. The line above the heading (.hero-kicker,
// "Unabhängig. Ohne Werbung. Mit Quellen.", in English "Independent. No advertising. With sources.") is gone, with its
// rules, from both start pages. On small screens a float beside the upper lines of the heading leaves --wort for the
// widest word of the heading, and that word depends on the language: German "vergleichen,", English "compare,". So each
// language has its own --wort and its own container query that repeats the number (a query cannot read a custom
// property), and each pair is checked to be in step, as are the comments that name the word and the numbers. The
// subheading (.hero-unter) uses only the design tokens of :root and no font of its own, and the styles load no fonts
// and nothing from other servers.
// The browser tests in tests/e2e/hero-wortlaut.spec.ts measure the widths in the fonts the heading falls back to.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const CSS = readFileSync(new URL('../../src/styles/global.css', import.meta.url), 'utf8');
const STARTSEITE = readFileSync(new URL('../../src/pages/index.astro', import.meta.url), 'utf8');
const STARTSEITE_EN = readFileSync(new URL('../../src/pages/en/index.astro', import.meta.url), 'utf8');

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

/**
 * A style rule with its selector, the at-rules it sits in (outermost first), its declarations and where it is in the
 * source: from the end of what came before it (so the comment above it is included) to its closing brace.
 */
type Regel = { selektor: string; rahmen: string[]; inhalt: string; von: number; bis: number };

/** Every innermost rule of the styles (a block without blocks inside), comments ignored. */
function regeln(css: string): Regel[] {
  // Comments become spaces, so positions stay those of the source.
  const ohne = css.replace(/\/\*[\s\S]*?\*\//g, (k) => k.replace(/[^\n]/g, ' '));
  const stapel: { kopf: string; von: number; anfang: number; kinder: boolean }[] = [];
  const liste: Regel[] = [];
  let marke = 0;
  for (let i = 0; i < ohne.length; i++) {
    const c = ohne[i];
    if (c === '{') {
      if (stapel.length > 0) stapel[stapel.length - 1].kinder = true;
      stapel.push({ kopf: ohne.slice(marke, i).replace(/\s+/g, ' ').trim(), von: marke, anfang: i + 1, kinder: false });
      marke = i + 1;
    } else if (c === '}') {
      const block = stapel.pop();
      if (!block) throw new Error(`unbalanced } at ${i}`);
      if (!block.kinder) {
        liste.push({
          selektor: block.kopf,
          rahmen: stapel.map((s) => s.kopf),
          inhalt: ohne.slice(block.anfang, i),
          von: block.von,
          bis: i,
        });
      }
      marke = i + 1;
    } else if (c === ';' && stapel.length === 0) {
      marke = i + 1;
    }
  }
  if (stapel.length > 0) throw new Error('unbalanced { in the styles');
  return liste;
}

const HERO = heroTeil(CSS);
const HERO_REGELN = regeln(HERO);

/** Both start pages: the language, the widest word of its heading and the selectors of its rules. */
const SPRACHEN = [
  {
    sprache: 'de',
    wort: 'vergleichen,',
    // German is the default of the heading; a rule only for German would do as well.
    titel: ['.hero-titel', ':lang(de) .hero-titel'],
    wortlaut: ':lang(de) .hero-wortlaut',
    kommentar: /The ([\d.]+)em in the query is --wort of the German heading/,
  },
  {
    sprache: 'en',
    wort: 'compare,',
    titel: [':lang(en) .hero-titel'],
    wortlaut: ':lang(en) .hero-wortlaut',
    kommentar: /and the ([\d.]+)em in the English query that of the English\s+heading/,
  },
] as const;

/** Every --wort declaration of the hero part, with its rule. */
const WORT = HERO_REGELN.flatMap((r) =>
  [...r.inhalt.matchAll(/--wort\s*:\s*([^;]+);/g)].map((m) => ({ regel: r, wert: m[1].trim() })),
);
/** Every unnamed container query on the width of the hero part (the named ones, "hero", place the sparks). */
const ABFRAGEN = HERO_REGELN.flatMap((r) =>
  r.rahmen
    .map((rahmen) => /^@container\s*\(\s*width\s*>=\s*([\d.]+em)\s*\)$/.exec(rahmen))
    .filter((m) => m !== null)
    .map((m) => ({ regel: r, wert: m[1] })),
);

const normal = (s: string) => s.replace(/\s+/g, ' ').trim();

describe('start page hero styles', () => {
  it('have no rule and no mention of the removed kicker line, and neither start page has such an element', () => {
    expect(CSS).not.toMatch(/hero-kicker/);
    expect(STARTSEITE).not.toMatch(/hero-kicker/);
    expect(STARTSEITE).not.toMatch(/Unabhängig\.\s*Ohne Werbung\.\s*Mit Quellen\./i);
    expect(STARTSEITE_EN).not.toMatch(/hero-kicker/);
    expect(STARTSEITE_EN).not.toMatch(/Independent\.\s*No advertising\.\s*With sources\./i);
  });

  it('are read rule by rule (control of the parser above)', () => {
    expect(HERO_REGELN.length, 'rules in the hero part').toBeGreaterThan(20);
    expect(HERO_REGELN.filter((r) => r.selektor === '.hero-unter').map((r) => normal(r.inhalt))).toEqual([
      normal(regel(HERO, '.hero-unter')),
    ]);
    // The rules the checks below rely on are found with their at-rules.
    expect(WORT.length, '--wort declarations').toBeGreaterThan(0);
    expect(ABFRAGEN.length, 'container queries on the width').toBeGreaterThan(0);
  });

  it('set --wort once per language, both on small screens only, and no other --wort', () => {
    expect(
      WORT.map((w) => `${w.regel.rahmen.join(' ')} ${w.regel.selektor} { --wort: ${w.wert} }`),
      '--wort declarations',
    ).toHaveLength(SPRACHEN.length);
    for (const s of SPRACHEN) {
      const eigene = WORT.filter((w) => (s.titel as readonly string[]).includes(w.regel.selektor));
      expect(
        eigene.map((w) => w.wert),
        `--wort for ${s.sprache} (${s.titel.join(' or ')})`,
      ).toHaveLength(1);
      expect(eigene[0].wert, `--wort for ${s.sprache} is a length in em of the heading`).toMatch(/^[\d.]+em$/);
      expect(eigene[0].regel.rahmen, `--wort for ${s.sprache} sits on small screens`).toEqual([
        '@media (max-width: 40rem)',
      ]);
    }
  });

  it('repeat the --wort of each language in its own container query and nowhere else', () => {
    expect(
      ABFRAGEN.map((a) => `${a.regel.rahmen.join(' ')} ${a.regel.selektor}`),
      'container queries on the width',
    ).toHaveLength(SPRACHEN.length);
    const erklaerungen = new Set<string>();
    for (const s of SPRACHEN) {
      const wort = WORT.find((w) => (s.titel as readonly string[]).includes(w.regel.selektor))!.wert;
      const eigene = ABFRAGEN.filter((a) => a.regel.selektor === s.wortlaut);
      expect(
        eigene.map((a) => a.wert),
        `container queries for ${s.wortlaut}`,
      ).toHaveLength(1);
      expect(eigene[0].wert, `number in the container query for ${s.sprache}`).toBe(wort);
      // The query sits beside --wort (small screens) and holds nothing but this one rule.
      expect(eigene[0].regel.rahmen).toEqual(['@media (max-width: 40rem)', `@container (width >= ${wort})`]);
      expect(
        HERO_REGELN.filter((r) => r.rahmen.join() === eigene[0].regel.rahmen.join()).map((r) => r.selektor),
        `rules in the query for ${s.sprache}`,
      ).toEqual([s.wortlaut]);
      erklaerungen.add(normal(eigene[0].regel.inhalt));
      // The comment that tells to keep both in step names the same number.
      const kommentar = s.kommentar.exec(HERO);
      expect(kommentar, `comment on the query for ${s.sprache}`).not.toBeNull();
      expect(kommentar![1] + 'em', `number in the comment for ${s.sprache}`).toBe(wort);
    }
    // Every language wraps the same way once its widest word fits.
    expect([...erklaerungen], 'declarations of the queries').toEqual(['overflow-wrap: normal; hyphens: manual;']);
  });

  it('name the current widest word of each heading in the comments, not the old ones', () => {
    for (const s of SPRACHEN) {
      const w = WORT.find((x) => (s.titel as readonly string[]).includes(x.regel.selektor))!;
      // The comment above the rule of --wort, or inside it, names the word it was measured for.
      expect(HERO.slice(w.regel.von, w.regel.bis), `comment of --wort for ${s.sprache}`).toContain(`"${s.wort}"`);
    }
    expect(HERO).not.toMatch(/unabhängig/i);
    expect(HERO).not.toMatch(/\b6\.7em\b/);
    // The old English heading ("independently explained") and its --wort.
    expect(HERO).not.toMatch(/independently/i);
    expect(HERO).not.toMatch(/\b8\.1em\b/);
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
