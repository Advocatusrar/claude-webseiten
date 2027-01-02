// The start pages after the redesign of 11 December 2026 (src/pages/index.astro, src/pages/en/index.astro), rendered in
// the Astro container with the real collections (source files, sammlungen.ts and produktquellen.ts) and with changed or
// synthetic ones:
// - nachweis() (src/lib/messdaten.ts): the products with own measurements (block `messungen`) per kind and the newest
//   date of their data (`messungen.stand`, every kind of date, every category); undefined without measured products.
//   A product with only manufacturer data or only a test of its own (`eigenerTest`) is not counted.
// - The proof strip below the hero: heading, right after it the operator's two questions from the old hero as a paragraph
//   of their own without markup (his order of 29 December 2026: „Wie viel Griff hat der Striker (Schaber)? Reicht die
//   Schnur bis zur Stabspitze?“ / "How much handle does the striker (scraper) give you? Does the cord reach the tip of
//   the rod?", whatever the data say), the three numbers (12 rods, 11 strikers, 13 sets with the real files), the
//   newest date (22 November 2026), then the operator's sentence (approved 16 December 2026) as the whole rest of the
//   paragraph, written out: „Welche Feuerstarter ich verglichen habe, findest du hier, wie ich gemessen habe, findest du
//   da.“ with a link on „Welche Feuerstarter ich verglichen habe“ to the comparison and on „wie ich gemessen habe“ to
//   the test method; English „You will find which fire starters I compared here and how I measured them there.“, the
//   links on „which fire starters I compared“ and „how I measured them“. No note on ignition tests, no other link in
//   the paragraph or the strip. The numbers and the date follow changed data; without a date there is no date
//   sentence, without measured products no strip. It never says "getestet", "Testergebnis", "tested" or "test result":
//   these are measurements of dimensions, not tests. llms.txt names the numbers of the start page only while there are
//   measured products.
// - One article list instead of three (the topic cards with their lists are gone): the newest four published articles,
//   newest first, each with the names of its topics in its date line (new prop `themen` of ArtikelListe, written out
//   here, not read from src/lib/labels.ts), and no target group tags inside the list. Elsewhere ArtikelListe names no
//   topics unless asked to. The date line begins with the publication date, „Veröffentlicht: <pubDate>“ / "Published:
//   <pubDate>" (operator's decision of 1 January 2027, .claude/rules/artikel.md, "Datumsanzeige"; before, "Stand" with
//   the check date), never `stand` or `updatedDate`, so the dates of „Neueste Artikel“ grow older from top to bottom.
// - One row of target group chips: German, a link to the page of each group with a published article, plain text
//   "(noch keine Artikel)" for the others, but since 1 January 2027 (operator) „Hersteller (noch keine Artikel)“ is a
//   link to the page of the manufacturers all the same (it has content of its own); English, a link to the English page
//   of each group that has a published English article, plain text "(no articles yet)" for the others, the
//   manufacturers too (no link, never to the German page). No other links to target group pages in the main content
//   but the one of „Ich bin Linkshänder“ below.
// - „Was suchst du?“ / "What are you looking for?" (operator's decision of 29 December 2026), the section after the
//   overview photo in place of the calculators box (which is gone, with its button „Zu den Rechnern“ / "See the
//   calculators"): its H2, then a list (ul.wege) of four links (since 1 January 2027), „Ich will mit meinem Kind üben“
//   to the article on children (feuerstahl-mit-kindern), „Ich war bei dir im Feuerkurs“ to the page after the course
//   (nach-dem-feuerkurs/, always), „Ich bin Linkshänder“ to the article for left-handers
//   (feuerstahl-fuer-linkshaender) and „Wie lange hält mein Stab?“ to the lifetime calculator (rechner/
//   #rechner-lebensdauer), then the H3 „Einstieg nach Zielgruppe“ (id zielgruppen, the old H2 of the section at the end
//   of the page, which is gone) and the chips, and no other text (no sentence like „Ich suche nach meiner
//   Zielgruppe“, which the operator rejected). While the article for left-handers is a draft its link leads to the
//   page of that target group, and it is left out while that group has no published article. The German link to the
//   article on children stands whatever the collections hold (the page does not look it up; that it exists is the site
//   check's job, as for the hero buttons). English: "I want to practise with my child" to the published translation of
//   that article (found by `original`) and "I’m left-handed" to that of the article for left-handers, else to the English
//   page of the group while it has one; each left out otherwise, never a German page; "I was on your fire-lighting
//   course" to en/after-the-fire-lighting-course/ and "How long will my rod last?" to
//   en/calculators/#rechner-lebensdauer, always.
// The order of the parts below the hero, the photo right after the safety note and the hero buttons are checked in the
// browser (tests/e2e/hero-wortlaut.spec.ts) and in tests/unit/startseite-knoepfe.test.ts; the German chips in the
// browser also in tests/e2e/zielgruppen.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import ArtikelListe from '../../src/components/ArtikelListe.astro';
import { collections } from '../../src/content.config';
import type { Artikel, ArtikelEn } from '../../src/lib/blog';
import { nachweis } from '../../src/lib/messdaten';
import { absoluteUrl, url } from '../../src/lib/url';
import StartEn from '../../src/pages/en/index.astro';
import StartDe from '../../src/pages/index.astro';
import { GET as llmsTxt } from '../../src/pages/llms.txt';
import { artikelPfad, veroeffentlichte, zielgruppenMitEnglischerSeite, zielgruppenVon } from '../e2e/artikelquellen';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';
import { produkteAusDateien, type Produkt } from './produktquellen';
import { sammlungAusDateien } from './sammlungen';

type Sprache = 'de' | 'en';
type Name = 'blog' | 'blog-en';
const SPRACHEN: Sprache[] = ['de', 'en'];

/**
 * What getCollection gives: the articles from their source files and the products from theirs, or what a test sets in
 * `ersetzt` and `produkte` (reset after each test).
 */
const stand = vi.hoisted(() => ({
  ersetzt: {} as Partial<Record<'blog' | 'blog-en', readonly unknown[]>>,
  produkte: undefined as readonly unknown[] | undefined,
}));

vi.mock('astro:content', async (original) => {
  const echt = await original<typeof import('astro:content')>();
  const { sammlungAusDateien: ausDateien } = await import('./sammlungen');
  const dateien: Partial<Record<'blog' | 'blog-en', readonly unknown[]>> = {};
  return {
    ...echt,
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege: readonly unknown[] =
        name === 'blog' || name === 'blog-en'
          ? (stand.ersetzt[name] ?? (dateien[name] ??= ausDateien(name)))
          : name === 'produkte'
            ? (stand.produkte ?? produkteAusDateien())
            : [];
      return eintraege.filter((e) => !filter || filter(e));
    },
  };
});

afterEach(() => {
  stand.ersetzt = {};
  stand.produkte = undefined;
});

const SITE_URL = 'https://www.example.org';
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
});

type Komponente = Parameters<AstroContainer['renderToString']>[0];
const START_PFAD: Record<Sprache, string> = { de: '', en: 'en/' };

