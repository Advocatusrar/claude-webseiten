// Target group pages in search (operator's decision of 1 January 2027, .claude/rules/artikel.md „Zielgruppenseiten in
// der Suche“, .claude/rules/englisch.md and docs/spec-englisch.md items 3 and 4):
// - Only Einsteiger and Linkshänder stay in search (`inSuche` in ZIELGRUPPEN, src/lib/labels.ts; written out here, not
//   read from there). Their H1 is the page title, „Feuerstahl und Striker für Einsteiger“ / "Ferro rods and strikers for
//   beginners"; the other pages keep „Zielgruppe: <Name>“ / "Audience: <Name>", and every page keeps its title.
// - Every other target group page is noindex in both languages, also with articles: no canonical, no og:url. Its pair
//   keeps the language switcher in both directions while both pages have articles, but has neither hreflang nor
//   og:locale:alternate on either side. Its articles are listed as before.
// - A page without a published article is noindex as before, also for a group in search, and it and its counterpart have
//   neither switcher nor hreflang (gegenstueckNoindex): the exception is only for pages with articles. So is a page
//   without counterpart (a German page whose group has no English article).
// - A group in search with articles in both languages: indexable, canonical, hreflang de, en and x-default, the other
//   locale, the switcher.
// - llms.txt (operator's yes of 1 January 2027): its section „Zielgruppen“ names only the groups in search that have a
//   published German article, in the order of ZIELGRUPPEN, each as a link to its page with its text; no line of the file
//   links a target group page out of search (with articles or without) or one whose German page is empty.
// Rendered with synthetic collections (astro:content mocked, as in zielgruppen-leer.test.ts), so every case is checked
// whatever the real articles are, also the one where the English page exists and the German one is empty (an English
// article with a target group its original lacks). Base.astro with sprachwahlTrotzNoindex on its own:
// komponenten-sprache.test.ts; the delivered pages (sitemap, switcher in the browser, axe): tests/e2e/zielgruppen.spec.ts,
// sprachen.spec.ts and seiten.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import ZielgruppeDe from '../../src/pages/blog/zielgruppe/[zielgruppe].astro';
import ZielgruppeEn from '../../src/pages/en/blog/audience/[audience].astro';
import { collections } from '../../src/content.config';
import type { Artikel, ArtikelEn } from '../../src/lib/blog';
import { ZIELGRUPPEN, ZIELGRUPPEN_IDS, type Zielgruppe } from '../../src/lib/labels';
import { absoluteUrl, url } from '../../src/lib/url';
import { GET as llmsTxt } from '../../src/pages/llms.txt';
import { ZIELGRUPPEN_IN_SUCHE } from '../e2e/artikelquellen';
import { entitaeten } from '../e2e/ich-form';
import { istNoindex, tags } from '../e2e/sprachen';

/** The target groups that stay in search (decision of 1 January 2027), written out in artikelquellen.ts. */
const IN_SUCHE = ZIELGRUPPEN_IN_SUCHE as readonly Zielgruppe[];

/** German and English name and English id of each group (docs/glossar.md), written out. */
const NAMEN: Record<Zielgruppe, { de: string; en: string; id: string }> = {
  einsteiger: { de: 'Einsteiger', en: 'Beginners', id: 'beginners' },
  outdoor: { de: 'Outdoor', en: 'Outdoor', id: 'outdoor' },
  bushcraft: { de: 'Bushcraft', en: 'Bushcraft', id: 'bushcraft' },
  selbstversorger: { de: 'Selbstversorger', en: 'Smallholders', id: 'smallholders' },
  survival: { de: 'Survival', en: 'Survival', id: 'survival' },
  'eltern-kinder': { de: 'Eltern und Kinder', en: 'Parents and children', id: 'parents-and-children' },
  linkshaender: { de: 'Linkshänder', en: 'Left-handers', id: 'left-handers' },
  hersteller: { de: 'Hersteller', en: 'Manufacturers', id: 'manufacturers' },
};
const pfadDe = (z: Zielgruppe) => `blog/zielgruppe/${z}/`;
const pfadEn = (z: Zielgruppe) => `en/blog/audience/${NAMEN[z].id}/`;

/** The entries of the synthetic collections; getCollection gives them through its filter, as astro:content does. */
const sammlung = vi.hoisted(() => ({ blog: [] as unknown[], 'blog-en': [] as unknown[] }));

