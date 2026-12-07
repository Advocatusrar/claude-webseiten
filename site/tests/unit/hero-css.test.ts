// Styles of the start page hero (src/styles/global.css), read as source. The line above the heading (.hero-kicker,
// "Unabhängig. Ohne Werbung. Mit Quellen.", in English "Independent. No advertising. With sources.") is gone, with its
// rules, from both start pages. On small screens a float beside the upper lines of the heading leaves --wort for the
// widest part of the heading that must not break, and that depends on the language: German "vergleichen,", English
// "Ferro rods:" (two words that stay on one line). So each language has its own --wort and its own container queries
// that repeat the number (a query cannot read a custom property): the one that stops breaking words once the part fits,
// and the one that hides the sparks where it does not. Each is checked to be in step, as are the comments that name
// the part and the numbers. The
// subheading (.hero-unter) uses only the design tokens of :root and no font of its own, and the styles load no fonts
// and nothing from other servers. In the jet from 48rem, --vorlauf (on .hero-titel) moves the frame of the sparks
// further left where the heading is small, and the start of the sparks into it by as much, so their tails stay inside
// it; the three places that read it are checked to move in step, and the graphic to keep the width it is drawn for
// (max-width: none), so the sparks stay where they are (hero-klein-de.spec.ts checks the result in the browser).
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
    wort: 'Ferro rods:',
    titel: [':lang(en) .hero-titel'],
    wortlaut: ':lang(en) .hero-wortlaut',
    kommentar: /and the ([\d.]+)em in the English query that of the English\s+heading/,
  },
] as const;

/** Every --wort declaration of the hero part, with its rule. */
const WORT = HERO_REGELN.flatMap((r) =>
  [...r.inhalt.matchAll(/--wort\s*:\s*([^;]+);/g)].map((m) => ({ regel: r, wert: m[1].trim() })),
);
/**
 * Every unnamed container query "at most" on the width of the hero part: where the heading is not wider than --wort of a
 * language, the sparks of that language are off.
 */
