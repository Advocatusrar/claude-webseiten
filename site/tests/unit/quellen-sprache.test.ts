// The language of a source's title (field `sprache` of a source in src/content.config.ts; docs/spec-englisch.md,
// change 1.2 of 4 December 2026; site/CLAUDE.md, "Englischen Artikel anlegen", step 3):
// - the schema of both collections takes `sprache` as "de" or "en", or not at all; nothing else;
// - the article page marks the title of a source whose language differs from the page as <cite lang> inside the link of
//   its entry in the source list: lang="de" on English pages (sprache: de), lang="en" on German ones (sprache: en). A
//   title in the language of the page and a title without `sprache` stay unmarked; the retrieval date stays outside;
//   nothing else on the page is marked as the other language;
// - the Markdown version has no language markup: the title stands there unchanged, as a plain link;
// - the site's own label about a source (field `hinweis`, 4 December 2026): optional, trimmed, never empty; the article
//   page writes it after the title in brackets, inside the link but outside <cite> (`<cite lang>titel</cite> (hinweis)`,
//   or `titel (hinweis)` without `sprache`), the Markdown version as `[titel (hinweis)](url)`;
// - the helpers the browser test uses to allow exactly these titles (quellenInSprache and quellenVon in
//   tests/e2e/artikelquellen.ts, ohneQuellentitel in tests/e2e/sprachen.ts): the label stays checked, except the German
//   headwords it quotes for a source with sprache: de (HINWEIS_AUSNAHMEN, hinweisGeprueft).
// Pages rendered with synthetic articles through the Astro container (astro:content mocked, as in
// titelbild-seite.test.ts), once per language with every kind of source; the delivered pages and Markdown versions:
// tests/e2e/sprachen.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { createComponent, render as vorlage } from 'astro/runtime/server/index.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { collections } from '../../src/content.config';
import type { Artikel, ArtikelEn } from '../../src/lib/blog';
import { artikelAlsMarkdown } from '../../src/lib/markdown';
import { quellenInSprache, quellenVon } from '../e2e/artikelquellen';
import { entitaeten, markdownText } from '../e2e/ich-form';
import { datumErwartet, deutscheStellen, HINWEIS_AUSNAHMEN, hinweisGeprueft, ohneQuellentitel } from '../e2e/sprachen';

const SITE_URL = 'https://www.example.org';
const ABGERUFEN = '2026-10-22';

interface Quelle {
  titel: string;
  url: string;
  sprache?: string;
  hinweis?: string;
}

/** One source of each kind: German title, English title, and one without `sprache` (with characters to escape). */
const DEUTSCH: Quelle = {
  titel: 'Duden: Feuerstein',
  url: 'https://www.duden.de/rechtschreibung/Feuerstein',
  sprache: 'de',
};
const ENGLISCH: Quelle = {
  titel: 'Royal Society of Chemistry, Periodic Table: Cerium',
  url: 'https://periodic-table.rsc.org/element/58/cerium',
  sprache: 'en',
};
const OHNE: Quelle = { titel: 'Smith & Sons: “Rods” <tested>', url: 'https://www.example.org/quelle/?a=1&b=2' };
/** The same three kinds with the site's own label (`hinweis`); the last one with characters to escape in the label. */
const DEUTSCH_HINWEIS: Quelle = {
  titel: 'DWDS: Feuerzeug',
  hinweis: 'synonym group with Feuerstahl, Feuerschläger, Schlageisen',
  url: 'https://www.dwds.de/wb/Feuerzeug',
  sprache: 'de',
};
const ENGLISCH_HINWEIS: Quelle = {
  titel: 'Morakniv: User Manual and Safety Information',
  hinweis: 'Herstellerangabe',
  url: 'https://www.morakniv.com/en/pages/manual-safetyinformation',
  sprache: 'en',
};
const OHNE_HINWEIS: Quelle = {
  titel: 'Light My Fire: Swedish FireSteel 2.0',
  hinweis: 'Seite <alt> & “gespiegelt”',
  url: 'https://www.example.org/lmf/?x=1&y=2',
};
const QUELLEN = [DEUTSCH, ENGLISCH, OHNE, DEUTSCH_HINWEIS, ENGLISCH_HINWEIS, OHNE_HINWEIS].map((q) => ({
  ...q,
  abgerufen: new Date(`${ABGERUFEN}T00:00:00Z`),
}));