vi.mock('astro:content', async (original) => {
  const echt = await original<typeof import('astro:content')>();
  return {
    ...echt,
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) =>
      name === 'blog' || name === 'blog-en'
        ? sammlung[name].filter((e) => !filter || filter(e))
        : echt.getCollection(name as never, filter as never),
  };
});

/** An entry as getCollection gives it: the data through the schema of the collection. */
function eintrag<S extends 'blog' | 'blog-en'>(
  name: S,
  id: string,
  daten: { title: string; zielgruppen: Zielgruppe[]; draft?: boolean; original?: string },
): S extends 'blog' ? Artikel : ArtikelEn {
  const schema = collections[name].schema as unknown as { parse: (wert: unknown) => unknown };
  return {
    id,
    collection: name,
    body: 'Ein Absatz.',
    filePath: `src/content/${name}/${id}.md`,
    data: schema.parse({
      description:
        'Ein synthetischer Artikel für den Test der Zielgruppenseiten in der Suche, lang genug für das Schema.',
      pubDate: '2026-11-30',
      stand: '2026-11-30',
      themen: ['feuerstahl'],
      quellen: [{ titel: 'Quelle', url: 'https://www.example.org/quelle/', abgerufen: '2026-11-30' }],
      ...daten,
    }),
  } as unknown as S extends 'blog' ? Artikel : ArtikelEn;
}

/**
 * German articles for Einsteiger, Outdoor, Bushcraft and Survival, drafts only for Linkshänder and Eltern und Kinder;
 * the English one for Einsteiger, Outdoor, Linkshänder and Selbstversorger. So per group:
 * - einsteiger: in search, articles in both languages;
 * - outdoor: out of search, articles in both languages (switcher without hreflang);
 * - bushcraft, survival: out of search, German articles only (no counterpart);
 * - linkshaender: in search, English article only (the German page is empty);
 * - selbstversorger: out of search, English article only (the German page is empty);
 * - eltern-kinder, hersteller: no article in either language.
 */
const DE_ARTIKEL = { id: 'synthetisch-viele', title: 'Ein Artikel für viele Zielgruppen' };
const EN_ARTIKEL = { id: 'synthetic-many', title: 'An article for many audiences' };
const DE_GRUPPEN: Zielgruppe[] = ['einsteiger', 'outdoor', 'bushcraft', 'survival'];
const EN_GRUPPEN: Zielgruppe[] = ['einsteiger', 'outdoor', 'linkshaender', 'selbstversorger'];

const SITE_URL = 'https://www.example.org';
let container: AstroContainer;
beforeAll(async () => {
  sammlung.blog = [
    eintrag('blog', DE_ARTIKEL.id, { title: DE_ARTIKEL.title, zielgruppen: DE_GRUPPEN }),
    eintrag('blog', 'synthetisch-entwurf', {
      title: 'Ein Entwurf für Linkshänder und Eltern',
      zielgruppen: ['linkshaender', 'eltern-kinder'],
      draft: true,
    }),
  ];
  sammlung['blog-en'] = [
    eintrag('blog-en', EN_ARTIKEL.id, { title: EN_ARTIKEL.title, zielgruppen: EN_GRUPPEN, original: DE_ARTIKEL.id }),
  ];
  container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
});

type Komponente = Parameters<AstroContainer['renderToString']>[0];

/** What the head and the header of a page say about search and language, its H1, title and article links. */
async function seite(sprache: 'de' | 'en', z: Zielgruppe) {
  const pfad = sprache === 'de' ? pfadDe(z) : pfadEn(z);
  const html = await container.renderToString(
    (sprache === 'de' ? ZielgruppeDe : ZielgruppeEn) as unknown as Komponente,
    {
      params: sprache === 'de' ? { zielgruppe: z } : { audience: NAMEN[z].id },
      request: new Request(new URL(url(pfad), SITE_URL)),
    },
  );
  const kopf = html.match(/<head>([\s\S]*?)<\/head>/)?.[1] ?? '';
  const header = html.match(/<header\b[^>]*>([\s\S]*?)<\/header>/)?.[1] ?? '';
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
  const wahl = [...header.matchAll(/<nav\b[^>]*class="sprachwahl"[^>]*>([\s\S]*?)<\/nav>/g)].map((m) => m[1]);
  const text = (fragment: string) =>
    entitaeten(fragment.replace(/<[^>]+>/g, ' '))
      .replace(/\s+/g, ' ')
      .trim();
  return {
    noindex: istNoindex(kopf),
    canonical: tags(kopf, 'link')
      .filter((l) => l.rel === 'canonical')
      .map((l) => l.href),
    ogUrl: tags(kopf, 'meta')
      .filter((m) => m.property === 'og:url')
      .map((m) => m.content),
    hreflang: tags(kopf, 'link')
      .filter((l) => l.rel === 'alternate' && 'hreflang' in l)
      .map((l) => `${l.hreflang} ${l.href}`),
    altLocale: tags(kopf, 'meta')
      .filter((m) => m.property === 'og:locale:alternate')
      .map((m) => m.content),
    /** Per switcher its links as "hreflang href" and "current" on the link of the page's own language. */
    sprachwahl: wahl.map((n) =>
      tags(n, 'a').map((a) => `${a.hreflang} ${a.href}${a['aria-current'] === 'page' ? ' current' : ''}`),
    ),
    h1: [...main.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => text(m[1])),
    title: text(kopf.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ''),
    artikel: tags(main, 'a')
      .map((a) => a.href)
      .filter((h) => h === url(`blog/${DE_ARTIKEL.id}/`) || h === url(`en/blog/${EN_ARTIKEL.id}/`)),
  };
}

