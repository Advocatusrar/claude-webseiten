// The target group tags of the article cards on a target group page (ArtikelListe prop `ohne`, ZielgruppenTags prop
// `ohne`, operator's decision of 16 December 2026): on /blog/zielgruppe/<id>/ and /en/blog/audience/<id-en>/ no card
// carries the tag of the page's own group (it would link to the page it stands on); the other groups of the article
// stay, in their order, each a link to its page in the language of the page. An article of that group alone has no tag
// list at all, never an empty <ul class="tags">. The blog overview and the article pages of both languages keep every
// tag, the group of any target group page included.
// Checked with the real articles (source files through the schema, sammlungen.ts) on every German page of a group with a
// published article and every English page, and with synthetic articles, so that the case of an article of one group
// only is there whatever the real articles are (none has a single group on 16 December 2026). The names and addresses of
// the groups are written out here, not read from src/lib/labels.ts. That a group page lists exactly its articles, in
// which order: zielgruppen-reihenfolge.test.ts and tests/e2e/zielgruppen.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { collections } from '../../src/content.config';
import type { Artikel, ArtikelEn } from '../../src/lib/blog';
import { url } from '../../src/lib/url';
import BlogDe from '../../src/pages/blog/index.astro';
import ArtikelDe from '../../src/pages/blog/[...slug].astro';
import ZielgruppeDe from '../../src/pages/blog/zielgruppe/[zielgruppe].astro';
import BlogEn from '../../src/pages/en/blog/index.astro';
import ArtikelEnSeite from '../../src/pages/en/blog/[...slug].astro';
import ZielgruppeEn from '../../src/pages/en/blog/audience/[audience].astro';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';
import { sammlungAusDateien } from './sammlungen';

type Sprache = 'de' | 'en';
type Name = 'blog' | 'blog-en';

/** What getCollection gives: the source files, or what a test sets in `ersetzt` (reset after each test). */
const stand = vi.hoisted(() => ({ ersetzt: {} as Partial<Record<Name, readonly unknown[]>> }));

vi.mock('astro:content', async (original) => {
  const echt = await original<typeof import('astro:content')>();
  const { sammlungAusDateien: ausDateien } = await import('./sammlungen');
  const { createComponent, render: vorlage } = await import('astro/runtime/server/index.js');
  const dateien: Partial<Record<Name, readonly unknown[]>> = {};
  // the text of an article page: one paragraph (render() has no data store in vitest)
  const Inhalt = createComponent(() => vorlage`<p>Ein Absatz.</p>`);
  return {
    ...echt,
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege: readonly unknown[] =
        name === 'blog' || name === 'blog-en' ? (stand.ersetzt[name] ?? (dateien[name] ??= ausDateien(name))) : [];
      return eintraege.filter((e) => !filter || filter(e));
    },
    render: async () => ({ Content: Inhalt, headings: [], remarkPluginFrontmatter: {} }),
  };
});

afterEach(() => {
  stand.ersetzt = {};
});

const SITE_URL = 'https://www.example.org';
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
});

type Komponente = Parameters<AstroContainer['renderToString']>[0];
const rendern = (komponente: unknown, pfad: string, params?: Record<string, string>, props?: Record<string, unknown>) =>
  container.renderToString(komponente as Komponente, {
    params,
    props,
    request: new Request(new URL(url(pfad), SITE_URL)),
  });

// --- the groups, written out ---------------------------------------------------------------------------------------

/** German id, German name, English id, English name. */
const GRUPPEN: Record<string, [string, string, string]> = {
  einsteiger: ['Einsteiger', 'beginners', 'Beginners'],
  outdoor: ['Outdoor', 'outdoor', 'Outdoor'],
  bushcraft: ['Bushcraft', 'bushcraft', 'Bushcraft'],
  selbstversorger: ['Selbstversorger', 'smallholders', 'Smallholders'],
  survival: ['Survival', 'survival', 'Survival'],
  'eltern-kinder': ['Eltern und Kinder', 'parents-and-children', 'Parents and children'],
  linkshaender: ['Linkshänder', 'left-handers', 'Left-handers'],
  hersteller: ['Hersteller', 'manufacturers', 'Manufacturers'],
};
const LABEL: Record<Sprache, string> = { de: 'Zielgruppen', en: 'Audiences' };
const seitePfad = (sprache: Sprache, z: string) =>
  sprache === 'en' ? `en/blog/audience/${GRUPPEN[z][1]}/` : `blog/zielgruppe/${z}/`;