/**
 * The label as it follows the title in the source list and in the Markdown version: " (hinweis)", or nothing. Written
 * out here instead of using quellenHinweis from src/lib/format.ts, which is under test.
 */
const zusatz = (q: Quelle) => (q.hinweis === undefined ? '' : ` (${q.hinweis})`);

/** The article text: one paragraph, as render(eintrag) gives it. */
const Inhalt = createComponent(() => vorlage`<p>Ein Absatz.</p>`);

function artikel<S extends 'blog' | 'blog-en'>(collection: S) {
  return {
    id: collection === 'blog' ? 'synthetischer-artikel' : 'synthetic-article',
    collection,
    body: 'Ein Absatz.',
    data: {
      title: 'Synthetic article',
      description: 'A description long enough for the schema, so that the page shows it as it is.',
      pubDate: new Date('2026-11-30T00:00:00Z'),
      stand: new Date('2026-12-01T00:00:00Z'),
      autor: 'Andreas Bauer',
      themen: ['feuerstahl'],
      zielgruppen: ['outdoor'],
      testbasiert: false,
      quellen: QUELLEN,
      faq: [],
      draft: false,
      ...(collection === 'blog-en' ? { original: 'synthetischer-artikel' } : {}),
    },
  } as unknown as S extends 'blog' ? Artikel : ArtikelEn;
}

afterEach(() => {
  vi.doUnmock('astro:content');
  vi.resetModules();
});

/** The article page of the language, rendered for a synthetic article with QUELLEN. */
async function seite(sprache: 'de' | 'en'): Promise<string> {
  vi.resetModules();
  vi.doMock('astro:content', async (original) => ({
    ...(await original<typeof import('astro:content')>()),
    getCollection: async () => [],
    render: async () => ({ Content: Inhalt, headings: [], remarkPluginFrontmatter: {} }),
  }));
  const container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
  if (sprache === 'en') {
    const eintrag = artikel('blog-en');
    const { default: Artikelseite } = await import('../../src/pages/en/blog/[...slug].astro');
    return container.renderToString(Artikelseite, {
      props: { eintrag, verwandte: [] },
      params: { slug: eintrag.id },
      request: new Request(`${SITE_URL}/en/blog/${eintrag.id}/`),
    });
  }
  const eintrag = artikel('blog');
  const { default: Artikelseite } = await import('../../src/pages/blog/[...slug].astro');
  return container.renderToString(Artikelseite, {
    props: { eintrag, verwandte: [], ids: [eintrag.id] },
    params: { slug: eintrag.id },
    request: new Request(`${SITE_URL}/blog/${eintrag.id}/`),
  });
}

/** Text of an HTML fragment: tags removed, entities decoded, whitespace collapsed. */
const text = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();

interface Eintrag {
  /** href of the link, decoded. */
  href: string;
  /** HTML inside the link. */
  link: string;
  /** Text of the whole entry. */
  text: string;
}

/**
 * The entries of the source list (the li of section.quellen; with the six sources of QUELLEN the list stands in the
 * closed details under the H2, quellen-klappe.test.ts), each with its link.
 */
function quellenliste(html: string): Eintrag[] {
  const abschnitte = [...html.matchAll(/<section class="quellen"[^>]*>([\s\S]*?)<\/section>/g)];
  expect(abschnitte, 'section.quellen').toHaveLength(1);
  return [...abschnitte[0][1].matchAll(/<li>([\s\S]*?)<\/li>/g)].map(([, li]) => {
    const links = [...li.matchAll(/<a href="([^"]*)">([\s\S]*?)<\/a>/g)];
    expect(links, `ein Link im Eintrag ${li}`).toHaveLength(1);
    return { href: entitaeten(links[0][1]), link: links[0][2], text: text(li) };
  });
}

