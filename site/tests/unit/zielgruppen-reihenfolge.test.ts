// Order of the articles on a target group page (zielgruppenArtikel in src/lib/blog.ts, `zuerst` in ZIELGRUPPEN of
// src/lib/labels.ts, 6 December 2026; since 28 December 2026 a list): the pages list the articles of their group newest
// first, but the German articles named in `zuerst` stand first, in the order of that list (on the English page their
// translations, found by `original`, not by their own slug). All other articles keep their order. A `zuerst` article
// outside the group, a draft or a slug without article changes nothing and breaks nothing; `zuerst` of one group never
// moves an article on another group's page. The blog overview, the home page ("Neueste Artikel") and the RSS feeds stay
// newest first.
// Each entry of `zuerst` carries a sentence of orientation per language (zielgruppenSatz, operator's decision of
// 28 December 2026): the card of that article on the page of that group shows it as p.orientierung between its title
// and its description, in the language of the page; no other card, no other group's page, neither the blog overview nor
// the home page shows one.
// Checked here:
// - zielgruppenArtikel and zielgruppenSatz with synthetic articles and a synthetic `zuerst` (set per test, the real
//   values restored after each test), so every case is checked whatever the real configuration is;
// - the real articles (source files through the schema, sammlungen.ts) and the real ZIELGRUPPEN: every `zuerst` names a
//   German article of its group (a typo would silently change nothing); the beginners page has, written out, the four
//   articles on using a rod, buying a rod, the striker and the cord, in this order, each with its sentence in both
//   languages, published in both languages for beginners; no other group has a `zuerst`; every German and English
//   target group page lists its articles (article list and hasPart of the JSON-LD) in the order derived from labels.ts
//   (the `zuerst` articles first in their order, the others newest first) and shows the sentences on exactly those cards;
// - the pages rendered with synthetic collections, so the zuerst article is never the newest: the target group pages of
//   both languages, a `zuerst` that is a draft or missing, and the blog overview, home page and RSS feeds unchanged and
//   without a sentence.
// - the date on the cards (operator's decision of 1 January 2027, .claude/rules/artikel.md „Datumsanzeige“): on the page
//   of a group with a `zuerst` (a fixed reading order) every card, in the zuerst part and after it, shows only its last
//   date, „Aktualisiert: <dateModified>“ / "Updated: …" when it was changed after its publication (aktualisiertAm in
//   src/lib/blog.ts: updatedDate, or without it a later `stand`), otherwise „Veröffentlicht: <pubDate>“ / "Published: …";
//   one <time> per card, written in the language of the page. A translation published after the check date of its
//   original shows its own publication. The pages of groups without `zuerst`, the blog overviews and the home pages show
//   „Veröffentlicht“ with pubDate on every card, also for changed articles. The real pages: tests/e2e/artikel.spec.ts.
// The browser tests in tests/e2e/zielgruppen.spec.ts compare the linked articles as a sorted set (no order).
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { collections } from '../../src/content.config';
import { feedFuerSprache } from '../../src/lib/feed';
import {
  alleArtikel,
  alleArtikelEn,
  fuerZielgruppe,
  zielgruppenArtikel,
  zielgruppenSatz,
  type ArtikelAlle,
  type Artikel,
  type ArtikelEn,
} from '../../src/lib/blog';
import { ZIELGRUPPEN, ZIELGRUPPEN_EN, ZIELGRUPPEN_IDS, type Zielgruppe, type Zuerst } from '../../src/lib/labels';
import { absoluteUrl, pfade, pfadeEn, url } from '../../src/lib/url';
import BlogDe from '../../src/pages/blog/index.astro';
import ZielgruppeDe from '../../src/pages/blog/zielgruppe/[zielgruppe].astro';
import BlogEn from '../../src/pages/en/blog/index.astro';
import ZielgruppeEn from '../../src/pages/en/blog/audience/[audience].astro';
import StartEn from '../../src/pages/en/index.astro';
import StartDe from '../../src/pages/index.astro';
import { rssLesen } from '../e2e/rss-feed';
import { tags } from '../e2e/sprachen';
import { sammlungAusDateien } from './sammlungen';

type Sprache = 'de' | 'en';
type Name = 'blog' | 'blog-en';

/**
 * What getCollection gives for the articles: the source files (sammlungen.ts), or a synthetic collection a test sets in
 * `ersetzt` (reset after each test).
 */
const stand = vi.hoisted(() => ({ ersetzt: {} as Partial<Record<'blog' | 'blog-en', readonly unknown[]>> }));

vi.mock('astro:content', async (original) => {
  const echt = await original<typeof import('astro:content')>();
  const { sammlungAusDateien: ausDateien } = await import('./sammlungen');
  // read once, on the first call (the schema in src/content.config.ts imports this module)
  const dateien: Partial<Record<'blog' | 'blog-en', readonly unknown[]>> = {};
  return {
    ...echt,
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) =>
      name === 'blog' || name === 'blog-en'
        ? (stand.ersetzt[name] ?? (dateien[name] ??= ausDateien(name))).filter((e) => !filter || filter(e))
        : echt.getCollection(name as never, filter as never),
  };
});

// --- configuration ---------------------------------------------------------------------------------------------------

/** The real `zuerst` of every group, restored after each test. */
const ZUERST_ECHT = Object.fromEntries(ZIELGRUPPEN_IDS.map((z) => [z, ZIELGRUPPEN[z].zuerst])) as Record<
  Zielgruppe,
  Zuerst[] | undefined
>;