/** A start page rendered with the collections of the test. */
function startseite(sprache: Sprache): Promise<string> {
  return container.renderToString((sprache === 'en' ? StartEn : StartDe) as Komponente, {
    request: new Request(new URL(url(START_PFAD[sprache]), SITE_URL)),
  });
}

// --- HTML helpers ----------------------------------------------------------------------------------------------------

/** Text of a piece of HTML: no tags, entities decoded, white space collapsed. */
const text = (html: string | undefined) =>
  entitaeten((html ?? '').replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,:;])/g, '$1')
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

/** All elements of a name whose opening tag matches `start` (not nested in each other). */
function elemente(html: string, start: RegExp, name: string): string[] {
  const funde: string[] = [];
  let rest = html;
  for (;;) {
    const teil = element(rest, start, name);
    if (teil === undefined) return funde;
    funde.push(teil);
    rest = rest.slice(rest.indexOf(teil) + teil.length);
  }
}

/** Links of a piece of HTML: href and text. */
const links = (html: string) =>
  [...html.matchAll(/<a\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/a>/g)].map(([, attrs, inhalt]) => ({
    href: tags(`<a${attrs}>`, 'a')[0].href,
    text: text(inhalt),
  }));

const hauptteil = (html: string) => {
  const main = element(html, /<main\b[^>]*>/, 'main');
  expect(main, '<main>').toBeDefined();
  return main!;
};

// --- nachweis() ------------------------------------------------------------------------------------------------------

type Messungen = Record<string, unknown> & { stand: Record<string, Date> };
/** The measurements of a product of the list, to change them. */
const messungenVon = (liste: Produkt[], id: string) => {
  const p = liste.find((x) => x.id === id);
  expect(p, id).toBeDefined();
  return p!.data.messungen as unknown as Messungen;
};
/** Takes the measurements away from products of the list (by category or by id). */
function ohneMessungen(liste: Produkt[], wer: (p: Produkt) => boolean) {
  for (const p of liste.filter(wer)) delete (p.data as { messungen?: unknown }).messungen;
}
const tag = (d: Date | undefined) => d?.toISOString().slice(0, 10);

/** A product with manufacturer data only, and one with a test of its own but no measurements. */
const NUR_HERSTELLER = {
  id: 'synthetisch-hersteller',
  collection: 'produkte',
  data: {
    name: 'Synthetisch nur Hersteller',
    kategorie: 'feuerstahl',
    herstellerangaben: {},
    linkshaender: 'ungeprueft',
    kinderfreundlich: 'ungeprueft',
  },
} as unknown as Produkt;
const NUR_TEST = {
  id: 'synthetisch-getestet',
  collection: 'produkte',
  data: {
    name: 'Synthetisch getestet',
    kategorie: 'striker',
    herstellerangaben: {},
    linkshaender: 'ungeprueft',
    kinderfreundlich: 'ungeprueft',
    eigenerTest: {
      getestet_am: new Date('2026-12-09T00:00:00Z'),
      tester: 'Test Person',
      gemessen: { laenge_mm: 100 },
      bewertung: { funken: 4 },
    },
  },
} as unknown as Produkt;

describe('nachweis(): products with own measurements per kind and the newest date of their data', () => {
  it('the real product files: 12 rods, 11 strikers, 13 sets, newest date 22 November 2026', () => {
    const n = nachweis(produkteAusDateien());
    expect({ ...n, stand: tag(n?.stand) }).toEqual({ staebe: 12, striker: 11, sets: 13, stand: '2026-11-22' });
  });

  it('no product, or none with measurements (manufacturer data only, a test of its own only): undefined', () => {
    expect(nachweis([])).toBeUndefined();
    expect(nachweis([NUR_HERSTELLER, NUR_TEST])).toBeUndefined();
    const ohne = produkteAusDateien();
    ohneMessungen(ohne, () => true);
    expect(nachweis(ohne)).toBeUndefined();
  });

  it('a product with manufacturer data only or a test of its own only is not counted, and its test date is no date of the data', () => {
    const n = nachweis([...produkteAusDateien(), NUR_HERSTELLER, NUR_TEST]);
    expect({ ...n, stand: tag(n?.stand) }).toEqual({ staebe: 12, striker: 11, sets: 13, stand: '2026-11-22' });
  });

  it('counts each kind on its own: without the sets, then without strikers and sets', () => {
    const liste = produkteAusDateien();
    ohneMessungen(liste, (p) => p.data.kategorie === 'set');
    // a striker date newer than every other: it counts while the strikers have their measurements
    messungenVon(liste, 'striker-sharpal-129n').stand.kanten = new Date('2026-12-07');
    const mitStriker = nachweis(liste);
    expect({ ...mitStriker, stand: tag(mitStriker?.stand) }).toEqual({
      staebe: 12,
      striker: 11,
      sets: 0,
      stand: '2026-12-07',
    });
    ohneMessungen(liste, (p) => p.data.kategorie === 'striker');
    const n = nachweis(liste);
    // the rods alone: their newest date is that of the diameters of the four rods from the operator's measurement
    // sheet (22 November 2026, confirmed on 2 January 2027), after the lengths (21 November 2026)
    expect({ ...n, stand: tag(n?.stand) }).toEqual({ staebe: 12, striker: 0, sets: 0, stand: '2026-11-22' });
  });

  // One date newer than all others, in each kind of date and on each category that has it.
  it.each([
    ['lengths of a rod', 'stab-ember-rock-xxl', 'laengen'],
    ['diameter of a rod', 'stab-bushmen-hardy-xl', 'durchmesser'],
    ['handles of a striker', 'striker-newaner-xxl', 'griffe'],
    ['edges of a striker', 'striker-sharpal-129n', 'kanten'],
    ['cord of a set', 'set-light-my-fire-army', 'griffe'],
  ])('the newest date counts wherever it stands: %s', (_, id, art) => {
    const liste = produkteAusDateien();
    messungenVon(liste, id).stand[art] = new Date('2026-12-07');
    expect(tag(nachweis(liste)?.stand)).toBe('2026-12-07');
  });

  it('the newest, not the first or last date: an older date added changes nothing', () => {
    const liste = produkteAusDateien();
    messungenVon(liste, 'striker-sharpal-129n').stand.kanten = new Date('2026-01-05');
    expect(tag(nachweis(liste)?.stand)).toBe('2026-11-22');
  });

  it('no date at all: the counts and no date', () => {
    const liste = produkteAusDateien();
    for (const p of liste) (p.data.messungen as unknown as Messungen).stand = {};
    expect(nachweis(liste)).toEqual({ staebe: 12, striker: 11, sets: 13, stand: undefined });
  });
});

// --- the proof strip -------------------------------------------------------------------------------------------------

/** The proof strip as written out for the real product files (not read from the page or the labels). */
const STREIFEN: Record<
  Sprache,
  {
    titel: string;
    /** The operator's two questions, right after the heading (since 29 December 2026). */
    fragen: string;
    zahlen: [string, string][];
    datum: string;
    datumssatz: string;
    /** The sentence after the date: the whole rest of the paragraph (the operator's sentence, approved 16 December 2026). */
    satz: string;
    links: { href: string; text: string }[];
    verboten: RegExp;
  }