const TITEL = {
  de: (z: Zielgruppe) => `Feuerstahl und Striker für ${NAMEN[z].de}`,
  en: (z: Zielgruppe) => `Ferro rods and strikers for ${NAMEN[z].en.toLowerCase()}`,
};
const SEITENNAME = { de: 'Funken & Stahl', en: 'Sparks & Steel' };
/**
 * The canonical address (and og:url): the page's own address on the site the container renders for (Astro.site), while
 * hreflang takes absoluteUrl() (the SITE_URL of the build), as Base.astro writes them.
 */
const kanonisch = (pfad: string) => new URL(url(pfad), SITE_URL).href;
const h1 = {
  de: (z: Zielgruppe) => (IN_SUCHE.includes(z) ? TITEL.de(z) : `Zielgruppe: ${NAMEN[z].de}`),
  en: (z: Zielgruppe) => (IN_SUCHE.includes(z) ? TITEL.en(z) : `Audience: ${NAMEN[z].en}`),
};
/** The switcher of a pair as the page of `sprache` shows it. */
const umschalter = (sprache: 'de' | 'en', z: Zielgruppe) => [
  [
    `de ${url(pfadDe(z))}${sprache === 'de' ? ' current' : ''}`,
    `en ${url(pfadEn(z))}${sprache === 'en' ? ' current' : ''}`,
  ],
];

describe('ZIELGRUPPEN: which target groups stay in search', () => {
  it('exactly Einsteiger and Linkshänder carry inSuche: true, no other group carries it at all', () => {
    expect(IN_SUCHE).toEqual(['einsteiger', 'linkshaender']);
    expect(ZIELGRUPPEN_IDS.filter((z) => ZIELGRUPPEN[z].inSuche === true)).toEqual(IN_SUCHE);
    expect(ZIELGRUPPEN_IDS.filter((z) => 'inSuche' in ZIELGRUPPEN[z] && ZIELGRUPPEN[z].inSuche !== true)).toEqual([]);
    // the empty Hersteller page stays as it was: out of search
    expect(ZIELGRUPPEN.hersteller.inSuche).toBeUndefined();
  });
});