/** The synthetic sentence of an article in `zuerst`, per language (the slug in it, so each card says whose it is). */
const satzFuer = (slug: string): Record<Sprache, string> => ({ de: `Satz zu ${slug}.`, en: `Sentence on ${slug}.` });

function zuerstSetzen(z: Zielgruppe, liste: Zuerst[] | undefined) {
  if (liste === undefined) delete ZIELGRUPPEN[z].zuerst;
  else ZIELGRUPPEN[z].zuerst = liste;
}

/**
 * Only the given groups have a `zuerst` (synthetic configuration, independent of the real one): one slug or several in
 * their order, each with its synthetic sentence.
 */
function konfiguration(werte: Partial<Record<Zielgruppe, string | readonly string[]>>) {
  for (const z of ZIELGRUPPEN_IDS) {
    const w = werte[z];
    zuerstSetzen(
      z,
      w === undefined ? undefined : (typeof w === 'string' ? [w] : w).map((slug) => ({ slug, satz: satzFuer(slug) })),
    );
  }
}

afterEach(() => {
  for (const z of ZIELGRUPPEN_IDS) zuerstSetzen(z, ZUERST_ECHT[z]);
  stand.ersetzt = {};
});

// --- synthetic articles ----------------------------------------------------------------------------------------------

/** An entry as getCollection gives it: the data through the schema of the collection. */
function eintrag<S extends Name>(
  name: S,
  id: string,
  daten: {
    pubDate: string;
    zielgruppen: Zielgruppe[];
    title?: string;
    draft?: boolean;
    original?: string;
    stand?: string;
    updatedDate?: string;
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
      description: 'Ein synthetischer Artikel für den Test der Reihenfolge auf den Zielgruppenseiten, lang genug.',
      stand: '2026-11-01',
      themen: ['feuerstahl'],
      quellen: [{ titel: 'Quelle', url: 'https://www.example.org/quelle/', abgerufen: '2026-11-01' }],
      ...daten,
    }),
  } as unknown as S extends 'blog' ? Artikel : ArtikelEn;
}

const ids = (artikel: readonly ArtikelAlle[]) => artikel.map((a) => a.id);

// --- zielgruppenArtikel ----------------------------------------------------------------------------------------------

