// The age calculator (RechnerAlter.astro, RechnerAlterEn.astro) after the operator's decisions of 18 December 2026, as
// a component in both languages and on the calculator pages /rechner/ and /en/calculators/ (with the real data of
// src/data/rechner.json):
// - its introduction says what it shows (the length and a range for the diameter, no "Hinweis zur Aufsicht" / "note on
//   supervision" any more); only with the property `kinderSeite` (on "Nach dem Feuerkurs", checked there in
//   nach-dem-feuerkurs.test.ts) it goes on with the sentence that the values say nothing about whether a child should
//   strike sparks yet; the calculator pages have the introduction without it, and the sentence nowhere;
// - the result has no supervision line: no row and no field for it, no label "Aufsicht (ungeprüfte Annahme)" /
//   "Supervision (unverified assumption)" anywhere, and no word for supervision in the result, for every age group as
//   default age; the table "Alle Altersgruppen" / "All age groups" keeps its column with the note of every group (the
//   structure of the notes: rechner-aufsicht.test.ts; the script and the announcement: tests/e2e/rechner-herkunft.spec.ts
//   and comparison-rechner.spec.ts);
// - with the real data, "Annahme" / "assumption" for the diameter stands visible (outside the closed table) only in the
//   sentence of the result: neither the box above nor the small print under the result names the diameter or the word.
// Where the origin of the values and the note of the groups stand: rechner-herkunft.test.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import RechnerAlter from '../../src/components/RechnerAlter.astro';
import daten from '../../src/data/rechner.json';
import type { RechnerDaten } from '../../src/lib/rechner';
import { aufsichtEn } from '../../src/lib/rechner-en';
import { url } from '../../src/lib/url';
import Calculators from '../../src/pages/en/calculators.astro';
import Rechner from '../../src/pages/rechner.astro';
import { entitaeten } from '../e2e/ich-form';

/** getCollection: the articles and products from their source files (the data store is stale or missing in vitest). */
vi.mock('astro:content', async (original) => {
  const echt = await original<typeof import('astro:content')>();
  const { sammlungAusDateien } = await import('./sammlungen');
  const { produkteAusDateien, produkttexteAusDateien } = await import('./produktquellen');
  return {
    ...echt,
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege: readonly unknown[] =
        name === 'blog' || name === 'blog-en'
          ? sammlungAusDateien(name)
          : name === 'produkte'
            ? produkteAusDateien()
            : name === 'produkttexte' || name === 'produkttexte-en'
              ? produkttexteAusDateien(name)
              : [];
      return eintraege.filter((e) => !filter || filter(e));
    },
  };
});

type Sprache = 'de' | 'en';
const SPRACHEN: Sprache[] = ['de', 'en'];

/** The data module the component imports; it reads it on each render. A test sets the default age (restored). */
const D = daten as unknown as RechnerDaten;
const GRUPPEN = D.stablaenge_nach_alter.altersgruppen;
const REGLER = D.stablaenge_nach_alter.regler.alter;
const STANDARD_ECHT = REGLER.default;
afterEach(() => {
  REGLER.default = STANDARD_ECHT;
});

/** What the calculator must say, written out. */
const SOLL: Record<
  Sprache,
  {
    einleitung: string;
    werteSatz: string;
    spalte: string;
    titelAnnahme: string;
    aufsichtWort: RegExp;
    annahme: RegExp;
    durchmesser: RegExp;
    aufsicht: (g: (typeof GRUPPEN)[number]) => string;
  }
