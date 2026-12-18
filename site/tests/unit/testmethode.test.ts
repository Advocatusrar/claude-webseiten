// The test method on a page of its own and the pointer to it on the comparison page, rendered with the Astro container
// in German and English.
// - /testmethode/ and /en/test-method/ show the whole of src/texte/testmethodik.md and src/texte/en/testmethodik.md:
//   every heading of the Markdown as an H2 in the same order, the full running text, every link of it still a link
//   (on the English page links to pages not translated yet would turn into "(coming soon)"); the table "Messgrößen auf
//   einen Blick" / "Measurements at a glance" under its heading with every row of the Markdown, nothing folded; one H1,
//   a title and a description of their own, breadcrumbs Start / Home › comparison › test method with the matching
//   BreadcrumbList, a WebPage in JSON-LD, canonical, hreflang de, en and x-default and the language switcher. The section
//   "Messungen ohne Zündtest" / "Measurements without ignition tests" says "Es sind keine Testergebnisse." / "They are
//   not test results." and no longer that ignition tests are not published yet (operator's decision of 17 December 2026).
// - The comparison page keeps the section #so-testen-wir / #how-i-test (old links land there), since 17 December 2026
//   with its heading and one sentence that links the test method page, nothing else: no list, no table (the table of the
//   method is nowhere on the page, nor its title), none of the headings and no paragraph or list item of the method. The
//   box at the top links to the test method page where it has a link (without measurements, and with tested products),
//   no longer to the anchor of the section, and no link on the page leads to that anchor (operator's decision of
//   17 December 2026); without products it says only where the test method is, nothing of test results being prepared.
//   The meta description ends with the links to the test method and the calculators, no "Testmethode in Kürze" any more.
// - "Über mich" / "About me" link to the new page, not to the anchor; llms.txt names the new page.
// - tabelleNachUeberschrift (src/lib/methode.ts) stops the build when the heading or its table is missing. No page uses
//   it since 17 December 2026 (src/lib/methode.ts and site/CLAUDE.md: it goes together with its tests below); while it
//   exists it stays tested, and the test of the real Markdown also checks the table the test method page shows.
// Expectations come from the Markdown files; the addresses are those of docs/spec-englisch.md, item 2. The delivered
// pages (layout, axe, sitemap, hreflang of every pair) are checked by tests/e2e/seiten.spec.ts and sprachen.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { tabelleNachUeberschrift } from '../../src/lib/methode';
import { absoluteUrl, url } from '../../src/lib/url';
import type { Sprache } from '../../src/lib/sprache';
import Testmethode from '../../src/pages/testmethode.astro';
import TestMethod from '../../src/pages/en/test-method.astro';
import Vergleichstest from '../../src/pages/vergleichstest.astro';
import Comparison from '../../src/pages/en/comparison.astro';
import UeberMich from '../../src/pages/ueber-mich.astro';
import About from '../../src/pages/en/about.astro';
import { GET as llmsTxt } from '../../src/pages/llms.txt';
import { compiledContent as methodeDe } from '../../src/texte/testmethodik.md';
import { compiledContent as methodeEn } from '../../src/texte/en/testmethodik.md';
import { SEITENNAMEN } from '../e2e/hilfen';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';

/**
 * getCollection() in vitest reads a stale or missing data store (tests/unit/sammlungen.ts): the articles come from their
 * source files (the English method links to an English article), the products from `stand.produkte` (none by default,
 * like src/content/produkte today).
 */
const stand = vi.hoisted(() => ({ produkte: [] as unknown[] }));
vi.mock('astro:content', async (original) => {
  const { sammlungAusDateien } = await import('./sammlungen');
  return {
    ...(await original<typeof import('astro:content')>()),
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege: unknown[] =
        name === 'blog' || name === 'blog-en' ? sammlungAusDateien(name) : name === 'produkte' ? stand.produkte : [];
      return eintraege.filter((e) => !filter || filter(e));
    },
  };
});
afterEach(() => {
  stand.produkte = [];
});

type Komponente = typeof Testmethode;