/** Every element of the page with a lang attribute, as "tag lang". */
const sprachAuszeichnungen = (html: string) =>
  [...html.matchAll(/<([a-z][a-z0-9-]*)\b[^>]*\slang="([^"]*)"/g)].map(([, tag, lang]) => `${tag} ${lang}`);

/** The HTML inside the link of an entry with a marked title: the <cite lang> with the title, then plain text only. */
const CITE = /^<cite lang="([^"]*)">([^<]*)<\/cite>([^<]*)$/;

/**
 * The source list of an article page in `sprache`, rendered once with QUELLEN: in the link of each entry the title of a
 * source in the other language is <cite lang> and holds only the title; its label follows outside <cite>, in brackets
 * after a space. A title in the language of the page or without `sprache` has no <cite> and no lang, the link text is
 * "titel (hinweis)" or the title alone. The retrieval date follows the link.
 */
function quellenlistePruefen(html: string, sprache: 'de' | 'en'): void {
  const eintraege = quellenliste(html);
  expect(eintraege.map((e) => e.href)).toEqual(QUELLEN.map((q) => q.url));
  let markiert = 0;
  for (const [i, q] of QUELLEN.entries()) {
    const { link } = eintraege[i];
    if (q.sprache !== undefined && q.sprache !== sprache) {
      const [, lang, titel, rest] = link.match(CITE) ?? [];
      expect(lang, link).toBe(q.sprache);
      expect(entitaeten(titel ?? ''), link).toBe(q.titel);
      expect(entitaeten(rest ?? '').replace(/\s+/g, ' '), link).toBe(zusatz(q));
      markiert += 1;
    } else {
      expect(link, q.titel).not.toMatch(/<cite\b|\slang=/);
      expect(text(link), link).toBe(`${q.titel}${zusatz(q)}`);
    }
  }
  // two marked titles per page, one with a label and one without
  expect(markiert).toBe(2);
  // the retrieval date follows the link, outside the markup, with a space before the date
  const abgerufen = sprache === 'en' ? 'retrieved on' : 'abgerufen am';
  const datum = datumErwartet(ABGERUFEN, sprache);
  expect(eintraege.map((e) => e.text)).toEqual(QUELLEN.map((q) => `${q.titel}${zusatz(q)}, ${abgerufen} ${datum}`));
}