describe('target group pages in search and out of it', () => {
  it('test data: every case occurs', () => {
    expect(IN_SUCHE.filter((z) => DE_GRUPPEN.includes(z) && EN_GRUPPEN.includes(z))).toEqual(['einsteiger']);
    expect(IN_SUCHE.filter((z) => !DE_GRUPPEN.includes(z) && EN_GRUPPEN.includes(z))).toEqual(['linkshaender']);
    expect(DE_GRUPPEN.filter((z) => !IN_SUCHE.includes(z) && EN_GRUPPEN.includes(z))).toEqual(['outdoor']);
    expect(DE_GRUPPEN.filter((z) => !EN_GRUPPEN.includes(z))).toEqual(['bushcraft', 'survival']);
    expect(EN_GRUPPEN.filter((z) => !IN_SUCHE.includes(z) && !DE_GRUPPEN.includes(z))).toEqual(['selbstversorger']);
  });

  it('einsteiger (in search, articles in both languages): indexable, canonical, hreflang and the other locale, the switcher, the title as H1', async () => {
    for (const sprache of ['de', 'en'] as const) {
      const pfad = sprache === 'de' ? pfadDe('einsteiger') : pfadEn('einsteiger');
      expect(await seite(sprache, 'einsteiger'), sprache).toEqual({
        noindex: false,
        canonical: [kanonisch(pfad)],
        ogUrl: [kanonisch(pfad)],
        hreflang: [
          `de ${absoluteUrl(pfadDe('einsteiger'))}`,
          `en ${absoluteUrl(pfadEn('einsteiger'))}`,
          `x-default ${absoluteUrl(pfadDe('einsteiger'))}`,
        ],
        altLocale: [sprache === 'de' ? 'en_GB' : 'de_DE'],
        sprachwahl: umschalter(sprache, 'einsteiger'),
        h1: [sprache === 'de' ? 'Feuerstahl und Striker für Einsteiger' : 'Ferro rods and strikers for beginners'],
        title: `${TITEL[sprache]('einsteiger')} | ${SEITENNAME[sprache]}`,
        artikel: [url(sprache === 'de' ? `blog/${DE_ARTIKEL.id}/` : `en/blog/${EN_ARTIKEL.id}/`)],
      });
    }
  });

  it('outdoor (out of search, articles in both languages): noindex in both, no canonical, no hreflang, no other locale, but the switcher in both directions; „Zielgruppe: Outdoor“ / “Audience: Outdoor”', async () => {
    for (const sprache of ['de', 'en'] as const)
      expect(await seite(sprache, 'outdoor'), sprache).toEqual({
        noindex: true,
        canonical: [],
        ogUrl: [],
        hreflang: [],
        altLocale: [],
        sprachwahl: umschalter(sprache, 'outdoor'),
        h1: [sprache === 'de' ? 'Zielgruppe: Outdoor' : 'Audience: Outdoor'],
        title: `${TITEL[sprache]('outdoor')} | ${SEITENNAME[sprache]}`,
        artikel: [url(sprache === 'de' ? `blog/${DE_ARTIKEL.id}/` : `en/blog/${EN_ARTIKEL.id}/`)],
      });
  });

  it.each(['bushcraft', 'survival'] as const)(
    '%s (out of search, German articles only): noindex, no switcher (no counterpart), its article listed',
    async (z) => {
      expect(await seite('de', z)).toEqual({
        noindex: true,
        canonical: [],
        ogUrl: [],
        hreflang: [],
        altLocale: [],
        sprachwahl: [],
        h1: [`Zielgruppe: ${NAMEN[z].de}`],
        title: `${TITEL.de(z)} | ${SEITENNAME.de}`,
        artikel: [url(`blog/${DE_ARTIKEL.id}/`)],
      });
    },
  );

  it('linkshaender (in search, English article only): the empty German page noindex, the English one indexable, neither with switcher or hreflang; the title as H1 on both', async () => {
    expect(await seite('de', 'linkshaender'), 'de').toEqual({
      noindex: true,
      canonical: [],
      ogUrl: [],
      hreflang: [],
      altLocale: [],
      sprachwahl: [],
      h1: ['Feuerstahl und Striker für Linkshänder'],
      title: `${TITEL.de('linkshaender')} | ${SEITENNAME.de}`,
      artikel: [],
    });
    expect(await seite('en', 'linkshaender'), 'en').toEqual({
      noindex: false,
      canonical: [kanonisch(pfadEn('linkshaender'))],
      ogUrl: [kanonisch(pfadEn('linkshaender'))],
      hreflang: [],
      altLocale: [],
      sprachwahl: [],
      h1: ['Ferro rods and strikers for left-handers'],
      title: `${TITEL.en('linkshaender')} | ${SEITENNAME.en}`,
      artikel: [url(`en/blog/${EN_ARTIKEL.id}/`)],
    });
  });

  it('selbstversorger (out of search, English article only): both noindex, neither with switcher or hreflang, as the German page is empty', async () => {
    expect(await seite('de', 'selbstversorger'), 'de').toEqual({
      noindex: true,
      canonical: [],
      ogUrl: [],
      hreflang: [],
      altLocale: [],
      sprachwahl: [],
      h1: ['Zielgruppe: Selbstversorger'],
      title: `${TITEL.de('selbstversorger')} | ${SEITENNAME.de}`,
      artikel: [],
    });
    expect(await seite('en', 'selbstversorger'), 'en').toEqual({
      noindex: true,
      canonical: [],
      ogUrl: [],
      hreflang: [],
      altLocale: [],
      sprachwahl: [],
      h1: ['Audience: Smallholders'],
      title: `${TITEL.en('selbstversorger')} | ${SEITENNAME.en}`,
      artikel: [url(`en/blog/${EN_ARTIKEL.id}/`)],
    });
  });

  it.each(['eltern-kinder', 'hersteller'] as const)(
    '%s (no article in either language): the German page noindex without switcher, „Zielgruppe: <Name>“',
    async (z) => {
      expect(await seite('de', z)).toEqual({
        noindex: true,
        canonical: [],
        ogUrl: [],
        hreflang: [],
        altLocale: [],
        sprachwahl: [],
        h1: [`Zielgruppe: ${NAMEN[z].de}`],
        title: `${TITEL.de(z)} | ${SEITENNAME.de}`,
        artikel: [],
      });
    },
  );

  it('every German page: H1 by the decision, title unchanged; the English pages of the groups with an English article the same', async () => {
    for (const z of ZIELGRUPPEN_IDS) {
      const de = await seite('de', z);
      expect({ h1: de.h1, title: de.title }, `de ${z}`).toEqual({
        h1: [h1.de(z)],
        title: `${TITEL.de(z)} | ${SEITENNAME.de}`,
      });
    }
    for (const z of EN_GRUPPEN) {
      const en = await seite('en', z);
      expect({ h1: en.h1, title: en.title }, `en ${z}`).toEqual({
        h1: [h1.en(z)],
        title: `${TITEL.en(z)} | ${SEITENNAME.en}`,
      });
    }
  });
});