> = {
  de: {
    titel: 'Selbst gemessen',
    fragen: 'Wie viel Griff hat der Striker (Schaber)? Reicht die Schnur bis zur Stabspitze?',
    zahlen: [
      ['Stäbe', '12'],
      ['Striker', '11'],
      ['Sets', '13'],
    ],
    datum: '22. November 2026',
    datumssatz: 'Datenstand',
    satz: 'Welche Feuerstarter ich verglichen habe, findest du hier, wie ich gemessen habe, findest du da.',
    links: [
      { href: url('vergleichstest/'), text: 'Welche Feuerstarter ich verglichen habe' },
      { href: url('testmethode/'), text: 'wie ich gemessen habe' },
    ],
    verboten: /getestet|testergebnis/i,
  },
  en: {
    titel: 'Measured by me',
    fragen: 'How much handle does the striker (scraper) give you? Does the cord reach the tip of the rod?',
    zahlen: [
      ['Rods', '12'],
      ['Strikers', '11'],
      ['Sets', '13'],
    ],
    datum: '22 November 2026',
    datumssatz: 'Data as of',
    satz: 'You will find which fire starters I compared here and how I measured them there.',
    links: [
      { href: url('en/comparison/'), text: 'which fire starters I compared' },
      { href: url('en/test-method/'), text: 'how I measured them' },
    ],
    verboten: /\btested\b|\btest results?\b/i,
  },
};

/** A note on ignition tests in any form (the paragraph had one until 16 December 2026). */
const ZUENDTEST = /zündtest|ignition/i;

/** The proof strips of a page (section.nachweis) and what the first one says. */
function streifen(html: string) {
  const alle = elemente(html, /<section\b[^>]*\bclass="nachweis"[^>]*>/, 'section');
  const teil = alle[0] ?? '';
  const [kopf] = tags(teil, 'section');
  const h2 = /<h2\b([^>]*)>([\s\S]*?)<\/h2>/.exec(teil);
  const absatz = element(teil, /<p\b[^>]*\bclass="nachweis-text"[^>]*>/, 'p') ?? '';
  const fragen = elemente(teil, /<p\b[^>]*\bclass="nachweis-fragen"[^>]*>/, 'p');
  return {
    anzahl: alle.length,
    beschriftet:
      kopf?.['aria-labelledby'] !== undefined && kopf['aria-labelledby'] === tags(h2?.[0] ?? '', 'h2')[0]?.id,
    titel: text(h2?.[2]),
    zahlen: [...teil.matchAll(/<dt\b[^>]*>([\s\S]*?)<\/dt>\s*<dd\b[^>]*>([\s\S]*?)<\/dd>/g)].map(([, dt, dd]) => [
      text(dt),
      text(dd),
    ]),
    absatz: text(absatz),
    /** The paragraphs of the questions: how many, whether one follows the heading directly, its text, markup inside. */
    fragen: {
      anzahl: fragen.length,
      nachTitel: /<\/h2>\s*<p\b[^>]*\bclass="nachweis-fragen"/.test(teil),
      text: text(fragen[0]),
      markup: /^<p\b[^>]*>[^<]*<\/p>$/.test(fragen[0] ?? '') ? null : (fragen[0] ?? ''),
    },
    zeiten: tags(teil, 'time').map((t) => t.datetime),
    /** The links of the paragraph, and those of the whole strip (no other link may stand outside the paragraph). */
    absatzLinks: links(absatz),
    links: links(teil),
    text: text(teil),
  };
}

describe('proof strip below the hero', () => {
  describe.each(SPRACHEN)('%s', (sprache) => {
    const soll = STREIFEN[sprache];

    it('with the real product files: heading, the operator’s two questions, 12 rods, 11 strikers, 13 sets, the newest date, then the sentence with the links to the comparison and to the test method, nothing else', async () => {
      const s = streifen(await startseite(sprache));
      expect(s.anzahl, 'one proof strip').toBe(1);
      expect(s.beschriftet, 'section named by its heading').toBe(true);
      expect(s.titel).toBe(soll.titel);
      // the operator's questions from the old hero (29 December 2026): one paragraph right after the heading, word for
      // word, no markup inside
      expect(s.fragen, 'the questions').toEqual({ anzahl: 1, nachTitel: true, text: soll.fragen, markup: null });
      expect(s.zahlen).toEqual(soll.zahlen);
      expect(s.zeiten).toEqual(['2026-11-22']);
      // the whole paragraph: the date sentence, then the operator's sentence and nothing else (no ignition test note)
      expect(s.absatz).toBe(`${soll.datumssatz} ${soll.datum}. ${soll.satz}`);
      expect(s.absatz).not.toMatch(ZUENDTEST);
      // in the paragraph the comparison, then the test method, each on its words of the sentence; no other link in the strip
      expect(s.absatzLinks).toEqual(soll.links);
      expect(s.links).toEqual(soll.links);
      expect(s.text).not.toMatch(soll.verboten);
      // nothing else in the strip: its heading, the questions, the paragraph and the numbers, in this order
      expect(s.text, 'the whole strip').toBe([soll.titel, soll.fragen, s.absatz, ...soll.zahlen.flat()].join(' '));
    });

    it('the numbers and the date follow the product collection: one set fewer, a newer date of the striker edges', async () => {
      const liste = produkteAusDateien();
      ohneMessungen(liste, (p) => p.id === 'set-newaner-xxl');
      messungenVon(liste, 'striker-sharpal-129n').stand.kanten = new Date('2026-12-03');
      stand.produkte = liste;
      const s = streifen(await startseite(sprache));
      expect(s.zahlen).toEqual([soll.zahlen[0], soll.zahlen[1], [soll.zahlen[2][0], '12']]);
      expect(s.zeiten).toEqual(['2026-12-03']);
      expect(s.absatz).toContain(sprache === 'de' ? '3. Dezember 2026' : '3 December 2026');
    });

    it('without any date: no date sentence, the operator’s sentence is the whole paragraph', async () => {
      const liste = produkteAusDateien();
      for (const p of liste) (p.data.messungen as unknown as Messungen).stand = {};
      stand.produkte = liste;
      const s = streifen(await startseite(sprache));
      expect(s.zahlen).toEqual(soll.zahlen);
      expect(s.zeiten).toEqual([]);
      expect(s.absatz).not.toContain(soll.datumssatz);
      expect(s.absatz).toBe(soll.satz);
      expect(s.absatzLinks).toEqual(soll.links);
      expect(s.links).toEqual(soll.links);
      expect(s.fragen, 'the questions, without any date as with it').toEqual({
        anzahl: 1,
        nachTitel: true,
        text: soll.fragen,
        markup: null,
      });
    });

    it.each([
      ['no product at all', () => []],
      ['only products without measurements', () => [NUR_HERSTELLER, NUR_TEST]],
    ])('%s: no proof strip, the rest of the page is there', async (_, produkte) => {
      stand.produkte = produkte();
      const html = await startseite(sprache);
      expect(streifen(html).anzahl).toBe(0);
      expect(html).not.toContain('nachweis-titel');
      expect(html).toMatch(/<aside\b[^>]*aria-labelledby="sicherheit-zuerst"/);
      expect(html).toMatch(/<section\b[^>]*aria-labelledby="neueste"/);
    });
  });
});

