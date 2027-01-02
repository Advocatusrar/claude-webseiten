// A target group page without a published article (src/pages/blog/zielgruppe/[zielgruppe].astro), rendered with
// synthetic collections, so the case is checked whatever the real articles are: since the striker article was
// published (1fbdf1f) only Hersteller is empty in the real content, and Hersteller has its own text.
// - Every group except Hersteller shows the generic hint „Für diese Zielgruppe gibt es noch keine Artikel. Ich arbeite
//   daran. Bis dahin findest du alle bisherigen Artikel im Blog.“ with links to the blog and the contact page, no
//   article list, and is noindex (no canonical). A group with drafts only is empty as well.
// - Hersteller says instead, since 1 January 2027 (the operator's text): „Wie ich messe und mit gestellten Mustern
//   umgehe, steht unter So teste ich. Alle bisherigen Artikel findest du im Blog.“, then „Du hast eine Frage, die ich
//   beantworten sollte? Schreib mir.“ as the other groups, with the links to the test method, the blog and the contact
//   page, no e-mail link; nothing about test results (operator's decision of 17 December 2026: no sentence reports the
//   state of the ignition tests), no longer „Inhalte für Hersteller folgen.“, and it is noindex as well. No group has a
//   text of its own for an empty page any more (the field `leer` of src/lib/labels.ts is gone, in both languages), and
//   no hint of an empty page mentions test results.
// - A group with a published article lists it and shows no hint. It is indexable only if it stays in search
//   (Einsteiger, Linkshänder: `inSuche`, operator's decision of 1 January 2027); any other is noindex without canonical
//   (the whole matrix of search, switcher and hreflang: zielgruppen-suche.test.ts). A group in search without a
//   published article (Linkshänder with its draft here) is noindex all the same.
// English: /en/blog/audience/<id-en>/ exists only for groups with a published English article (getStaticPaths of
// src/pages/en/blog/audience/[audience].astro, the page has no empty branch), so it has no empty case; checked here
// with the same synthetic collections, as the real ones may at some point cover every group.
// The delivered pages (sitemap, llms.txt, axe, the Hersteller page) are checked in tests/e2e/zielgruppen.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import Zielgruppenseite from '../../src/pages/blog/zielgruppe/[zielgruppe].astro';
import { collections } from '../../src/content.config';
import { alleArtikel, type Artikel, type ArtikelEn } from '../../src/lib/blog';
import { ZIELGRUPPEN, ZIELGRUPPEN_EN, ZIELGRUPPEN_IDS, type Zielgruppe } from '../../src/lib/labels';
import { pfade, url } from '../../src/lib/url';
import { entitaeten } from '../e2e/ich-form';
import { istNoindex, tags } from '../e2e/sprachen';
import { zuendtestStand } from '../e2e/zuendtest-stand';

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
      description: 'Ein synthetischer Artikel für den Test der Zielgruppenseiten, lang genug für das Schema.',
      pubDate: '2026-11-30',
      stand: '2026-11-30',
      themen: ['feuerstahl'],
      quellen: [{ titel: 'Quelle', url: 'https://www.example.org/quelle/', abgerufen: '2026-11-30' }],
      ...daten,
    }),
  } as unknown as S extends 'blog' ? Artikel : ArtikelEn;
}

/** The groups with a published article, one out of search and one in it; Linkshänder (in search) has a draft only. */
const MIT_ARTIKEL: Zielgruppe = 'outdoor';
const IN_SUCHE_MIT_ARTIKEL: Zielgruppe = 'einsteiger';
const VEROEFFENTLICHT = { id: 'synthetisch-veroeffentlicht', title: 'Ein veröffentlichter Artikel für draußen' };
const ENTWURF = { id: 'synthetisch-entwurf', title: 'Ein Entwurf nur für Linkshänder' };

/** The generic hint, worded as before the new groups, in the first person (as tests/e2e/zielgruppen.spec.ts had it). */
const ALLGEMEIN =
  'Für diese Zielgruppe gibt es noch keine Artikel. Ich arbeite daran. Bis dahin findest du alle bisherigen Artikel im Blog.';
const ALLGEMEIN_ANFANG = 'Für diese Zielgruppe gibt es noch keine Artikel.';
/** Manufacturers: the old sentence (decision of 17 December 2026), gone since 1 January 2027. */
const HERSTELLER_ALT = 'Inhalte für Hersteller folgen.';
/** Manufacturers: the hint of 1 January 2027 (operator), and its links. */
const HERSTELLER =
  'Wie ich messe und mit gestellten Mustern umgehe, steht unter So teste ich. Alle bisherigen Artikel findest du im Blog. Du hast eine Frage, die ich beantworten sollte? Schreib mir.';
const BIS_DAHIN = 'Bis dahin findest du alle bisherigen Artikel im Blog.';