/**
 * What each language has: pages, Markdown, the table of the method (shown on its page only since 17 December 2026), the
 * anchor of the section on the comparison page (spec item 2), the sentence of that section (German written out; the
 * English wording may still change in the review of the translation: one sentence), the sentence of the method that
 * says the measurements are no test results, and the one on unpublished ignition tests that left it.
 */
const FALL: Record<
  Sprache,
  {
    methode: { seite: Komponente; pfad: string };
    vergleich: { seite: Komponente; pfad: string; anker: string };
    ueber: { seite: Komponente; pfad: string };
    markdown: () => Promise<string>;
    tabelle: string;
    krumen: [string, string][];
    lang: string;
    folgt: string;
    verweis: string | RegExp;
    /** The text of the status box: without products, and with one product, tested (17 December 2026). */
    kasten: { leer: string; getestet: string };
    keineErgebnisse: string;
    unveroeffentlicht: RegExp;
  }
> = {
  de: {
    methode: { seite: Testmethode, pfad: 'testmethode/' },
    vergleich: { seite: Vergleichstest, pfad: 'vergleichstest/', anker: 'so-testen-wir' },
    ueber: { seite: UeberMich, pfad: 'ueber-mich/' },
    markdown: methodeDe,
    tabelle: 'Messgrößen auf einen Blick',
    krumen: [
      ['Start', ''],
      ['Vergleichstest', 'vergleichstest/'],
      ['So teste ich', 'testmethode/'],
    ],
    lang: 'de-DE',
    folgt: '(Artikel folgt)',
    verweis: 'Wie ich messe und teste, steht in der Testmethode.',
    kasten: {
      leer: 'Wie ich messe und teste, steht in der Testmethode.',
      getestet: 'Stand der Tests: 1 von 1 Produkt habe ich selbst getestet. Wie, steht in der Testmethode.',
    },
    keineErgebnisse: 'Es sind keine Testergebnisse.',
    unveroeffentlicht: /Zündtests[^.]*nicht veröffentlicht/,
  },
  en: {
    methode: { seite: TestMethod, pfad: 'en/test-method/' },
    vergleich: { seite: Comparison, pfad: 'en/comparison/', anker: 'how-i-test' },
    ueber: { seite: About, pfad: 'en/about/' },
    markdown: methodeEn,
    tabelle: 'Measurements at a glance',
    krumen: [
      ['Home', 'en/'],
      ['Comparison', 'en/comparison/'],
      ['How I test', 'en/test-method/'],
    ],
    lang: 'en-GB',
    folgt: '(coming soon)',
    verweis: /^[^.]+\.$/,
    kasten: {
      leer: 'How I measure and test is described in the test method.',
      getestet: 'Test status: I have tested 1 of 1 product myself. The test method explains how.',
    },
    keineErgebnisse: 'They are not test results.',
    unveroeffentlicht: /not (?:yet )?published[^.]*ignition|ignition[^.]*not (?:yet )?published/,
  },
};
const SPRACHEN: Sprache[] = ['de', 'en'];
/** Pair of the new page, from the address table of the specification. */
const PAAR: Record<Sprache, string> = { de: FALL.de.methode.pfad, en: FALL.en.methode.pfad };

/** A product with a test of its own, so that the box at the top of the comparison page shows the state of the tests. */
const GETESTET = {
  id: 'synthetischer-stab',
  data: {
    name: 'Synthetischer Stab',
    hersteller: 'Beispiel',
    kategorie: 'feuerstahl',
    herstellerangaben: {},
    linkshaender: 'ungeprueft',
    kinderfreundlich: 'ungeprueft',
    eigenerTest: {
      getestet_am: new Date('2026-11-30T00:00:00Z'),
      tester: 'Test Person',
      gemessen: {},
      bewertung: {},
    },
  },
};

const ORIGIN = new URL(absoluteUrl('')).origin;
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: ORIGIN } });
});

const seitenUrl = (pfad: string) => new URL(url(pfad), ORIGIN).href;
const rendern = (seite: Komponente, pfad: string) =>
  container.renderToString(seite, { request: new Request(seitenUrl(pfad)) });

// --- Reading HTML ----------------------------------------------------------------------------------------------------

/** Text of a piece of HTML: every tag a space, entities decoded, white space collapsed. */
const text = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();

