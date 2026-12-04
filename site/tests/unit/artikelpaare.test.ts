// Pairs of German and English articles and target group pages (src/lib/artikelpaare.ts, site/CLAUDE.md "Englische
// Fassung" and "Englischen Artikel anlegen"):
// - an English article (collection blog-en) names the slug of its German original in `original`; the pair is
//   blog/<original>/ <-> en/blog/<english slug>/; a target group pairs with its English page (/en/blog/audience/<id-en>/,
//   ids of docs/glossar.md, written out here) once a published English article names it;
// - a published English article whose original is missing or a draft, or two English articles for one original, stop
//   the build with a message naming the file and the original: every English article route and every page (Base.astro
//   asks for the pairs) fails;
// - English drafts leave no trace: no page, no Markdown version, no pair, no target group page, no feed entry; the
//   English blog overview is noindex while there is no published English article, and the German one then names no
//   counterpart (Base.astro, gegenstueckNoindex).
// Pure functions with synthetic articles; the collections through a mocked astro:content (as in titelbild-seite.test.ts);
// and the real collections (from the source files, sammlungen.ts) against the pairs read from the files by
// tests/e2e/artikelquellen.ts. That an English draft leaves no trace in the built dist/ and its images stay out of the
// build: check-site-entwurf.test.ts and vite-bilder.test.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { artikelPaareAus, weitereSeitenAus } from '../../src/lib/artikelpaare';
import type { Artikel, ArtikelEn } from '../../src/lib/blog';
import { paareAusSammlungen } from '../e2e/artikelquellen';
import { tags } from '../e2e/sprachen';
import { sammlungAusDateien } from './sammlungen';

const SITE_URL = 'https://www.example.org';

/** English ids of the target groups used here (docs/glossar.md), written out. */
const EN_ID = { einsteiger: 'beginners', outdoor: 'outdoor', 'eltern-kinder': 'parents-and-children' } as const;

type Daten = Record<string, unknown>;

function eintrag(collection: 'blog' | 'blog-en', id: string, daten: Daten) {
  return {
    id,
    collection,
    body: 'Ein Absatz.',
    data: {
      title: `Titel ${id}`,
      description: `Beschreibung des Artikels ${id}, lang genug für das Schema der Sammlung.`,
      pubDate: new Date('2026-11-30T00:00:00Z'),
      stand: new Date('2026-12-01T00:00:00Z'),
      autor: 'Andreas Bauer',
      themen: ['feuerstahl'],
      zielgruppen: ['outdoor'],
      testbasiert: false,
      quellen: [{ titel: 'Quelle', url: 'https://www.example.org/quelle/', abgerufen: new Date('2026-11-30') }],
      faq: [],
      draft: false,
      ...daten,
    },
  };
}
const de = (id: string, daten: Daten = {}) => eintrag('blog', id, daten) as unknown as Artikel;
const en = (id: string, original: string, daten: Daten = {}) =>
  eintrag('blog-en', id, { original, ...daten }) as unknown as ArtikelEn;

describe('artikelPaareAus', () => {
  it('pairs every English article with its German original, whatever the slugs', () => {
    const a = de('feuerstahl-benutzen');
    const b = de('feuerstahl-mit-kindern');
    const c = de('ohne-uebersetzung');
    const x = en('how-to-use-a-ferro-rod', 'feuerstahl-benutzen');
    const y = en('ferro-rods-with-children', 'feuerstahl-mit-kindern');
    expect(artikelPaareAus([a, b, c], [y, x])).toEqual([
      { de: b, en: y },
      { de: a, en: x },
    ]);
    expect(artikelPaareAus([a, b, c], [])).toEqual([]);
  });

  it.each([
    ['missing', 'gibt-es-nicht'],
    ['a typo', 'feuerstahl-benuzten'],
    ['in other case', 'Feuerstahl-Benutzen'],
    ['with a slash', 'feuerstahl-benutzen/'],
    ['the English slug', 'how-to-use-a-ferro-rod'],
    // a draft is not among the published articles the collection gives (alleArtikel)
    ['a draft', 'entwurf'],
  ])(
    'stops for an original that is no published German article (%s), naming the file and the original',
    (_, original) => {
      expect(() => artikelPaareAus([de('feuerstahl-benutzen')], [en('how-to-use-a-ferro-rod', original)])).toThrow(
        `English article "how-to-use-a-ferro-rod" (src/content/blog-en): original "${original}" is not a published German article`,
      );
    },
  );

  it('stops for two English articles of one original, naming both and the original', () => {
    expect(() =>
      artikelPaareAus(
        [de('feuerstahl-benutzen'), de('andere')],
        [
          en('how-to-use-a-ferro-rod', 'feuerstahl-benutzen'),
          en('other', 'andere'),
          en('using-a-ferro-rod', 'feuerstahl-benutzen'),
        ],
      ),
    ).toThrow(
      'English articles "how-to-use-a-ferro-rod" and "using-a-ferro-rod" both translate the German article "feuerstahl-benutzen".',
    );
  });
});