> = {
  de: {
    einleitung:
      'Ein Feuerstahl sollte zur Hand passen, die ihn hält. Der Rechner zeigt für ein Alter die Länge und eine Spanne für den Durchmesser.',
    werteSatz:
      'Die Werte sagen nichts darüber aus, ob ein Kind schon Funken schlagen sollte. Das entscheidet die Aufsicht.',
    spalte: 'Aufsicht',
    titelAnnahme: 'Aufsicht (ungeprüfte Annahme)',
    aufsichtWort: /aufsicht/i,
    annahme: /\bAnnahme\b/g,
    durchmesser: /durchmesser/i,
    aufsicht: (g) => g.aufsicht ?? '',
  },
  en: {
    einleitung:
      'A ferro rod should fit the hand holding it. For a given age, the calculator shows the length and a range for the diameter.',
    werteSatz:
      'The values say nothing about whether a child should strike sparks yet. That is for the supervising adult to decide.',
    spalte: 'Supervision',
    titelAnnahme: 'Supervision (unverified assumption)',
    aufsichtWort: /supervis/i,
    annahme: /\bassumption\b/gi,
    durchmesser: /diameter/i,
    aufsicht: (g) => aufsichtEn(g.aufsicht),
  },
};

// --- reading the HTML --------------------------------------------------------------------------------------------

/** The text of an HTML fragment: tags removed, character references decoded, white space collapsed. */
const text = (fragment: string | undefined) =>
  entitaeten((fragment ?? '').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:])/g, '$1')
    .trim();

/** The element that starts with the first match of `start` (an opening tag of `name`), up to its own closing tag. */
function element(html: string, start: RegExp, name: string): string | undefined {
  const m = start.exec(html);
  if (!m) return undefined;
  const re = new RegExp(`<(/?)${name}\\b[^>]*>`, 'gi');
  re.lastIndex = m.index;
  let tiefe = 0;
  for (let t = re.exec(html); t; t = re.exec(html)) {
    tiefe += t[1] ? -1 : 1;
    if (tiefe === 0) return html.slice(m.index, t.index + t[0].length);
  }
  return undefined;
}

/**
 * The age calculators of a piece of HTML, and for the first one, measured in one go: its introduction (the paragraph
 * right after its heading), the result (div class="ergebnis"), the part outside the closed table (the calculator without
 * its details block), the sentence of the result, the boxes above it, the small print under the result, the supervision
 * cells of the table in order, and whether a row, field or label for supervision stands anywhere in it.
 */
function vermessen(html: string, sprache: Sprache) {
  const anzahl = [...html.matchAll(/<section\b[^>]*\bdata-rechner="alter"/g)].length;
  const r = element(html, /<section\b[^>]*\bdata-rechner="alter"[^>]*>/, 'section') ?? '';
  const ergebnis = element(r, /<div\b[^>]*\bclass="ergebnis"[^>]*>/, 'div') ?? '';
  const block = element(r, /<details\b[^>]*>/, 'details') ?? '';
  return {
    anzahl,
    einleitung: text(/<\/h2>\s*<p\b[^>]*>([\s\S]*?)<\/p>/.exec(r)?.[1]),
    ergebnis: text(ergebnis),
    sichtbar: r.replace(block, ''),
    satz: text(/<p\b[^>]*\bdata-feld="satz"[^>]*>([\s\S]*?)<\/p>/.exec(r)?.[1]),
    boxen: [...r.matchAll(/<p\b[^>]*\brole="note"[^>]*>([\s\S]*?)<\/p>/g)].map((m) => text(m[1])),
    klein: text(/\bdata-ansage\b[^>]*><\/p>\s*<p\b[^>]*\bclass="klein"[^>]*>([\s\S]*?)<\/p>/.exec(r)?.[1]),
    spalte: [
      ...block.matchAll(new RegExp(`<td\\b[^>]*\\bdata-label="${SOLL[sprache].spalte}"[^>]*>([\\s\\S]*?)</td>`, 'g')),
    ].map((m) => text(m[1])),
    aufsichtMarkup: [...r.matchAll(/\bdata-(?:zeile|feld)="aufsicht[^"]*"/g)].map((m) => m[0]),
    titel: text(r).includes(SOLL[sprache].titelAnnahme),
  };
}

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: 'https://www.example.org' } });
});

const komponente = (sprache: Sprache, kinderSeite?: boolean) =>
  container.renderToString(RechnerAlter, { props: { sprache, ...(kinderSeite === undefined ? {} : { kinderSeite }) } });