/** The part of the page from the opening tag matched by `start` to its closing tag `</name>` (not nested). */
function teil(html: string, start: RegExp, name: string): string {
  const m = start.exec(html);
  expect(m, `${start}`).not.toBeNull();
  const ende = html.indexOf(`</${name}>`, m!.index);
  expect(ende, `</${name}>`).toBeGreaterThan(m!.index);
  return html.slice(m!.index, ende + name.length + 3);
}

const main = (html: string) => teil(html, /<main\b[^>]*>/, 'main');

type Ueberschrift = { ebene: number; text: string };
const ueberschriften = (html: string): Ueberschrift[] =>
  [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({ ebene: Number(m[1]), text: text(m[2]) }));

/** The rendered Markdown cut at its headings: each heading with the HTML up to the next heading. */
function abschnitte(html: string): (Ueberschrift & { html: string })[] {
  const treffer = [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)];
  return treffer.map((m, i) => ({
    ebene: Number(m[1]),
    text: text(m[2]),
    html: html.slice(m.index + m[0].length, treffer[i + 1]?.index ?? html.length),
  }));
}

const tabellen = (html: string) => [...html.matchAll(/<table\b[^>]*>[\s\S]*?<\/table>/g)].map((m) => m[0]);
/** Cell texts row by row (header row included), without the caption. */
const zeilen = (tabelle: string) =>
  [...tabelle.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map((r) =>
    [...r[1].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/g)].map((z) => text(z[1])),
  );

/** href of every link in a piece of HTML, resolved against the address of the page. */
const links = (html: string, pfad: string) =>
  tags(html, 'a')
    .filter((a) => a.href !== undefined)
    .map((a) => new URL(a.href, seitenUrl(pfad)).href);

/** Paragraphs and list items of the rendered Markdown outside tables, as text. */
const absaetze = (html: string) =>
  [...html.replace(/<table\b[\s\S]*?<\/table>/g, '').matchAll(/<(p|li)\b[^>]*>([\s\S]*?)<\/\1>/g)].map((m) =>
    text(m[2]),
  );

function jsonLd(html: string): Record<string, unknown>[] {
  return [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => {
    const x = JSON.parse(m[1]);
    return Array.isArray(x) ? x : [x];
  });
}

/** The table of the Markdown that the comparison page shows: the first table in the section of its heading. */
async function markdownTabelle(sprache: Sprache): Promise<string[][]> {
  const abschnitt = abschnitte(await FALL[sprache].markdown()).find((a) => a.text === FALL[sprache].tabelle);
  expect(abschnitt, `heading „${FALL[sprache].tabelle}“ in the Markdown`).toBeDefined();
  const [tabelle] = tabellen(abschnitt!.html);
  expect(tabelle, `table below „${FALL[sprache].tabelle}“ in the Markdown`).toBeDefined();
  return zeilen(tabelle);
}

// --- The page of its own ---------------------------------------------------------------------------------------------