describe('zielgruppenArtikel (synthetic articles and configuration)', () => {
  // newest first, as alleArtikel gives them; d is for beginners only, b and e for outdoor only
  const DE = [
    eintrag('blog', 'a', { pubDate: '2026-11-30', zielgruppen: ['outdoor', 'einsteiger'] }),
    eintrag('blog', 'b', { pubDate: '2026-11-20', zielgruppen: ['outdoor'] }),
    eintrag('blog', 'c', { pubDate: '2026-11-10', zielgruppen: ['outdoor', 'einsteiger'] }),
    eintrag('blog', 'd', { pubDate: '2026-11-05', zielgruppen: ['einsteiger'] }),
    eintrag('blog', 'e', { pubDate: '2026-11-01', zielgruppen: ['outdoor'] }),
  ];
  const nach = (reihenfolge: string[]) => reihenfolge.map((id) => DE.find((a) => a.id === id)!);

  it('without zuerst: the articles of the group in the order given, as fuerZielgruppe gives them', () => {
    konfiguration({});
    for (const z of ZIELGRUPPEN_IDS) expect(ids(zielgruppenArtikel(DE, z)), z).toEqual(ids(fuerZielgruppe(DE, z)));
    expect(ids(zielgruppenArtikel(DE, 'outdoor'))).toEqual(['a', 'b', 'c', 'e']);
    // it does not sort by itself: any order given stays
    expect(ids(zielgruppenArtikel(nach(['e', 'c', 'a', 'd', 'b']), 'outdoor'))).toEqual(['e', 'c', 'a', 'b']);
  });

  it.each([
    ['in the middle', 'c', ['c', 'a', 'b', 'e']],
    ['last', 'e', ['e', 'a', 'b', 'c']],
    ['already first', 'a', ['a', 'b', 'c', 'e']],
  ])('the zuerst article %s goes first, the others keep their order', (_, zuerst, erwartet) => {
    konfiguration({ outdoor: zuerst });
    expect(ids(zielgruppenArtikel(DE, 'outdoor'))).toEqual(erwartet);
  });

  it('the others keep the order given, not a date order of their own', () => {
    konfiguration({ outdoor: 'c' });
    expect(ids(zielgruppenArtikel(nach(['e', 'b', 'c', 'a']), 'outdoor'))).toEqual(['c', 'e', 'b', 'a']);
  });

  it('a zuerst article outside the group is not added', () => {
    konfiguration({ outdoor: 'd' });
    expect(ids(zielgruppenArtikel(DE, 'outdoor'))).toEqual(['a', 'b', 'c', 'e']);
  });

  it.each([
    ['a draft (not among the published articles)', 'entwurf'],
    ['a slug without article (typo)', 'gibt-es-nicht'],
  ])('a zuerst slug that is %s changes nothing and does not throw', (_, slug) => {
    konfiguration({ outdoor: slug, einsteiger: slug });
    expect(ids(zielgruppenArtikel(DE, 'outdoor'))).toEqual(['a', 'b', 'c', 'e']);
    expect(ids(zielgruppenArtikel(DE, 'einsteiger'))).toEqual(['a', 'c', 'd']);
    expect(zielgruppenArtikel([], 'outdoor')).toEqual([]);
  });

  it('zuerst of one group does not move the article on the page of another group', () => {
    konfiguration({ einsteiger: 'c' });
    expect(ids(zielgruppenArtikel(DE, 'einsteiger'))).toEqual(['c', 'a', 'd']);
    expect(ids(zielgruppenArtikel(DE, 'outdoor'))).toEqual(['a', 'b', 'c', 'e']);
  });

  it('English: the translation of the zuerst article (original) goes first, not an article whose own slug matches', () => {
    // "c" is the slug of an English article that translates b, "en-c" translates c
    const EN = [
      eintrag('blog-en', 'en-a', { pubDate: '2026-12-04', zielgruppen: ['outdoor'], original: 'a' }),
      eintrag('blog-en', 'c', { pubDate: '2026-12-03', zielgruppen: ['outdoor'], original: 'b' }),
      eintrag('blog-en', 'en-c', { pubDate: '2026-12-02', zielgruppen: ['outdoor'], original: 'c' }),
      eintrag('blog-en', 'en-e', { pubDate: '2026-12-01', zielgruppen: ['outdoor'], original: 'e' }),
    ];
    konfiguration({ outdoor: 'c' });
    expect(ids(zielgruppenArtikel(EN, 'outdoor'))).toEqual(['en-c', 'en-a', 'c', 'en-e']);
    // an English slug is no German slug: it moves nothing
    konfiguration({ outdoor: 'en-e' });
    expect(ids(zielgruppenArtikel(EN, 'outdoor'))).toEqual(['en-a', 'c', 'en-c', 'en-e']);
  });

  it('returns a new list of the same entries, each once, and leaves the list given as it was', () => {
    konfiguration({ outdoor: 'e' });
    const eingabe = [...DE];
    const ergebnis = zielgruppenArtikel(eingabe, 'outdoor');
    expect(ids(eingabe)).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(ergebnis).not.toBe(eingabe);
    expect(ergebnis[0]).toBe(DE[4]);
    expect(ergebnis, 'jeder Eintrag einmal').toHaveLength(new Set(ergebnis).size);
    expect(new Set(ergebnis)).toEqual(new Set(fuerZielgruppe(DE, 'outdoor')));
    // the same with several in zuerst
    konfiguration({ outdoor: ['e', 'c', 'a'] });
    const mehrere = zielgruppenArtikel(eingabe, 'outdoor');
    expect(ids(eingabe)).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(mehrere, 'jeder Eintrag einmal').toHaveLength(new Set(mehrere).size);
    expect(new Set(mehrere)).toEqual(new Set(fuerZielgruppe(DE, 'outdoor')));
  });

  // since 28 December 2026: several articles in zuerst, in the order of that list
  it.each([
    ['the order of zuerst, not their date order', ['e', 'a', 'c'], ['e', 'a', 'c', 'b']],
    ['the oldest first, the newest last', ['e', 'c', 'b', 'a'], ['e', 'c', 'b', 'a']],
    ['the others after them, in the order given', ['c'], ['c', 'a', 'b', 'e']],
    [
      'entries outside the group, drafts and typos left out, the rest in their order',
      ['d', 'entwurf', 'e', 'gibt-es-nicht', 'b'],
      ['e', 'b', 'a', 'c'],
    ],
  ])('several in zuerst: %s', (_, zuerst, erwartet) => {
    konfiguration({ outdoor: zuerst });
    expect(ids(zielgruppenArtikel(DE, 'outdoor'))).toEqual(erwartet);
    // another group stays as it is
    expect(ids(zielgruppenArtikel(DE, 'einsteiger'))).toEqual(['a', 'c', 'd']);
  });

  it('several in zuerst, English: the translations by original in the order of zuerst, not by their own slugs', () => {
    // "c" is the slug of an English article that translates b, "en-c" translates c
    const EN = [
      eintrag('blog-en', 'en-a', { pubDate: '2026-12-04', zielgruppen: ['outdoor'], original: 'a' }),
      eintrag('blog-en', 'c', { pubDate: '2026-12-03', zielgruppen: ['outdoor'], original: 'b' }),
      eintrag('blog-en', 'en-c', { pubDate: '2026-12-02', zielgruppen: ['outdoor'], original: 'c' }),
      eintrag('blog-en', 'en-e', { pubDate: '2026-12-01', zielgruppen: ['outdoor'], original: 'e' }),
    ];
    konfiguration({ outdoor: ['e', 'c', 'a'] });
    expect(ids(zielgruppenArtikel(EN, 'outdoor'))).toEqual(['en-e', 'en-c', 'en-a', 'c']);
    // English slugs in zuerst move nothing
    konfiguration({ outdoor: ['en-e', 'en-c'] });
    expect(ids(zielgruppenArtikel(EN, 'outdoor'))).toEqual(['en-a', 'c', 'en-c', 'en-e']);
  });
});

// --- zielgruppenSatz -------------------------------------------------------------------------------------------------

