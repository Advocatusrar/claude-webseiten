// The dates of an article (site/CLAUDE.md, "Artikel anlegen", "Datumsanzeige"; commit 3622a66):
// - zuletztGeaendert(): the later of `updatedDate ?? stand` and `pubDate`, so dateModified, article:modified_time,
//   the blog lists and the sitemap lastmod are never earlier than datePublished (an English translation is published
//   later than the check date it takes over from its German original). `updatedDate` counts instead of `stand`
//   whenever it is set, even if `stand` is later;
// - spaeterVeroeffentlicht(): true only if `pubDate` is later than `updatedDate ?? stand`; on the same day it is false;
// - both article pages: the meta line under the heading shows "Stand", "Autor", "Aktualisiert" if set and, only if
//   spaeterVeroeffentlicht(), last "Veröffentlicht" ("Published") with pubDate, so its last <time> is dateModified;
//   an article with pubDate <= updatedDate ?? stand keeps the meta line it had before 3622a66; the footer "Stand dieser
//   Seite" ("Page last checked") stays `updatedDate ?? stand`, it means "checked", not "published".
// Pages rendered with synthetic articles through the Astro container (astro:content mocked, as in
// titelbild-seite.test.ts and quellen-sprache.test.ts). That dateModified, article:modified_time and the last date of
// the meta line agree on the delivered pages, also in the blog lists, and the sitemap lastmod: tests/e2e/artikel.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { createComponent, render as vorlage } from 'astro/runtime/server/index.js';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { spaeterVeroeffentlicht, zuletztGeaendert, type Artikel, type ArtikelEn } from '../../src/lib/blog';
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