describe.each(SPRACHEN)('test method page (%s)', (sprache) => {
  const fall = FALL[sprache];
  const { pfad } = fall.methode;

  it('shows every heading of the Markdown as an H2, in its order, below the only H1', async () => {
    const md = ueberschriften(await fall.markdown());
    expect(md.length, 'headings in the Markdown').toBeGreaterThan(5);
    const hoechste = Math.min(...md.map((u) => u.ebene));
    const html = await rendern(fall.methode.seite, pfad);
    const seite = ueberschriften(main(html));
    expect(ueberschriften(html).filter((u) => u.ebene === 1)).toHaveLength(1);
    expect(seite[0]?.ebene, 'first heading of <main>').toBe(1);
    expect(seite.slice(1)).toEqual(md.map((u) => ({ ebene: u.ebene - hoechste + 2, text: u.text })));
  });

  it('shows the whole text of the Markdown and keeps every link of it a link', async () => {
    const md = await fall.markdown();
    const inhalt = main(await rendern(fall.methode.seite, pfad));
    expect(text(inhalt)).toContain(text(md));
    expect(text(inhalt)).not.toContain(fall.folgt);

    const soll = links(md, pfad);
    expect(soll.length, 'links in the Markdown').toBeGreaterThan(0);
    const ist = links(inhalt, pfad);
    const fehlend = [...new Set(soll)].filter(
      (z) => ist.filter((h) => h === z).length < soll.filter((h) => h === z).length,
    );
    expect(fehlend, 'link targets of the Markdown without as many links on the page').toEqual([]);
  });

  it('shows the table of the measurements under its heading with every row of the Markdown, nothing folded; no word of unpublished ignition tests', async () => {
    const inhalt = main(await rendern(fall.methode.seite, pfad));
    const abschnitt = abschnitte(inhalt).find((a) => a.text === fall.tabelle);
    expect(abschnitt, `heading „${fall.tabelle}“ on the page`).toBeDefined();
    expect(abschnitt!.ebene).toBe(2);
    const [tabelle] = tabellen(abschnitt!.html);
    expect(tabelle, `table below „${fall.tabelle}“`).toBeDefined();
    expect(zeilen(tabelle)).toEqual(await markdownTabelle(sprache));
    expect(inhalt, 'collapsible blocks on the page').not.toMatch(/<details\b/);
    // "Messungen ohne Zündtest": no test results, and no sentence on unpublished ignition tests.
    const md = text(await fall.markdown());
    expect(md).toContain(fall.keineErgebnisse);
    expect(text(inhalt)).toContain(fall.keineErgebnisse);
    expect(md.match(fall.unveroeffentlicht), 'Markdown').toBeNull();
    expect(text(inhalt).match(fall.unveroeffentlicht), 'page').toBeNull();
  });

  it('has its own title and description, canonical, breadcrumbs and JSON-LD WebPage with BreadcrumbList', async () => {
    const html = await rendern(fall.methode.seite, pfad);
    const vergleich = await rendern(fall.vergleich.seite, fall.vergleich.pfad);
    const titel = (h: string) => text(teil(h, /<title>/, 'title'));
    const beschreibung = (h: string) => tags(h, 'meta').find((m) => m.name === 'description')?.content ?? '';

    expect(tags(html, 'html')[0].lang).toBe(fall.lang);
    expect(titel(html)).toMatch(
      new RegExp(`^\\S.* \\| ${SEITENNAMEN[sprache].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`),
    );
    expect([...titel(html)].length, 'title').toBeLessThanOrEqual(60);
    expect(titel(html)).not.toBe(titel(vergleich));
    const description = beschreibung(html);
    expect([...description].length, 'description').toBeGreaterThanOrEqual(50);
    expect([...description].length, 'description').toBeLessThanOrEqual(155);
    expect(description).not.toBe(beschreibung(vergleich));
    expect(tags(html, 'link').filter((l) => l.rel === 'canonical')).toEqual([
      expect.objectContaining({ href: absoluteUrl(pfad) }),
    ]);

    const krumen = teil(html, /<nav\b[^>]*class="krumen"[^>]*>/, 'nav');
    const eintraege = [...krumen.matchAll(/<li\b([^>]*)>([\s\S]*?)<\/li>/g)].map(([, attrs, inhalt]) => [
      text(inhalt),
      tags(inhalt, 'a')[0]?.href ?? null,
      /aria-current="page"/.test(attrs),
    ]);
    expect(eintraege).toEqual(
      fall.krumen.map(([name, p], i) => (i < fall.krumen.length - 1 ? [name, url(p), false] : [name, null, true])),
    );

    const h1 = text(teil(html, /<h1\b[^>]*>/, 'h1'));
    expect(h1).toBe(fall.krumen.at(-1)![0]);
    const ld = jsonLd(html);
    expect(ld.filter((x) => x['@type'] === 'WebPage')).toEqual([
      expect.objectContaining({ name: h1, url: absoluteUrl(pfad), inLanguage: fall.lang, description }),
    ]);
    const liste = ld.filter((x) => x['@type'] === 'BreadcrumbList');
    expect(liste).toHaveLength(1);
    expect(liste[0].itemListElement).toEqual(
      fall.krumen.map(([name, p], i) => expect.objectContaining({ position: i + 1, name, item: absoluteUrl(p) })),
    );
  });

  it('names both versions per hreflang (x-default German) and links them in the language switcher', async () => {
    const html = await rendern(fall.methode.seite, pfad);
    const alternates = tags(html, 'link')
      .filter((l) => l.rel === 'alternate' && 'hreflang' in l)
      .map((l) => [l.hreflang, l.href]);
    expect(alternates.sort()).toEqual(
      [
        ['de', absoluteUrl(PAAR.de)],
        ['en', absoluteUrl(PAAR.en)],
        ['x-default', absoluteUrl(PAAR.de)],
      ].sort(),
    );
    const wahl = tags(teil(html, /<nav\b[^>]*class="sprachwahl"[^>]*>/, 'nav'), 'a').map((a) => [
      a.hreflang,
      a.href,
      a['aria-current'] ?? null,
    ]);
    expect(wahl).toEqual(SPRACHEN.map((s) => [s, url(PAAR[s]), s === sprache ? 'page' : null]));
  });
});