describe('zielgruppenSatz (synthetic articles and configuration)', () => {
  const DE = [
    eintrag('blog', 'a', { pubDate: '2026-11-30', zielgruppen: ['outdoor', 'einsteiger'] }),
    eintrag('blog', 'b', { pubDate: '2026-11-20', zielgruppen: ['outdoor', 'einsteiger'] }),
    eintrag('blog', 'c', { pubDate: '2026-11-10', zielgruppen: ['outdoor', 'einsteiger'] }),
  ];
  // "a" is the slug of an English article that translates b, "en-c" translates c
  const EN = [
    eintrag('blog-en', 'a', { pubDate: '2026-12-04', zielgruppen: ['outdoor', 'einsteiger'], original: 'b' }),
    eintrag('blog-en', 'en-c', { pubDate: '2026-12-03', zielgruppen: ['outdoor', 'einsteiger'], original: 'c' }),
  ];

  it('gives the sentence of the language for the articles in zuerst of that group, and nothing for the others', () => {
    konfiguration({ einsteiger: ['c', 'a'] });
    const satz = (a: ArtikelAlle, z: Zielgruppe, s: Sprache) => [a.id, zielgruppenSatz(a, z, s)];
    expect(DE.map((a) => satz(a, 'einsteiger', 'de'))).toEqual([
      ['a', 'Satz zu a.'],
      ['b', undefined],
      ['c', 'Satz zu c.'],
    ]);
    expect(DE.map((a) => satz(a, 'einsteiger', 'en'))).toEqual([
      ['a', 'Sentence on a.'],
      ['b', undefined],
      ['c', 'Sentence on c.'],
    ]);
    // English: by original, not by its own slug ("a" translates b, which has no sentence)
    expect(EN.map((a) => satz(a, 'einsteiger', 'en'))).toEqual([
      ['a', undefined],
      ['en-c', 'Sentence on c.'],
    ]);
    // the page of another group shows none, also for the same articles
    for (const a of [...DE, ...EN])
      for (const z of ZIELGRUPPEN_IDS.filter((x) => x !== 'einsteiger'))
        for (const s of ['de', 'en'] as const) expect(zielgruppenSatz(a, z, s), `${a.id} ${z} ${s}`).toBeUndefined();
  });

  it('without zuerst no sentence at all', () => {
    konfiguration({});
    for (const a of [...DE, ...EN])
      for (const z of ZIELGRUPPEN_IDS)
        for (const s of ['de', 'en'] as const) expect(zielgruppenSatz(a, z, s), `${a.id} ${z} ${s}`).toBeUndefined();
  });
});

// --- rendering helpers -----------------------------------------------------------------------------------------------

const SITE_URL = 'https://www.example.org';
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
});

type Komponente = Parameters<AstroContainer['renderToString']>[0];

async function rendern(komponente: unknown, pfad: string, params?: Record<string, string>) {
  return container.renderToString(komponente as Komponente, {
    params,
    request: new Request(new URL(url(pfad), SITE_URL)),
  });
}