describe('llms.txt: the line of the start page names the numbers only while there are measured products', () => {
  const START = '- [Start](%s): Startseite mit ';
  async function startZeile(): Promise<string> {
    const inhalt = await (await llmsTxt({} as Parameters<typeof llmsTxt>[0])).text();
    const zeilen = inhalt.split('\n').filter((z) => z.startsWith(START.replace('%s', absoluteUrl(''))));
    expect(zeilen, 'line of the start page').toHaveLength(1);
    return zeilen[0];
  }

  it('with the real product files: the numbers, the newest articles and the entries by target group', async () => {
    expect(await startZeile()).toBe(
      `${START.replace('%s', absoluteUrl(''))}den Zahlen zu den gemessenen Produkten, den neuesten Artikeln und Einstiegen nach Zielgruppe`,
    );
  });

  it.each([
    ['no product at all', () => []],
    ['only products without measurements', () => [NUR_HERSTELLER, NUR_TEST]],
  ])('%s: no numbers', async (_, produkte) => {
    stand.produkte = produkte();
    expect(await startZeile()).toBe(
      `${START.replace('%s', absoluteUrl(''))}den neuesten Artikeln und Einstiegen nach Zielgruppe`,
    );
  });
});

// --- the newest articles ---------------------------------------------------------------------------------------------

/** Names of the topics as the date line has to show them, written out. */
const THEMEN_NAMEN: Record<Sprache, Record<string, string>> = {
  de: {
    feuerstahl: 'Feuerstahl',
    striker: 'Striker',
    verbindung: 'Verbindung',
    sicherheit: 'Sicherheit',
    recht: 'Recht',
  },
  en: { feuerstahl: 'Ferro rod', striker: 'Striker', verbindung: 'Tether', sicherheit: 'Safety', recht: 'Law' },
};
const THEMEN_WORT: Record<Sprache, string> = { de: 'Themen', en: 'Topics' };

/** An entry as getCollection gives it: the data through the schema of the collection. */
function eintrag<S extends Name>(
  name: S,
  id: string,
  daten: {
    pubDate: string;
    updatedDate?: string;
    themen?: string[];
    zielgruppen?: string[];
    draft?: boolean;
    original?: string;
  },
): S extends 'blog' ? Artikel : ArtikelEn {
  const schema = collections[name].schema as unknown as { parse: (wert: unknown) => unknown };
  return {
    id,
    collection: name,
    body: 'Ein Absatz.',
    filePath: `src/content/${name}/${id}.md`,
    data: schema.parse({
      title: `Synthetischer Artikel ${id}`,
      description: 'Ein synthetischer Artikel für den Test der Startseite, lang genug für das Schema der Sammlung.',
      stand: '2026-11-01',
      themen: ['feuerstahl'],
      zielgruppen: ['einsteiger'],
      quellen: [{ titel: 'Quelle', url: 'https://www.example.org/quelle/', abgerufen: '2026-11-01' }],
      ...daten,
    }),
  } as unknown as S extends 'blog' ? Artikel : ArtikelEn;
}

/** The article lists of a page and, for the first one, each item: link, text of its date line. */
function artikellisten(html: string) {
  const listen = elemente(html, /<ul\b[^>]*\bclass="artikel-liste"[^>]*>/, 'ul');
  const eintraege = elemente(listen[0] ?? '', /<li\b[^>]*>/, 'li').map((li) => ({
    href: links(/<h3\b[^>]*>([\s\S]*?)<\/h3>/.exec(li)?.[1] ?? '')[0]?.href,
    meta: text(element(li, /<p\b[^>]*\bclass="meta"[^>]*>/, 'p')),
    zeiten: [
      ...(element(li, /<p\b[^>]*\bclass="meta"[^>]*>/, 'p') ?? '').matchAll(/<time\b[^>]*\sdatetime="([^"]*)"/g),
    ].map((m) => m[1]),
    verschachtelt: /<ul\b/.test(li),
  }));
  return { anzahl: listen.length, eintraege };
}

/** A day of the source files (a Date from the YAML or "2026-12-04") as the pages write it, written out. */
const MONATE: Record<Sprache, string[]> = {
  de: [
    'Januar',
    'Februar',
    'März',
    'April',
    'Mai',
    'Juni',
    'Juli',
    'August',
    'September',
    'Oktober',
    'November',
    'Dezember',
  ],
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
};
function geschrieben(wert: unknown, sprache: Sprache): { iso: string; text: string } {
  const d = wert instanceof Date ? wert : new Date(`${String(wert)}T00:00:00Z`);
  const iso = d.toISOString().slice(0, 10);
  const [jahr, monat, tag] = iso.split('-').map(Number);
  const name = MONATE[sprache][monat - 1];
  return { iso, text: sprache === 'en' ? `${tag} ${name} ${jahr}` : `${tag}. ${name} ${jahr}` };
}
/** The date line begins with the publication date: "Veröffentlicht: 4. Dezember 2026" ("Published: 4 December 2026"). */
const VEROEFFENTLICHT: Record<Sprache, string> = { de: 'Veröffentlicht', en: 'Published' };

/** The date line ends with the topics: " · Themen: A, B" ("Topics" in English). */
const themenZeile = (sprache: Sprache, themen: readonly string[]) =>
  `· ${THEMEN_WORT[sprache]}: ${themen.map((t) => THEMEN_NAMEN[sprache][t]).join(', ')}`;