describe('schema: sprache and hinweis of a source', () => {
  const ARTIKEL = {
    title: 'Titel',
    description: 'Eine Beschreibung mit genug Zeichen, damit das Schema sie annimmt, ganz sicher.',
    pubDate: '2026-11-30',
    stand: '2026-11-30',
    themen: ['feuerstahl'],
    zielgruppen: ['outdoor'],
    original: 'feuerstahl-benutzen',
  };
  type Ergebnis = {
    success: boolean;
    data?: { quellen: Record<string, unknown>[] };
    error?: { issues: { path: PropertyKey[] }[] };
  };
  const pruefen = (name: 'blog' | 'blog-en', quelle: Record<string, unknown>): Ergebnis => {
    const schema = collections[name].schema as unknown as { safeParse: (wert: unknown) => Ergebnis };
    const daten = {
      ...ARTIKEL,
      quellen: [{ titel: 'Quelle', url: 'https://www.example.org/', abgerufen: ABGERUFEN, ...quelle }],
    };
    if (name === 'blog') delete (daten as Partial<typeof daten>).original;
    return schema.safeParse(daten);
  };

  it('is "de", "en" or left out, in both collections, and kept as given', () => {
    for (const name of ['blog', 'blog-en'] as const) {
      for (const sprache of ['de', 'en']) {
        const ergebnis = pruefen(name, { sprache });
        expect(ergebnis.success, `${name}: ${sprache}`).toBe(true);
        expect(ergebnis.data?.quellen[0].sprache, `${name}: ${sprache}`).toBe(sprache);
      }
      const ohne = pruefen(name, {});
      expect(ohne.success, `${name}: ohne`).toBe(true);
      expect(ohne.data?.quellen[0].sprache, `${name}: ohne`).toBeUndefined();
    }
  });

  it('refuses any other value, on the field of the source', () => {
    for (const name of ['blog', 'blog-en'] as const)
      for (const sprache of ['fr', 'DE', 'En', 'de-DE', 'deutsch', '', null, true]) {
        const ergebnis = pruefen(name, { sprache });
        expect(ergebnis.success, `${name}: ${JSON.stringify(sprache)}`).toBe(false);
        expect(
          ergebnis.error?.issues.map((i) => i.path.join('.')),
          `${name}: ${JSON.stringify(sprache)}`,
        ).toEqual(['quellen.0.sprache']);
      }
  });

  it('hinweis: optional text, trimmed, with or without sprache, in both collections; empty, blank or no text is refused', () => {
    for (const name of ['blog', 'blog-en'] as const) {
      const ohne = pruefen(name, {});
      expect(ohne.success, `${name}: ohne`).toBe(true);
      expect(ohne.data?.quellen[0], `${name}: ohne`).not.toHaveProperty('hinweis');
      for (const [hinweis, erwartet] of [
        ['manufacturer page', 'manufacturer page'],
        ['  Herstellerseite \n', 'Herstellerseite'],
        [
          '\tsynonym group with Feuerstahl, Feuerschläger, Schlageisen ',
          'synonym group with Feuerstahl, Feuerschläger, Schlageisen',
        ],
      ])
        for (const sprache of ['de', 'en', undefined]) {
          const ergebnis = pruefen(name, { hinweis, ...(sprache === undefined ? {} : { sprache }) });
          expect(ergebnis.success, `${name}: ${JSON.stringify(hinweis)} ${sprache}`).toBe(true);
          expect(ergebnis.data?.quellen[0].hinweis, `${name}: ${JSON.stringify(hinweis)}`).toBe(erwartet);
          // the title is not touched by the label
          expect(ergebnis.data?.quellen[0].titel).toBe('Quelle');
        }
      for (const hinweis of ['', ' ', ' \t\n ', ' ', null, 42, ['manufacturer page']]) {
        const ergebnis = pruefen(name, { hinweis, sprache: 'de' });
        expect(ergebnis.success, `${name}: ${JSON.stringify(hinweis)}`).toBe(false);
        expect(
          ergebnis.error?.issues.map((i) => i.path.join('.')),
          `${name}: ${JSON.stringify(hinweis)}`,
        ).toEqual(['quellen.0.hinweis']);
      }
    }
  });
});

describe('article page: titles of sources in the other language, labels outside the title', () => {
  it('English page: the title of a source with sprache: de is <cite lang="de"> inside its link, its label follows outside, the others stay plain', async () => {
    const html = await seite('en');
    quellenlistePruefen(html, 'en');
    // nothing else on the page is marked as another language (no pair here, so no switcher), the label neither
    expect(sprachAuszeichnungen(html)).toEqual(['html en-GB', 'cite de', 'cite de']);
  });

  it('German page: the title of a source with sprache: en is <cite lang="en"> inside its link, its label follows outside, the others stay plain', async () => {
    const html = await seite('de');
    quellenlistePruefen(html, 'de');
    expect(sprachAuszeichnungen(html)).toEqual(['html de-DE', 'cite en', 'cite en']);
  });
});

describe('Markdown version: titles unchanged, without markup, labels in brackets after the title', () => {
  it('lists every source as a plain link [titel (hinweis)](url) or [titel](url), in English and in German', () => {
    for (const [sprache, collection, abgerufen] of [
      ['en', 'blog-en', 'retrieved on'],
      ['de', 'blog', 'abgerufen am'],
    ] as const) {
      const a = artikel(collection);
      const md = artikelAlsMarkdown(a, [a.id], {}, sprache);
      const liste = md.slice(md.lastIndexOf('\n## '));
      const datum = datumErwartet(ABGERUFEN, sprache);
      expect(
        liste.split('\n').filter((z) => /^\d+\. /.test(z)),
        sprache,
      ).toEqual(QUELLEN.map((q, i) => `${i + 1}. [${q.titel}${zusatz(q)}](${q.url}), ${abgerufen} ${datum}`));
      expect(md, sprache).not.toMatch(/<cite\b|\slang=|\{[^}]*lang/);
    }
  });
});