const artikelPfad = (sprache: Sprache, id: string) => (sprache === 'en' ? `en/blog/${id}/` : `blog/${id}/`);
/** A tag as the page must show it: a link to the page of the group in the language of the page, with its name. */
const tag = (sprache: Sprache, z: string) => ({
  href: url(seitePfad(sprache, z)),
  text: sprache === 'en' ? GRUPPEN[z][2] : GRUPPEN[z][0],
});
/** The tag lists a card or an article head must have for these groups: one list, or none when no group is left. */
const tagListen = (sprache: Sprache, gruppen: readonly string[]) =>
  gruppen.length === 0 ? [] : [{ label: LABEL[sprache], links: gruppen.map((z) => tag(sprache, z)), leer: false }];

// --- reading the HTML ----------------------------------------------------------------------------------------------

const text = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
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

/** All elements of a name whose opening tag matches `start` (not nested in each other), in order. */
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

const UL_TAGS = /<ul\b[^>]*\bclass="tags"[^>]*>/;

/** The tag lists (ul.tags) of a piece of HTML: label, links (href and text), and whether a list has no item. */
const tagListenIn = (html: string) =>
  elemente(html, UL_TAGS, 'ul').map((ul) => ({
    label: tags(ul, 'ul')[0]['aria-label'],
    links: [...ul.matchAll(/<a\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/a>/g)].map(([, attrs, inhalt]) => ({
      href: tags(`<a${attrs}>`, 'a')[0].href,
      text: text(inhalt),
    })),
    leer: !/<li\b/.test(ul),
  }));

/**
 * The cards of the one article list in <main>: per card (by the link of its title) its tag lists. Also the number of
 * article lists and the empty tag lists anywhere on the page.
 */
function karten(html: string) {
  const main = element(html, /<main\b[^>]*>/, 'main') ?? '';
  const listen = elemente(main, /<ul\b[^>]*\bclass="artikel-liste"[^>]*>/, 'ul');
  const eintraege = elemente(listen[0] ?? '', /<li\b[^>]*>/, 'li').map((li) => [
    tags(/<h[23]\b[^>]*>\s*(<a\b[^>]*>)/.exec(li)?.[1] ?? '<a>', 'a')[0].href ?? '',
    tagListenIn(li),
  ]);
  return {
    listen: listen.length,
    karten: Object.fromEntries(eintraege),
    anzahl: eintraege.length,
    leereListen: elemente(html, UL_TAGS, 'ul').filter((ul) => !/<li\b/.test(ul)).length,
  };
}

/** A target group page of the language. */
const zielgruppenSeite = (sprache: Sprache, z: string) =>
  sprache === 'en'
    ? rendern(ZielgruppeEn, seitePfad('en', z), { audience: GRUPPEN[z][1] })
    : rendern(ZielgruppeDe, seitePfad('de', z), { zielgruppe: z });
const blogSeite = (sprache: Sprache) =>
  rendern(sprache === 'en' ? BlogEn : BlogDe, sprache === 'en' ? 'en/blog/' : 'blog/');

/** What a list must show: per card the groups of its article, without `ohne`. */
const erwartet = (sprache: Sprache, artikel: { id: string; gruppen: readonly string[] }[], ohne?: string) => ({
  listen: 1,
  karten: Object.fromEntries(
    artikel.map((a) => [
      url(artikelPfad(sprache, a.id)),
      tagListen(
        sprache,
        a.gruppen.filter((z) => z !== ohne),
      ),
    ]),
  ),
  anzahl: artikel.length,
  leereListen: 0,
});

// --- real articles -------------------------------------------------------------------------------------------------

describe('real articles', () => {
  const VEROEFFENTLICHT: Record<Sprache, { id: string; gruppen: readonly string[] }[]> = {
    de: sammlungAusDateien('blog')
      .filter((a) => !a.data.draft)
      .map((a) => ({ id: a.id, gruppen: a.data.zielgruppen })),
    en: sammlungAusDateien('blog-en')
      .filter((a) => !a.data.draft)
      .map((a) => ({ id: a.id, gruppen: a.data.zielgruppen })),
  };
  const SEITEN = (['de', 'en'] as const).flatMap((sprache) =>
    Object.keys(GRUPPEN)
      .filter((z) => VEROEFFENTLICHT[sprache].some((a) => a.gruppen.includes(z)))
      .map((z) => [sprache, z] as const),
  );

  it('there are pages to check in both languages', () => {
    expect(SEITEN.filter(([s]) => s === 'de').length).toBeGreaterThan(0);
    expect(SEITEN.filter(([s]) => s === 'en').length).toBeGreaterThan(0);
  });

  it.each(SEITEN)(
    '%s %s: each card has the tags of its other groups, not that of the page, and no empty tag list',
    async (sprache, z) => {
      const artikel = VEROEFFENTLICHT[sprache].filter((a) => a.gruppen.includes(z));
      expect(karten(await zielgruppenSeite(sprache, z))).toEqual(erwartet(sprache, artikel, z));
    },
  );

  it.each(['de', 'en'] as const)('%s blog overview: each card has every tag of its article', async (sprache) => {
    expect(karten(await blogSeite(sprache))).toEqual(erwartet(sprache, VEROEFFENTLICHT[sprache]));
  });
});