describe('one list of the newest articles, with the topics of each article', () => {
  it.each(SPRACHEN)(
    '%s, real articles: the one article list of the page holds the published articles, each with its topics, no target group tags',
    async (sprache) => {
      const html = await startseite(sprache);
      const { anzahl, eintraege } = artikellisten(html);
      expect(anzahl, 'article lists on the page').toBe(1);
      const neueste = element(html, /<section\b[^>]*aria-labelledby="neueste"[^>]*>/, 'section') ?? '';
      expect(artikellisten(neueste).anzahl, 'the list stands in "Neueste Artikel" / "Latest articles"').toBe(1);
      // at most four, newest first (pubDate, then title, as src/lib/blog.ts sorts; the real articles share some dates)
      const zeit = (wert: unknown) => (wert instanceof Date ? wert : new Date(String(wert))).getTime();
      const quellen = veroeffentlichte(sprache)
        .sort(
          (a, b) =>
            zeit(b.daten.pubDate) - zeit(a.daten.pubDate) ||
            String(a.daten.title).localeCompare(String(b.daten.title), sprache === 'en' ? 'en-GB' : 'de'),
        )
        .slice(0, 4);
      expect(quellen.length, 'published articles').toBeGreaterThan(0);
      expect(eintraege.map((e) => e.href)).toEqual(quellen.map((a) => url(artikelPfad(a))));
      for (const e of eintraege) {
        const a = quellen.find((q) => url(artikelPfad(q)) === e.href)!;
        expect(e.meta.endsWith(themenZeile(sprache, a.daten.themen as string[])), `${e.href}: ${e.meta}`).toBe(true);
        // the publication date first, as the only date of the line
        const { iso, text: datum } = geschrieben(a.daten.pubDate, sprache);
        expect(e.meta.startsWith(`${VEROEFFENTLICHT[sprache]}: ${datum} · `), `${e.href}: ${e.meta}`).toBe(true);
        expect(e.zeiten, `${e.href}: dates of the line`).toEqual([iso]);
        expect(e.verschachtelt, `${e.href}: no tags inside the item`).toBe(false);
      }
      // so the dates grow older from top to bottom (the success criterion of 1 January 2027)
      const daten = eintraege.map((e) => e.zeiten[0]);
      expect(daten, 'dates of „Neueste Artikel“ from top to bottom').toEqual([...daten].sort().reverse());
    },
  );

  it('German, synthetic: the four newest published articles, newest first, each with all its topics in their order', async () => {
    stand.ersetzt = {
      blog: [
        eintrag('blog', 'f', { pubDate: '2026-11-01', themen: ['feuerstahl'] }),
        eintrag('blog', 'a', { pubDate: '2026-12-01', themen: ['verbindung'] }),
        eintrag('blog', 'c', { pubDate: '2026-12-05', themen: ['striker'], draft: true }),
        // checked and updated after all the others were published: the list still shows its publication date
        eintrag('blog', 'e', { pubDate: '2026-11-10', updatedDate: '2026-12-20', themen: ['sicherheit'] }),
        eintrag('blog', 'b', { pubDate: '2026-11-28', themen: ['recht', 'sicherheit'] }),
        eintrag('blog', 'd', { pubDate: '2026-11-20', themen: ['striker', 'feuerstahl'] }),
      ],
      'blog-en': [],
    };
    const { anzahl, eintraege } = artikellisten(await startseite('de'));
    expect(anzahl).toBe(1);
    expect(eintraege.map((e) => [e.href, e.meta])).toEqual([
      [url('blog/a/'), 'Veröffentlicht: 1. Dezember 2026 · Themen: Verbindung'],
      [url('blog/b/'), 'Veröffentlicht: 28. November 2026 · Themen: Recht, Sicherheit'],
      [url('blog/d/'), 'Veröffentlicht: 20. November 2026 · Themen: Striker, Feuerstahl'],
      [url('blog/e/'), 'Veröffentlicht: 10. November 2026 · Themen: Sicherheit'],
    ]);
  });

  it('English, synthetic: the English articles with the English names of their topics', async () => {
    stand.ersetzt = {
      blog: [eintrag('blog', 'eins', { pubDate: '2026-11-01' }), eintrag('blog', 'zwei', { pubDate: '2026-11-02' })],
      'blog-en': [
        // updated after the other was published: still listed with its publication date, after it
        eintrag('blog-en', 'one', {
          pubDate: '2026-12-01',
          updatedDate: '2026-12-10',
          themen: ['verbindung', 'recht'],
          original: 'eins',
        }),
        eintrag('blog-en', 'two', {
          pubDate: '2026-12-02',
          themen: ['sicherheit', 'striker', 'feuerstahl'],
          original: 'zwei',
        }),
      ],
    };
    const { anzahl, eintraege } = artikellisten(await startseite('en'));
    expect(anzahl).toBe(1);
    expect(eintraege.map((e) => [e.href, e.meta])).toEqual([
      [url('en/blog/two/'), 'Published: 2 December 2026 · Topics: Safety, Striker, Ferro rod'],
      [url('en/blog/one/'), 'Published: 1 December 2026 · Topics: Tether, Law'],
    ]);
  });

  it.each(SPRACHEN)(
    '%s: elsewhere ArtikelListe names no topics unless asked to (default of the prop)',
    async (sprache) => {
      const artikel = sammlungAusDateien(sprache === 'en' ? 'blog-en' : 'blog').filter((a) => !a.data.draft);
      const rendern = (props: Record<string, unknown>) =>
        container.renderToString(ArtikelListe as Komponente, {
          props: { artikel, ...props },
          request: new Request(new URL(url(sprache === 'en' ? 'en/blog/' : 'blog/'), SITE_URL)),
        });
      expect(text(await rendern({}))).not.toContain(`${THEMEN_WORT[sprache]}:`);
      expect(text(await rendern({ themen: true }))).toContain(`${THEMEN_WORT[sprache]}:`);
    },
  );

  it.each(SPRACHEN)(
    '%s: elsewhere too (blog overview, target group pages) ArtikelListe dates each article by its publication date alone',
    async (sprache) => {
      const artikel = sammlungAusDateien(sprache === 'en' ? 'blog-en' : 'blog').filter((a) => !a.data.draft);
      // the real articles were checked after publication, so a list by `stand` would show other dates
      expect(
        artikel.filter((a) => a.data.pubDate.getTime() !== (a.data.updatedDate ?? a.data.stand).getTime()).length,
        'articles whose check date is not their publication date',
      ).toBeGreaterThan(0);
      const html = await container.renderToString(ArtikelListe as Komponente, {
        props: { artikel },
        request: new Request(new URL(url(sprache === 'en' ? 'en/blog/' : 'blog/'), SITE_URL)),
      });
      const zeilen = elemente(html, /<li\b[^>]*>/, 'li').map(
        (li) => element(li, /<p\b[^>]*\bclass="meta"[^>]*>/, 'p') ?? '',
      );
      expect(
        zeilen.map((z) => ({
          datum: text(z).split(' · ')[0],
          zeiten: [...z.matchAll(/<time\b[^>]*\sdatetime="([^"]*)"/g)].map((m) => m[1]),
        })),
      ).toEqual(
        artikel.map((a) => {
          const { iso, text: datum } = geschrieben(a.data.pubDate, sprache);
          return { datum: `${VEROEFFENTLICHT[sprache]}: ${datum}`, zeiten: [iso] };
        }),
      );
    },
  );
});

// --- the target group chips ------------------------------------------------------------------------------------------

/** The target groups in the order of the chips: German id and name, English id and name, written out. */
const GRUPPEN: [string, string, string, string][] = [
  ['einsteiger', 'Einsteiger', 'beginners', 'Beginners'],
  ['outdoor', 'Outdoor', 'outdoor', 'Outdoor'],
  ['bushcraft', 'Bushcraft', 'bushcraft', 'Bushcraft'],
  ['selbstversorger', 'Selbstversorger', 'smallholders', 'Smallholders'],
  ['survival', 'Survival', 'survival', 'Survival'],
  ['eltern-kinder', 'Eltern und Kinder', 'parents-and-children', 'Parents and children'],
  ['linkshaender', 'Linkshänder', 'left-handers', 'Left-handers'],
  ['hersteller', 'Hersteller', 'manufacturers', 'Manufacturers'],
];
const ZIELGRUPPENSEITE = /\/(?:blog\/zielgruppe|en\/blog\/audience)\/[^/]+\/$/;

type Chip = { element: string; klasse: string | undefined; href?: string; text: string };