// --- The cards of the sets in the method text (operator's decisions 3 and 4 of 18 December 2026) ----------------------
// The comparison page shows the measured sets as cards, not as a table: the method says "Vergleichsübersicht" /
// "comparison overview" (the word of the set finder; "Übersicht der Sets" / "overview of the sets" until the revision of
// 18 December 2026) instead of "Maßtabelle" / "dimension table", says where the calculated values are marked ("Das ist
// bei den Werten unter „Alle Maße“ vermerkt." / "under ‘All dimensions’") instead of "Das steht in der Tabelle dabei." /
// "The table says so.", and the long
// sentence on the suitability for left-handers and for children is split: where the mark stands, where its rule
// stands, where the rating of a product with a test of its own stands, each a sentence of its own. "Tabelle" /
// "table" stays only for the product table. Written out here, so a change of these sentences is a decision.

/** The sentences of the method text on the cards, per section (heading of the Markdown), written out. */
const KARTEN_SAETZE: Record<Sprache, { abschnitt: string; saetze: string[] }[]> = {
  de: [
    {
      abschnitt: 'Messgrößen auf einen Blick',
      saetze: [
        'In der Spalte „Eigene Messwerte“ und in der Vergleichsübersicht stehen nur Werte aus diesen Messungen.',
        'Herstellerangaben stehen getrennt daneben.',
      ],
    },
    {
      abschnitt: 'Messungen ohne Zündtest',
      saetze: [
        'Berechnet: Ein Wert, den ich aus gemessenen Werten ausrechne, statt ihn selbst zu messen.',
        'Puffer und Mindestschnur sind berechnet und noch nicht in der Praxis geprüft.',
        'Das ist bei den Werten unter „Alle Maße“ vermerkt.',
      ],
    },
    {
      abschnitt: 'Eignung für Linkshänder',
      saetze: [
        'Bei gemessenen Sets erscheint sie im Vergleichstest auf der Karte des Sets als Marke „Für Linkshänder geeignet“.',
        'Die Regel dahinter steht im Block „Eignung“ unter „Alle Maße“.',
        'Bei Produkten mit eigenem Test steht die Einstufung zusätzlich in der Spalte „Linkshänder“ der Produkttabelle.',
        'Sets, auf die die Regel nicht zutrifft, bleiben „Noch nicht geprüft“.',
      ],
    },
    {
      abschnitt: 'Eignung für Kinder',
      saetze: [
        'Bei gemessenen Sets erscheint sie im Vergleichstest auf der Karte des Sets als Marke „Für Kinder geeignet“.',
        'Die Regel dahinter steht im Block „Eignung“ unter „Alle Maße“.',
        'Bei Produkten mit eigenem Test steht die Einstufung zusätzlich in der Spalte „Kinderfreundlich“ der Produkttabelle.',
        'Sets, auf die die Regel nicht zutrifft, bleiben „Noch nicht geprüft“.',
      ],
    },
  ],
  en: [
    {
      abschnitt: 'Measurements at a glance',
      saetze: [
        'Only values from these measurements appear in the ‘My own measurements’ column and in the comparison overview.',
        'Manufacturer specifications are listed separately alongside them.',
      ],
    },
    {
      abschnitt: 'Measurements without ignition tests',
      saetze: [
        'Calculated: a value that I work out from measured values instead of measuring it myself.',
        'Buffer and minimum cord length are calculated and have not yet been checked in practice.',
        'This is noted next to the values under ‘All dimensions’.',
      ],
    },
    {
      abschnitt: 'Suitability for left-handed use',
      saetze: [
        'For measured sets it appears on the card of the set on the comparison page as the mark ‘Suitable for left-handed use’.',
        'The rule behind it is in the ‘Suitability’ block under ‘All dimensions’.',
        'For products with a test of my own, the rating also appears in the ‘Left-handed use’ column of the product table.',
        'Sets to which the rule does not apply stay ‘Not checked yet’.',
      ],
    },
    {
      abschnitt: 'Suitability for children',
      saetze: [
        'For measured sets it appears on the card of the set on the comparison page as the mark ‘Suitable for children’.',
        'The rule behind it is in the ‘Suitability’ block under ‘All dimensions’.',
        'For products with a test of my own, the rating also appears in the ‘Child-friendly’ column of the product table.',
        'Sets to which the rule does not apply stay ‘Not checked yet’.',
      ],
    },
  ],
};
/** What the method said of the table of the sets before the cards (gone since 18 December 2026). */
const ALTE_TABELLE: Record<Sprache, RegExp> = {
  de: /Maßtabelle|Das steht in der Tabelle|Vergleichstabelle|, die Regel dahinter steht/,
  en: /dimension table|The table says so|comparison table|, with the rule behind it/,
};