describe('zuletztGeaendert and spaeterVeroeffentlicht', () => {
  // [case, dates, zuletztGeaendert, spaeterVeroeffentlicht]
  const FAELLE: [string, Daten, string, boolean][] = [
    ['pubDate before stand, no updatedDate', { pubDate: '2026-10-22', stand: '2026-12-02' }, '2026-12-02', false],
    [
      'pubDate on the day of stand, no updatedDate',
      { pubDate: '2026-10-22', stand: '2026-10-22' },
      '2026-10-22',
      false,
    ],
    ['pubDate after stand, no updatedDate', { pubDate: '2026-12-04', stand: '2026-10-22' }, '2026-12-04', true],
    ['pubDate one day after stand', { pubDate: '2026-12-03', stand: '2026-12-02' }, '2026-12-03', true],
    [
      'updatedDate after pubDate',
      { pubDate: '2026-10-22', stand: '2026-12-04', updatedDate: '2026-12-04' },
      '2026-12-04',
      false,
    ],
    [
      'updatedDate later than stand, pubDate on the day of stand: updatedDate counts',
      { pubDate: '2026-10-22', stand: '2026-10-22', updatedDate: '2026-11-15' },
      '2026-11-15',
      false,
    ],
    [
      'pubDate on the day of updatedDate',
      { pubDate: '2026-12-04', stand: '2026-12-04', updatedDate: '2026-12-04' },
      '2026-12-04',
      false,
    ],
    [
      'pubDate after updatedDate',
      { pubDate: '2026-12-04', stand: '2026-10-22', updatedDate: '2026-11-15' },
      '2026-12-04',
      true,
    ],
    [
      'pubDate after updatedDate but before a later stand: updatedDate counts, not stand',
      { pubDate: '2026-12-03', stand: '2026-12-04', updatedDate: '2026-12-01' },
      '2026-12-03',
      true,
    ],
    [
      'pubDate before updatedDate but after an earlier stand',
      { pubDate: '2026-11-20', stand: '2026-10-22', updatedDate: '2026-12-01' },
      '2026-12-01',
      false,
    ],
  ];

  for (const [fall, daten, geaendert, spaeter] of FAELLE)
    it(fall, () => {
      for (const collection of ['blog', 'blog-en'] as const) {
        const a = artikel(collection, daten);
        const vorher = structuredClone(a.data);
        expect(iso(zuletztGeaendert(a)), `${collection}: zuletztGeaendert`).toBe(geaendert);
        expect(spaeterVeroeffentlicht(a), `${collection}: spaeterVeroeffentlicht`).toBe(spaeter);
        // never earlier than the publication date nor than updatedDate ?? stand
        expect(zuletztGeaendert(a).getTime()).toBeGreaterThanOrEqual(a.data.pubDate.getTime());
        expect(zuletztGeaendert(a).getTime()).toBeGreaterThanOrEqual((a.data.updatedDate ?? a.data.stand).getTime());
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
    /** Footer date as the page writes it, and as datetime. */
    fuss: Record<'de' | 'en', string>;
    fussIso: string;
    /** dateModified, article:modified_time and the last date of the meta line. */
    geaendert: string;
  }
  const FAELLE: [string, Fall][] = [
    [
      'pubDate on the day of stand (a German article at publication): meta line as before, no publication date',
      {
        daten: { pubDate: '2026-10-22', stand: '2026-10-22' },
        meta: {
          de: 'Stand: 22. Oktober 2026 · Autor: Andreas Bauer',
          en: 'Last checked: 22 October 2026 · Author: Andreas Bauer',
        },
        fuss: { de: '22. Oktober 2026', en: '22 October 2026' },
        fussIso: '2026-10-22',
        geaendert: '2026-10-22',
      },
    ],
    [
      'pubDate after stand (a translation): the meta line ends with the publication date, the footer keeps stand',
      {
        daten: { pubDate: '2026-12-04', stand: '2026-10-22' },
        meta: {
          de: 'Stand: 22. Oktober 2026 · Autor: Andreas Bauer · Veröffentlicht: 4. Dezember 2026',
          en: 'Last checked: 22 October 2026 · Author: Andreas Bauer · Published: 4 December 2026',
        },
        fuss: { de: '22. Oktober 2026', en: '22 October 2026' },
        fussIso: '2026-10-22',
        geaendert: '2026-12-04',
      },
    ],
    [
      'updatedDate after pubDate: meta line as before, ending with the update',
      {
        daten: { pubDate: '2026-10-22', stand: '2026-12-04', updatedDate: '2026-12-04' },
        meta: {
          de: 'Stand: 4. Dezember 2026 · Autor: Andreas Bauer · Aktualisiert: 4. Dezember 2026',
          en: 'Last checked: 4 December 2026 · Author: Andreas Bauer · Updated: 4 December 2026',
        },
        fuss: { de: '4. Dezember 2026', en: '4 December 2026' },
        fussIso: '2026-12-04',
        geaendert: '2026-12-04',
      },
    ],
    [
      'pubDate after updatedDate and stand: update, then publication date; the footer keeps updatedDate, not stand',
      {
        daten: { pubDate: '2026-12-04', stand: '2026-11-20', updatedDate: '2026-11-15' },
        meta: {
          de: 'Stand: 20. November 2026 · Autor: Andreas Bauer · Aktualisiert: 15. November 2026 · Veröffentlicht: 4. Dezember 2026',
          en: 'Last checked: 20 November 2026 · Author: Andreas Bauer · Updated: 15 November 2026 · Published: 4 December 2026',
        },
        fuss: { de: '15. November 2026', en: '15 November 2026' },
        fussIso: '2026-11-15',
        geaendert: '2026-12-04',
      },
    ],
  ];
  const FUSS = { de: 'Stand dieser Seite:', en: 'Page last checked:' };

  for (const [fall, { daten, meta, fuss, fussIso, geaendert }] of FAELLE)
    it(fall, async () => {
      // the dates of the meta line in their order: stand, updatedDate if set, pubDate if later than both
      const metaZeiten = [daten.stand, ...(daten.updatedDate ? [daten.updatedDate] : [])];
      if (meta.de.includes('Veröffentlicht')) metaZeiten.push(daten.pubDate);
      expect(metaZeiten.at(-1), 'the last date of the meta line is dateModified').toBe(geaendert);
      for (const sprache of ['de', 'en'] as const)
        expect(datumsangaben(await seite(sprache, daten)), sprache).toEqual({
          meta: meta[sprache],
          metaZeiten,
          fuss: `${FUSS[sprache]} ${fuss[sprache]}`,
          fussZeit: [fussIso],
          publishedTime: [daten.pubDate],
          modifiedTime: [geaendert],
          datePublished: daten.pubDate,
          dateModified: geaendert,
        });
    });
});