describe('helpers of the browser test', () => {
  const datei = (quellen: unknown) => ({ daten: { quellen } });

  it('quellenInSprache: the sources whose front matter names that language, nothing else', () => {
    const quellen = [
      { titel: 'A', url: 'https://a.example/', sprache: 'de' },
      { titel: 'B', url: 'https://b.example/' },
      { titel: 'C', url: 'https://c.example/', sprache: 'en' },
      { titel: 'D', url: 'https://d.example/', sprache: 'de' },
      { url: 'https://ohne-titel.example/', sprache: 'de' },
      null,
    ];
    expect(quellenInSprache(datei(quellen), 'de')).toEqual([quellen[0], quellen[3]]);
    expect(quellenInSprache(datei(quellen), 'en')).toEqual([quellen[2]]);
    expect(quellenVon(datei(quellen)).map((q) => q.titel)).toEqual(['A', 'B', 'C', 'D']);
    expect(quellenInSprache(datei(undefined), 'de')).toEqual([]);
  });

  const DWDS = {
    titel: 'DWDS: Feuerzeug (synonym group with Feuerstahl, Feuerschläger, Schlageisen)',
    url: 'https://www.dwds.de/wb/Feuerzeug?x=1',
  };
  const md = (titel: string, url: string) =>
    [
      '# Buying a ferro rod',
      '',
      `Text with ${titel} in it, and the same source as a link: [${titel}](${url}).`,
      '',
      '## Sources',
      '',
      `1. [${titel}](${url}), retrieved on 22 October 2026`,
      '2. [Morakniv: Fire starter](https://morakniv.se/en/product/fire-starter/), retrieved on 22 October 2026',
      '',
    ].join('\n');

  it('ohneQuellentitel: removes exactly the title in the entry of the source list, keeps its URL and the rest', () => {
    const vorher = md(DWDS.titel, DWDS.url);
    const nachher = ohneQuellentitel(vorher, [DWDS]);
    expect(nachher).toBe(vorher.replace(`1. [${DWDS.titel}](${DWDS.url})`, `1. [](${DWDS.url})`));
    // the same title in the running text, also as a link to the source, is still checked; the entry no longer is
    const teile = (t: string) => t.split('## Sources');
    const [textVorher, listeVorher] = teile(vorher);
    const [textNachher, listeNachher] = teile(nachher);
    expect(deutscheStellen(markdownText(textVorher)).length).toBeGreaterThan(0);
    expect(deutscheStellen(markdownText(textNachher))).toEqual(deutscheStellen(markdownText(textVorher)));
    expect(deutscheStellen(markdownText(listeVorher)).length).toBeGreaterThan(0);
    expect(deutscheStellen(markdownText(listeNachher))).toEqual([]);
  });

  it('ohneQuellentitel: keeps an entry whose URL or title differ, and reads title and URL literally', () => {
    const vorher = md(DWDS.titel, DWDS.url);
    expect(ohneQuellentitel(vorher, [{ ...DWDS, url: 'https://www.dwds.de/wb/Feuerstein' }])).toBe(vorher);
    expect(ohneQuellentitel(vorher, [{ ...DWDS, titel: 'DWDS: Feuerzeug' }])).toBe(vorher);
    // "." and "?" are no patterns: a title "Duden.Feuerstein" does not match "Duden: Feuerstein"
    const duden = md('DudenXFeuerstein', 'https://www.dudenXde/');
    expect(ohneQuellentitel(duden, [{ titel: 'Duden.Feuerstein', url: 'https://www.duden.de/' }])).toBe(duden);
    expect(ohneQuellentitel(vorher, [])).toBe(vorher);
  });
});

