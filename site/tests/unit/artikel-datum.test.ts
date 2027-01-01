// The dates of an article (.claude/rules/artikel.md, "Datumsanzeige", operator's decision of 1 January 2027; from
// commit 3622a66 until then the meta line began with "Stand" and ended with "Veröffentlicht" only for a later pubDate):
// - zuletztGeaendert(): the later of `updatedDate ?? stand` and `pubDate`, so dateModified, article:modified_time,
//   the blog lists and the sitemap lastmod are never earlier than datePublished (an English translation is published
//   later than the check date it takes over from its German original). `updatedDate` counts instead of `stand`
//   whenever it is set, even if `stand` is later;
// - aktualisiertAm(): the date behind "Aktualisiert" ("Updated"): zuletztGeaendert() if it is later than `pubDate`,
//   otherwise none; so without `updatedDate` it is `stand` when that is later, on the same day there is none, and a
//   `stand` later than `pubDate` makes none while `updatedDate` is set and not later;
// - both article pages: the meta line under the heading shows, in this order, "Veröffentlicht" ("Published") with
//   pubDate, "Aktualisiert" ("Updated") with aktualisiertAm() only if there is one, and "Autor" ("Author"), the
//   operator's name linked to his page. So no date stands twice in it (the striker article showed 30 December 2026
//   twice, as "Stand" and "Aktualisiert"), its first <time> is datePublished and its last dateModified, and there is no
//   "Stand" ("Last checked") in it any more. The footer "Stand dieser Seite" ("Page last checked") stays
//   `updatedDate ?? stand`, it means "checked", not "published".
// Pages rendered with synthetic articles through the Astro container (astro:content mocked, as in
// titelbild-seite.test.ts and quellen-sprache.test.ts). That dateModified, article:modified_time and the last date of
// the meta line agree on the delivered pages, in the order of the labels, and that the lists show the publication
// date: tests/e2e/artikel.spec.ts; the lists on the start pages: tests/unit/startseite.test.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { createComponent, render as vorlage } from 'astro/runtime/server/index.js';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { aktualisiertAm, zuletztGeaendert, type Artikel, type ArtikelEn } from '../../src/lib/blog';
import { url } from '../../src/lib/url';
import { entitaeten } from '../e2e/ich-form';

const SITE_URL = 'https://www.example.org';

interface Daten {
  pubDate: string;
  stand: string;
  updatedDate?: string;
}

/** Midnight UTC of a day, as the schema (z.coerce.date) makes it from "2026-12-04". */
const tag = (iso: string) => new Date(`${iso}T00:00:00Z`);