describe('weitereSeitenAus', () => {
  it('gives the article pairs and the target groups of the English articles, under their English ids, as paths without base', () => {
    const paare = artikelPaareAus(
      [de('feuerstahl-benutzen', { zielgruppen: ['einsteiger', 'hersteller'] }), de('nur-deutsch')],
      [en('how-to-use-a-ferro-rod', 'feuerstahl-benutzen', { zielgruppen: ['einsteiger', 'eltern-kinder'] })],
    );
    const { paare: seiten } = weitereSeitenAus(paare);
    expect([...seiten].sort((p, q) => p.de.localeCompare(q.de))).toEqual(
      [
        { de: 'blog/feuerstahl-benutzen/', en: 'en/blog/how-to-use-a-ferro-rod/' },
        { de: 'blog/zielgruppe/einsteiger/', en: `en/blog/audience/${EN_ID.einsteiger}/` },
        { de: 'blog/zielgruppe/eltern-kinder/', en: `en/blog/audience/${EN_ID['eltern-kinder']}/` },
      ].sort((p, q) => p.de.localeCompare(q.de)),
    );
  });

  it('gives nothing without English articles', () => {
    expect(weitereSeitenAus([])).toEqual({ paare: [] });
  });
});

describe('the pairs of the real collections', () => {
  // the articles of the source files through the schema (sammlungen.ts), not Astro's data store: vitest reads that from
  // .astro/data-store.json, which a fresh checkout lacks and a working copy may have from an older `astro dev`
  it('are the pairs the source files give (tests/e2e/artikelquellen.ts), articles and target groups', async () => {
    const nachDe = (p: { de: string }, q: { de: string }) => p.de.localeCompare(q.de);
    const erwartet = paareAusSammlungen().sort(nachDe);
    expect(erwartet.length).toBeGreaterThan(0);
    const { paare } = await mitSammlungen({
      blog: sammlungAusDateien('blog'),
      'blog-en': sammlungAusDateien('blog-en'),
    });
    expect([...(await paare.weitereSeiten()).paare].sort(nachDe)).toEqual(erwartet);
    expect(
      (await paare.artikelpaare()).map((p) => ({ de: `blog/${p.de.id}/`, en: `en/blog/${p.en.id}/` })).sort(nachDe),
    ).toEqual(erwartet.filter((p) => !p.en.startsWith('en/blog/audience/')));
  });
});

// --- with mocked collections -------------------------------------------------------------------------------------------

afterEach(() => {
  vi.doUnmock('astro:content');
  vi.unstubAllEnvs();
  vi.resetModules();
});

type Eintrag = Artikel | ArtikelEn;

/** Fresh modules that read `sammlungen` as the content collections (astro:content mocked), in the build (DEV false). */
async function mitSammlungen(sammlungen: { blog: Eintrag[]; 'blog-en': Eintrag[] }) {
  vi.resetModules();
  vi.stubEnv('DEV', false);
  vi.doMock('astro:content', async (original) => ({
    ...(await original<typeof import('astro:content')>()),
    getCollection: async (name: keyof typeof sammlungen, filter?: (e: Eintrag) => unknown) =>
      (sammlungen[name] ?? []).filter((e) => !filter || filter(e)),
  }));
  return {
    paare: await import('../../src/lib/artikelpaare'),
    feed: await import('../../src/lib/feed'),
    artikelseite: await import('../../src/pages/en/blog/[...slug].astro'),
    markdown: await import('../../src/pages/en/blog/[slug].md.ts'),
    zielgruppen: await import('../../src/pages/en/blog/audience/[audience].astro'),
    uebersichtEn: (await import('../../src/pages/en/blog/index.astro')).default,
    uebersichtDe: (await import('../../src/pages/blog/index.astro')).default,
    base: (await import('../../src/layouts/Base.astro')).default,
  };
}

async function rendern(komponente: Parameters<AstroContainer['renderToString']>[0], pfad: string) {
  const container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
  return container.renderToString(komponente, {
    request: new Request(new URL(pfad, SITE_URL)),
    props: { title: 'Titel', description: 'Beschreibung' },
    slots: { default: '<h1>Titel</h1>' },
  });
}

const slugs = (pfade: { params: Record<string, string | undefined> }[]) => pfade.map((p) => Object.values(p.params)[0]);
const istNoindex = (html: string) => tags(html, 'meta').some((m) => m.name === 'robots' && /noindex/.test(m.content));
const sprachwahl = (html: string) =>
  tags(html, 'nav').filter((n) => n['aria-label'] === 'Sprache' || n['aria-label'] === 'Language');