// --- synthetic articles --------------------------------------------------------------------------------------------

/** An entry as getCollection gives it: the data through the schema of the collection. */
function eintrag<S extends Name>(
  name: S,
  id: string,
  daten: { pubDate: string; zielgruppen: string[]; original?: string },
): S extends 'blog' ? Artikel : ArtikelEn {
  const schema = collections[name].schema as unknown as { parse: (wert: unknown) => unknown };
  return {
    id,
    collection: name,
    body: 'Ein Absatz.',
    filePath: `src/content/${name}/${id}.md`,
    data: schema.parse({
      title: `Synthetischer Artikel ${id}`,
      description: 'Ein synthetischer Artikel für den Test der Zielgruppen-Tags auf den Zielgruppenseiten, lang genug.',
      stand: '2026-11-01',
      themen: ['feuerstahl'],
      quellen: [{ titel: 'Quelle', url: 'https://www.example.org/quelle/', abgerufen: '2026-11-01' }],
      ...daten,
    }),
  } as unknown as S extends 'blog' ? Artikel : ArtikelEn;
}

describe('synthetic articles: one of the group alone, the group in the middle, the group first', () => {
  /** German id, English id, groups. */
  const ARTIKEL: [string, string, string[]][] = [
    ['nur-outdoor', 'only-outdoor', ['outdoor']],
    ['drei', 'three', ['einsteiger', 'outdoor', 'bushcraft']],
    ['outdoor-zuerst', 'outdoor-first', ['outdoor', 'linkshaender']],
  ];
  const liste = (sprache: Sprache) => ARTIKEL.map(([de, en, gruppen]) => ({ id: sprache === 'en' ? en : de, gruppen }));
  const aufbauen = () => {
    stand.ersetzt = {
      blog: ARTIKEL.map(([de, , zielgruppen], i) => eintrag('blog', de, { pubDate: `2026-11-0${i + 1}`, zielgruppen })),
      'blog-en': ARTIKEL.map(([de, en, zielgruppen], i) =>
        eintrag('blog-en', en, { pubDate: `2026-12-0${i + 1}`, zielgruppen, original: de }),
      ),
    };
  };

  it.each([
    ['de', 'outdoor'],
    ['de', 'einsteiger'],
    ['en', 'outdoor'],
    ['en', 'einsteiger'],
  ] as const)(
    '%s %s page: the tags of the other groups in their order, no list for the article of the group alone',
    async (sprache, z) => {
      aufbauen();
      const gefunden = karten(await zielgruppenSeite(sprache, z));
      // written out for the outdoor pages, so the expectation does not only mirror the filter
      if (z === 'outdoor')
        expect(gefunden.karten).toEqual({
          [url(artikelPfad(sprache, sprache === 'en' ? 'only-outdoor' : 'nur-outdoor'))]: [],
          [url(artikelPfad(sprache, sprache === 'en' ? 'three' : 'drei'))]: tagListen(sprache, [
            'einsteiger',
            'bushcraft',
          ]),
          [url(artikelPfad(sprache, sprache === 'en' ? 'outdoor-first' : 'outdoor-zuerst'))]: tagListen(sprache, [
            'linkshaender',
          ]),
        });
      expect(gefunden).toEqual(
        erwartet(
          sprache,
          liste(sprache).filter((a) => a.gruppen.includes(z)),
          z,
        ),
      );
    },
  );

  it.each(['de', 'en'] as const)('%s blog overview: every tag, the outdoor tag included', async (sprache) => {
    aufbauen();
    expect(karten(await blogSeite(sprache))).toEqual(erwartet(sprache, liste(sprache)));
  });

  it.each(['de', 'en'] as const)(
    '%s article pages: every tag in the head, the outdoor tag included',
    async (sprache) => {
      aufbauen();
      const gefunden: Record<string, unknown> = {};
      const soll: Record<string, unknown> = {};
      for (const [, , gruppen] of ARTIKEL) {
        const e = (stand.ersetzt[sprache === 'en' ? 'blog-en' : 'blog'] as (Artikel | ArtikelEn)[]).find(
          (a) => a.data.zielgruppen.join() === gruppen.join(),
        )!;
        const html =
          sprache === 'en'
            ? await rendern(ArtikelEnSeite, artikelPfad('en', e.id), { slug: e.id }, { eintrag: e, verwandte: [] })
            : await rendern(
                ArtikelDe,
                artikelPfad('de', e.id),
                { slug: e.id },
                { eintrag: e, verwandte: [], ids: [e.id] },
              );
        gefunden[e.id] = tagListenIn(element(html, /<header\b[^>]*\bclass="artikel-kopf"[^>]*>/, 'header') ?? '');
        soll[e.id] = tagListen(sprache, gruppen);
      }
      expect(gefunden).toEqual(soll);
    },
  );
});