function artikel<S extends 'blog' | 'blog-en'>(collection: S, { pubDate, stand, updatedDate }: Daten) {
  return {
    id: collection === 'blog' ? 'synthetischer-artikel' : 'synthetic-article',
    collection,
    body: 'Ein Absatz.',
    data: {
      title: 'Synthetic article',
      description: 'A description long enough for the schema, so that the page shows it as it is.',
      pubDate: tag(pubDate),
      stand: tag(stand),
      ...(updatedDate ? { updatedDate: tag(updatedDate) } : {}),
      autor: 'Andreas Bauer',
      themen: ['feuerstahl'],
      zielgruppen: ['outdoor'],
      testbasiert: false,
      quellen: [{ titel: 'Quelle', url: 'https://www.example.org/quelle/', abgerufen: tag('2026-10-22') }],
      faq: [],
      draft: false,
      ...(collection === 'blog-en' ? { original: 'synthetischer-artikel' } : {}),
    },
  } as unknown as S extends 'blog' ? Artikel : ArtikelEn;
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

describe('zuletztGeaendert and aktualisiertAm', () => {
  // [case, dates, zuletztGeaendert, aktualisiertAm (undefined: no "Aktualisiert")]
  const FAELLE: [string, Daten, string, string | undefined][] = [
    [
      'pubDate before stand, no updatedDate: stand',
      { pubDate: '2026-10-22', stand: '2026-12-02' },
      '2026-12-02',
      '2026-12-02',
    ],
    [
      'pubDate one day before stand, no updatedDate',
      { pubDate: '2026-12-01', stand: '2026-12-02' },
      '2026-12-02',
      '2026-12-02',
    ],
    [
      'pubDate on the day of stand, no updatedDate',
      { pubDate: '2026-10-22', stand: '2026-10-22' },
      '2026-10-22',
      undefined,
    ],
    ['pubDate after stand, no updatedDate', { pubDate: '2026-12-04', stand: '2026-10-22' }, '2026-12-04', undefined],
    ['pubDate one day after stand', { pubDate: '2026-12-03', stand: '2026-12-02' }, '2026-12-03', undefined],
    [
      'updatedDate after pubDate',
      { pubDate: '2026-10-22', stand: '2026-12-04', updatedDate: '2026-12-04' },
      '2026-12-04',
      '2026-12-04',
    ],
    [
      'updatedDate later than stand, pubDate on the day of stand: updatedDate counts',
      { pubDate: '2026-10-22', stand: '2026-10-22', updatedDate: '2026-11-15' },
      '2026-11-15',
      '2026-11-15',
    ],
    [
      'updatedDate after pubDate but earlier than stand: updatedDate counts, not stand',
      { pubDate: '2026-10-22', stand: '2026-12-04', updatedDate: '2026-11-15' },
      '2026-11-15',
      '2026-11-15',
    ],
    [
      'pubDate on the day of updatedDate',
      { pubDate: '2026-12-04', stand: '2026-12-04', updatedDate: '2026-12-04' },
      '2026-12-04',
      undefined,
    ],
    [
      'pubDate after updatedDate',
      { pubDate: '2026-12-04', stand: '2026-10-22', updatedDate: '2026-11-15' },
      '2026-12-04',
      undefined,
    ],
    [
      'pubDate after updatedDate but before a later stand: updatedDate counts, not stand',
      { pubDate: '2026-12-03', stand: '2026-12-04', updatedDate: '2026-12-01' },
      '2026-12-03',
      undefined,
    ],
    [
      'pubDate before updatedDate but after an earlier stand',
      { pubDate: '2026-11-20', stand: '2026-10-22', updatedDate: '2026-12-01' },
      '2026-12-01',
      '2026-12-01',
    ],
  ];

  for (const [fall, daten, geaendert, aktualisiert] of FAELLE)
    it(fall, () => {
      for (const collection of ['blog', 'blog-en'] as const) {
        const a = artikel(collection, daten);
        const vorher = structuredClone(a.data);
        expect(iso(zuletztGeaendert(a)), `${collection}: zuletztGeaendert`).toBe(geaendert);
        const am = aktualisiertAm(a);
        expect(am === undefined ? undefined : iso(am), `${collection}: aktualisiertAm`).toBe(aktualisiert);
        // never earlier than the publication date nor than updatedDate ?? stand
        expect(zuletztGeaendert(a).getTime()).toBeGreaterThanOrEqual(a.data.pubDate.getTime());
        expect(zuletztGeaendert(a).getTime()).toBeGreaterThanOrEqual((a.data.updatedDate ?? a.data.stand).getTime());
        // "Aktualisiert" is dateModified and later than the publication date, or there is none and dateModified is
        // the publication date: either way the last date of the meta line is dateModified
        if (am) expect(am.getTime(), collection).toBeGreaterThan(a.data.pubDate.getTime());
        expect(iso(am ?? a.data.pubDate), `${collection}: last date of the meta line`).toBe(geaendert);
        // the front matter stays as it was
        expect(a.data, collection).toEqual(vorher);
      }
    });
});

/** The article text: one paragraph, as render(eintrag) gives it. */
const Inhalt = createComponent(() => vorlage`<p>Ein Absatz.</p>`);

type Seite = Parameters<AstroContainer['renderToString']>[0];
let container: AstroContainer;
let seiten: Record<'de' | 'en', Seite>;

beforeAll(async () => {
  vi.resetModules();
  vi.doMock('astro:content', async (original) => ({
    ...(await original<typeof import('astro:content')>()),
    getCollection: async () => [],
    render: async () => ({ Content: Inhalt, headings: [], remarkPluginFrontmatter: {} }),
  }));
  container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
  seiten = {
    de: (await import('../../src/pages/blog/[...slug].astro')).default,
    en: (await import('../../src/pages/en/blog/[...slug].astro')).default,
  };
});

afterAll(() => {
  vi.doUnmock('astro:content');
  vi.resetModules();
});

/** The article page of the language for a synthetic article with these dates. */
function seite(sprache: 'de' | 'en', daten: Daten): Promise<string> {
  if (sprache === 'en') {
    const eintrag = artikel('blog-en', daten);
    return container.renderToString(seiten.en, {
      props: { eintrag, verwandte: [] },
      params: { slug: eintrag.id },
      request: new Request(`${SITE_URL}/en/blog/${eintrag.id}/`),
    });
  }
  const eintrag = artikel('blog', daten);
  return container.renderToString(seiten.de, {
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

const zeiten = (html: string) => [...html.matchAll(/<time\b[^>]*\sdatetime="([^"]*)"/g)].map((m) => m[1]);

/** What a page shows and says about its dates, measured in one go. */
function datumsangaben(html: string) {
  const metaZeilen = [...html.matchAll(/<p class="meta"[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1]);
  expect(metaZeilen, 'p.meta').toHaveLength(1);
  const fuss = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1] ?? '';
  const fussStand = [...fuss.matchAll(/<p>([^<]*<time\b[\s\S]*?<\/time>)\s*<\/p>/g)].map((m) => m[1]);
  expect(fussStand, 'footer: paragraph with a date').toHaveLength(1);
  const eigenschaft = (name: string) =>
    [...html.matchAll(/<meta\b[^>]*>/g)]
      .map((m) => m[0])
      .filter((t) => t.includes(`property="article:${name}"`))
      .map((t) => t.match(/\scontent="([^"]*)"/)?.[1]);
  const postings = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap((m) => [JSON.parse(m[1])].flat())
    .filter((k) => k['@type'] === 'BlogPosting');
  expect(postings, 'BlogPosting').toHaveLength(1);
  return {
    meta: text(metaZeilen[0]),
    metaZeiten: zeiten(metaZeilen[0]),
    metaLinks: [...metaZeilen[0].matchAll(/<a\b[^>]*\shref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map(
      (m) => `${text(m[2])} -> ${m[1]}`,
    ),
    fuss: text(fussStand[0]),
    fussZeit: zeiten(fussStand[0]),
    publishedTime: eigenschaft('published_time'),
    modifiedTime: eigenschaft('modified_time'),
    datePublished: postings[0].datePublished,
    dateModified: postings[0].dateModified,
  };
}

describe('article pages: meta line, footer and modification date', () => {
  interface Fall {
    daten: Daten;
    meta: Record<'de' | 'en', string>;
    /** The dates of the meta line in their order, as datetime. */
    zeiten: string[];
    /** Footer date as the page writes it, and as datetime. */
    fuss: Record<'de' | 'en', string>;
    fussIso: string;
    /** dateModified and article:modified_time. */
    geaendert: string;
  }
  const FAELLE: [string, Fall][] = [
    [
      'pubDate on the day of stand (a German article at publication): published and author, nothing updated',
      {
        daten: { pubDate: '2026-10-22', stand: '2026-10-22' },
        meta: {
          de: 'Veröffentlicht: 22. Oktober 2026 · Autor: Andreas Bauer',
          en: 'Published: 22 October 2026 · Author: Andreas Bauer',
        },
        zeiten: ['2026-10-22'],
        fuss: { de: '22. Oktober 2026', en: '22 October 2026' },
        fussIso: '2026-10-22',
        geaendert: '2026-10-22',
      },
    ],
    [
      'pubDate before stand, no updatedDate: "Aktualisiert" names stand, the date of dateModified',
      {
        daten: { pubDate: '2026-10-22', stand: '2026-12-02' },
        meta: {
          de: 'Veröffentlicht: 22. Oktober 2026 · Aktualisiert: 2. Dezember 2026 · Autor: Andreas Bauer',
          en: 'Published: 22 October 2026 · Updated: 2 December 2026 · Author: Andreas Bauer',
        },
        zeiten: ['2026-10-22', '2026-12-02'],
        fuss: { de: '2. Dezember 2026', en: '2 December 2026' },
        fussIso: '2026-12-02',
        geaendert: '2026-12-02',
      },
    ],
    [
      'pubDate after stand (a translation published later): no "Aktualisiert", the footer keeps stand',
      {
        daten: { pubDate: '2026-12-04', stand: '2026-10-22' },
        meta: {
          de: 'Veröffentlicht: 4. Dezember 2026 · Autor: Andreas Bauer',
          en: 'Published: 4 December 2026 · Author: Andreas Bauer',
        },
        zeiten: ['2026-12-04'],
        fuss: { de: '22. Oktober 2026', en: '22 October 2026' },
        fussIso: '2026-10-22',
        geaendert: '2026-12-04',
      },
    ],
    [
      'updatedDate on the day of stand, after pubDate (as the striker article): each date once',
      {
        daten: { pubDate: '2026-12-04', stand: '2026-12-30', updatedDate: '2026-12-30' },
        meta: {
          de: 'Veröffentlicht: 4. Dezember 2026 · Aktualisiert: 30. Dezember 2026 · Autor: Andreas Bauer',
          en: 'Published: 4 December 2026 · Updated: 30 December 2026 · Author: Andreas Bauer',
        },
        zeiten: ['2026-12-04', '2026-12-30'],
        fuss: { de: '30. Dezember 2026', en: '30 December 2026' },
        fussIso: '2026-12-30',
        geaendert: '2026-12-30',
      },
    ],
    [
      'updatedDate after pubDate but earlier than stand: "Aktualisiert" and the footer take updatedDate, not stand',
      {
        daten: { pubDate: '2026-10-22', stand: '2026-12-04', updatedDate: '2026-11-15' },
        meta: {
          de: 'Veröffentlicht: 22. Oktober 2026 · Aktualisiert: 15. November 2026 · Autor: Andreas Bauer',
          en: 'Published: 22 October 2026 · Updated: 15 November 2026 · Author: Andreas Bauer',
        },
        zeiten: ['2026-10-22', '2026-11-15'],
        fuss: { de: '15. November 2026', en: '15 November 2026' },
        fussIso: '2026-11-15',
        geaendert: '2026-11-15',
      },
    ],
    [
      'pubDate on the day of updatedDate (as the English article on cords): no "Aktualisiert"',
      {
        daten: { pubDate: '2026-12-28', stand: '2026-12-28', updatedDate: '2026-12-28' },
        meta: {
          de: 'Veröffentlicht: 28. Dezember 2026 · Autor: Andreas Bauer',
          en: 'Published: 28 December 2026 · Author: Andreas Bauer',
        },
        zeiten: ['2026-12-28'],
        fuss: { de: '28. Dezember 2026', en: '28 December 2026' },
        fussIso: '2026-12-28',
        geaendert: '2026-12-28',
      },
    ],
    [
      'pubDate after updatedDate and stand: no "Aktualisiert"; the footer keeps updatedDate, not stand',
      {
        daten: { pubDate: '2026-12-04', stand: '2026-11-20', updatedDate: '2026-11-15' },
        meta: {
          de: 'Veröffentlicht: 4. Dezember 2026 · Autor: Andreas Bauer',
          en: 'Published: 4 December 2026 · Author: Andreas Bauer',
        },
        zeiten: ['2026-12-04'],
        fuss: { de: '15. November 2026', en: '15 November 2026' },
        fussIso: '2026-11-15',
        geaendert: '2026-12-04',
      },
    ],
    [
      'pubDate after updatedDate but before a later stand: updatedDate counts, so no "Aktualisiert"',
      {
        daten: { pubDate: '2026-12-03', stand: '2026-12-04', updatedDate: '2026-12-01' },
        meta: {
          de: 'Veröffentlicht: 3. Dezember 2026 · Autor: Andreas Bauer',
          en: 'Published: 3 December 2026 · Author: Andreas Bauer',
        },
        zeiten: ['2026-12-03'],
        fuss: { de: '1. Dezember 2026', en: '1 December 2026' },
        fussIso: '2026-12-01',
        geaendert: '2026-12-03',
      },
    ],
  ];
  const FUSS = { de: 'Stand dieser Seite:', en: 'Page last checked:' };
  /** The operator's name links his page "Über mich" / "About me". */
  const AUTOR_LINK = { de: `Andreas Bauer -> ${url('ueber-mich/')}`, en: `Andreas Bauer -> ${url('en/about/')}` };

  for (const [fall, { daten, meta, zeiten: metaZeiten, fuss, fussIso, geaendert }] of FAELLE)
    it(fall, async () => {
      // the first date of the meta line is the publication date, the last dateModified, none twice
      expect(metaZeiten[0], 'the first date of the meta line is datePublished').toBe(daten.pubDate);
      expect(metaZeiten.at(-1), 'the last date of the meta line is dateModified').toBe(geaendert);
      expect(new Set(metaZeiten).size, 'no date twice in the meta line').toBe(metaZeiten.length);
      for (const sprache of ['de', 'en'] as const)
        expect(datumsangaben(await seite(sprache, daten)), sprache).toEqual({
          meta: meta[sprache],
          metaZeiten,
          metaLinks: [AUTOR_LINK[sprache]],
          fuss: `${FUSS[sprache]} ${fuss[sprache]}`,
          fussZeit: [fussIso],
          publishedTime: [daten.pubDate],
          modifiedTime: [geaendert],
          datePublished: daten.pubDate,
          dateModified: geaendert,
        });
    });
});