describe('the build with the collections', () => {
  it.each([
    ['is missing', [de('feuerstahl-benutzen')], 'gibt-es-nicht'],
    ['is a draft', [de('feuerstahl-benutzen'), de('entwurf', { draft: true })], 'entwurf'],
  ])(
    'stops when the original of a published English article %s: the English routes and every page fail with the message',
    async (_, deutsche, original) => {
      const m = await mitSammlungen({ blog: deutsche, 'blog-en': [en('how-to-use-a-ferro-rod', original)] });
      const meldung = `English article "how-to-use-a-ferro-rod" (src/content/blog-en): original "${original}" is not a published German article`;
      await expect(m.paare.artikelpaare()).rejects.toThrow(meldung);
      await expect(m.artikelseite.getStaticPaths()).rejects.toThrow(meldung);
      await expect(m.markdown.getStaticPaths()).rejects.toThrow(meldung);
      // Base.astro asks for the pairs on every page: the German start page cannot be built either
      await expect(rendern(m.base, '/')).rejects.toThrow(meldung);
    },
  );

  it('stops for two published English articles of one original', async () => {
    const m = await mitSammlungen({
      blog: [de('feuerstahl-benutzen')],
      'blog-en': [en('how-to-use-a-ferro-rod', 'feuerstahl-benutzen'), en('using-a-ferro-rod', 'feuerstahl-benutzen')],
    });
    await expect(m.artikelseite.getStaticPaths()).rejects.toThrow(
      /both translate the German article "feuerstahl-benutzen"/,
    );
    await expect(rendern(m.base, '/en/')).rejects.toThrow(/both translate the German article "feuerstahl-benutzen"/);
  });

  it('builds an English draft nowhere: no page, no Markdown version, no pair, no target group page, no feed entry', async () => {
    const m = await mitSammlungen({
      blog: [de('feuerstahl-benutzen', { zielgruppen: ['einsteiger'] }), de('feuerstahl-mit-kindern')],
      'blog-en': [
        en('how-to-use-a-ferro-rod', 'feuerstahl-benutzen', { zielgruppen: ['einsteiger'] }),
        // a draft: its original may be missing or translated already, and its target group has no other English article
        en('english-draft-only', 'feuerstahl-benutzen', {
          draft: true,
          title: 'Draft title xyz',
          zielgruppen: ['hersteller'],
        }),
        en('english-draft-orphan', 'gibt-es-nicht', { draft: true }),
      ],
    });
    // no stop: drafts are no translations yet
    expect((await m.paare.artikelpaare()).map((p) => p.en.id)).toEqual(['how-to-use-a-ferro-rod']);
    expect(slugs(await m.artikelseite.getStaticPaths())).toEqual(['how-to-use-a-ferro-rod']);
    expect(slugs(await m.markdown.getStaticPaths())).toEqual(['how-to-use-a-ferro-rod']);
    expect(slugs(await m.zielgruppen.getStaticPaths())).toEqual([EN_ID.einsteiger]);
    const weitere = JSON.stringify(await m.paare.weitereSeiten());
    expect(weitere).not.toMatch(/english-draft|manufacturers|hersteller/);
    const feed = await m.feed.feedFuerSprache('en');
    expect(feed).toContain('/en/blog/how-to-use-a-ferro-rod/');
    expect(feed).not.toMatch(/english-draft|Draft title xyz/);
    // the English overview lists the published article only and is indexable; the German one names it as counterpart
    const uebersicht = await rendern(m.uebersichtEn, '/en/blog/');
    expect(uebersicht).toContain('Titel how-to-use-a-ferro-rod');
    expect(uebersicht).not.toMatch(/english-draft|Draft title xyz/);
    expect(istNoindex(uebersicht)).toBe(false);
    expect(sprachwahl(await rendern(m.uebersichtDe, '/blog/'))).toHaveLength(1);
  });

  it('with English drafts only: the English blog overview is noindex and neither overview has a switcher', async () => {
    const m = await mitSammlungen({
      blog: [de('feuerstahl-benutzen')],
      'blog-en': [en('how-to-use-a-ferro-rod', 'feuerstahl-benutzen', { draft: true })],
    });
    expect(await m.paare.artikelpaare()).toEqual([]);
    expect(slugs(await m.artikelseite.getStaticPaths())).toEqual([]);
    expect(slugs(await m.zielgruppen.getStaticPaths())).toEqual([]);
    const englisch = await rendern(m.uebersichtEn, '/en/blog/');
    expect(istNoindex(englisch), 'noindex').toBe(true);
    expect(englisch).not.toContain('how-to-use-a-ferro-rod');
    expect(sprachwahl(englisch)).toEqual([]);
    const deutsch = await rendern(m.uebersichtDe, '/blog/');
    expect(istNoindex(deutsch)).toBe(false);
    expect(sprachwahl(deutsch)).toEqual([]);
    expect(tags(deutsch, 'link').filter((l) => l.hreflang !== undefined)).toEqual([]);
  });
});