describe('llms.txt: only the target groups in search', () => {
  /** The lines of the section „## Zielgruppen“ (up to the next heading), without empty lines. */
  async function zielgruppenAbschnitt() {
    const inhalt = await (await llmsTxt({} as Parameters<typeof llmsTxt>[0])).text();
    const zeilen = inhalt.split('\n');
    const start = zeilen.indexOf('## Zielgruppen');
    expect(start, '## Zielgruppen').toBeGreaterThanOrEqual(0);
    const ende = zeilen.findIndex((z, i) => i > start && z.startsWith('#'));
    return { inhalt, abschnitt: zeilen.slice(start + 1, ende < 0 ? undefined : ende).filter((z) => z.trim() !== '') };
  }

  it('names Einsteiger (in search, German articles) and no other group: not those out of search with articles, not Linkshänder with a German draft only', async () => {
    const { inhalt, abschnitt } = await zielgruppenAbschnitt();
    expect(abschnitt).toEqual([
      `- [${ZIELGRUPPEN.einsteiger.name}](${absoluteUrl(pfadDe('einsteiger'))}): ${ZIELGRUPPEN.einsteiger.text}`,
    ]);
    // no line anywhere in the file links the page of another group
    for (const z of ZIELGRUPPEN_IDS.filter((x) => x !== 'einsteiger'))
      expect(inhalt, z).not.toMatch(new RegExp(`/blog/zielgruppe/${z}/`));
  });

  it('with articles only for groups out of search, the section names no group', async () => {
    const echt = sammlung.blog;
    sammlung.blog = [
      eintrag('blog', 'synthetisch-draussen', {
        title: 'Ein Artikel für draußen',
        zielgruppen: ['outdoor', 'survival'],
      }),
    ];
    try {
      const { inhalt, abschnitt } = await zielgruppenAbschnitt();
      expect(
        abschnitt.filter((z) => z.startsWith('- ')),
        'entries',
      ).toEqual([]);
      expect(inhalt).not.toMatch(/\/blog\/zielgruppe\//);
    } finally {
      sammlung.blog = echt;
    }
  });

  it('both groups in search with published German articles: both, in the order of ZIELGRUPPEN', async () => {
    const echt = sammlung.blog;
    sammlung.blog = [
      eintrag('blog', 'synthetisch-links', { title: 'Ein Artikel für Linkshänder', zielgruppen: ['linkshaender'] }),
      eintrag('blog', 'synthetisch-alle', {
        title: 'Ein Artikel für alle',
        zielgruppen: ['outdoor', 'einsteiger', 'eltern-kinder'],
      }),
    ];
    try {
      const { abschnitt } = await zielgruppenAbschnitt();
      expect(abschnitt).toEqual(
        IN_SUCHE.map((z) => `- [${ZIELGRUPPEN[z].name}](${absoluteUrl(pfadDe(z))}): ${ZIELGRUPPEN[z].text}`),
      );
      expect(IN_SUCHE).toEqual(['einsteiger', 'linkshaender']);
    } finally {
      sammlung.blog = echt;
    }
  });
});