/** The first article list (<ul class="artikel-liste">) after `ab`, as HTML ('' if there is none). */
function listenHtml(html: string, ab = ''): string {
  const von = html.indexOf(ab);
  expect(von, `„${ab}“ im HTML`).toBeGreaterThanOrEqual(0);
  const start = html.slice(von).search(/<ul\b[^>]*\bclass="artikel-liste\b/);
  if (start < 0) return '';
  // the list ends at its own </ul>: the target group tags of each article are nested lists
  const rest = html.slice(von + start);
  let tiefe = 0;
  let ende = rest.length;
  for (const m of rest.matchAll(/<(\/?)ul\b[^>]*>/g)) {
    tiefe += m[1] ? -1 : 1;
    if (tiefe === 0) {
      ende = m.index + m[0].length;
      break;
    }
  }
  return rest.slice(0, ende);
}

/** The hrefs of the titles in the first article list (<ul class="artikel-liste">) after `ab`, in order. */
function listenLinks(html: string, ab = ''): string[] {
  return [...listenHtml(html, ab).matchAll(/<h[23]\b[^>]*>\s*(<a\b[^>]*>)/g)].map((m) => tags(m[1], 'a')[0].href);
}

/** Text of a piece of HTML: tags dropped, the entities Astro writes decoded, white space joined. */
const text = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Per card of an article list, in order: the text of its sentence of orientation, null without one. The sentence is
 * the paragraph p.orientierung directly after the title; a card whose first paragraph after the title is another one
 * (its description) has none.
 */
function kartenSaetze(liste: string): (string | null)[] {
  return [...liste.matchAll(/<\/h[23]>\s*(<p\b[^>]*>)([\s\S]*?)<\/p>\s*(<p\b[^>]*>)?/g)].map((m) => {
    if (!/\bclass="orientierung"/.test(m[1])) return null;
    // the description follows directly, as a paragraph without class
    expect(m[3], `description after the sentence „${text(m[2])}“`).toBe('<p>');
    return text(m[2]);
  });
}

/** Number of sentences of orientation anywhere in a page. */
const orientierungen = (html: string) => [...html.matchAll(/\bclass="orientierung"/g)].length;

/** The urls in `feld` (hasPart, blogPost) of the JSON-LD nodes of a page, in order. */
function ldUrls(html: string, feld: 'hasPart' | 'blogPost'): string[] {
  const knoten = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(
    (m) => [JSON.parse(m[1]) as Record<string, unknown> | Record<string, unknown>[]].flat(),
  );
  const mit = knoten.filter((k) => feld in k);
  expect(mit, `JSON-LD-Knoten mit ${feld}`).toHaveLength(1);
  return (mit[0][feld] as { url: string }[]).map((t) => t.url);
}

const seitenPfad = (sprache: Sprache, z: Zielgruppe) =>
  sprache === 'en' ? pfadeEn.zielgruppe(ZIELGRUPPEN_EN[z].id) : pfade.zielgruppe(z);
const artikelPfad = (sprache: Sprache, id: string) => (sprache === 'en' ? pfadeEn : pfade).artikel(id);

/**
 * The target group page of `z` in `sprache`: the article links of its list and the urls in hasPart, in order, the
 * sentence of each card (null without one) and the number of sentences on the whole page.
 */
async function zielgruppenSeite(sprache: Sprache, z: Zielgruppe) {
  const html =
    sprache === 'en'
      ? await rendern(ZielgruppeEn, seitenPfad('en', z), { audience: ZIELGRUPPEN_EN[z].id })
      : await rendern(ZielgruppeDe, seitenPfad('de', z), { zielgruppe: z });
  const liste = listenHtml(html, '<main');
  return {
    liste: listenLinks(html, '<main'),
    hasPart: ldUrls(html, 'hasPart'),
    saetze: kartenSaetze(liste),
    aufDerSeite: orientierungen(html),
  };
}

/**
 * What the page must show for these ids: the list links and the hasPart urls, and on the cards the sentences given
 * (id -> sentence; none on the others, none elsewhere on the page).
 */
const erwartetFuer = (sprache: Sprache, reihenfolge: readonly string[], saetze: Record<string, string> = {}) => ({
  liste: reihenfolge.map((id) => url(artikelPfad(sprache, id))),
  hasPart: reihenfolge.map((id) => absoluteUrl(artikelPfad(sprache, id))),
  saetze: reihenfolge.map((id) => saetze[id] ?? null),
  aufDerSeite: Object.keys(saetze).length,
});

/** The German slug an article stands for: its own id, or for an English article its original. */
const deutscherSlug = (a: ArtikelAlle) => ('original' in a.data ? a.data.original : a.id);

// --- real articles ---------------------------------------------------------------------------------------------------

/**
 * The beginners page (operator, 28 December 2026), written out: using a rod, buying a rod, the striker and the cord, in
 * this order, each with its sentence of orientation (docs/glossar.md).
 */
const EINSTEIGER_ZUERST: Zuerst[] = [
  {
    slug: 'feuerstahl-benutzen',
    satz: { de: 'Fang hier an, wenn du schon ein Set hast.', en: 'Start here if you already have a set.' },
  },
  { slug: 'feuerstahl-worauf-achten', satz: { de: 'Bevor du einen Stab kaufst.', en: 'Before you buy a rod.' } },
  {
    slug: 'striker-worauf-achten',
    satz: {
      de: 'Wenn du den passenden Schaber (Striker) suchst.',
      en: 'If you are looking for the right scraper (striker).',
    },
  },
  {
    slug: 'verbindung-shockcord-worauf-achten',
    satz: {
      de: 'Wenn du Stab und Schaber verbinden willst.',
      en: 'If you want to join the rod and scraper with a cord.',
    },
  },
];

describe('target group pages with the real articles and the real ZIELGRUPPEN', () => {
  const QUELLEN_DE = sammlungAusDateien('blog');
  const VEROEFFENTLICHT_DE = QUELLEN_DE.filter((a) => !a.data.draft);
  const VEROEFFENTLICHT_EN = sammlungAusDateien('blog-en').filter((a) => !a.data.draft);
  /** Groups with an English page: at least one published English article. */
  const MIT_ENGLISCH = ZIELGRUPPEN_IDS.filter((z) => VEROEFFENTLICHT_EN.some((a) => a.data.zielgruppen.includes(z)));

  it('every zuerst names German articles of the sources (drafts included) that belong to its group, each once, each with a sentence in both languages', () => {
    for (const z of ZIELGRUPPEN_IDS) {
      const zuerst = ZIELGRUPPEN[z].zuerst;
      if (zuerst === undefined) continue;
      expect(new Set(zuerst.map((e) => e.slug)).size, `${z}: jeder Slug einmal`).toBe(zuerst.length);
      for (const { slug, satz } of zuerst) {
        const artikel = QUELLEN_DE.find((a) => a.id === slug);
        expect(artikel, `${z}: zuerst „${slug}“ ist kein Artikel in src/content/blog`).toBeDefined();
        expect(artikel!.data.zielgruppen, `${z}: zuerst „${slug}“ gehört nicht zur Zielgruppe`).toContain(z);
        for (const s of ['de', 'en'] as const) expect(satz[s]?.trim(), `${z} ${slug}: Satz ${s}`).toBeTruthy();
      }
    }
  });

  it('the beginners page: using a rod, buying a rod, the striker and the cord first, in this order and with their sentences, each published in German and translated into English for beginners; no other group has a zuerst', () => {
    expect(ZIELGRUPPEN.einsteiger.zuerst, 'ZIELGRUPPEN.einsteiger.zuerst').toEqual(EINSTEIGER_ZUERST);
    for (const { slug } of EINSTEIGER_ZUERST) {
      expect(
        VEROEFFENTLICHT_DE.filter((a) => a.id === slug && a.data.zielgruppen.includes('einsteiger')),
        `veröffentlichter deutscher Artikel „${slug}“ für Einsteiger`,
      ).toHaveLength(1);
      expect(
        VEROEFFENTLICHT_EN.filter((a) => a.data.original === slug && a.data.zielgruppen.includes('einsteiger')),
        `veröffentlichte englische Übersetzung von „${slug}“ für Einsteiger`,
      ).toHaveLength(1);
    }
    // the other target groups keep their order (newest first) and show no sentence
    expect(ZIELGRUPPEN_IDS.filter((z) => z !== 'einsteiger' && ZIELGRUPPEN[z].zuerst !== undefined)).toEqual([]);
  });

  it.each([...ZIELGRUPPEN_IDS.map((z) => ['de', z] as const), ...MIT_ENGLISCH.map((z) => ['en', z] as const)])(
    '%s %s: the zuerst articles (if any) first in their order with their sentences, the others newest first without one (article list and hasPart)',
    async (sprache, z) => {
      const alle: ArtikelAlle[] = sprache === 'en' ? await alleArtikelEn() : await alleArtikel();
      const gruppe = alle.filter((a) => a.data.zielgruppen.includes(z));
      const zuerst = ZIELGRUPPEN[z].zuerst ?? [];
      const vorn = zuerst.flatMap(({ slug }) => gruppe.filter((a) => deutscherSlug(a) === slug));
      const rest = gruppe.filter((a) => !vorn.includes(a));
      // the others newest first: no later article behind an earlier one
      for (let i = 1; i < rest.length; i++)
        expect(rest[i].data.pubDate.getTime(), `${rest[i].id} nach ${rest[i - 1].id}`).toBeLessThanOrEqual(
          rest[i - 1].data.pubDate.getTime(),
        );
      if (z === 'einsteiger')
        expect(
          vorn.map(deutscherSlug),
          'die zuerst-Artikel sind auf der Einsteiger-Seite, in ihrer Reihenfolge',
        ).toEqual(EINSTEIGER_ZUERST.map((e) => e.slug));
      const saetze = Object.fromEntries(
        vorn.map((a) => [a.id, zuerst.find((e) => e.slug === deutscherSlug(a))!.satz[sprache]]),
      );
      if (z !== 'einsteiger') expect(saetze, `${z}: keine Sätze`).toEqual({});

      expect(await zielgruppenSeite(sprache, z)).toEqual(erwartetFuer(sprache, ids([...vorn, ...rest]), saetze));
    },
  );

  it.each(['de', 'en'] as const)(
    '%s: the beginners page shows the four sentences written out, on the cards of the four articles',
    async (sprache) => {
      const seite = await zielgruppenSeite(sprache, 'einsteiger');
      expect(seite.saetze.slice(0, 4)).toEqual(EINSTEIGER_ZUERST.map((e) => e.satz[sprache]));
      expect(seite.aufDerSeite).toBe(4);
    },
  );
});

// --- synthetic collections: the pages --------------------------------------------------------------------------------

describe('pages with synthetic collections (the zuerst article is never the newest)', () => {
  // German neu > mitte > alt by date, all for beginners and outdoor, and a draft; English the same, translations each
  const SAMMLUNGEN = {
    blog: [
      eintrag('blog', 'neu', { pubDate: '2026-11-30', zielgruppen: ['einsteiger', 'outdoor'] }),
      eintrag('blog', 'mitte', { pubDate: '2026-11-20', zielgruppen: ['einsteiger', 'outdoor'] }),
      eintrag('blog', 'alt', { pubDate: '2026-11-10', zielgruppen: ['einsteiger', 'outdoor'] }),
      eintrag('blog', 'entwurf', { pubDate: '2099-12-31', zielgruppen: ['einsteiger', 'outdoor'], draft: true }),
    ],
    'blog-en': [
      eintrag('blog-en', 'newest', { pubDate: '2026-12-03', zielgruppen: ['einsteiger', 'outdoor'], original: 'neu' }),
      eintrag('blog-en', 'middle', {
        pubDate: '2026-12-02',
        zielgruppen: ['einsteiger', 'outdoor'],
        original: 'mitte',
      }),
      eintrag('blog-en', 'old', { pubDate: '2026-12-01', zielgruppen: ['einsteiger', 'outdoor'], original: 'alt' }),
      eintrag('blog-en', 'draft', {
        pubDate: '2099-12-31',
        zielgruppen: ['einsteiger', 'outdoor'],
        original: 'entwurf',
        draft: true,
      }),
    ],
  };
  const NEUESTE_ZUERST: Record<Sprache, string[]> = { de: ['neu', 'mitte', 'alt'], en: ['newest', 'middle', 'old'] };

  /** Synthetic collections, `zuerst` only for beginners. */
  function aufbauen(zuerst: string | readonly string[]) {
    stand.ersetzt = SAMMLUNGEN;
    konfiguration({ einsteiger: zuerst });
  }

  it.each([
    ['de', 'einsteiger', ['mitte', 'neu', 'alt'], { mitte: 'Satz zu mitte.' }],
    ['en', 'einsteiger', ['middle', 'newest', 'old'], { middle: 'Sentence on mitte.' }],
    ['de', 'outdoor', NEUESTE_ZUERST.de, {}],
    ['en', 'outdoor', NEUESTE_ZUERST.en, {}],
  ] as const)(
    '%s %s with zuerst „mitte“ for beginners: list and hasPart in the order %j, the sentences %j',
    async (sprache, z, reihenfolge, saetze) => {
      aufbauen('mitte');
      expect(await zielgruppenSeite(sprache, z)).toEqual(erwartetFuer(sprache, reihenfolge, saetze));
    },
  );

  it.each([
    ['de', 'einsteiger', ['alt', 'mitte', 'neu'], { alt: 'Satz zu alt.', mitte: 'Satz zu mitte.' }],
    ['en', 'einsteiger', ['old', 'middle', 'newest'], { old: 'Sentence on alt.', middle: 'Sentence on mitte.' }],
    ['de', 'outdoor', NEUESTE_ZUERST.de, {}],
    ['en', 'outdoor', NEUESTE_ZUERST.en, {}],
  ] as const)(
    '%s %s with zuerst „alt“, „mitte“ for beginners: list and hasPart in the order %j, the sentences %j',
    async (sprache, z, reihenfolge, saetze) => {
      aufbauen(['alt', 'mitte']);
      expect(await zielgruppenSeite(sprache, z)).toEqual(erwartetFuer(sprache, reihenfolge, saetze));
    },
  );

  it.each([
    ['a draft', 'entwurf'],
    ['a slug without article', 'gibt-es-nicht'],
  ])(
    'zuerst naming %s: both beginners pages render newest first, without the draft and without a sentence',
    async (_, slug) => {
      aufbauen(slug);
      for (const sprache of ['de', 'en'] as const)
        expect(await zielgruppenSeite(sprache, 'einsteiger'), sprache).toEqual(
          erwartetFuer(sprache, NEUESTE_ZUERST[sprache]),
        );
    },
  );

  it('the blog overview, the latest articles on the home page and the RSS feed stay newest first and show no sentence, in both languages', async () => {
    aufbauen(['alt', 'mitte']);
    const funde: Record<string, string[] | number> = {};
    const erwartet: Record<string, string[] | number> = {};
    for (const sprache of ['de', 'en'] as const) {
      const artikel = NEUESTE_ZUERST[sprache];
      const blog = await rendern(sprache === 'en' ? BlogEn : BlogDe, sprache === 'en' ? pfadeEn.blog : pfade.blog);
      funde[`${sprache} Blog`] = listenLinks(blog, '<main');
      funde[`${sprache} Blog blogPost`] = ldUrls(blog, 'blogPost');
      funde[`${sprache} Blog Sätze`] = orientierungen(blog);
      const start = await rendern(sprache === 'en' ? StartEn : StartDe, sprache === 'en' ? pfadeEn.start : pfade.start);
      funde[`${sprache} Startseite`] = listenLinks(start, 'aria-labelledby="neueste"');
      funde[`${sprache} Startseite Sätze`] = orientierungen(start);
      const feed = await feedFuerSprache(sprache);
      funde[`${sprache} RSS`] = rssLesen(feed).eintraege.map((e) => e.link);
      funde[`${sprache} RSS Sätze`] = ['alt', 'mitte'].filter((slug) => feed.includes(satzFuer(slug)[sprache])).length;

      const { liste, hasPart } = erwartetFuer(sprache, artikel);
      Object.assign(erwartet, {
        [`${sprache} Blog`]: liste,
        [`${sprache} Blog blogPost`]: hasPart,
        [`${sprache} Blog Sätze`]: 0,
        [`${sprache} Startseite`]: liste,
        [`${sprache} Startseite Sätze`]: 0,
        [`${sprache} RSS`]: hasPart,
        [`${sprache} RSS Sätze`]: 0,
      });
    }
    expect(funde).toEqual(erwartet);
  });
});

// --- the date on the cards (1 January 2027) --------------------------------------------------------------------------

describe('the date on the cards: only the last one on the pages of groups with zuerst', () => {
  // all for beginners and outdoor; per article its dates and the last date its card shows on the beginners page, as
  // label, day and the day as the page writes it (written out)
  const FAELLE = {
    de: [
      // published, never changed
      {
        id: 'frisch',
        pubDate: '2026-11-30',
        stand: '2026-11-30',
        letztes: ['Veröffentlicht', '2026-11-30', '30. November 2026'],
      },
      // checked later, no updatedDate: the check date
      {
        id: 'geprueft',
        pubDate: '2026-11-20',
        stand: '2026-12-05',
        letztes: ['Aktualisiert', '2026-12-05', '5. Dezember 2026'],
      },
      // updatedDate counts instead of a later stand
      {
        id: 'ueberarbeitet',
        pubDate: '2026-11-10',
        stand: '2026-12-10',
        updatedDate: '2026-12-01',
        letztes: ['Aktualisiert', '2026-12-01', '1. Dezember 2026'],
      },
      // a stand before the publication changes nothing
      {
        id: 'frueher',
        pubDate: '2026-11-05',
        stand: '2026-11-01',
        letztes: ['Veröffentlicht', '2026-11-05', '5. November 2026'],
      },
    ],
    en: [
      // translated after the check date of its original: its own publication
      {
        id: 'fresh',
        original: 'frisch',
        pubDate: '2026-12-03',
        stand: '2026-11-30',
        letztes: ['Published', '2026-12-03', '3 December 2026'],
      },
      {
        id: 'checked',
        original: 'geprueft',
        pubDate: '2026-12-02',
        stand: '2026-12-20',
        letztes: ['Updated', '2026-12-20', '20 December 2026'],
      },
      {
        id: 'revised',
        original: 'ueberarbeitet',
        pubDate: '2026-12-01',
        stand: '2026-12-01',
        updatedDate: '2026-12-15',
        letztes: ['Updated', '2026-12-15', '15 December 2026'],
      },
      {
        id: 'earlier',
        original: 'frueher',
        pubDate: '2026-11-28',
        stand: '2026-11-28',
        letztes: ['Published', '2026-11-28', '28 November 2026'],
      },
    ],
  } as const;
  const VEROEFFENTLICHT = { de: 'Veröffentlicht', en: 'Published' } as const;
  /** The day as the page writes it, for the publication dates of the cases, written out. */
  const TAG: Record<string, string> = {
    '2026-11-30': '30. November 2026',
    '2026-11-20': '20. November 2026',
    '2026-11-10': '10. November 2026',
    '2026-11-05': '5. November 2026',
    '2026-12-03': '3 December 2026',
    '2026-12-02': '2 December 2026',
    '2026-12-01': '1 December 2026',
    '2026-11-28': '28 November 2026',
  };

  function aufbauen() {
    stand.ersetzt = {
      blog: FAELLE.de.map(({ id, letztes: _, ...d }) =>
        eintrag('blog', id, { ...d, zielgruppen: ['einsteiger', 'outdoor'] }),
      ),
      'blog-en': FAELLE.en.map(({ id, letztes: _, ...d }) =>
        eintrag('blog-en', id, { ...d, zielgruppen: ['einsteiger', 'outdoor'] }),
      ),
    };
    // a fixed reading order for beginners only: the oldest article first
    konfiguration({ einsteiger: 'frueher' });
  }

  /** Per card of the first article list after `ab`: its link, the label before the date, the days and the date text. */
  function kartenDaten(html: string, ab: string) {
    const liste = listenHtml(html, ab);
    expect(liste, `article list after „${ab}“`).not.toBe('');
    return [
      ...liste.matchAll(/<li\b[^>]*>\s*<h[23]\b[^>]*>\s*(<a\b[^>]*>)[\s\S]*?<p class="meta">([\s\S]*?)<\/p>/g),
    ].map((m) => ({
      link: tags(m[1], 'a')[0].href,
      zeiten: tags(m[2], 'time').map((t) => t.datetime),
      zeile: text(m[2].replace(/<span\b[\s\S]*$/, '')),
    }));
  }

  const letzteDaten = (sprache: Sprache, reihenfolge: readonly string[]) =>
    reihenfolge.map((id) => {
      const [label, tag, datum] = FAELLE[sprache].find((f) => f.id === id)!.letztes;
      return { link: url(artikelPfad(sprache, id)), zeiten: [tag], zeile: `${label}: ${datum}` };
    });
  const veroeffentlicht = (sprache: Sprache, reihenfolge: readonly string[]) =>
    reihenfolge.map((id) => {
      const { pubDate } = FAELLE[sprache].find((f) => f.id === id)!;
      return {
        link: url(artikelPfad(sprache, id)),
        zeiten: [pubDate],
        zeile: `${VEROEFFENTLICHT[sprache]}: ${TAG[pubDate]}`,
      };
    });
  const ORDNUNG = {
    einsteiger: {
      de: ['frueher', 'frisch', 'geprueft', 'ueberarbeitet'],
      en: ['earlier', 'fresh', 'checked', 'revised'],
    },
    neuesteZuerst: {
      de: ['frisch', 'geprueft', 'ueberarbeitet', 'frueher'],
      en: ['fresh', 'checked', 'revised', 'earlier'],
    },
  } as const;

  it('test data: both kinds of card occur in both languages, in the zuerst part and after it', () => {
    for (const sprache of ['de', 'en'] as const) {
      const labels = FAELLE[sprache].map((f) => f.letztes[0]);
      expect(labels.filter((l) => l === VEROEFFENTLICHT[sprache]).length, sprache).toBe(2);
      expect(new Set(labels).size, sprache).toBe(2);
      // the zuerst article is not the newest, so the order of the page is not the date order
      expect(ORDNUNG.einsteiger[sprache][0], sprache).not.toBe(ORDNUNG.neuesteZuerst[sprache][0]);
      // every card after the first: one of each kind on the beginners page after the zuerst part
      const danach = ORDNUNG.einsteiger[sprache]
        .slice(1)
        .map((id) => FAELLE[sprache].find((f) => f.id === id)!.letztes[0]);
      expect(new Set(danach).size, sprache).toBe(2);
    }
  });

  it.each(['de', 'en'] as const)(
    '%s: the beginners page (zuerst) shows on every card only its last date, „Aktualisiert“ or „Veröffentlicht“',
    async (sprache) => {
      aufbauen();
      const html =
        sprache === 'en'
          ? await rendern(ZielgruppeEn, seitenPfad('en', 'einsteiger'), { audience: ZIELGRUPPEN_EN.einsteiger.id })
          : await rendern(ZielgruppeDe, seitenPfad('de', 'einsteiger'), { zielgruppe: 'einsteiger' });
      expect(kartenDaten(html, '<main')).toEqual(letzteDaten(sprache, ORDNUNG.einsteiger[sprache]));
    },
  );

  it.each(['de', 'en'] as const)(
    '%s: the outdoor page (no zuerst), the blog overview and the home page show „Veröffentlicht“ with pubDate on every card',
    async (sprache) => {
      aufbauen();
      const outdoor =
        sprache === 'en'
          ? await rendern(ZielgruppeEn, seitenPfad('en', 'outdoor'), { audience: ZIELGRUPPEN_EN.outdoor.id })
          : await rendern(ZielgruppeDe, seitenPfad('de', 'outdoor'), { zielgruppe: 'outdoor' });
      const blog = await rendern(sprache === 'en' ? BlogEn : BlogDe, sprache === 'en' ? pfadeEn.blog : pfade.blog);
      const start = await rendern(sprache === 'en' ? StartEn : StartDe, sprache === 'en' ? pfadeEn.start : pfade.start);
      const erwartet = veroeffentlicht(sprache, ORDNUNG.neuesteZuerst[sprache]);
      // the home page shows the newest few („Neueste Artikel“), at least the two newest of them changed ones
      const neueste = kartenDaten(start, 'aria-labelledby="neueste"');
      expect(neueste.length, 'cards on the home page').toBeGreaterThanOrEqual(3);
      expect({
        outdoor: kartenDaten(outdoor, '<main'),
        blog: kartenDaten(blog, '<main'),
        start: neueste,
      }).toEqual({ outdoor: erwartet, blog: erwartet, start: erwartet.slice(0, neueste.length) });
    },
  );
});