describe.each(SPRACHEN)('test method page on the cards of the sets (%s)', (sprache) => {
  const fall = FALL[sprache];
  /** Text as it reads: tags removed without a space, entities decoded, white space collapsed. */
  const lesbar = (html: string) =>
    entitaeten(html.replace(/<[^>]*>/g, ''))
      .replace(/\s+/g, ' ')
      .trim();
  /** The sentences of a paragraph or list item (split after . ! ? or a closing quote after them, before a space). */
  const saetze = (t: string) => t.split(/(?<=[.!?][“’]?)\s+(?=[A-ZÄÖÜ„‘])/);

  it('names the overview of the sets and "Alle Maße" instead of a table, a sentence each for mark, rule and product table', async () => {
    const inhalt = main(await rendern(fall.methode.seite, fall.methode.pfad));
    const teile = abschnitte(inhalt);
    for (const { abschnitt, saetze: soll } of KARTEN_SAETZE[sprache]) {
      const a = teile.find((x) => x.text === abschnitt);
      expect(a, `section „${abschnitt}“`).toBeDefined();
      // The sentences stand one after the other in one paragraph or list item of the section.
      const absatz = [...a!.html.replace(/<table\b[\s\S]*?<\/table>/g, '').matchAll(/<(p|li)\b[^>]*>([\s\S]*?)<\/\1>/g)]
        .map((m) => saetze(lesbar(m[2])))
        .find((s) => s.includes(soll[0]));
      expect(absatz, `„${soll[0]}“ in a paragraph of „${abschnitt}“`).toBeDefined();
      const start = absatz!.indexOf(soll[0]);
      expect(absatz!.slice(start, start + soll.length), `sentences in „${abschnitt}“`).toEqual(soll);
    }
    const ganz = lesbar(inhalt);
    expect(ganz.match(ALTE_TABELLE[sprache]), 'the former words on the table of the sets').toBeNull();
    // "Tabelle" / "table" only for the product table.
    const tabellen = [...ganz.matchAll(sprache === 'de' ? /\S*tabelle\S*/gi : /\S*\s?\btables?\b/gi)].map((m) => m[0]);
    expect(tabellen.length, 'the product table named (control)').toBeGreaterThan(0);
    expect(
      tabellen.filter((t) => !(sprache === 'de' ? /^Produkttabelle[.,]?$/ : /^product table$/).test(t)),
      'other tables named',
    ).toEqual([]);
  });
});

// --- The summary on the comparison page ------------------------------------------------------------------------------