describe.each(SPRACHEN)('%s age calculator', (sprache) => {
  const soll = SOLL[sprache];

  it.each([
    { fall: 'without the property', kinderSeite: undefined, mit: false },
    { fall: 'kinderSeite false', kinderSeite: false, mit: false },
    { fall: 'kinderSeite', kinderSeite: true, mit: true },
  ])('introduction, $fall: the sentence on the values only with kinderSeite', async ({ kinderSeite, mit }) => {
    const html = await komponente(sprache, kinderSeite);
    const m = vermessen(html, sprache);
    expect(m.anzahl).toBe(1);
    expect(m.einleitung).toBe(mit ? `${soll.einleitung} ${soll.werteSatz}` : soll.einleitung);
    expect(text(html).split(soll.werteSatz).length - 1, 'the sentence on the values').toBe(mit ? 1 : 0);
  });

  it('no supervision line in the result for any age group as default age; the table keeps the note of every group', async () => {
    expect(GRUPPEN.length, 'age groups').toBeGreaterThan(1);
    for (const [i, g] of GRUPPEN.entries()) {
      REGLER.default = g.von;
      const m = vermessen(await komponente(sprache), sprache);
      const fall = `default age ${g.von} (group ${i})`;
      // control: the result is that of this group (its sentence names the age)
      expect(m.satz, `${fall}: sentence`).toContain(`${g.von} ${sprache === 'de' ? 'Jahre' : 'years'}`);
      expect(m.aufsichtMarkup, `${fall}: row or field for supervision`).toEqual([]);
      expect(m.titel, `${fall}: label "${soll.titelAnnahme}"`).toBe(false);
      expect(m.ergebnis.match(soll.aufsichtWort), `${fall}: supervision in the result`).toBeNull();
      expect(m.spalte, `${fall}: column "${soll.spalte}" of the table`).toEqual(GRUPPEN.map((x) => soll.aufsicht(x)));
    }
  });

  it('real data: "Annahme" / "assumption" visible only in the sentence of the result; box and small print do not name the diameter', async () => {
    const m = vermessen(await komponente(sprache), sprache);
    const sichtbar = text(m.sichtbar);
    const imSatz = m.satz.match(soll.annahme) ?? [];
    // the sentence of the default age names the assumption of the diameter (every group an assumption in the real data)
    expect(imSatz.length, 'in the sentence of the result').toBeGreaterThan(0);
    expect(sichtbar.match(soll.annahme)?.length, 'visible outside the table').toBe(imSatz.length);
    expect(m.boxen.length, 'box above the calculator').toBeGreaterThan(0);
    for (const box of m.boxen) expect(box, 'box').not.toMatch(soll.durchmesser);
    expect(m.klein, 'small print under the result').not.toBe('');
    expect(m.klein, 'small print under the result').not.toMatch(soll.durchmesser);
    expect(m.klein, 'small print under the result').not.toMatch(soll.annahme);
  });
});

describe('the calculator pages, with the real data', () => {
  it.each([
    { sprache: 'de' as const, seite: Rechner, pfad: 'rechner/' },
    { sprache: 'en' as const, seite: Calculators, pfad: 'en/calculators/' },
  ])(
    '/$pfad: the introduction without the sentence on the values, the sentence nowhere; no supervision line in the result',
    async ({ sprache, seite, pfad }) => {
      const html = await container.renderToString(seite, {
        request: new Request(new URL(url(pfad), 'https://www.example.org')),
      });
      const m = vermessen(html, sprache);
      expect(m.anzahl, 'one age calculator').toBe(1);
      expect(m.einleitung).toBe(SOLL[sprache].einleitung);
      expect(text(html)).not.toContain(SOLL[sprache].werteSatz);
      expect(m.aufsichtMarkup).toEqual([]);
      expect(m.ergebnis.match(SOLL[sprache].aufsichtWort)).toBeNull();
    },
  );
});
