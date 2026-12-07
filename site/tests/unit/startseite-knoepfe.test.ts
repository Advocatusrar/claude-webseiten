// The buttons of the start page heroes (src/pages/index.astro, src/pages/en/index.astro), rendered with synthetic
// collections, so that the rule of the English hero is checked in the cases the real articles do not show: it has a
// button for each of the two German articles of the German hero ("feuerstahl-benutzen", "striker-worauf-achten") that
// has a published English translation (found by `original`, not by its own slug), in the order of the German hero,
// leading to that translation, and leaves out a button whose article has no published translation (none at all: no
// paragraph of buttons). It never links the German article instead, and the hero has no link but these buttons. The
// first button shown is the primary one (class "knopf"), the second the secondary one ("knopf knopf-zweit"), so a lone
// button is the primary one, whichever it is. The German hero has both buttons, to the German articles, whatever the
// collections hold: it does not look them up (that the articles exist is the site check's job after the build,
// scripts/check-site.mjs, internal links). The browser tests (hero-wortlaut.spec.ts, hero-knoepfe.ts) check the buttons
// of the real pages against the real articles.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { collections } from '../../src/content.config';
import type { Artikel, ArtikelEn } from '../../src/lib/blog';
import { url } from '../../src/lib/url';
import StartEn from '../../src/pages/en/index.astro';
import StartDe from '../../src/pages/index.astro';

type Name = 'blog' | 'blog-en';

/** What getCollection gives for the articles: the synthetic collections a test sets (reset after each test). */
const stand = vi.hoisted(() => ({ sammlungen: {} as Partial<Record<'blog' | 'blog-en', readonly unknown[]>> }));

vi.mock('astro:content', async (original) => {
  const echt = await original<typeof import('astro:content')>();
  return {
    ...echt,
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) =>
      name === 'blog' || name === 'blog-en'
        ? (stand.sammlungen[name] ?? []).filter((e) => !filter || filter(e))
        : echt.getCollection(name as never, filter as never),
  };
});

afterEach(() => {
  stand.sammlungen = {};
});

/** An entry as getCollection gives it: the data through the schema of the collection. */
function eintrag<S extends Name>(
  name: S,
  id: string,
  daten: { pubDate: string; draft?: boolean; original?: string },
): S extends 'blog' ? Artikel : ArtikelEn {
  const schema = collections[name].schema as unknown as { parse: (wert: unknown) => unknown };
  return {
    id,
    collection: name,
    body: 'Ein Absatz.',
    filePath: `src/content/${name}/${id}.md`,
    data: schema.parse({
      title: `Synthetischer Artikel ${id}`,
      description: 'Ein synthetischer Artikel für den Test der Knöpfe auf den Startseiten, lang genug für das Schema.',
      stand: '2026-11-01',
      themen: ['feuerstahl'],
      zielgruppen: ['einsteiger'],
      quellen: [{ titel: 'Quelle', url: 'https://www.example.org/quelle/', abgerufen: '2026-11-01' }],
      ...daten,
    }),
  } as unknown as S extends 'blog' ? Artikel : ArtikelEn;
}

/** The German articles of the hero buttons and one more, all published. */
const DEUTSCH = [
  eintrag('blog', 'feuerstahl-benutzen', { pubDate: '2026-11-20' }),
  eintrag('blog', 'striker-worauf-achten', { pubDate: '2026-11-10' }),
  eintrag('blog', 'anderer-artikel', { pubDate: '2026-11-05' }),
];

/**
 * Translations with slugs of their own (not the German ones), the striker one newer, so that neither the slug nor the
 * date order of the collection can stand in for the rule.
 */
const BENUTZEN_EN = eintrag('blog-en', 'using-it', { pubDate: '2026-12-01', original: 'feuerstahl-benutzen' });
const STRIKER_EN = eintrag('blog-en', 'striker-guide', { pubDate: '2026-12-03', original: 'striker-worauf-achten' });

const SITE_URL = 'https://www.example.org';
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
});

type Komponente = Parameters<AstroContainer['renderToString']>[0];