describe.each(SPRACHEN)('comparison page, section on the test method (%s)', (sprache) => {
  const fall = FALL[sprache];
  const { pfad, anker } = fall.vergleich;
  const abschnitt = (html: string) =>
    teil(html, new RegExp(`<section\\b[^>]*aria-labelledby="${anker}"[^>]*>`), 'section');

  it('has in the section its heading and one sentence with one link, to the test method page; no list, no table', async () => {
    const html = await rendern(fall.vergleich.seite, pfad);
    const s = abschnitt(html);
    // Everything in the section: the H2, the prose block, one paragraph in it.
    const elemente = [...s.matchAll(/<([a-z][a-z0-9]*)\b/g)].map((m) => m[1]).filter((t) => t !== 'section');
    expect(elemente, 'elements of the section').toEqual(['h2', 'div', 'p', 'a']);
    expect(text(teil(s, /<h2\b[^>]*>/, 'h2'))).toBe(fall.krumen.at(-1)![0]);
    const absatz = text(teil(s, /<p\b[^>]*>/, 'p')).replace(/ \./g, '.');
    if (typeof fall.verweis === 'string') expect(absatz).toBe(fall.verweis);
    else expect(absatz).toMatch(fall.verweis);
    expect(absatz.split(/(?<=[.!?])\s+/), 'sentences').toHaveLength(1);
    expect(links(s, pfad), 'links of the section').toEqual([absoluteUrl(fall.methode.pfad)]);
  });

  it('has the table of the method nowhere on the page, nor its title', async () => {
    const soll = await markdownTabelle(sprache);
    const html = await rendern(fall.vergleich.seite, pfad);
    const gleicherKopf = tabellen(html).filter((t) => JSON.stringify(zeilen(t)[0]) === JSON.stringify(soll[0]));
    expect(gleicherKopf, 'tables with the header row of the Markdown table').toEqual([]);
    expect(text(main(html)), `„${fall.tabelle}“ on the page`).not.toContain(fall.tabelle);
  });

  it.each([
    ['without tested products', []],
    ['with a tested product', [GETESTET]],
  ])('ends the meta description with the links to the test method and the calculators (%s)', async (_, produkte) => {
    stand.produkte = produkte;
    const beschreibung =
      tags(await rendern(fall.vergleich.seite, pfad), 'meta').find((m) => m.name === 'description')?.content ?? '';
    expect(beschreibung).toMatch(
      sprache === 'de' ? / mit Links zu Testmethode und Rechnern\.$/ : /\btest method\b[^.]*\bcalculators\.$/,
    );
    expect(beschreibung).not.toMatch(/in Kürze|in brief/);
  });

  it('shows none of the headings and no paragraph or list item of the method', async () => {
    const md = await fall.markdown();
    const html = await rendern(fall.vergleich.seite, pfad);
    const andere = ueberschriften(md).map((u) => u.text);
    expect(andere).toContain(fall.tabelle);
    expect(andere.length).toBeGreaterThan(5);
    const titel = ueberschriften(html).map((u) => u.text);
    expect(andere.filter((t) => titel.includes(t))).toEqual([]);

    // Short items (a step of the procedure) could match text of the calculators or the product table by chance.
    const lang = absaetze(md).filter((a) => a.length >= 40);
    expect(lang.length, 'long paragraphs and list items in the Markdown').toBeGreaterThan(20);
    const seite = text(main(html));
    expect(lang.filter((a) => seite.includes(a))).toEqual([]);
  });

  it('links to the page with the whole method', async () => {
    const html = await rendern(fall.vergleich.seite, pfad);
    expect(links(abschnitt(html), pfad)).toContain(absoluteUrl(fall.methode.pfad));
  });

  it.each([
    ['without products', 'leer', []],
    ['with a tested product', 'getestet', [GETESTET]],
  ] as const)(
    'the box at the top links to the test method page, no link to the anchor of the section, which stays (%s)',
    async (_, zustand, produkte) => {
      stand.produkte = [...produkte];
      const html = await rendern(fall.vergleich.seite, pfad);
      // The anchor stays on the heading of the section, for old links.
      expect(html.match(new RegExp(`\\sid="${anker}"`, 'g')), `id="${anker}"`).toHaveLength(1);
      expect(text(teil(abschnitt(html), new RegExp(`<h2\\b[^>]*id="${anker}"[^>]*>`), 'h2'))).toBe(
        fall.krumen.at(-1)![0],
      );
      const box = teil(main(html), /<aside\b[^>]*>/, 'aside');
      expect(tags(box, 'a').map((a) => a.href)).toEqual([url(fall.methode.pfad)]);
      expect(links(box, pfad)).toEqual([absoluteUrl(fall.methode.pfad)]);
      expect(text(box).replace(/ \./g, '.')).toBe(fall.kasten[zustand]);
      const zumAnker = links(html, pfad).filter((z) => z.endsWith(`#${anker}`));
      expect(zumAnker, `links to #${anker} on the page`).toEqual([]);
    },
  );
});