const SITE_URL = 'https://www.example.org';
let container: AstroContainer;
beforeAll(async () => {
  sammlung.blog = [
    eintrag('blog', VEROEFFENTLICHT.id, {
      title: VEROEFFENTLICHT.title,
      zielgruppen: [MIT_ARTIKEL, IN_SUCHE_MIT_ARTIKEL],
    }),
    eintrag('blog', ENTWURF.id, { title: ENTWURF.title, zielgruppen: ['linkshaender'], draft: true }),
  ];
  sammlung['blog-en'] = [
    eintrag('blog-en', 'synthetic-published', {
      title: 'A published article for outdoors',
      zielgruppen: [MIT_ARTIKEL],
      original: VEROEFFENTLICHT.id,
    }),
    eintrag('blog-en', 'synthetic-draft', {
      title: 'A draft for left-handers only',
      zielgruppen: ['linkshaender'],
      original: ENTWURF.id,
      draft: true,
    }),
  ];
  container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
});

/** The text of an HTML fragment: tags removed, character references decoded, whitespace collapsed. */
const text = (fragment: string) =>
  entitaeten(fragment.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,?!])/g, '$1')
    .trim();

/** The links of an HTML fragment as "link text -> href". */
const links = (fragment: string) =>
  [...fragment.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)].map((m) => `${text(m[1])} -> ${tags(m[0], 'a')[0].href}`);

/**
 * The rendered page of a target group: the whole HTML, its main content as text, the links of the main content and the
 * hint box for an empty page (undefined if there is none; the breadcrumb links to the blog as well, so the hint's own
 * links are read from the box).
 */
async function seite(zielgruppe: Zielgruppe) {
  // a page without Props is typed as taking none (never); the container passes it none
  const komponente = Zielgruppenseite as unknown as Parameters<AstroContainer['renderToString']>[0];
  const html = await container.renderToString(komponente, {
    params: { zielgruppe },
    request: new Request(new URL(url(pfade.zielgruppe(zielgruppe)), SITE_URL)),
  });
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  expect(main, `${zielgruppe}: <main>`).toBeDefined();
  const kasten = main!.match(/<div class="box box-info"[^>]*>([\s\S]*?)<\/div>/)?.[1];
  return {
    html,
    main: main!,
    text: text(main!),
    links: tags(main!, 'a').map((a) => a.href),
    hinweis: kasten === undefined ? undefined : { text: text(kasten), links: links(kasten) },
  };
}

const LEER_AUSSER_HERSTELLER = ZIELGRUPPEN_IDS.filter(
  (z) => z !== 'hersteller' && z !== MIT_ARTIKEL && z !== IN_SUCHE_MIT_ARTIKEL,
);