/** The chip rows of a page (ul.tags-start) and the chips of the first one. */
function chips(html: string): { reihen: number; chips: Chip[] } {
  const reihen = elemente(html, /<ul\b[^>]*\bclass="[^"]*\btags-start\b[^"]*"[^>]*>/, 'ul');
  const liste = elemente(reihen[0] ?? '', /<li\b[^>]*>/, 'li').map((li): Chip => {
    const innen = li.replace(/^<li\b[^>]*>|<\/li>$/g, '').trim();
    const m = /^<(a|span)\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*)<\/\1>$/.exec(innen);
    if (!m) return { element: innen, klasse: undefined, text: text(innen) };
    const attr = tags(`<${m[1]}${m[2]}>`, m[1])[0];
    return { element: m[1], klasse: attr.class, ...(attr.href !== undefined && { href: attr.href }), text: text(m[3]) };
  });
  return { reihen: reihen.length, chips: liste };
}

const alsLink = (pfad: string, name: string): Chip => ({ element: 'a', klasse: 'tag', href: url(pfad), text: name });
/** A chip of a group without a page of its own in the language: plain text, written out per language. */
const LEER_HINWEIS: Record<Sprache, string> = { de: '(noch keine Artikel)', en: '(no articles yet)' };
const alsText = (name: string, sprache: Sprache = 'en'): Chip => ({
  element: 'span',
  klasse: 'tag tag-leer',
  text: `${name} ${LEER_HINWEIS[sprache]}`,
});
/** German ids of the groups with a published German article, read from the source files (artikelquellen.ts). */
const mitDeutschemArtikel = () => [...new Set(veroeffentlichte('de').flatMap((a) => zielgruppenVon(a)))];
/**
 * A German chip (operator, 1 January 2027): a link for each group with a published article; for the others plain text
 * with "(noch keine Artikel)", but for the manufacturers, whose page has content of its own: a link as well, with that
 * text. English chips never get that exception (there is no English page for manufacturers without an article).
 */
const deutscherChip = (id: string, name: string, mitArtikel: readonly string[]): Chip =>
  mitArtikel.includes(id)
    ? alsLink(`blog/zielgruppe/${id}/`, name)
    : id === 'hersteller'
      ? alsLink('blog/zielgruppe/hersteller/', `${name} ${LEER_HINWEIS.de}`)
      : alsText(name, 'de');

/** The links to target group pages in the main content, outside the chips. */
function andereZielgruppenLinks(html: string): string[] {
  const main = hauptteil(html);
  const reihe = element(main, /<ul\b[^>]*\bclass="[^"]*\btags-start\b[^"]*"[^>]*>/, 'ul') ?? '';
  return links(main.replace(reihe, ''))
    .map((l) => l.href ?? '')
    .filter((h) => ZIELGRUPPENSEITE.test(h));
}

/**
 * The links of „Was suchst du?“ / "What are you looking for?" that the real articles ask for, path without base and
 * text, in order (written out; which articles are published is read from the source files, artikelquellen.ts).
 */
const WEGE = {
  de: {
    id: 'was-suchst-du',
    titel: 'Was suchst du?',
    kinder: 'Ich will mit meinem Kind üben',
    /** The entry for those after a course with me (operator, 1 January 2027): always there, to the page after the course. */
    kurs: ['Ich war bei dir im Feuerkurs', 'nach-dem-feuerkurs/'],
    links: 'Ich bin Linkshänder',
    rechner: ['Wie lange hält mein Stab?', 'rechner/#rechner-lebensdauer'],
    zielgruppen: 'Einstieg nach Zielgruppe',
  },
  en: {
    id: 'what-are-you-looking-for',
    titel: 'What are you looking for?',
    kinder: 'I want to practise with my child',
    kurs: ['I was on your fire-lighting course', 'en/after-the-fire-lighting-course/'],
    links: 'I’m left-handed',
    rechner: ['How long will my rod last?', 'en/calculators/#rechner-lebensdauer'],
    zielgruppen: 'Start by audience',
  },
} as const;
const KINDER_ARTIKEL = 'feuerstahl-mit-kindern';
const LINKSHAENDER_ARTIKEL = 'feuerstahl-fuer-linkshaender';

/**
 * Where the link „Ich bin Linkshänder“ / "I’m left-handed" leads with the real articles: path without base, or
 * undefined while it is left out.
 */
function linkshaenderZiel(sprache: Sprache): string | undefined {
  const artikel = veroeffentlichte(sprache).find((a) =>
    sprache === 'de' ? a.id === LINKSHAENDER_ARTIKEL : a.daten.original === LINKSHAENDER_ARTIKEL,
  );
  if (artikel) return artikelPfad(artikel);
  const gruppe = sprache === 'de' ? mitDeutschemArtikel() : zielgruppenMitEnglischerSeite();
  return gruppe.includes('linkshaender')
    ? sprache === 'de'
      ? 'blog/zielgruppe/linkshaender/'
      : 'en/blog/audience/left-handers/'
    : undefined;
}
/** The link „Ich bin Linkshänder“ as a link to a target group page (the only one outside the chips), if it is one. */
const linkshaenderZiele = (sprache: Sprache) => {
  const ziel = linkshaenderZiel(sprache);
  return ziel !== undefined && ZIELGRUPPENSEITE.test(url(ziel)) ? [url(ziel)] : [];
};