// --- Links from other pages ------------------------------------------------------------------------------------------

describe.each(SPRACHEN)('about page (%s)', (sprache) => {
  const fall = FALL[sprache];

  it('links to the test method page, not to the section on the comparison page', async () => {
    const inhalt = main(await rendern(fall.ueber.seite, fall.ueber.pfad));
    const ziele = links(inhalt, fall.ueber.pfad);
    expect(ziele).toContain(absoluteUrl(fall.methode.pfad));
    expect(ziele.filter((z) => z.endsWith(`#${fall.vergleich.anker}`))).toEqual([]);
  });
});

describe('llms.txt', () => {
  it('names the test method page in the list of pages', async () => {
    const zeilen = (await (await llmsTxt({} as Parameters<typeof llmsTxt>[0])).text()).split('\n');
    const ziel = absoluteUrl(FALL.de.methode.pfad);
    expect(zeilen.filter((z) => z.startsWith('- [') && z.includes(`](${ziel})`))).toHaveLength(1);
  });
});

// --- tabelleNachUeberschrift -----------------------------------------------------------------------------------------
// No page uses it since 17 December 2026 (see the head of this file); it stays tested while it exists.

describe('tabelleNachUeberschrift', () => {
  const T1 = '<table><tr><td>eins</td></tr></table>';
  const T2 = '<table><tr><td>zwei</td></tr></table>';

  it('gives the first table after the heading, at any level and with attributes on the heading', () => {
    expect(tabelleNachUeberschrift(`${T2}<h2 id="x">Kopf</h2>\n<p>Text</p>\n${T1}${T2}`, 'Kopf')).toBe(T1);
    expect(tabelleNachUeberschrift(`<h4>\n  Kopf\n</h4>${T1}`, 'Kopf')).toBe(T1);
  });

  it('takes the heading text literally and as a whole', () => {
    const besonders = 'Kosten (in €) + Zeit? [a.b]';
    expect(tabelleNachUeberschrift(`<h2>${besonders}</h2>${T1}`, besonders)).toBe(T1);
    expect(() => tabelleNachUeberschrift(`<h2>Kosten (in €) + Zeit? [axb]</h2>${T1}`, besonders)).toThrow();
    expect(() => tabelleNachUeberschrift(`<h2>Kopf und mehr</h2>${T1}`, 'Kopf')).toThrow(/Kopf/);
  });

  it('throws when the heading is missing or no table follows it', () => {
    expect(() => tabelleNachUeberschrift(`<h2>Anders</h2>${T1}`, 'Kopf')).toThrow(/Kopf/);
    expect(() => tabelleNachUeberschrift(`${T1}<h2>Kopf</h2><p>Text</p>`, 'Kopf')).toThrow(/Kopf/);
  });

  it('throws when the section of the heading has no table, even if a later section has one', () => {
    expect(() => tabelleNachUeberschrift(`<h2>Kopf</h2><p>Text</p><h2>Weiter</h2>${T2}`, 'Kopf')).toThrow(/Kopf/);
  });

  it('finds the table of each language in the real Markdown, the one in the section of its heading', async () => {
    for (const sprache of SPRACHEN) {
      const gefunden = tabelleNachUeberschrift(await FALL[sprache].markdown(), FALL[sprache].tabelle);
      expect(zeilen(gefunden), sprache).toEqual(await markdownTabelle(sprache));
    }
  });
});