/** The links in the hero of a start page rendered with these collections, and its paragraph of buttons. */
async function hero(sprache: 'de' | 'en', blog: readonly unknown[], blogEn: readonly unknown[]) {
  stand.sammlungen = { blog, 'blog-en': blogEn };
  const html = await container.renderToString((sprache === 'en' ? StartEn : StartDe) as Komponente, {
    request: new Request(new URL(url(sprache === 'en' ? 'en/' : ''), SITE_URL)),
  });
  const von = html.search(/<section\b[^>]*\bclass="hero"/);
  expect(von, 'hero section').toBeGreaterThanOrEqual(0);
  const teil = html.slice(von, html.indexOf('</section>', von));
  const absatz = /<p\b[^>]*\bclass="hero-knoepfe"[^>]*>([\s\S]*?)<\/p>/.exec(teil);
  const text = (s: string) =>
    s
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  const links = (s: string) =>
    [...s.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attribute, inhalt]) => ({
      klasse: /\bclass="([^"]*)"/.exec(attribute)?.[1] ?? null,
      href: /\bhref="([^"]*)"/.exec(attribute)?.[1] ?? null,
      text: text(inhalt),
    }));
  return { absatz: absatz !== null, knoepfe: absatz ? links(absatz[1]) : [], alleLinks: links(teil) };
}

/** The class of the first button shown (the primary one) and of the second (the secondary one). */
const ERSTER = 'knopf';
const ZWEITER = 'knopf knopf-zweit';
const BENUTZEN = { text: 'Using a ferro rod properly' };
const STRIKER = { text: 'Find the right striker' };

describe('English start page hero: a button for each hero article with a published translation', () => {
  it('both translated: both buttons, in the order of the German hero, to the translations (by original, not slug or date)', async () => {
    const h = await hero('en', DEUTSCH, [STRIKER_EN, BENUTZEN_EN]);
    const erwartet = [
      { ...BENUTZEN, klasse: ERSTER, href: url('en/blog/using-it/') },
      { ...STRIKER, klasse: ZWEITER, href: url('en/blog/striker-guide/') },
    ];
    expect(h.knoepfe).toEqual(erwartet);
    expect(h.alleLinks, 'every link in the hero').toEqual(erwartet);
  });

  // The lone button is the primary one, also the striker button, which is the secondary one beside the other. And it is
  // the only link in the hero: no link to a German page comes in with it.
  it.each([
    ['only the how-to article', [BENUTZEN_EN], [{ ...BENUTZEN, klasse: ERSTER, href: url('en/blog/using-it/') }]],
    ['only the striker guide', [STRIKER_EN], [{ ...STRIKER, klasse: ERSTER, href: url('en/blog/striker-guide/') }]],
    [
      'the striker guide only as a draft',
      [
        BENUTZEN_EN,
        eintrag('blog-en', 'striker-guide', { pubDate: '2026-12-03', original: 'striker-worauf-achten', draft: true }),
      ],
      [{ ...BENUTZEN, klasse: ERSTER, href: url('en/blog/using-it/') }],
    ],
  ])('%s translated: that button alone, as the primary one, the other left out', async (_, englisch, erwartet) => {
    const h = await hero('en', DEUTSCH, englisch);
    expect(h.knoepfe).toEqual(erwartet);
    expect(h.alleLinks, 'every link in the hero').toEqual(erwartet);
  });

  it('none translated: no paragraph of buttons, and the hero links neither German article nor an English slug that only looks like one', async () => {
    // An English article whose own slug is that of a German hero article, but which translates another article.
    const tarnung = eintrag('blog-en', 'feuerstahl-benutzen', { pubDate: '2026-12-02', original: 'anderer-artikel' });
    for (const englisch of [[], [tarnung]]) {
      const h = await hero('en', DEUTSCH, englisch);
      expect(h.absatz, 'paragraph of the buttons').toBe(false);
      expect(h.alleLinks, 'links in the hero').toEqual([]);
    }
  });
});

describe('German start page hero: both buttons to the German articles, whatever the collections hold', () => {
  it.each([
    ['with both articles and their translations', DEUTSCH, [BENUTZEN_EN, STRIKER_EN]],
    ['without any translation', DEUTSCH, []],
    // The page does not look the articles up; that they exist is checked after the build (check-site.mjs). (Without
    // translations: an English article whose original is missing stops the build, src/lib/artikelpaare.ts.)
    ['without the two articles in the collection', [DEUTSCH[2]], []],
    ['with no article at all', [], []],
  ])('%s', async (_, blog, englisch) => {
    const h = await hero('de', blog, englisch);
    expect(h.knoepfe).toEqual([
      { klasse: ERSTER, text: 'Feuerstahl richtig benutzen', href: url('blog/feuerstahl-benutzen/') },
      { klasse: ZWEITER, text: 'Den passenden Striker finden', href: url('blog/striker-worauf-achten/') },
    ]);
  });
});