describe('one row of target group chips', () => {
  it('German, real articles: in the order of the groups a link to the page of each group with a published article, plain text "(noch keine Artikel)" for the others but „Hersteller (noch keine Artikel)“, a link, and no other link to a group page', async () => {
    const mitArtikel = mitDeutschemArtikel();
    expect(mitArtikel.length, 'groups with a German article').toBeGreaterThan(0);
    // control: with the real articles the manufacturers have none, so their chip is the exception
    expect(mitArtikel, 'a German article for manufacturers').not.toContain('hersteller');
    const html = await startseite('de');
    const { reihen, chips: liste } = chips(html);
    expect(reihen, 'rows of chips').toBe(1);
    expect(liste).toEqual(GRUPPEN.map(([id, name]) => deutscherChip(id, name, mitArtikel)));
    expect(liste.find((c) => c.text.startsWith('Hersteller'))).toEqual(
      alsLink('blog/zielgruppe/hersteller/', 'Hersteller (noch keine Artikel)'),
    );
    expect(andereZielgruppenLinks(html)).toEqual(linkshaenderZiele('de'));
  });

  it('German, synthetic: only the groups of published articles are links, a draft makes none, but the chip of the manufacturers is a link all the same', async () => {
    stand.ersetzt = {
      blog: [
        eintrag('blog', 'eins', { pubDate: '2026-11-01', zielgruppen: ['eltern-kinder', 'outdoor'] }),
        eintrag('blog', 'zwei', { pubDate: '2026-11-02', zielgruppen: ['hersteller', 'einsteiger'], draft: true }),
      ],
      'blog-en': [],
    };
    expect(chips(await startseite('de')).chips).toEqual(
      GRUPPEN.map(([id, name]) => deutscherChip(id, name, ['eltern-kinder', 'outdoor'])),
    );
  });

  it('German, synthetic, a published article for manufacturers: their chip a link under the bare name, as the others', async () => {
    stand.ersetzt = {
      blog: [eintrag('blog', 'eins', { pubDate: '2026-11-01', zielgruppen: ['hersteller'] })],
      'blog-en': [],
    };
    const liste = chips(await startseite('de')).chips;
    expect(liste).toEqual(GRUPPEN.map(([id, name]) => deutscherChip(id, name, ['hersteller'])));
    expect(liste.at(-1)).toEqual(alsLink('blog/zielgruppe/hersteller/', 'Hersteller'));
  });

  it('German without any published article: every chip plain text but that of the manufacturers, the article list in its empty state', async () => {
    stand.ersetzt = { blog: [eintrag('blog', 'eins', { pubDate: '2026-11-01', draft: true })], 'blog-en': [] };
    const html = await startseite('de');
    expect(chips(html).chips).toEqual(GRUPPEN.map(([id, name]) => deutscherChip(id, name, [])));
    expect(artikellisten(html).anzahl).toBe(0);
    expect(text(element(html, /<section\b[^>]*aria-labelledby="neueste"[^>]*>/, 'section'))).toBe(
      'Neueste Artikel Die ersten Artikel sind in Arbeit. Schau bald wieder vorbei.',
    );
  });

  it('English, real articles: a link to the English page of each group with a published English article, plain text for the others', async () => {
    const mitSeite = zielgruppenMitEnglischerSeite();
    // both kinds also with synthetic articles below, whatever the real ones are
    expect(mitSeite.length, 'groups with an English page').toBeGreaterThan(0);
    // control: no English page for manufacturers, so their chip stays text here (the German one is a link)
    expect(mitSeite, 'an English page for manufacturers').not.toContain('hersteller');
    const html = await startseite('en');
    const { reihen, chips: liste } = chips(html);
    expect(reihen, 'rows of chips').toBe(1);
    expect(liste).toEqual(
      GRUPPEN.map(([id, , idEn, name]) =>
        mitSeite.includes(id) ? alsLink(`en/blog/audience/${idEn}/`, name) : alsText(name),
      ),
    );
    expect(liste.at(-1), 'the chip of the manufacturers').toEqual(alsText('Manufacturers'));
    expect(andereZielgruppenLinks(html)).toEqual(linkshaenderZiele('en'));
  });

  it('English, synthetic: only the groups of published English articles are links, a draft makes none, never a German page', async () => {
    stand.ersetzt = {
      blog: [
        eintrag('blog', 'eins', { pubDate: '2026-11-01', zielgruppen: ['eltern-kinder', 'outdoor'] }),
        eintrag('blog', 'zwei', { pubDate: '2026-11-02', zielgruppen: ['hersteller'] }),
      ],
      'blog-en': [
        eintrag('blog-en', 'one', {
          pubDate: '2026-12-01',
          zielgruppen: ['eltern-kinder', 'outdoor'],
          original: 'eins',
        }),
        eintrag('blog-en', 'two', {
          pubDate: '2026-12-02',
          zielgruppen: ['hersteller'],
          original: 'zwei',
          draft: true,
        }),
      ],
    };
    const html = await startseite('en');
    expect(chips(html).chips).toEqual(
      GRUPPEN.map(([id, , idEn, name]) =>
        ['eltern-kinder', 'outdoor'].includes(id) ? alsLink(`en/blog/audience/${idEn}/`, name) : alsText(name),
      ),
    );
    expect(links(hauptteil(html)).filter((l) => /\/blog\/zielgruppe\//.test(l.href ?? ''))).toEqual([]);
  });

  it('English without any English article: every chip plain text, the article list in its empty state', async () => {
    stand.ersetzt = { blog: [eintrag('blog', 'eins', { pubDate: '2026-11-01' })], 'blog-en': [] };
    const html = await startseite('en');
    expect(chips(html).chips).toEqual(GRUPPEN.map(([, , , name]) => alsText(name)));
    expect(artikellisten(html).anzahl).toBe(0);
    expect(text(element(html, /<section\b[^>]*aria-labelledby="neueste"[^>]*>/, 'section'))).toBe(
      'Latest articles The first articles are in the works. Check back soon.',
    );
  });
});

// --- "Was suchst du?" -------------------------------------------------------------------------------------------------

/** The top-level children of an element (its own tag stripped): tag and first class. */
function kinderVon(el: string): string[] {
  const innen = el.replace(/^<[^>]+>/, '').replace(/<\/[a-z][a-z0-9]*>\s*$/i, '');
  const leer = /^(?:area|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/i;
  const liste: string[] = [];
  let tiefe = 0;
  for (const [, zu, name, attrs] of innen.matchAll(/<(\/?)([a-z][a-z0-9]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi)) {
    if (zu) {
      tiefe--;
      continue;
    }
    const klasse = tags(`<${name}${attrs}>`, name)[0].class?.split(/\s+/)[0];
    if (tiefe === 0) liste.push(klasse ? `${name}.${klasse}` : name);
    if (!leer.test(name) && !attrs.endsWith('/')) tiefe++;
  }
  return liste;
}

/** The section „Was suchst du?“ of a start page: its children, heading, links, sub heading with its id, whole text. */
function wege(html: string, sprache: Sprache) {
  const soll = WEGE[sprache];
  const main = hauptteil(html);
  const abschnitte = elemente(main, new RegExp(`<section\\b[^>]*aria-labelledby="${soll.id}"[^>]*>`), 'section');
  expect(abschnitte, `section labelled by #${soll.id}`).toHaveLength(1);
  const abschnitt = abschnitte[0];
  const liste = element(abschnitt, /<ul\b[^>]*\bclass="wege"[^>]*>/, 'ul') ?? '';
  const h3 = /<h3\b([^>]*)>([\s\S]*?)<\/h3>/.exec(abschnitt);
  return {
    kinder: kinderVon(abschnitt),
    titel: text(new RegExp(`<h2\\b[^>]*\\bid="${soll.id}"[^>]*>([\\s\\S]*?)</h2>`).exec(abschnitt)?.[1]),
    // each item of the list holds one link and nothing else
    eintraege: elemente(liste, /<li\b[^>]*>/, 'li').map((li) => ({
      links: links(li),
      rest: text(li.replace(/<a\b[\s\S]*?<\/a>/g, '')),
    })),
    unterTitel: h3 ? { id: tags(`<h3${h3[1]}>`, 'h3')[0].id, text: text(h3[2]) } : undefined,
    text: text(abschnitt),
    chips: chips(abschnitt).chips.map((c) => c.text),
  };
}

/** What „Was suchst du?“ has to hold: the links (text and path without base), in order. */
function wegeSoll(sprache: Sprache, kinder: string | undefined, linkshaender: string | undefined) {
  const soll = WEGE[sprache];
  return [
    ...(kinder !== undefined ? [{ href: url(kinder), text: soll.kinder }] : []),
    { href: url(soll.kurs[1]), text: soll.kurs[0] },
    ...(linkshaender !== undefined ? [{ href: url(linkshaender), text: soll.links }] : []),
    { href: url(soll.rechner[1]), text: soll.rechner[0] },
  ];
}

/** Checks the section against the links it has to hold: the order of its parts and that it says nothing else. */
function wegePruefen(html: string, sprache: Sprache, erwartet: { href: string; text: string }[]) {
  const w = wege(html, sprache);
  const soll = WEGE[sprache];
  expect(w.kinder, 'children of the section').toEqual(['h2', 'ul.wege', 'h3', 'ul.tags']);
  expect(w.titel, 'its heading').toBe(soll.titel);
  expect(
    w.eintraege.map((e) => e.links),
    'one link per item, in order',
  ).toEqual(erwartet.map((l) => [l]));
  expect(
    w.eintraege.map((e) => e.rest),
    'nothing in an item beside its link',
  ).toEqual(erwartet.map(() => ''));
  expect(w.unterTitel, 'the heading of the chips').toEqual({ id: 'zielgruppen', text: soll.zielgruppen });
  expect(w.chips.length, 'chips').toBe(GRUPPEN.length);
  // Heading, links, heading of the chips and the chips: nothing else (no sentence like „Ich suche nach meiner
  // Zielgruppe“).
  expect(w.text, 'the whole text of the section').toBe(
    [soll.titel, ...erwartet.map((l) => l.text), soll.zielgruppen, ...w.chips].join(' '),
  );
}

/** The calculators box and the old section of the target groups: gone from the page. */
function nichtMehrDa(html: string, sprache: Sprache) {
  const main = hauptteil(html);
  expect(main, 'the calculators box').not.toMatch(/rechner-hinweis/);
  expect(text(main), 'the button of the calculators box').not.toContain(
    sprache === 'de' ? 'Zu den Rechnern' : 'See the calculators',
  );
  expect(
    [...main.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map(([, h]) => text(h)),
    'no H2 for the target groups any more',
  ).not.toContain(WEGE[sprache].zielgruppen);
  expect(main.match(/\bid="zielgruppen"/g), 'the id of the chips once').toHaveLength(1);
}

describe('„Was suchst du?“: four links, then the target groups, in place of the calculators box', () => {
  it.each(SPRACHEN)(
    '%s, real articles: the links the published articles ask for, the H3 and the chips, nothing else; the calculators box and the old section are gone',
    async (sprache) => {
      const kinder = veroeffentlichte(sprache).find((a) =>
        sprache === 'de' ? a.id === KINDER_ARTIKEL : a.daten.original === KINDER_ARTIKEL,
      );
      // control: with the real articles the German page links all four (the article for left-handers is a draft,
      // its link leads to the page of the group), the English one too
      expect(kinder, `the article on children (${sprache})`).toBeDefined();
      expect(linkshaenderZiel(sprache), `the target of the link for left-handers (${sprache})`).toBeDefined();
      const html = await startseite(sprache);
      wegePruefen(html, sprache, wegeSoll(sprache, artikelPfad(kinder!), linkshaenderZiel(sprache)));
      nichtMehrDa(html, sprache);
    },
  );

  it.each([
    [
      'the article for left-handers published: its link to the article',
      [
        eintrag('blog', LINKSHAENDER_ARTIKEL, { pubDate: '2026-11-03', zielgruppen: ['linkshaender'] }),
        eintrag('blog', KINDER_ARTIKEL, { pubDate: '2026-11-02', zielgruppen: ['eltern-kinder'] }),
      ],
      `blog/${LINKSHAENDER_ARTIKEL}/`,
    ],
    [
      'the article for left-handers a draft, another article for left-handers published: its link to the page of the group',
      [
        eintrag('blog', LINKSHAENDER_ARTIKEL, { pubDate: '2026-11-03', zielgruppen: ['linkshaender'], draft: true }),
        eintrag('blog', 'anderer', { pubDate: '2026-11-02', zielgruppen: ['linkshaender', 'outdoor'] }),
      ],
      'blog/zielgruppe/linkshaender/',
    ],
    [
      'the article for left-handers a draft and no other one for left-handers: no link for left-handers',
      [
        eintrag('blog', LINKSHAENDER_ARTIKEL, { pubDate: '2026-11-03', zielgruppen: ['linkshaender'], draft: true }),
        eintrag('blog', 'anderer', { pubDate: '2026-11-02', zielgruppen: ['outdoor'] }),
      ],
      undefined,
    ],
    [
      'no article at all: the links to the article on children and to the page after the course all the same',
      [],
      undefined,
    ],
  ])('German, synthetic, %s', async (_, blog, linkshaender) => {
    stand.ersetzt = { blog, 'blog-en': [] };
    const html = await startseite('de');
    wegePruefen(html, 'de', wegeSoll('de', `blog/${KINDER_ARTIKEL}/`, linkshaender));
    nichtMehrDa(html, 'de');
  });

  const DEUTSCH = [
    eintrag('blog', KINDER_ARTIKEL, { pubDate: '2026-11-01', zielgruppen: ['eltern-kinder'] }),
    eintrag('blog', LINKSHAENDER_ARTIKEL, { pubDate: '2026-11-02', zielgruppen: ['linkshaender'] }),
    eintrag('blog', 'anderer', { pubDate: '2026-11-03', zielgruppen: ['linkshaender'] }),
  ];
  it.each([
    [
      'both translated, with slugs of their own: their translations',
      [
        eintrag('blog-en', 'with-children', { pubDate: '2026-12-01', original: KINDER_ARTIKEL }),
        eintrag('blog-en', 'left-handed', { pubDate: '2026-12-02', original: LINKSHAENDER_ARTIKEL }),
      ],
      'en/blog/with-children/',
      'en/blog/left-handed/',
    ],
    [
      'the article for left-handers only as a draft, another English article for left-handers: the English page of the group',
      [
        eintrag('blog-en', 'with-children', { pubDate: '2026-12-01', original: KINDER_ARTIKEL }),
        eintrag('blog-en', 'left-handed', {
          pubDate: '2026-12-02',
          original: LINKSHAENDER_ARTIKEL,
          zielgruppen: ['linkshaender'],
          draft: true,
        }),
        eintrag('blog-en', 'other', { pubDate: '2026-12-03', original: 'anderer', zielgruppen: ['linkshaender'] }),
      ],
      'en/blog/with-children/',
      'en/blog/audience/left-handers/',
    ],
    [
      // English articles whose own slugs are those of the German articles, but which translate another one.
      'none translated, slugs that only look like them: the page after the course and the calculator only, no German page',
      [eintrag('blog-en', KINDER_ARTIKEL, { pubDate: '2026-12-01', original: 'anderer', zielgruppen: ['outdoor'] })],
      undefined,
      undefined,
    ],
    ['no English article: the page after the course and the calculator only', [], undefined, undefined],
  ])('English, synthetic, %s', async (_, englisch, kinder, linkshaender) => {
    stand.ersetzt = { blog: DEUTSCH, 'blog-en': englisch };
    const html = await startseite('en');
    wegePruefen(html, 'en', wegeSoll('en', kinder, linkshaender));
    nichtMehrDa(html, 'en');
    expect(
      links(hauptteil(html))
        .map((l) => l.href ?? '')
        .filter((h) => !h.startsWith(url('en/')) && h.startsWith('/')),
      'links to German pages in the main content',
    ).toEqual([]);
  });
});
