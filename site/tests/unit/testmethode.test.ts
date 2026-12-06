// The test method on a page of its own and its summary on the comparison page, rendered with the Astro container in
// German and English.
// - /testmethode/ and /en/test-method/ show the whole of src/texte/testmethodik.md and src/texte/en/testmethodik.md:
//   every heading of the Markdown as an H2 in the same order, the full running text, every link of it still a link
//   (on the English page links to pages not translated yet would turn into "(coming soon)"); one H1, a title and a
//   description of their own, breadcrumbs Basecamp › comparison › test method with the matching BreadcrumbList, a
//   WebPage in JSON-LD, canonical, hreflang de, en and x-default and the language switcher.
// - The comparison page keeps the section #so-testen-wir / #how-i-test as a summary: the table "Messgrößen auf einen
//   Blick" / "Measurements at a glance" exactly once, with the rows of the Markdown table (taken from the Markdown, not
//   kept twice), none of the other headings and no paragraph or list item of the method, and a link to the new page.
//   The box at the top still links to the anchor, with and without tested products.
// - "Über mich" / "About me" link to the new page, not to the anchor; llms.txt names the new page.
// - tabelleNachUeberschrift (src/lib/methode.ts) stops the build when the heading or its table is missing.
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

/** What each language has: pages, Markdown, the table the comparison page shows and its anchor (spec item 2). */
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
  }
> = {
  de: {
    methode: { seite: Testmethode, pfad: 'testmethode/' },
    vergleich: { seite: Vergleichstest, pfad: 'vergleichstest/', anker: 'so-testen-wir' },
    ueber: { seite: UeberMich, pfad: 'ueber-mich/' },
    markdown: methodeDe,
    tabelle: 'Messgrößen auf einen Blick',
    krumen: [
      ['Basecamp', ''],
      ['Vergleichstest', 'vergleichstest/'],
      ['So teste ich', 'testmethode/'],
    ],
    lang: 'de-DE',
    folgt: '(Artikel folgt)',
  },
  en: {
    methode: { seite: TestMethod, pfad: 'en/test-method/' },
    vergleich: { seite: Comparison, pfad: 'en/comparison/', anker: 'how-i-test' },
    ueber: { seite: About, pfad: 'en/about/' },
    markdown: methodeEn,
    tabelle: 'Measurements at a glance',
    krumen: [
      ['Basecamp', 'en/'],
      ['Comparison', 'en/comparison/'],
      ['How I test', 'en/test-method/'],
    ],
    lang: 'en-GB',
    folgt: '(coming soon)',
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

// --- The summary on the comparison page ------------------------------------------------------------------------------

describe.each(SPRACHEN)('comparison page, section on the test method (%s)', (sprache) => {
  const fall = FALL[sprache];
  const { pfad, anker } = fall.vergleich;
  const abschnitt = (html: string) =>
    teil(html, new RegExp(`<section\\b[^>]*aria-labelledby="${anker}"[^>]*>`), 'section');

  it('shows the table of the Markdown exactly once, in the section, with its rows and title', async () => {
    const soll = await markdownTabelle(sprache);
    const html = await rendern(fall.vergleich.seite, pfad);
    const gleicherKopf = tabellen(html).filter((t) => JSON.stringify(zeilen(t)[0]) === JSON.stringify(soll[0]));
    expect(gleicherKopf, 'tables with the header row of the Markdown table').toHaveLength(1);

    const imAbschnitt = tabellen(abschnitt(html));
    expect(imAbschnitt).toHaveLength(1);
    expect(zeilen(imAbschnitt[0])).toEqual(soll);
    expect(text(teil(imAbschnitt[0], /<caption\b[^>]*>/, 'caption'))).toBe(fall.tabelle);
    // The title once in the section, as the caption (no heading of the same name above it). Elsewhere on the page it
    // may be mentioned, e.g. in a link text or the description.
    expect(text(abschnitt(html)).split(fall.tabelle).length - 1, `„${fall.tabelle}“ in the section`).toBe(1);
  });

  it('shows none of the other headings and no paragraph or list item of the method', async () => {
    const md = await fall.markdown();
    const html = await rendern(fall.vergleich.seite, pfad);
    const andere = ueberschriften(md)
      .map((u) => u.text)
      .filter((t) => t !== fall.tabelle);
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
    ['without tested products', []],
    ['with a tested product', [GETESTET]],
  ])('the box at the top links to the anchor of the section (%s)', async (_, produkte) => {
    stand.produkte = produkte;
    const html = await rendern(fall.vergleich.seite, pfad);
    expect(html.match(new RegExp(`\\sid="${anker}"`, 'g')), `id="${anker}"`).toHaveLength(1);
    expect(text(teil(abschnitt(html), new RegExp(`<h2\\b[^>]*id="${anker}"[^>]*>`), 'h2'))).toBe(
      fall.krumen.at(-1)![0],
    );
    const box = teil(main(html), /<aside\b[^>]*>/, 'aside');
    expect(tags(box, 'a').map((a) => a.href)).toEqual([`#${anker}`]);
  });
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