const OHNE_RAUM = HERO_REGELN.flatMap((r) =>
  r.rahmen
    .map((rahmen) => /^@container\s*\(\s*width\s*<=\s*([\d.]+em)\s*\)$/.exec(rahmen))
    .filter((m) => m !== null)
    .map((m) => ({ regel: r, wert: m[1] })),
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

  it('hide the sparks of each language where the heading is not wider than its --wort, and nowhere else', () => {
    // German is every language but English here (:not(:lang(en))), English is :lang(en); one entry per selector.
    const sprachVon = (selektor: string) =>
      /:not\(:lang\(en\)\)/.test(selektor) ? 'de' : /:lang\(en\)/.test(selektor) ? 'en' : 'beide';
    const gefunden = OHNE_RAUM.flatMap((a) =>
      a.regel.selektor.split(',').map((selektor) => ({
        sprache: sprachVon(selektor),
        selektor: selektor.trim(),
        wert: a.wert,
      })),
    );
    expect(gefunden.length, 'selectors in "at most" container queries').toBeGreaterThan(0);
    for (const s of SPRACHEN) {
      const wort = WORT.find((w) => (s.titel as readonly string[]).includes(w.regel.selektor))!.wert;
      const eigene = gefunden.filter((g) => g.sprache === s.sprache);
      // The graphic and its frame are hidden in that query, and the accent word becomes plain text again.
      expect(
        eigene.map((g) => g.selektor.replace(/:not\(:lang\(en\)\)|:lang\(en\)/g, '')).sort(),
        `selectors for ${s.sprache} without room beside the words`,
      ).toEqual(['.hero-akzent', '.hero-funken', '.hero-funken-rahmen']);
      expect([...new Set(eigene.map((g) => g.wert))], `number of that query for ${s.sprache}`).toEqual([wort]);
    }
    expect(
      gefunden.filter((g) => g.sprache === 'beide').map((g) => g.selektor),
      'selectors for no language',
    ).toEqual([]);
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

  it('make up for a small heading in the jet from 48rem with --vorlauf: the frame starts that much further left, the sparks start that much further into it, and their way is that much shorter', () => {
    // The jet from 48rem (global.css, "Wide screens from 48rem").
    const strahl = ['@media (min-width: 48rem)', '@supports (top: anchor(--hero-funken-quelle top))'].join(' ');
    const deklarationen = HERO_REGELN.flatMap((r) =>
      [...r.inhalt.matchAll(/(?:^|[\s;])--vorlauf\s*:\s*([^;]+);/g)].map((m) => ({ regel: r, wert: normal(m[1]) })),
    );
    expect(
      deklarationen.map((d) => `${d.regel.rahmen.join(' ')} ${d.regel.selektor}`),
      '--vorlauf declarations',
    ).toEqual([`${strahl} .hero-titel`]);
    // A length in px less the start of the sparks in em, never below 0: from some heading size on nothing moves.
    const formel = /^max\(\s*0(?:px)?\s*,\s*calc\(\s*([\d.]+)px\s*-\s*([\d.]+)em\s*\)\s*\)$/.exec(
      deklarationen[0].wert,
    );
    expect(formel, `value of --vorlauf: ${deklarationen[0].wert}`).not.toBeNull();
    const [, px, em] = formel!;

    // Used in exactly three places, each in the jet, so in the heading (.hero-titel) where it is declared.
    const ohneKommentare = CSS.replace(/\/\*[\s\S]*?\*\//g, ' ');
    expect(ohneKommentare.match(/var\(\s*--vorlauf\s*\)/g) ?? [], 'uses of --vorlauf in global.css').toHaveLength(3);
    const benutzt = HERO_REGELN.flatMap((r) =>
      [...r.inhalt.matchAll(/([\w-]+)\s*:\s*([^;]*var\(\s*--vorlauf\s*\)[^;]*);/g)].map((m) => ({
        ort: `${r.rahmen.join(' ')} ${r.selektor} ${m[1]}`,
        eigenschaft: m[1],
        wert: normal(m[2]),
      })),
    );
    expect(benutzt.map((b) => b.ort).sort(), 'declarations that read --vorlauf').toEqual(
      [
        `${strahl} .hero .hero-inhalt .hero-titel .hero-funken-rahmen left`,
        `${strahl} .hero .hero-inhalt .hero-titel .hero-funken --ex`,
        `${strahl} .hero-funken > g transform`,
      ].sort(),
    );
    const wert = (eigenschaft: string) => benutzt.find((b) => b.eigenschaft === eigenschaft)!.wert;
    // The frame: its left edge --vorlauf further left of the end of the first part.
    expect(wert('left'), 'left edge of the frame').toMatch(
      /^calc\(anchor\(--hero-funken-quelle right\) - [\d.]+em - var\(--vorlauf\)\)$/,
    );
    // The start: --vorlauf further into the frame, from the same em that --vorlauf counts from.
    expect(wert('transform'), 'start of the sparks').toMatch(
      new RegExp(`^translate\\(calc\\(${em.replace('.', '\\.')}em \\+ var\\(--vorlauf\\)\\), [\\d.]+em\\)$`),
    );
    // The way to the right: the frame less the start, the room kept free at its end and --vorlauf.
    expect(wert('--ex'), 'width of the way to the right').toMatch(
      /^calc\(\(100cqw - [\d.]+em - var\(--vorlauf\)\) \/ 100\)$/,
    );
    // The graphic keeps the width it is drawn for, also in a frame narrower than that: squeezed to the frame by the
    // max-width of the base rule for svg, the sparks would leave their paths and --vorlauf would move them.
    const grafik = HERO_REGELN.filter(
      (r) => r.selektor === '.hero .hero-inhalt .hero-titel .hero-funken' && r.rahmen.join(' ') === strahl,
    ).map((r) => normal(r.inhalt));
    expect(grafik, 'rule of the graphic in the jet').toHaveLength(1);
    expect(grafik[0], 'rule of the graphic in the jet').toMatch(/(?:^|; )width: 400px;/);
    expect(grafik[0], 'rule of the graphic in the jet').toMatch(/(?:^|; )max-width: none;/);
    // The comment of the declaration names the length and the heading size from which it is 0.
    const kommentar = normal(HERO.slice(deklarationen[0].regel.von, deklarationen[0].regel.bis));
    expect(kommentar, 'comment on --vorlauf').toContain(`${px} px`);
    expect(kommentar, 'comment on --vorlauf').toContain(`${(Number(px) / Number(em)).toFixed(1)} px`);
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