describe('helpers of the browser test: the label hinweis', () => {
  const datei = (quellen: unknown) => ({ daten: { quellen } });
  /** The findings of deutscheStellen as "kind word" (Wort Feuerstahl, Zeichen ä), without their context. */
  const treffer = (t: string) => deutscheStellen(t).map((f) => /^(\S+) „([^“]*)“/.exec(f)?.slice(1, 3).join(' '));
  /** A Markdown version with `fliesstext` as its text and one entry per link in its source list. */
  const mdMit = (fliesstext: string, links: string[]) =>
    [
      '# Buying a ferro rod',
      '',
      fliesstext,
      '',
      '## Sources',
      '',
      ...links.map((l, i) => `${i + 1}. ${l}, retrieved on 22 October 2026`),
      '',
    ].join('\n');
  const eintrag = (q: Quelle, hinweis = q.hinweis) =>
    `[${q.titel}${hinweis === undefined ? '' : ` (${hinweis})`}](${q.url})`;
  const liste = (md: string) => markdownText(md.split('## Sources')[1]);

  const DRK: Quelle = {
    titel: 'Deutsches Rotes Kreuz: Erste Hilfe bei Verbrennungen',
    hinweis: 'reference for readers, content not yet checked by me',
    url: 'https://www.drk.de/hilfe-in-deutschland/erste-hilfe/verbrennungen/',
    sprache: 'de',
  };
  const DEUTSCHER_HINWEIS = 'Verweis für Leser, Inhalt von mir noch nicht geprüft';

  it('quellenVon: reads the label, trimmed, keeps it next to sprache, and leaves it out when missing or no text', () => {
    const quellen = [
      { titel: 'A', url: 'https://a.example/', sprache: 'de', hinweis: '  synonym group with Feuerstahl \n' },
      { titel: 'B', url: 'https://b.example/', hinweis: 'Herstellerseite' },
      { titel: 'C', url: 'https://c.example/', sprache: 'en' },
      { titel: 'D', url: 'https://d.example/', hinweis: 42 },
      { url: 'https://ohne-titel.example/', hinweis: 'manufacturer page' },
    ];
    expect(quellenVon(datei(quellen))).toStrictEqual([
      { titel: 'A', url: 'https://a.example/', sprache: 'de', hinweis: 'synonym group with Feuerstahl' },
      { titel: 'B', url: 'https://b.example/', hinweis: 'Herstellerseite' },
      { titel: 'C', url: 'https://c.example/', sprache: 'en' },
      { titel: 'D', url: 'https://d.example/' },
    ]);
    expect(quellenInSprache(datei(quellen), 'de')).toStrictEqual([
      { titel: 'A', url: 'https://a.example/', sprache: 'de', hinweis: 'synonym group with Feuerstahl' },
    ]);
  });

  it('ohneQuellentitel with a label: removes only the title, the label stays in its brackets and stays checked; another label is untouched', () => {
    // an English label: the German title goes, nothing German is left in the entry
    const vorher = mdMit('Some text.', [eintrag(DRK)]);
    const nachher = ohneQuellentitel(vorher, [DRK]);
    expect(nachher).toBe(vorher.replace(eintrag(DRK), `[ (${DRK.hinweis})](${DRK.url})`));
    expect(treffer(liste(vorher))).toEqual(['Wort bei']);
    expect(treffer(liste(nachher))).toEqual([]);
    // a German label is no title: it stays, and every German word and character in it is still found
    const deutsch = { ...DRK, hinweis: DEUTSCHER_HINWEIS };
    const mitDeutsch = mdMit('Some text.', [eintrag(deutsch)]);
    const ohneTitel = ohneQuellentitel(mitDeutsch, [deutsch]);
    expect(ohneTitel).toBe(mitDeutsch.replace(eintrag(deutsch), `[ (${DEUTSCHER_HINWEIS})](${DRK.url})`));
    expect(treffer(liste(ohneTitel))).toEqual(treffer(DEUTSCHER_HINWEIS));
    expect(treffer(DEUTSCHER_HINWEIS)).toEqual(['Wort Inhalt', 'Wort noch', 'Wort nicht', 'Zeichen ü', 'Zeichen ü']);
    // an entry with another label or without the label of its source is untouched, as is an entry with a label for a
    // source that has none
    for (const link of [eintrag(DRK, 'mirror copy'), eintrag(DRK, `${DRK.hinweis}.`), `[${DRK.titel}](${DRK.url})`]) {
      const md = mdMit('Some text.', [link]);
      expect(ohneQuellentitel(md, [DRK]), link).toBe(md);
    }
    const ohneHinweis = { ...DRK, hinweis: undefined };
    expect(ohneQuellentitel(vorher, [ohneHinweis])).toBe(vorher);
    // the label is read literally, as the title: "." is no pattern
    const punkt = mdMit('Some text.', [eintrag(DRK, 'referenceXfor readers')]);
    expect(ohneQuellentitel(punkt, [{ ...DRK, hinweis: 'reference.for readers' }])).toBe(punkt);
  });

  it('HINWEIS_AUSNAHMEN: exactly the three German headwords of the DWDS label, each with its reason', () => {
    expect(HINWEIS_AUSNAHMEN.map((a) => a.text)).toEqual(['Feuerstahl', 'Feuerschläger', 'Schlageisen']);
    for (const a of HINWEIS_AUSNAHMEN) expect(a.grund.trim(), a.text).not.toBe('');
    // they are no exception anywhere else on a page
    expect(treffer('Feuerstahl, Feuerschläger, Schlageisen')).toEqual(['Wort Feuerstahl', 'Zeichen ä']);
  });

  it('hinweisGeprueft: without the quoted headwords only for a source with sprache: de, other labels unchanged', () => {
    expect(treffer(DEUTSCH_HINWEIS.hinweis!)).toEqual(['Wort Feuerstahl', 'Zeichen ä']);
    const geprueft = hinweisGeprueft(DEUTSCH_HINWEIS);
    expect(geprueft).toMatch(/^synonym group with\b/);
    expect(treffer(geprueft!)).toEqual([]);
    for (const sprache of ['en', undefined, 'DE'])
      expect(hinweisGeprueft({ ...DEUTSCH_HINWEIS, sprache }), String(sprache)).toBe(DEUTSCH_HINWEIS.hinweis);
    expect(hinweisGeprueft({ sprache: 'de' })).toBeUndefined();
    expect(hinweisGeprueft({ sprache: 'de', hinweis: DEUTSCHER_HINWEIS })).toBe(DEUTSCHER_HINWEIS);
  });

  it('ohneQuellentitel: the headwords a label quotes are exempt in the entry of a source with sprache: de only, and only they', () => {
    const fliesstext = `The DWDS groups Feuerstahl, Feuerschläger and Schlageisen (${DEUTSCH_HINWEIS.hinweis}).`;
    const vorher = mdMit(fliesstext, [eintrag(DEUTSCH_HINWEIS)]);
    const nachher = ohneQuellentitel(vorher, [DEUTSCH_HINWEIS]);
    // in the entry of the source list: no finding left
    expect(treffer(liste(nachher))).toEqual([]);
    // in the running text the same words, even the same label, are still found
    expect(nachher.split('## Sources')[0]).toBe(vorher.split('## Sources')[0]);
    expect(treffer(markdownText(fliesstext))).toEqual(['Wort Feuerstahl', 'Wort Feuerstahl', 'Zeichen ä', 'Zeichen ä']);
    // the same label of a source without sprache: de stays checked, the title goes all the same
    for (const sprache of ['en', undefined]) {
      const q = { ...DEUTSCH_HINWEIS, sprache };
      expect(treffer(liste(ohneQuellentitel(vorher, [q]))), String(sprache)).toEqual(['Wort Feuerstahl', 'Zeichen ä']);
    }
    // any other German in such a label stays checked: other words, and the headwords inside a longer word
    for (const [hinweis, erwartet] of [
      ['Synonymgruppe mit Feuerstahl, Feuerschläger, Schlageisen', ['Wort mit']],
      ['synonym group with Feuerstahl und Zunder', ['Wort und', 'Wort Zunder']],
      ['synonym group with Feuerschlägerin, Feuerstahl-Funken', ['Wort Funken', 'Zeichen ä']],
      ['synonym group with Feuerstähle', ['Zeichen ä']],
    ] as const) {
      const q = { ...DEUTSCH_HINWEIS, hinweis };
      const md = mdMit('Some text.', [eintrag(q)]);
      expect(treffer(liste(ohneQuellentitel(md, [q]))), hinweis).toEqual(erwartet);
    }
  });
});