describe('German target group page without a published article', () => {
  it('test data: the pages see only the published article, Linkshänder has a draft only', async () => {
    // the mocked getCollection applies the filter of alleArtikel, as astro:content does
    expect((await alleArtikel()).map((a) => a.id)).toEqual([VEROEFFENTLICHT.id]);
    expect((sammlung.blog as Artikel[]).filter((a) => a.data.draft).map((a) => a.data.zielgruppen)).toEqual([
      ['linkshaender'],
    ]);
    expect(LEER_AUSSER_HERSTELLER).toContain('linkshaender');
    // an empty group that stays in search, and a group with an article in search and out of it
    expect(ZIELGRUPPEN.linkshaender.inSuche, 'linkshaender in search').toBe(true);
    expect(ZIELGRUPPEN[IN_SUCHE_MIT_ARTIKEL].inSuche, `${IN_SUCHE_MIT_ARTIKEL} in search`).toBe(true);
    expect(ZIELGRUPPEN[MIT_ARTIKEL].inSuche, `${MIT_ARTIKEL} in search`).toBeUndefined();
  });

  it.each(LEER_AUSSER_HERSTELLER)(
    '%s: the generic hint with its links to the blog and the contact page, no article, noindex without canonical',
    async (zielgruppe) => {
      const s = await seite(zielgruppe);
      expect(s.hinweis?.text, 'Hinweis').toContain(ALLGEMEIN);
      expect(s.hinweis?.text, 'Hinweis').not.toContain(HERSTELLER_ALT);
      expect(s.hinweis?.text, 'Hinweis').not.toMatch(/gestellten Mustern/);
      expect(s.hinweis?.links, 'Links im Hinweis').toEqual([
        `Blog -> ${url(pfade.blog)}`,
        `Schreib mir -> ${url(pfade.kontakt)}`,
      ]);
      expect(s.main, 'Artikelliste').not.toContain('artikel-liste');
      expect(s.links, 'Link auf den veröffentlichten Artikel').not.toContain(url(pfade.artikel(VEROEFFENTLICHT.id)));
      expect(s.links, 'Link auf den Entwurf').not.toContain(url(pfade.artikel(ENTWURF.id)));
      expect(s.html, 'Titel des Entwurfs').not.toContain(ENTWURF.title);
      expect(istNoindex(s.html), 'noindex').toBe(true);
      expect(
        tags(s.html, 'link').filter((l) => l.rel === 'canonical'),
        'canonical',
      ).toEqual([]);
    },
  );

  it('hersteller: the hint of 1 January 2027 instead of the generic one, with its links to the test method, the blog and the contact page; no e-mail link, no test results, noindex', async () => {
    const s = await seite('hersteller');
    // exactly the operator's text, then the sentence with the contact page, as on every empty group page
    expect(s.hinweis?.text, 'Hinweis').toBe(HERSTELLER);
    expect(s.hinweis?.links, 'Links im Hinweis').toEqual([
      `So teste ich -> ${url(pfade.testmethode)}`,
      `Blog -> ${url(pfade.blog)}`,
      `Schreib mir -> ${url(pfade.kontakt)}`,
    ]);
    // two paragraphs: the operator's text, then „Schreib mir“
    const kasten = s.main.match(/<div class="box box-info"[^>]*>([\s\S]*?)<\/div>/)?.[1] ?? '';
    expect([...kasten.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(([, p]) => text(p))).toEqual([
      'Wie ich messe und mit gestellten Mustern umgehe, steht unter So teste ich. Alle bisherigen Artikel findest du im Blog.',
      'Du hast eine Frage, die ich beantworten sollte? Schreib mir.',
    ]);
    expect(s.text, 'Hauptinhalt').not.toContain(HERSTELLER_ALT);
    expect(s.text, 'Hauptinhalt').not.toContain(BIS_DAHIN);
    expect(s.hinweis?.text, 'Hinweis').not.toContain(ALLGEMEIN_ANFANG);
    expect(s.text, 'Hauptinhalt').not.toMatch(/Testergebnis/i);
    expect(zuendtestStand(text(s.html)), 'Satz zum Stand der Zündtests auf der Seite').toEqual([]);
    expect(s.html, 'e-mail link').not.toMatch(/href="mailto:/i);
    expect(istNoindex(s.html), 'noindex').toBe(true);
    expect(
      tags(s.html, 'link').filter((l) => l.rel === 'canonical'),
      'canonical',
    ).toEqual([]);
  });

  it(`${IN_SUCHE_MIT_ARTIKEL} (in search, with a published article): lists it, no hint, indexable with canonical`, async () => {
    const s = await seite(IN_SUCHE_MIT_ARTIKEL);
    expect(s.links).toContain(url(pfade.artikel(VEROEFFENTLICHT.id)));
    expect(s.text).toContain(VEROEFFENTLICHT.title);
    expect(s.hinweis, 'Hinweis').toBeUndefined();
    expect(s.text).not.toContain(ALLGEMEIN_ANFANG);
    expect(istNoindex(s.html), 'noindex').toBe(false);
    expect(tags(s.html, 'link').filter((l) => l.rel === 'canonical')).toEqual([
      { rel: 'canonical', href: new URL(url(pfade.zielgruppe(IN_SUCHE_MIT_ARTIKEL)), SITE_URL).href },
    ]);
  });

  it(`${MIT_ARTIKEL} (out of search, with a published article): lists it, no hint, but noindex without canonical`, async () => {
    const s = await seite(MIT_ARTIKEL);
    expect(s.links).toContain(url(pfade.artikel(VEROEFFENTLICHT.id)));
    expect(s.text).toContain(VEROEFFENTLICHT.title);
    expect(s.hinweis, 'Hinweis').toBeUndefined();
    expect(s.text).not.toContain(ALLGEMEIN_ANFANG);
    expect(istNoindex(s.html), 'noindex').toBe(true);
    expect(tags(s.html, 'link').filter((l) => l.rel === 'canonical')).toEqual([]);
  });
});

describe('texts of an empty target group page', () => {
  it('no group has a text of its own for an empty page any more (src/lib/labels.ts, both languages)', () => {
    expect(ZIELGRUPPEN_IDS.filter((z) => 'leer' in ZIELGRUPPEN[z] || 'leer' in ZIELGRUPPEN_EN[z])).toEqual([]);
  });

  it.each([...LEER_AUSSER_HERSTELLER, 'hersteller' as const])(
    '%s: the hint of the empty page mentions neither test results nor the state of the tests',
    async (z) => {
      const hinweis = (await seite(z)).hinweis?.text;
      expect(hinweis, 'Hinweis').toBeDefined();
      expect(hinweis).not.toMatch(/Testergebnis|test\s+results?|Zündtest|ignition\s+test/i);
      expect(zuendtestStand(hinweis!), hinweis).toEqual([]);
    },
  );
});

describe('English target group page', () => {
  it('exists only for groups with a published English article, so there is no empty English page', async () => {
    const { getStaticPaths } = (await import('../../src/pages/en/blog/audience/[audience].astro')) as unknown as {
      getStaticPaths: () => Promise<{ params: { audience: string } }[]>;
    };
    expect(await getStaticPaths()).toEqual([{ params: { audience: ZIELGRUPPEN_EN[MIT_ARTIKEL].id } }]);
  });
});
